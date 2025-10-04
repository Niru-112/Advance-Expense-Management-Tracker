from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Q

from .models import ApprovalRule, Approval, ApprovalRuleStep
from .serializers import ApprovalRuleSerializer, ApprovalSerializer, ApprovalUpdateSerializer, ApprovalRuleStepSerializer


class ApprovalRuleViewSet(viewsets.ModelViewSet):
    serializer_class = ApprovalRuleSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.is_admin():
            return ApprovalRule.objects.filter(company=user.company)
        return ApprovalRule.objects.none()

    def perform_create(self, serializer):
        serializer.save(company=self.request.user.company)

    @action(detail=True, methods=['post'])
    def add_step(self, request, pk=None):
        rule = self.get_object()
        serializer = ApprovalRuleStepSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(rule=rule)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['delete'])
    def remove_step(self, request, pk=None):
        rule = self.get_object()
        step_id = request.data.get('step_id')
        try:
            step = rule.steps.get(id=step_id)
            step.delete()
            return Response({'message': 'Step removed successfully'})
        except ApprovalRuleStep.DoesNotExist:
            return Response({'error': 'Step not found'}, status=status.HTTP_404_NOT_FOUND)


class ApprovalViewSet(viewsets.ModelViewSet):
    serializer_class = ApprovalSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.is_admin():
            return Approval.objects.filter(expense__company=user.company)
        elif user.is_manager():
            return Approval.objects.filter(
                Q(approver=user) | Q(expense__employee__manager=user)
            )
        else:
            return Approval.objects.filter(expense__employee=user)

    def get_serializer_class(self):
        if self.action in ['update', 'partial_update']:
            return ApprovalUpdateSerializer
        return ApprovalSerializer

    @action(detail=True, methods=['patch'])
    def approve(self, request, pk=None):
        approval = self.get_object()
        if approval.approver != request.user:
            return Response({'error': 'You can only approve your own approvals'}, status=status.HTTP_403_FORBIDDEN)
        
        if approval.status != 'PENDING':
            return Response({'error': 'Approval is not pending'}, status=status.HTTP_400_BAD_REQUEST)
        
        approval.status = 'APPROVED'
        approval.comments = request.data.get('comments', '')
        approval.save()
        
        # Check if this was the final approval
        remaining_approvals = Approval.objects.filter(
            expense=approval.expense,
            status='PENDING'
        ).count()
        
        if remaining_approvals == 0:
            approval.expense.status = 'APPROVED'
            approval.expense.save()
        
        return Response({'message': 'Approval completed successfully'})

    @action(detail=True, methods=['patch'])
    def reject(self, request, pk=None):
        approval = self.get_object()
        if approval.approver != request.user:
            return Response({'error': 'You can only reject your own approvals'}, status=status.HTTP_403_FORBIDDEN)
        
        if approval.status != 'PENDING':
            return Response({'error': 'Approval is not pending'}, status=status.HTTP_400_BAD_REQUEST)
        
        approval.status = 'REJECTED'
        approval.comments = request.data.get('comments', '')
        approval.save()
        
        # Reject the expense
        approval.expense.status = 'REJECTED'
        approval.expense.save()
        
        # Mark all other pending approvals as rejected
        Approval.objects.filter(
            expense=approval.expense,
            status='PENDING'
        ).update(status='REJECTED', comments='Rejected due to rejection at earlier step')
        
        return Response({'message': 'Approval rejected successfully'})

    @action(detail=False, methods=['get'])
    def my_pending(self, request):
        """Get approvals pending for the current user"""
        user = request.user
        if not user.can_approve_expenses():
            return Response({'error': 'Access denied'}, status=status.HTTP_403_FORBIDDEN)
        
        pending_approvals = Approval.objects.filter(
            approver=user,
            status='PENDING'
        ).select_related('expense', 'expense__employee')
        
        serializer = self.get_serializer(pending_approvals, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def history(self, request):
        """Get approval history for the current user"""
        user = request.user
        expense_id = request.query_params.get('expense_id')
        
        queryset = self.get_queryset()
        if expense_id:
            queryset = queryset.filter(expense_id=expense_id)
        
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)
