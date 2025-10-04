from django.contrib import admin
from .models import Company


@admin.register(Company)
class CompanyAdmin(admin.ModelAdmin):
    list_display = ['name', 'country', 'currency', 'created_at']
    list_filter = ['country', 'currency']
    search_fields = ['name', 'country']
