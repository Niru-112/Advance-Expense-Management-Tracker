from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from .views import SignupView, LoginView, UserViewSet

urlpatterns = [
    path('signup/', SignupView.as_view(), name='signup'),
    path('login/', LoginView.as_view(), name='login'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('users/', UserViewSet.as_view({'get': 'list', 'post': 'create'}), name='user-list'),
    path('users/me/', UserViewSet.as_view({'get': 'me'}), name='user-me'),
    path('users/subordinates/', UserViewSet.as_view({'get': 'subordinates'}), name='user-subordinates'),
    path('users/<int:pk>/', UserViewSet.as_view({'get': 'retrieve', 'put': 'update', 'patch': 'partial_update', 'delete': 'destroy'}), name='user-detail'),
    path('users/<int:pk>/assign-role/', UserViewSet.as_view({'patch': 'assign_role'}), name='user-assign-role'),
    path('users/<int:pk>/assign-manager/', UserViewSet.as_view({'patch': 'assign_manager'}), name='user-assign-manager'),
]
