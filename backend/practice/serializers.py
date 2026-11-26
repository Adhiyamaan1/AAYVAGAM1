from rest_framework import serializers
from .models import VivaQuestion, ExperimentPractice, Quiz, QuizQuestion, QuizAttempt


class VivaQuestionSerializer(serializers.ModelSerializer):
    subject_name = serializers.CharField(source='subject.name', read_only=True)

    class Meta:
        model = VivaQuestion
        fields = '__all__'
        read_only_fields = ['created_by']


class ExperimentPracticeSerializer(serializers.ModelSerializer):
    subject_name = serializers.CharField(source='subject.name', read_only=True)

    class Meta:
        model = ExperimentPractice
        fields = '__all__'


class QuizQuestionSerializer(serializers.ModelSerializer):
    class Meta:
        model = QuizQuestion
        fields = ['id', 'quiz', 'question_text', 'options', 'correct_index', 'explanation']


class QuizSerializer(serializers.ModelSerializer):
    subject_name = serializers.CharField(source='subject.name', read_only=True)
    questions = QuizQuestionSerializer(many=True, read_only=True)

    class Meta:
        model = Quiz
        fields = ['id', 'subject', 'subject_name', 'title', 'description', 'time_limit_minutes', 'is_active', 'questions', 'created_at']
        read_only_fields = ['created_by', 'created_at']


class QuizAttemptSerializer(serializers.ModelSerializer):
    quiz_title = serializers.CharField(source='quiz.title', read_only=True)

    class Meta:
        model = QuizAttempt
        fields = '__all__'
        read_only_fields = ['student', 'score', 'total_questions', 'completed_at']
