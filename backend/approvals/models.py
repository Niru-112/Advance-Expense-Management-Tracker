from django.db import models
from django.contrib.auth import get_user_model
from companies.models import Company

User = get_user_model()


class ApprovalRule(models.Model):
    RULE_TYPE_CHOICES = [
        ('SEQUENCE', 'Sequential Approval'),
        ('PERCENTAGE', 'Percentage-based Approval'),
        ('SPECIFIC', 'Specific Approver'),
        ('HYBRID', 'Hybrid Rule'),
    ]
    
    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name='approval_rules')
    name = models.CharField(max_length=255)
    rule_type = models.CharField(max_length=20, choices=RULE_TYPE_CHOICES)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.name} ({self.company.name})"

    @classmethod
    def get_workflow_for_expense(cls, expense):
        """Get the appropriate approval workflow for an expense"""
        # For now, return the first active rule for the company
        # In a more complex system, you'd have logic to determine which rule applies
        return cls.objects.filter(
            company=expense.company,
            is_active=True
        ).first()

    def create_approvals_for_expense(self, expense):
        """Create approval steps for an expense based on this rule"""
        if self.rule_type == 'SEQUENCE':
            self._create_sequence_approvals(expense)
        elif self.rule_type == 'PERCENTAGE':
            self._create_percentage_approvals(expense)
        elif self.rule_type == 'SPECIFIC':
            self._create_specific_approvals(expense)
        elif self.rule_type == 'HYBRID':
            self._create_hybrid_approvals(expense)

    def _create_sequence_approvals(self, expense):
        """Create sequential approvals based on manager hierarchy"""
        # Get the employee's manager chain
        current_user = expense.employee
        step = 1
        
        while current_user.manager and current_user.manager.can_approve_expenses():
            Approval.objects.create(
                expense=expense,
                approver=current_user.manager,
                step=step,
                status='PENDING'
            )
            current_user = current_user.manager
            step += 1

    def _create_percentage_approvals(self, expense):
        """Create approvals based on amount percentage thresholds"""
        # This would need additional configuration for percentage thresholds
        # For now, create a simple approval for amounts over $100
        if expense.amount > 100:
            # Find managers who can approve high amounts
            managers = User.objects.filter(
                company=expense.company,
                role__in=['ADMIN', 'MANAGER']
            ).order_by('role')
            
            for i, manager in enumerate(managers, 1):
                Approval.objects.create(
                    expense=expense,
                    approver=manager,
                    step=i,
                    status='PENDING'
                )

    def _create_specific_approvals(self, expense):
        """Create approvals for specific approvers defined in rule steps"""
        # This would need additional configuration for specific approvers
        # For now, create approval for the employee's manager
        if expense.employee.manager and expense.employee.manager.can_approve_expenses():
            Approval.objects.create(
                expense=expense,
                approver=expense.employee.manager,
                step=1,
                status='PENDING'
            )

    def _create_hybrid_approvals(self, expense):
        """Create approvals using hybrid logic"""
        # Combine different approval strategies
        # For now, use sequence as fallback
        self._create_sequence_approvals(expense)


class Approval(models.Model):
    STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('APPROVED', 'Approved'),
        ('REJECTED', 'Rejected'),
    ]
    
    expense = models.ForeignKey('expenses.Expense', on_delete=models.CASCADE, related_name='approvals')
    approver = models.ForeignKey(User, on_delete=models.CASCADE, related_name='approvals')
    step = models.PositiveIntegerField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='PENDING')
    comments = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ['expense', 'approver', 'step']
        ordering = ['step', 'created_at']

    def __str__(self):
        return f"{self.expense} - {self.approver.full_name} (Step {self.step})"


class ApprovalRuleStep(models.Model):
    """Configuration for approval rule steps"""
    rule = models.ForeignKey(ApprovalRule, on_delete=models.CASCADE, related_name='steps')
    step_number = models.PositiveIntegerField()
    approver = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    amount_threshold = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    percentage_threshold = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    is_required = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['step_number']

    def __str__(self):
        return f"{self.rule.name} - Step {self.step_number}"
