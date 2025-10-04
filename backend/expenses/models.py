from django.db import models
from django.contrib.auth import get_user_model
from companies.models import Company

User = get_user_model()


class Expense(models.Model):
    CATEGORY_CHOICES = [
        ('TRAVEL', 'Travel'),
        ('MEALS', 'Meals'),
        ('ACCOMMODATION', 'Accommodation'),
        ('TRANSPORT', 'Transport'),
        ('OFFICE_SUPPLIES', 'Office Supplies'),
        ('ENTERTAINMENT', 'Entertainment'),
        ('TRAINING', 'Training'),
        ('OTHER', 'Other'),
    ]
    
    STATUS_CHOICES = [
        ('DRAFT', 'Draft'),
        ('SUBMITTED', 'Submitted'),
        ('PENDING_APPROVAL', 'Pending Approval'),
        ('APPROVED', 'Approved'),
        ('REJECTED', 'Rejected'),
        ('PAID', 'Paid'),
    ]
    
    PAID_BY_CHOICES = [
        ('CASH', 'Cash'),
        ('CREDIT_CARD', 'Credit Card'),
        ('DEBIT_CARD', 'Debit Card'),
        ('BANK_TRANSFER', 'Bank Transfer'),
        ('OTHER', 'Other'),
    ]

    employee = models.ForeignKey(User, on_delete=models.CASCADE, related_name='expenses')
    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name='expenses')
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    original_currency = models.CharField(max_length=3, default='USD')
    converted_amount = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES)
    description = models.TextField()
    date = models.DateField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='DRAFT')
    paid_by = models.CharField(max_length=20, choices=PAID_BY_CHOICES)
    remark = models.TextField(blank=True)
    file_upload = models.FileField(upload_to='expense_receipts/', null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.employee.full_name} - {self.description} - ${self.amount}"

    def get_approval_workflow(self):
        """Get the approval workflow for this expense"""
        from approvals.models import ApprovalRule
        return ApprovalRule.get_workflow_for_expense(self)

    def get_current_approver(self):
        """Get the current approver for this expense"""
        from approvals.models import Approval
        pending_approval = Approval.objects.filter(
            expense=self,
            status='PENDING'
        ).first()
        return pending_approval.approver if pending_approval else None

    def get_approval_history(self):
        """Get the complete approval history"""
        from approvals.models import Approval
        return Approval.objects.filter(expense=self).order_by('created_at')


class CurrencyConversion(models.Model):
    from_currency = models.CharField(max_length=3)
    to_currency = models.CharField(max_length=3)
    rate = models.DecimalField(max_digits=10, decimal_places=6)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ['from_currency', 'to_currency']
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.from_currency} to {self.to_currency}: {self.rate}"
