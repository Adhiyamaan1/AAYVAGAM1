from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from .models import User, CoreTeamMember, SiteSetting, AuditLog


class UserSerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id', 'email', 'username', 'first_name', 'last_name', 'full_name',
            'role', 'department', 'phone', 'identifier', 'bio', 'avatar_url',
            'is_active', 'created_at',
        ]
        read_only_fields = ['id', 'role', 'is_active', 'created_at']

    def get_full_name(self, obj):
        return obj.get_full_name() or obj.email


class AdminUserSerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id', 'email', 'username', 'first_name', 'last_name', 'full_name',
            'role', 'department', 'phone', 'identifier', 'bio', 'is_active', 'created_at',
        ]

    def get_full_name(self, obj):
        return obj.get_full_name() or obj.email


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    role = serializers.ChoiceField(choices=['student', 'teacher', 'technician'])

    class Meta:
        model = User
        fields = [
            'email', 'password', 'first_name', 'last_name',
            'role', 'department', 'phone', 'identifier',
        ]

    def validate_password(self, value):
        validate_password(value)
        return value

    def create(self, validated_data):
        email = validated_data['email'].lower().strip()
        base_username = email.split('@')[0]
        username = base_username
        counter = 1
        while User.objects.filter(username=username).exists():
            username = f"{base_username}_{counter}"
            counter += 1
        user = User.objects.create_user(
            username=username,
            email=email,
            password=validated_data['password'],
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', ''),
            role=validated_data['role'],
            department=validated_data.get('department', 'Department of Biotechnology'),
            phone=validated_data.get('phone', ''),
            identifier=validated_data.get('identifier', ''),
        )
        return user


class CoreTeamMemberSerializer(serializers.ModelSerializer):
    class Meta:
        model = CoreTeamMember
        fields = '__all__'


class SiteSettingSerializer(serializers.ModelSerializer):
    class Meta:
        model = SiteSetting
        fields = '__all__'


class AuditLogSerializer(serializers.ModelSerializer):
    actor_email = serializers.CharField(source='actor.email', read_only=True)

    class Meta:
        model = AuditLog
        fields = ['id', 'actor', 'actor_email', 'action', 'target_model', 'target_id', 'details', 'created_at']
