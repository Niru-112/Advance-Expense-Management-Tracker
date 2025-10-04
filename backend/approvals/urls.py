from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ApprovalRuleViewSet, ApprovalViewSet

router = DefaultRouter()
router.register(r'rules', ApprovalRuleViewSet, basename='approvalrule')  # specify basename
router.register(r'approvals', ApprovalViewSet, basename='approval')       # specify basename

urlpatterns = [
    path('', include(router.urls)),
]
