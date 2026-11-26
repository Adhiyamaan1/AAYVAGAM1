from rest_framework import viewsets
from rest_framework.exceptions import ValidationError
from accounts.permissions import IsTeacherOrAdminReadOnly
from .models import Subject, Module, Topic, StudyMaterial, DictionaryTerm, TechniqueAnimation
from .serializers import (
    SubjectSerializer,
    ModuleSerializer,
    TopicSerializer,
    StudyMaterialSerializer,
    DictionaryTermSerializer,
    TechniqueAnimationSerializer,
)


class SubjectViewSet(viewsets.ModelViewSet):
    queryset = Subject.objects.prefetch_related('modules__topics__materials').all()
    serializer_class = SubjectSerializer
    permission_classes = [IsTeacherOrAdminReadOnly]


class ModuleViewSet(viewsets.ModelViewSet):
    queryset = Module.objects.prefetch_related('topics__materials').all()
    serializer_class = ModuleSerializer
    permission_classes = [IsTeacherOrAdminReadOnly]


class TopicViewSet(viewsets.ModelViewSet):
    queryset = Topic.objects.prefetch_related('materials').all()
    serializer_class = TopicSerializer
    permission_classes = [IsTeacherOrAdminReadOnly]

    def get_queryset(self):
        qs = super().get_queryset()
        q = self.request.query_params.get('q')
        subject = self.request.query_params.get('subject')
        if q:
            qs = qs.filter(title__icontains=q) | qs.filter(content__icontains=q)
        if subject:
            qs = qs.filter(module__subject__slug=subject)
        return qs.distinct()


class StudyMaterialViewSet(viewsets.ModelViewSet):
    queryset = StudyMaterial.objects.all()
    serializer_class = StudyMaterialSerializer
    permission_classes = [IsTeacherOrAdminReadOnly]

    def perform_create(self, serializer):
        f = self.request.FILES.get('file')
        if f:
            if f.size > 10 * 1024 * 1024:
                raise ValidationError({'file': 'File size must not exceed 10 MB.'})
            allowed = ('.pdf', '.png', '.jpg', '.jpeg', '.webp', '.mp4')
            if not f.name.lower().endswith(allowed):
                raise ValidationError({'file': f'Unsupported file type. Allowed: {", ".join(allowed)}'})
        serializer.save(uploaded_by=self.request.user)


class DictionaryTermViewSet(viewsets.ModelViewSet):
    queryset = DictionaryTerm.objects.all()
    serializer_class = DictionaryTermSerializer
    permission_classes = [IsTeacherOrAdminReadOnly]

    def get_queryset(self):
        qs = super().get_queryset()
        q = self.request.query_params.get('q')
        cat = self.request.query_params.get('category')
        if q:
            qs = qs.filter(term__icontains=q) | qs.filter(definition_en__icontains=q)
        if cat and cat != 'all':
            qs = qs.filter(category=cat)
        return qs.distinct()


class TechniqueAnimationViewSet(viewsets.ModelViewSet):
    queryset = TechniqueAnimation.objects.all()
    serializer_class = TechniqueAnimationSerializer
    permission_classes = [IsTeacherOrAdminReadOnly]
