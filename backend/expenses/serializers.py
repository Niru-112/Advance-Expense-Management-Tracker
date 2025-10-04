from rest_framework import serializers
from .models import Expense, CurrencyConversion
from users.serializers import UserListSerializer


class ExpenseSerializer(serializers.ModelSerializer):
    employee_name = serializers.CharField(source='employee.full_name', read_only=True)
    employee_email = serializers.CharField(source='employee.email', read_only=True)
    current_approver = serializers.SerializerMethodField()
    approval_history = serializers.SerializerMethodField()

    class Meta:
        model = Expense
        fields = [
            'id', 'employee', 'employee_name', 'employee_email', 'company',
            'amount', 'original_currency', 'converted_amount', 'category',
            'description', 'date', 'status', 'paid_by', 'remark',
            'file_upload', 'created_at', 'updated_at', 'current_approver',
            'approval_history'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'employee_name', 'employee_email']

    def get_current_approver(self, obj):
        approver = obj.get_current_approver()
        if approver:
            return {
                'id': approver.id,
                'name': approver.full_name,
                'email': approver.email
            }
        return None

    def get_approval_history(self, obj):
        history = obj.get_approval_history()
        return [
            {
                'id': approval.id,
                'approver': {
                    'id': approval.approver.id,
                    'name': approval.approver.full_name,
                    'email': approval.approver.email
                },
                'step': approval.step,
                'status': approval.status,
                'comments': approval.comments,
                'created_at': approval.created_at
            }
            for approval in history
        ]

    def create(self, validated_data):
        # Set the employee to the current user
        validated_data['employee'] = self.context['request'].user
        validated_data['company'] = self.context['request'].user.company
        
        # Convert currency if needed
        if validated_data.get('original_currency') != validated_data['company'].currency:
            converted_amount = self.convert_currency(
                validated_data['amount'],
                validated_data['original_currency'],
                validated_data['company'].currency
            )
            validated_data['converted_amount'] = converted_amount
        
        return super().create(validated_data)

    def convert_currency(self, amount, from_currency, to_currency):
        """Convert currency using external API"""
        try:
            import requests
            response = requests.get(f'https://api.exchangerate-api.com/v4/latest/{from_currency}')
            if response.status_code == 200:
                rates = response.json()['rates']
                rate = rates.get(to_currency, 1)
                return amount * rate
        except Exception:
            pass
        return amount


class ExpenseListSerializer(serializers.ModelSerializer):
    employee_name = serializers.CharField(source='employee.full_name', read_only=True)
    employee_email = serializers.CharField(source='employee.email', read_only=True)
    current_approver = serializers.SerializerMethodField()

    class Meta:
        model = Expense
        fields = [
            'id', 'employee', 'employee_name', 'employee_email',
            'amount', 'original_currency', 'converted_amount', 'category',
            'description', 'date', 'status', 'paid_by', 'created_at',
            'current_approver'
        ]

    def get_current_approver(self, obj):
        approver = obj.get_current_approver()
        if approver:
            return {
                'id': approver.id,
                'name': approver.full_name,
                'email': approver.email
            }
        return None


class CurrencyConversionSerializer(serializers.ModelSerializer):
    class Meta:
        model = CurrencyConversion
        fields = ['from_currency', 'to_currency', 'rate', 'created_at']
        read_only_fields = ['created_at']


class OCRResultSerializer(serializers.Serializer):
    amount = serializers.DecimalField(max_digits=10, decimal_places=2, required=False)
    description = serializers.CharField(required=False)
    date = serializers.DateField(required=False)
    category = serializers.CharField(required=False)
    merchant = serializers.CharField(required=False)
