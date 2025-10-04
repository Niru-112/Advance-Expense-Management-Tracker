from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ExpenseViewSet, CurrencyConversionView, OCRView

router = DefaultRouter()
# Add basename because ExpenseViewSet does not have a static queryset
router.register(r'', ExpenseViewSet, basename='expense')

urlpatterns = [
    path('', include(router.urls)),
    path('currency-conversion/', CurrencyConversionView.as_view(), name='currency-conversion'),
    path('ocr/', OCRView.as_view(), name='ocr'),
]
