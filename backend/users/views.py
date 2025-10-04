from rest_framework import status, generics, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate
from .models import User
from .serializers import UserSerializer, LoginSerializer, SignupSerializer, UserListSerializer
from companies.models import Company


class SignupView(generics.CreateAPIView):
    permission_classes = [AllowAny]
    serializer_class = SignupSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        
        # Generate JWT tokens
        refresh = RefreshToken.for_user(user)
        return Response({
            'user': UserSerializer(user).data,
            'tokens': {
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            }
        }, status=status.HTTP_201_CREATED)


class LoginView(generics.GenericAPIView):
    permission_classes = [AllowAny]
    serializer_class = LoginSerializer

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']
        
        # Generate JWT tokens
        refresh = RefreshToken.for_user(user)
        return Response({
            'user': UserSerializer(user).data,
            'tokens': {
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            }
        })


class UserViewSet(viewsets.ModelViewSet):
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.is_admin():
            return User.objects.filter(company=user.company)
        elif user.is_manager():
            return User.objects.filter(
                company=user.company,
                manager=user
            ) | User.objects.filter(id=user.id)
        else:
            return User.objects.filter(id=user.id)

    def get_serializer_class(self):
        if self.action == 'list':
            return UserListSerializer
        return UserSerializer

    @action(detail=True, methods=['patch'])
    def assign_role(self, request, pk=None):
        user = self.get_object()
        new_role = request.data.get('role')
        
        if not new_role or new_role not in ['ADMIN', 'MANAGER', 'EMPLOYEE']:
            return Response({'error': 'Invalid role'}, status=status.HTTP_400_BAD_REQUEST)
        
        if not request.user.is_admin():
            return Response({'error': 'Only admins can assign roles'}, status=status.HTTP_403_FORBIDDEN)
        
        user.role = new_role
        user.save()
        
        return Response({'message': 'Role updated successfully'})

    @action(detail=True, methods=['patch'])
    def assign_manager(self, request, pk=None):
        user = self.get_object()
        manager_id = request.data.get('manager_id')
        
        if not request.user.is_admin():
            return Response({'error': 'Only admins can assign managers'}, status=status.HTTP_403_FORBIDDEN)
        
        if manager_id:
            try:
                manager = User.objects.get(id=manager_id, company=user.company)
                if not manager.can_approve_expenses():
                    return Response({'error': 'Manager must be ADMIN or MANAGER role'}, status=status.HTTP_400_BAD_REQUEST)
                user.manager = manager
            except User.DoesNotExist:
                return Response({'error': 'Manager not found'}, status=status.HTTP_400_BAD_REQUEST)
        else:
            user.manager = None
        
        user.save()
        
        return Response({'message': 'Manager assigned successfully'})

    @action(detail=False, methods=['get'])
    def me(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def subordinates(self, request):
        if not request.user.can_approve_expenses():
            return Response({'error': 'Access denied'}, status=status.HTTP_403_FORBIDDEN)
        
        subordinates = User.objects.filter(manager=request.user)
        serializer = UserListSerializer(subordinates, many=True)
        return Response(serializer.data)
