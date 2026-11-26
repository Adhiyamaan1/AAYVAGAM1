import uuid
from django.conf import settings
from django.db import models
from learning.models import Subject


def generate_class_code():
    return uuid.uuid4().hex[:8].upper()


class Classroom(models.Model):
    name = models.CharField(max_length=180)
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE, related_name='classrooms')
    description = models.TextField(blank=True)
    academic_year = models.CharField(max_length=30, default='2026-2027')
    schedule = models.CharField(max_length=120, blank=True)
    class_code = models.CharField(max_length=12, unique=True, default=generate_class_code)
    teacher = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='taught_classes')
    teacher_email = models.EmailField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.name} ({self.class_code})"


class ClassEnrollment(models.Model):
    classroom = models.ForeignKey(Classroom, on_delete=models.CASCADE, related_name='enrollments')
    student = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='enrollments')
    enrolled_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('classroom', 'student')


class ExperimentAssignment(models.Model):
    classroom = models.ForeignKey(Classroom, on_delete=models.CASCADE, related_name='assignments')
    title = models.CharField(max_length=200)
    instructions = models.TextField()
    deadline = models.DateTimeField()
    reference_file = models.FileField(upload_to='assignments/', blank=True, null=True)
    reference_url = models.URLField(blank=True)
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['deadline']


class ExperimentSubmission(models.Model):
    STATUS_CHOICES = [
        ('submitted', 'Submitted'),
        ('reviewed', 'Reviewed'),
        ('graded', 'Graded'),
    ]
    assignment = models.ForeignKey(ExperimentAssignment, on_delete=models.CASCADE, related_name='submissions')
    student = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='submissions')
    report_text = models.TextField()
    submission_file = models.FileField(upload_to='submissions/', blank=True, null=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='submitted')
    grade = models.CharField(max_length=20, blank=True)
    feedback = models.TextField(blank=True)
    submitted_at = models.DateTimeField(auto_now_add=True)
    graded_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        unique_together = ('assignment', 'student')
        ordering = ['-submitted_at']


class Protocol(models.Model):
    title = models.CharField(max_length=200)
    classroom = models.ForeignKey(Classroom, on_delete=models.CASCADE, null=True, blank=True, related_name='protocols')
    base_protocol = models.ForeignKey('self', on_delete=models.SET_NULL, null=True, blank=True)
    version = models.CharField(max_length=20, default='1.0')
    objectives = models.TextField(blank=True)
    materials = models.JSONField(default=list)
    steps = models.JSONField(default=list)
    safety_notes = models.TextField(blank=True)
    share_token = models.UUIDField(default=uuid.uuid4, unique=True)
    is_shared = models.BooleanField(default=False)
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-updated_at']
