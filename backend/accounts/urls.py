from django.urls import include, path
from rest_framework.routers import DefaultRouter
from .views import (
    RegisterView,
    LoginView,
    LogoutView,
    ProfileView,
    PasswordResetRequestView,
    PasswordResetConfirmView,
    PublicHomepageView,
    AdminUserViewSet,
    AdminTeamViewSet,
    AdminSiteSettingView,
    AdminAuditLogView,
    AdminSystemStatsView,
)

router = DefaultRouter()
router.register('admin/users', AdminUserViewSet, basename='admin-users')
router.register('admin/team', AdminTeamViewSet, basename='admin-team')

urlpatterns = [
    path('auth/register/', RegisterView.as_view()),
    path('auth/login/', LoginView.as_view()),
    path('auth/logout/', LogoutView.as_view()),
    path('auth/profile/', ProfileView.as_view()),
    path('auth/password-reset/', PasswordResetRequestView.as_view()),
    path('auth/password-reset/confirm/', PasswordResetConfirmView.as_view()),
    path('public/homepage/', PublicHomepageView.as_view()),
    path('admin/site-settings/', AdminSiteSettingView.as_view()),
    path('admin/audit-logs/', AdminAuditLogView.as_view()),
    path('admin/stats/', AdminSystemStatsView.as_view()),
    path('', include(router.urls)),
]
