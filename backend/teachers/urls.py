from django.urls import include, path
from rest_framework.routers import DefaultRouter
from .views import (
    ClassroomViewSet,
    ExperimentAssignmentViewSet,
    ExperimentSubmissionViewSet,
    ProtocolViewSet,
    SharedProtocolView,
)

router = DefaultRouter()
router.register('classes', ClassroomViewSet, basename='classes')
router.register('assignments', ExperimentAssignmentViewSet, basename='assignments')
router.register('submissions', ExperimentSubmissionViewSet, basename='submissions')
router.register('protocols', ProtocolViewSet, basename='protocols')

urlpatterns = [
    path('protocols/shared/<uuid:token>/', SharedProtocolView.as_view()),
    path('', include(router.urls)),
]
