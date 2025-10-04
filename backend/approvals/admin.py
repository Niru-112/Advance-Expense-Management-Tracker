from django.contrib import admin
from .models import ApprovalRule, Approval, ApprovalRuleStep


@admin.register(ApprovalRule)
class ApprovalRuleAdmin(admin.ModelAdmin):
    list_display = ['name', 'company', 'rule_type', 'is_active', 'created_at']
    list_filter = ['rule_type', 'is_active', 'company']
    search_fields = ['name', 'company__name']


@admin.register(ApprovalRuleStep)
class ApprovalRuleStepAdmin(admin.ModelAdmin):
    list_display = ['rule', 'step_number', 'approver', 'amount_threshold', 'is_required']
    list_filter = ['rule', 'is_required']
    search_fields = ['rule__name', 'approver__first_name', 'approver__last_name']


@admin.register(Approval)
class ApprovalAdmin(admin.ModelAdmin):
    list_display = ['expense', 'approver', 'step', 'status', 'created_at']
    list_filter = ['status', 'step', 'created_at']
    search_fields = ['expense__description', 'approver__first_name', 'approver__last_name']
    readonly_fields = ['created_at', 'updated_at']
