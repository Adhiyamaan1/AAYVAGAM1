from django.conf import settings
from django.db import models
from learning.models import Subject


class VivaQuestion(models.Model):
    DIFFICULTY = [
        ('easy', 'Easy'),
        ('medium', 'Medium'),
        ('hard', 'Hard'),
    ]
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE, related_name='viva_questions')
    question = models.TextField()
    answer = models.TextField()
    difficulty = models.CharField(max_length=15, choices=DIFFICULTY, default='medium')
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)

    class Meta:
        ordering = ['subject', 'difficulty', 'id']


class ExperimentPractice(models.Model):
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE, related_name='experiment_practices')
    title = models.CharField(max_length=200)
    introduction = models.TextField()
    objectives = models.JSONField(default=list)
    required_equipment = models.JSONField(default=list)
    procedure = models.JSONField(default=list)
    observations = models.TextField()
    expected_results = models.TextField()
    practice_exercises = models.JSONField(default=list)

    class Meta:
        ordering = ['subject', 'id']


class Quiz(models.Model):
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE, related_name='quizzes')
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    time_limit_minutes = models.PositiveIntegerField(default=10)
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)


class QuizQuestion(models.Model):
    quiz = models.ForeignKey(Quiz, on_delete=models.CASCADE, related_name='questions')
    question_text = models.TextField()
    options = models.JSONField(default=list)
    correct_index = models.PositiveIntegerField(default=0)
    explanation = models.TextField(blank=True)


class QuizAttempt(models.Model):
    quiz = models.ForeignKey(Quiz, on_delete=models.CASCADE, related_name='attempts')
    student = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='quiz_attempts')
    score = models.PositiveIntegerField()
    total_questions = models.PositiveIntegerField()
    answers = models.JSONField(default=dict)
    time_taken_seconds = models.PositiveIntegerField(default=0)
    completed_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-completed_at']
