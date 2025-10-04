from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from companies.models import Company
from expenses.models import Expense
from approvals.models import ApprovalRule
import random
from datetime import datetime, timedelta

User = get_user_model()


class Command(BaseCommand):
    help = 'Create demo data for testing'

    def handle(self, *args, **options):
        self.stdout.write('Creating demo data...')

        # Create demo company
        company, created = Company.objects.get_or_create(
            name='Demo Company',
            defaults={
                'country': 'United States',
                'currency': 'USD'
            }
        )

        if created:
            self.stdout.write(f'Created company: {company.name}')

        # Create admin user
        admin_user, created = User.objects.get_or_create(
            email='admin@demo.com',
            defaults={
                'username': 'admin@demo.com',
                'first_name': 'Admin',
                'last_name': 'User',
                'company': company,
                'role': 'ADMIN',
                'is_staff': True,
                'is_superuser': True
            }
        )

        if created:
            admin_user.set_password('admin123')
            admin_user.save()
            self.stdout.write(f'Created admin user: {admin_user.email}')

        # Create manager users
        managers = []
        for i in range(2):
            manager, created = User.objects.get_or_create(
                email=f'manager{i+1}@demo.com',
                defaults={
                    'username': f'manager{i+1}@demo.com',
                    'first_name': f'Manager{i+1}',
                    'last_name': 'User',
                    'company': company,
                    'role': 'MANAGER'
                }
            )
            if created:
                manager.set_password('manager123')
                manager.save()
                managers.append(manager)
                self.stdout.write(f'Created manager: {manager.email}')

        # Create employee users
        employees = []
        for i in range(5):
            employee, created = User.objects.get_or_create(
                email=f'employee{i+1}@demo.com',
                defaults={
                    'username': f'employee{i+1}@demo.com',
                    'first_name': f'Employee{i+1}',
                    'last_name': 'User',
                    'company': company,
                    'role': 'EMPLOYEE',
                    'manager': random.choice(managers) if managers else None
                }
            )
            if created:
                employee.set_password('employee123')
                employee.save()
                employees.append(employee)
                self.stdout.write(f'Created employee: {employee.email}')

        # Create approval rule
        approval_rule, created = ApprovalRule.objects.get_or_create(
            name='Default Approval Rule',
            company=company,
            defaults={
                'rule_type': 'SEQUENCE',
                'is_active': True
            }
        )

        if created:
            self.stdout.write(f'Created approval rule: {approval_rule.name}')

        # Create demo expenses
        categories = ['TRAVEL', 'MEALS', 'ACCOMMODATION', 'TRANSPORT', 'OFFICE_SUPPLIES', 'ENTERTAINMENT']
        statuses = ['DRAFT', 'SUBMITTED', 'PENDING_APPROVAL', 'APPROVED', 'REJECTED']
        paid_by_options = ['CASH', 'CREDIT_CARD', 'DEBIT_CARD', 'BANK_TRANSFER']

        for i in range(20):
            expense = Expense.objects.create(
                employee=random.choice(employees),
                company=company,
                amount=round(random.uniform(10, 500), 2),
                original_currency='USD',
                category=random.choice(categories),
                description=f'Demo expense {i+1}',
                date=datetime.now().date() - timedelta(days=random.randint(0, 30)),
                status=random.choice(statuses),
                paid_by=random.choice(paid_by_options),
                remark=f'Demo remark for expense {i+1}'
            )
            self.stdout.write(f'Created expense: {expense.description}')

        self.stdout.write(
            self.style.SUCCESS('Demo data created successfully!')
        )
        self.stdout.write('\nDemo accounts:')
        self.stdout.write('Admin: admin@demo.com / admin123')
        self.stdout.write('Manager: manager1@demo.com / manager123')
        self.stdout.write('Employee: employee1@demo.com / employee123')
