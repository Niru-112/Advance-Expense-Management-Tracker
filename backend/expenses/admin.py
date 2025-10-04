from django.contrib import admin
from .models import Expense, CurrencyConversion


@admin.register(Expense)
class ExpenseAdmin(admin.ModelAdmin):
    list_display = ['employee', 'description', 'amount', 'original_currency', 'category', 'status', 'date', 'created_at']
    list_filter = ['status', 'category', 'paid_by', 'original_currency', 'date']
    search_fields = ['employee__first_name', 'employee__last_name', 'description']
    readonly_fields = ['created_at', 'updated_at']
    raw_id_fields = ['employee', 'company']


@admin.register(CurrencyConversion)
class CurrencyConversionAdmin(admin.ModelAdmin):
    list_display = ['from_currency', 'to_currency', 'rate', 'created_at']
    list_filter = ['from_currency', 'to_currency', 'created_at']
    readonly_fields = ['created_at']
