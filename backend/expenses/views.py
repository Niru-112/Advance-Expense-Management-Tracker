from rest_framework import viewsets, status, generics
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Q, Sum, Count
from django.utils import timezone
from datetime import datetime, timedelta
import pytesseract
from PIL import Image
import requests
import json

from .models import Expense, CurrencyConversion
from .serializers import ExpenseSerializer, ExpenseListSerializer, CurrencyConversionSerializer, OCRResultSerializer
from approvals.models import ApprovalRule


class ExpenseViewSet(viewsets.ModelViewSet):
    serializer_class = ExpenseSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        queryset = Expense.objects.filter(company=user.company)
        
        # Filter by role
        if user.is_employee():
            queryset = queryset.filter(employee=user)
        elif user.is_manager():
            # Managers can see their subordinates' expenses
            queryset = queryset.filter(
                Q(employee=user) | Q(employee__manager=user)
            )
        # Admins can see all company expenses
        
        # Additional filters
        status_filter = self.request.query_params.get('status')
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        
        category_filter = self.request.query_params.get('category')
        if category_filter:
            queryset = queryset.filter(category=category_filter)
        
        employee_filter = self.request.query_params.get('employee')
        if employee_filter and user.can_approve_expenses():
            queryset = queryset.filter(employee_id=employee_filter)
        
        date_from = self.request.query_params.get('date_from')
        if date_from:
            queryset = queryset.filter(date__gte=date_from)
        
        date_to = self.request.query_params.get('date_to')
        if date_to:
            queryset = queryset.filter(date__lte=date_to)
        
        return queryset.order_by('-created_at')

    def get_serializer_class(self):
        if self.action == 'list':
            return ExpenseListSerializer
        return ExpenseSerializer

    def perform_create(self, serializer):
        serializer.save(employee=self.request.user, company=self.request.user.company)

    @action(detail=True, methods=['post'])
    def submit(self, request, pk=None):
        expense = self.get_object()
        if expense.employee != request.user:
            return Response({'error': 'You can only submit your own expenses'}, status=status.HTTP_403_FORBIDDEN)
        
        if expense.status != 'DRAFT':
            return Response({'error': 'Expense is already submitted'}, status=status.HTTP_400_BAD_REQUEST)
        
        expense.status = 'SUBMITTED'
        expense.save()
        
        # Create approval workflow
        workflow = expense.get_approval_workflow()
        if workflow:
            workflow.create_approvals_for_expense(expense)
        
        return Response({'message': 'Expense submitted successfully'})

    @action(detail=True, methods=['post'])
    def approve(self, request, pk=None):
        expense = self.get_object()
        user = request.user
        
        if not user.can_approve_expenses():
            return Response({'error': 'You do not have permission to approve expenses'}, status=status.HTTP_403_FORBIDDEN)
        
        # Check if user is the current approver
        current_approver = expense.get_current_approver()
        if not current_approver or current_approver != user:
            return Response({'error': 'You are not the current approver for this expense'}, status=status.HTTP_400_BAD_REQUEST)
        
        action_type = request.data.get('action', 'approve')
        comments = request.data.get('comments', '')
        
        if action_type == 'approve':
            # Process approval
            from approvals.models import Approval
            approval = Approval.objects.filter(
                expense=expense,
                approver=user,
                status='PENDING'
            ).first()
            
            if approval:
                approval.status = 'APPROVED'
                approval.comments = comments
                approval.save()
                
                # Check if this was the final approval
                remaining_approvals = Approval.objects.filter(
                    expense=expense,
                    status='PENDING'
                ).count()
                
                if remaining_approvals == 0:
                    expense.status = 'APPROVED'
                    expense.save()
                else:
                    expense.status = 'PENDING_APPROVAL'
                    expense.save()
                
                return Response({'message': 'Expense approved successfully'})
            else:
                return Response({'error': 'No pending approval found'}, status=status.HTTP_400_BAD_REQUEST)
        
        elif action_type == 'reject':
            expense.status = 'REJECTED'
            expense.save()
            
            # Mark all pending approvals as rejected
            from approvals.models import Approval
            Approval.objects.filter(
                expense=expense,
                status='PENDING'
            ).update(status='REJECTED', comments=comments)
            
            return Response({'message': 'Expense rejected successfully'})
        
        return Response({'error': 'Invalid action'}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['get'])
    def analytics(self, request):
        user = request.user
        queryset = self.get_queryset()
        
        # Date range filter
        date_from = request.query_params.get('date_from')
        date_to = request.query_params.get('date_to')
        
        if date_from:
            queryset = queryset.filter(date__gte=date_from)
        if date_to:
            queryset = queryset.filter(date__lte=date_to)
        
        # Analytics data
        total_submitted = queryset.count()
        total_approved = queryset.filter(status='APPROVED').count()
        total_pending = queryset.filter(status__in=['SUBMITTED', 'PENDING_APPROVAL']).count()
        total_rejected = queryset.filter(status='REJECTED').count()
        
        # Amount analytics
        total_amount = queryset.aggregate(total=Sum('converted_amount'))['total'] or 0
        approved_amount = queryset.filter(status='APPROVED').aggregate(total=Sum('converted_amount'))['total'] or 0
        pending_amount = queryset.filter(status__in=['SUBMITTED', 'PENDING_APPROVAL']).aggregate(total=Sum('converted_amount'))['total'] or 0
        
        # Category breakdown
        category_breakdown = queryset.values('category').annotate(
            count=Count('id'),
            total_amount=Sum('converted_amount')
        ).order_by('-total_amount')
        
        # Top spenders (for admins/managers)
        top_spenders = []
        if user.can_approve_expenses():
            top_spenders = queryset.values('employee__first_name', 'employee__last_name').annotate(
                count=Count('id'),
                total_amount=Sum('converted_amount')
            ).order_by('-total_amount')[:5]
        
        return Response({
            'summary': {
                'total_submitted': total_submitted,
                'total_approved': total_approved,
                'total_pending': total_pending,
                'total_rejected': total_rejected,
                'total_amount': float(total_amount),
                'approved_amount': float(approved_amount),
                'pending_amount': float(pending_amount)
            },
            'category_breakdown': list(category_breakdown),
            'top_spenders': list(top_spenders)
        })

    @action(detail=False, methods=['get'])
    def pending_approvals(self, request):
        user = request.user
        if not user.can_approve_expenses():
            return Response({'error': 'Access denied'}, status=status.HTTP_403_FORBIDDEN)
        
        # Get expenses pending approval by this user
        from approvals.models import Approval
        pending_approvals = Approval.objects.filter(
            approver=user,
            status='PENDING'
        ).select_related('expense', 'expense__employee')
        
        expenses = [approval.expense for approval in pending_approvals]
        serializer = ExpenseListSerializer(expenses, many=True)
        return Response(serializer.data)


class CurrencyConversionView(generics.GenericAPIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        from_currency = request.query_params.get('from', 'USD')
        to_currency = request.query_params.get('to', 'USD')
        amount = float(request.query_params.get('amount', 1))
        
        try:
            # Try to get cached rate first
            conversion = CurrencyConversion.objects.filter(
                from_currency=from_currency,
                to_currency=to_currency
            ).first()
            
            if not conversion or conversion.created_at < timezone.now() - timedelta(hours=1):
                # Fetch fresh rate from API
                response = requests.get(f'https://api.exchangerate-api.com/v4/latest/{from_currency}')
                if response.status_code == 200:
                    rates = response.json()['rates']
                    rate = rates.get(to_currency, 1)
                    
                    # Update or create conversion record
                    CurrencyConversion.objects.update_or_create(
                        from_currency=from_currency,
                        to_currency=to_currency,
                        defaults={'rate': rate}
                    )
                else:
                    return Response({'error': 'Failed to fetch exchange rate'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
            else:
                rate = conversion.rate
            
            converted_amount = amount * rate
            
            return Response({
                'from_currency': from_currency,
                'to_currency': to_currency,
                'original_amount': amount,
                'rate': rate,
                'converted_amount': converted_amount
            })
        
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class OCRView(generics.GenericAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = OCRResultSerializer

    def post(self, request):
        if 'file' not in request.FILES:
            return Response({'error': 'No file provided'}, status=status.HTTP_400_BAD_REQUEST)
        
        file = request.FILES['file']
        
        try:
            # Process image with OCR
            image = Image.open(file)
            text = pytesseract.image_to_string(image)
            
            # Extract information using simple text parsing
            # This is a basic implementation - in production, you'd want more sophisticated parsing
            lines = text.split('\n')
            
            result = {}
            
            # Look for amount patterns
            import re
            amount_patterns = [
                r'\$(\d+\.?\d*)',
                r'(\d+\.?\d*)\s*USD',
                r'Total:\s*\$?(\d+\.?\d*)',
                r'Amount:\s*\$?(\d+\.?\d*)'
            ]
            
            for line in lines:
                for pattern in amount_patterns:
                    match = re.search(pattern, line, re.IGNORECASE)
                    if match:
                        try:
                            result['amount'] = float(match.group(1))
                            break
                        except ValueError:
                            continue
                if 'amount' in result:
                    break
            
            # Look for date patterns
            date_patterns = [
                r'(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})',
                r'(\d{4}[/-]\d{1,2}[/-]\d{1,2})',
                r'Date:\s*(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})'
            ]
            
            for line in lines:
                for pattern in date_patterns:
                    match = re.search(pattern, line)
                    if match:
                        try:
                            date_str = match.group(1)
                            # Try different date formats
                            for fmt in ['%m/%d/%Y', '%m-%d-%Y', '%Y-%m-%d', '%d/%m/%Y']:
                                try:
                                    result['date'] = datetime.strptime(date_str, fmt).date()
                                    break
                                except ValueError:
                                    continue
                            if 'date' in result:
                                break
                        except ValueError:
                            continue
                if 'date' in result:
                    break
            
            # Extract description (usually the longest line or lines containing keywords)
            keywords = ['restaurant', 'hotel', 'taxi', 'uber', 'lyft', 'gas', 'fuel', 'grocery', 'store']
            description_candidates = []
            
            for line in lines:
                line = line.strip()
                if len(line) > 10 and any(keyword in line.lower() for keyword in keywords):
                    description_candidates.append(line)
            
            if description_candidates:
                result['description'] = max(description_candidates, key=len)
            elif lines:
                # Use the longest non-empty line
                non_empty_lines = [line.strip() for line in lines if line.strip()]
                if non_empty_lines:
                    result['description'] = max(non_empty_lines, key=len)
            
            # Try to determine category based on description
            if 'description' in result:
                desc_lower = result['description'].lower()
                if any(word in desc_lower for word in ['restaurant', 'food', 'meal', 'dining']):
                    result['category'] = 'MEALS'
                elif any(word in desc_lower for word in ['hotel', 'accommodation', 'lodging']):
                    result['category'] = 'ACCOMMODATION'
                elif any(word in desc_lower for word in ['taxi', 'uber', 'lyft', 'transport']):
                    result['category'] = 'TRANSPORT'
                elif any(word in desc_lower for word in ['office', 'supplies', 'stationery']):
                    result['category'] = 'OFFICE_SUPPLIES'
                else:
                    result['category'] = 'OTHER'
            
            return Response(result)
        
        except Exception as e:
            return Response({'error': f'OCR processing failed: {str(e)}'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
