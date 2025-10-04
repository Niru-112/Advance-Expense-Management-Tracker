from rest_framework import serializers
from .models import ApprovalRule, Approval, ApprovalRuleStep
from users.serializers import UserListSerializer


class ApprovalRuleStepSerializer(serializers.ModelSerializer):
    approver_name = serializers.CharField(source='approver.full_name', read_only=True)

    class Meta:
        model = ApprovalRuleStep
        fields = [
            'id', 'step_number', 'approver', 'approver_name',
            'amount_threshold', 'percentage_threshold', 'is_required'
        ]


class ApprovalRuleSerializer(serializers.ModelSerializer):
    steps = ApprovalRuleStepSerializer(many=True, read_only=True)

    class Meta:
        model = ApprovalRule
        fields = [
            'id', 'name', 'rule_type', 'is_active',
            'created_at', 'updated_at', 'steps'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class ApprovalSerializer(serializers.ModelSerializer):
    approver_name = serializers.CharField(source='approver.full_name', read_only=True)
    approver_email = serializers.CharField(source='approver.email', read_only=True)
    expense_description = serializers.CharField(source='expense.description', read_only=True)
    expense_amount = serializers.DecimalField(source='expense.amount', max_digits=10, decimal_places=2, read_only=True)

    class Meta:
        model = Approval
        fields = [
            'id', 'expense', 'expense_description', 'expense_amount',
            'approver', 'approver_name', 'approver_email',
            'step', 'status', 'comments', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class ApprovalUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Approval
        fields = ['status', 'comments']

    def update(self, instance, validated_data):
        # Only allow status changes from PENDING
        if instance.status != 'PENDING':
            raise serializers.ValidationError('Only pending approvals can be updated')
        
        return super().update(instance, validated_data)
