import secrets
from datetime import timedelta
from django.contrib.auth import authenticate
from django.utils import timezone
from rest_framework import generics, permissions, status, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from .models import User, CoreTeamMember, SiteSetting, AuditLog, PasswordResetToken
from .permissions import IsAdminUserRole
from .serializers import (
    UserSerializer,
    AdminUserSerializer,
    RegisterSerializer,
    CoreTeamMemberSerializer,
    SiteSettingSerializer,
    AuditLogSerializer,
)
from learning.models import Subject, DictionaryTerm, TechniqueAnimation
from equipment.models import Equipment


def log_audit(actor, action, target_model, target_id='', details=''):
    AuditLog.objects.create(
        actor=actor if actor and actor.is_authenticated else None,
        action=action,
        target_model=target_model,
        target_id=str(target_id),
        details=details,
    )


class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        log_audit(user, 'USER_REGISTERED', 'User', user.id, f'Role: {user.role}')
        return Response({
            'access': str(refresh.access_token),
            'refresh': str(refresh),
            'user': UserSerializer(user).data,
        }, status=status.HTTP_201_CREATED)


class LoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        login_id = (request.data.get('email') or request.data.get('username') or '').strip()
        password = request.data.get('password') or ''
        expected_role = request.data.get('role')

        if not login_id or not password:
            return Response({'detail': 'Username or Email and password are required.'}, status=status.HTTP_400_BAD_REQUEST)

        user = authenticate(request, username=login_id, password=password)
        if not user:
            return Response({'detail': 'Invalid username/email or password.'}, status=status.HTTP_401_UNAUTHORIZED)
        if not user.is_active:
            return Response({'detail': 'This account is inactive. Contact administration.'}, status=status.HTTP_403_FORBIDDEN)
        
        # Role verification
        if expected_role == 'admin' and user.role != 'admin':
            return Response({'detail': 'This account does not have Administrator privileges.'}, status=status.HTTP_403_FORBIDDEN)
        if expected_role and expected_role != 'admin' and user.role != expected_role and user.role != 'admin':
            return Response(
                {'detail': f'This account is registered as {user.role}, not {expected_role}.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        refresh = RefreshToken.for_user(user)
        return Response({
            'access': str(refresh.access_token),
            'refresh': str(refresh),
            'user': UserSerializer(user).data,
        })


class LogoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        return Response({'detail': 'Logged out successfully.'})


class ProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user


class PasswordResetRequestView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        email = (request.data.get('email') or '').lower().strip()
        user = User.objects.filter(email=email).first()
        if user:
            token = secrets.token_urlsafe(32)
            PasswordResetToken.objects.create(
                user=user,
                token=token,
                expires_at=timezone.now() + timedelta(hours=1),
            )
            return Response({
                'detail': 'Password reset token generated. In production this is emailed; use the token below in demo mode.',
                'reset_token': token,
            })
        return Response({
            'detail': 'If an account exists for that email, a password reset link has been issued.'
        })


class PasswordResetConfirmView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        token = request.data.get('token') or ''
        new_password = request.data.get('new_password') or ''
        if len(new_password) < 8:
            return Response({'detail': 'Password must be at least 8 characters.'}, status=status.HTTP_400_BAD_REQUEST)
        record = PasswordResetToken.objects.filter(token=token, used=False, expires_at__gt=timezone.now()).first()
        if not record:
            return Response({'detail': 'Invalid or expired reset token.'}, status=status.HTTP_400_BAD_REQUEST)
        record.user.set_password(new_password)
        record.user.save()
        record.used = True
        record.save()
        log_audit(record.user, 'PASSWORD_RESET', 'User', record.user.id)
        return Response({'detail': 'Password updated successfully.'})


class PublicHomepageView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        settings_obj = SiteSetting.objects.first()
        team = CoreTeamMember.objects.filter(is_active=True)
        return Response({
            'site': SiteSettingSerializer(settings_obj).data if settings_obj else None,
            'team': CoreTeamMemberSerializer(team, many=True).data,
            'stats': {
                'subjects': Subject.objects.count(),
                'equipment': Equipment.objects.count(),
                'dictionary_terms': DictionaryTerm.objects.count(),
                'techniques': TechniqueAnimation.objects.count(),
            },
        })


class AdminUserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all().order_by('-created_at')
    serializer_class = AdminUserSerializer
    permission_classes = [IsAdminUserRole]

    def perform_update(self, serializer):
        user = serializer.save()
        log_audit(self.request.user, 'USER_UPDATED', 'User', user.id, f'Role={user.role}, Active={user.is_active}')

    def perform_destroy(self, instance):
        uid = instance.id
        email = instance.email
        instance.delete()
        log_audit(self.request.user, 'USER_DELETED', 'User', uid, email)


class AdminTeamViewSet(viewsets.ModelViewSet):
    queryset = CoreTeamMember.objects.all()
    serializer_class = CoreTeamMemberSerializer
    permission_classes = [IsAdminUserRole]

    def perform_create(self, serializer):
        obj = serializer.save()
        log_audit(self.request.user, 'TEAM_ADDED', 'CoreTeamMember', obj.id, obj.name)

    def perform_update(self, serializer):
        obj = serializer.save()
        log_audit(self.request.user, 'TEAM_UPDATED', 'CoreTeamMember', obj.id, obj.name)


class AdminSiteSettingView(generics.RetrieveUpdateAPIView):
    serializer_class = SiteSettingSerializer
    permission_classes = [IsAdminUserRole]

    def get_object(self):
        obj, _ = SiteSetting.objects.get_or_create(id=1)
        return obj

    def perform_update(self, serializer):
        obj = serializer.save()
        log_audit(self.request.user, 'SITE_SETTING_UPDATED', 'SiteSetting', obj.id)


class AdminAuditLogView(generics.ListAPIView):
    queryset = AuditLog.objects.all()[:100]
    serializer_class = AuditLogSerializer
    permission_classes = [IsAdminUserRole]


class AdminSystemStatsView(APIView):
    permission_classes = [IsAdminUserRole]

    def get(self, request):
        return Response({
            'users_by_role': {
                'student': User.objects.filter(role='student').count(),
                'teacher': User.objects.filter(role='teacher').count(),
                'technician': User.objects.filter(role='technician').count(),
                'admin': User.objects.filter(role='admin').count(),
            },
            'subjects': Subject.objects.count(),
            'equipment': Equipment.objects.count(),
            'dictionary_terms': DictionaryTerm.objects.count(),
            'techniques': TechniqueAnimation.objects.count(),
        })
