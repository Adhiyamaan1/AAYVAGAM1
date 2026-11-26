from django.utils import timezone
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response
from rest_framework.views import APIView
from accounts.permissions import IsTeacher, IsTeacherOrAdminReadOnly
from .models import Classroom, ClassEnrollment, ExperimentAssignment, ExperimentSubmission, Protocol
from .serializers import (
    ClassroomSerializer,
    ClassEnrollmentSerializer,
    ExperimentAssignmentSerializer,
    ExperimentSubmissionSerializer,
    ProtocolSerializer,
)


class ClassroomViewSet(viewsets.ModelViewSet):
    serializer_class = ClassroomSerializer
    permission_classes = [IsTeacherOrAdminReadOnly]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return Classroom.objects.select_related('subject', 'teacher').all()
        if user.role == 'teacher':
            return Classroom.objects.select_related('subject', 'teacher').filter(teacher=user)
        return Classroom.objects.select_related('subject', 'teacher').filter(enrollments__student=user)

    def perform_create(self, serializer):
        email = self.request.data.get('teacher_email') or self.request.user.email
        serializer.save(teacher=self.request.user, teacher_email=email)

    @action(detail=False, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def join(self, request):
        code = (request.data.get('class_code') or '').strip().upper()
        classroom = Classroom.objects.filter(class_code=code).first()
        if not classroom:
            return Response({'detail': 'Invalid class code.'}, status=status.HTTP_404_NOT_FOUND)
        ClassEnrollment.objects.get_or_create(classroom=classroom, student=request.user)
        return Response(ClassroomSerializer(classroom).data)

    @action(detail=True, methods=['get'])
    def students(self, request, pk=None):
        classroom = self.get_object()
        enrollments = ClassEnrollment.objects.select_related('student').filter(classroom=classroom)
        return Response(ClassEnrollmentSerializer(enrollments, many=True).data)


class ExperimentAssignmentViewSet(viewsets.ModelViewSet):
    serializer_class = ExperimentAssignmentSerializer
    permission_classes = [IsTeacherOrAdminReadOnly]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return ExperimentAssignment.objects.select_related('classroom').all()
        if user.role == 'teacher':
            return ExperimentAssignment.objects.select_related('classroom').filter(classroom__teacher=user)
        return ExperimentAssignment.objects.select_related('classroom').filter(classroom__enrollments__student=user)

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class ExperimentSubmissionViewSet(viewsets.ModelViewSet):
    serializer_class = ExperimentSubmissionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return ExperimentSubmission.objects.select_related('assignment', 'student').all()
        if user.role == 'teacher':
            return ExperimentSubmission.objects.select_related('assignment', 'student').filter(
                assignment__classroom__teacher=user
            )
        return ExperimentSubmission.objects.select_related('assignment', 'student').filter(student=user)

    def perform_create(self, serializer):
        assignment = serializer.validated_data['assignment']
        if not ClassEnrollment.objects.filter(classroom=assignment.classroom, student=self.request.user).exists():
            raise PermissionDenied('You are not enrolled in this class.')
        serializer.save(student=self.request.user)

    @action(detail=True, methods=['post'], permission_classes=[IsTeacher])
    def grade(self, request, pk=None):
        submission = self.get_object()
        submission.grade = request.data.get('grade', '')
        submission.feedback = request.data.get('feedback', '')
        submission.status = 'graded'
        submission.graded_at = timezone.now()
        submission.save()
        return Response(ExperimentSubmissionSerializer(submission).data)


class ProtocolViewSet(viewsets.ModelViewSet):
    serializer_class = ProtocolSerializer
    permission_classes = [IsTeacherOrAdminReadOnly]

    def get_queryset(self):
        user = self.request.user
        if user.role in ('teacher', 'admin'):
            return Protocol.objects.select_related('classroom').all()
        return Protocol.objects.select_related('classroom').filter(
            classroom__enrollments__student=user
        ) | Protocol.objects.filter(classroom__isnull=True)

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class SharedProtocolView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, token):
        protocol = Protocol.objects.filter(share_token=token, is_shared=True).first()
        if not protocol:
            return Response({'detail': 'Shared protocol not found or sharing disabled.'}, status=status.HTTP_404_NOT_FOUND)
        if protocol.classroom and request.user.role == 'student':
            enrolled = ClassEnrollment.objects.filter(classroom=protocol.classroom, student=request.user).exists()
            if not enrolled:
                return Response({'detail': 'Access restricted to enrolled students of this class.'}, status=status.HTTP_403_FORBIDDEN)
        return Response(ProtocolSerializer(protocol).data)
