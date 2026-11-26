from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    ROLE_CHOICES = [
        ('student', 'Student'),
        ('teacher', 'Teacher'),
        ('technician', 'Lab Technician'),
        ('admin', 'Administrator'),
    ]

    email = models.EmailField(unique=True)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='student')
    department = models.CharField(max_length=120, default='Department of Biotechnology')
    phone = models.CharField(max_length=25, blank=True)
    identifier = models.CharField(max_length=50, blank=True, help_text='Roll number or Employee ID')
    bio = models.TextField(blank=True)
    avatar_url = models.URLField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username']

    def __str__(self):
        return f"{self.get_full_name() or self.email} ({self.role})"


class CoreTeamMember(models.Model):
    name = models.CharField(max_length=120)
    role = models.CharField(max_length=120)
    image_url = models.URLField(blank=True)
    bio = models.TextField(blank=True)
    order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ['order', 'id']

    def __str__(self):
        return f"{self.name} - {self.role}"


class SiteSetting(models.Model):
    college_name = models.CharField(max_length=200, default='Department of Biotechnology')
    department_name = models.CharField(max_length=200, default='AAYVAGAM Digital Laboratory')
    about_text = models.TextField(
        default='AAYVAGAM is an integrated biotechnology digital laboratory and learning management platform connecting students, faculty, and laboratory technicians.'
    )
    contact_email = models.EmailField(default='biotech@college.edu')
    contact_phone = models.CharField(max_length=40, default='+91 44 0000 0000')
    address = models.TextField(default='Biotechnology Block, University Campus')
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.department_name


class AuditLog(models.Model):
    actor = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='audit_logs')
    action = models.CharField(max_length=120)
    target_model = models.CharField(max_length=80)
    target_id = models.CharField(max_length=80, blank=True)
    details = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']


class PasswordResetToken(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='reset_tokens')
    token = models.CharField(max_length=64, unique=True)
    used = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()
