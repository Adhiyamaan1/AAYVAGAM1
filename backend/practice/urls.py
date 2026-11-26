from django.urls import include, path
from rest_framework.routers import DefaultRouter
from .views import (
    VivaQuestionViewSet,
    ExperimentPracticeViewSet,
    QuizViewSet,
    QuizQuestionViewSet,
    QuizAttemptViewSet,
)

router = DefaultRouter()
router.register('viva', VivaQuestionViewSet)
router.register('experiments', ExperimentPracticeViewSet)
router.register('quizzes', QuizViewSet)
router.register('quiz-questions', QuizQuestionViewSet)
router.register('attempts', QuizAttemptViewSet, basename='quiz-attempts')

urlpatterns = [path('', include(router.urls))]
