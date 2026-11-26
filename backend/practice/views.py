from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from accounts.permissions import IsTeacherOrAdminReadOnly
from .models import VivaQuestion, ExperimentPractice, Quiz, QuizQuestion, QuizAttempt
from .serializers import (
    VivaQuestionSerializer,
    ExperimentPracticeSerializer,
    QuizSerializer,
    QuizQuestionSerializer,
    QuizAttemptSerializer,
)


class VivaQuestionViewSet(viewsets.ModelViewSet):
    queryset = VivaQuestion.objects.select_related('subject').all()
    serializer_class = VivaQuestionSerializer
    permission_classes = [IsTeacherOrAdminReadOnly]

    def get_queryset(self):
        qs = super().get_queryset()
        q = self.request.query_params.get('q')
        subject = self.request.query_params.get('subject')
        diff = self.request.query_params.get('difficulty')
        if q:
            qs = qs.filter(question__icontains=q) | qs.filter(answer__icontains=q)
        if subject and subject != 'all':
            qs = qs.filter(subject__slug=subject)
        if diff and diff != 'all':
            qs = qs.filter(difficulty=diff)
        return qs.distinct()

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class ExperimentPracticeViewSet(viewsets.ModelViewSet):
    queryset = ExperimentPractice.objects.select_related('subject').all()
    serializer_class = ExperimentPracticeSerializer
    permission_classes = [IsTeacherOrAdminReadOnly]


class QuizViewSet(viewsets.ModelViewSet):
    queryset = Quiz.objects.select_related('subject').prefetch_related('questions').all()
    serializer_class = QuizSerializer
    permission_classes = [IsTeacherOrAdminReadOnly]

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def submit(self, request, pk=None):
        quiz = self.get_object()
        answers = request.data.get('answers', {})
        time_taken = int(request.data.get('time_taken_seconds', 0))
        questions = list(quiz.questions.all())
        score = 0
        details = []
        for q in questions:
            chosen = answers.get(str(q.id))
            is_correct = chosen is not None and int(chosen) == q.correct_index
            if is_correct:
                score += 1
            details.append({
                'question_id': q.id,
                'chosen': chosen,
                'correct_index': q.correct_index,
                'is_correct': is_correct,
                'explanation': q.explanation,
            })
        attempt = QuizAttempt.objects.create(
            quiz=quiz,
            student=request.user,
            score=score,
            total_questions=len(questions),
            answers=answers,
            time_taken_seconds=time_taken,
        )
        return Response({
            'attempt': QuizAttemptSerializer(attempt).data,
            'details': details,
        }, status=status.HTTP_201_CREATED)


class QuizQuestionViewSet(viewsets.ModelViewSet):
    queryset = QuizQuestion.objects.all()
    serializer_class = QuizQuestionSerializer
    permission_classes = [IsTeacherOrAdminReadOnly]


class QuizAttemptViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = QuizAttemptSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if self.request.user.role in ('teacher', 'admin'):
            return QuizAttempt.objects.select_related('quiz').all()
        return QuizAttempt.objects.select_related('quiz').filter(student=self.request.user)
