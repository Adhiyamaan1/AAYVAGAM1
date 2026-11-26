from django.urls import include, path
from rest_framework.routers import DefaultRouter
from .views import (
    SubjectViewSet,
    ModuleViewSet,
    TopicViewSet,
    StudyMaterialViewSet,
    DictionaryTermViewSet,
    TechniqueAnimationViewSet,
)

router = DefaultRouter()
router.register('subjects', SubjectViewSet)
router.register('modules', ModuleViewSet)
router.register('topics', TopicViewSet)
router.register('materials', StudyMaterialViewSet)
router.register('dictionary', DictionaryTermViewSet)
router.register('techniques', TechniqueAnimationViewSet)

urlpatterns = [path('', include(router.urls))]
