from rest_framework import serializers
from .models import Classroom, ClassEnrollment, ExperimentAssignment, ExperimentSubmission, Protocol


class ClassroomSerializer(serializers.ModelSerializer):
    subject_name = serializers.CharField(source='subject.name', read_only=True)
    teacher_name = serializers.SerializerMethodField()
    student_count = serializers.SerializerMethodField()

    class Meta:
        model = Classroom
        fields = [
            'id', 'name', 'subject', 'subject_name', 'description', 'academic_year',
            'schedule', 'class_code', 'teacher', 'teacher_name', 'teacher_email',
            'student_count', 'created_at',
        ]
        read_only_fields = ['class_code', 'teacher', 'created_at']

    def get_teacher_name(self, obj):
        return obj.teacher.get_full_name() or obj.teacher.email

    def get_student_count(self, obj):
        return obj.enrollments.count()


class ClassEnrollmentSerializer(serializers.ModelSerializer):
    student_name = serializers.SerializerMethodField()
    student_email = serializers.CharField(source='student.email', read_only=True)
    student_identifier = serializers.CharField(source='student.identifier', read_only=True)

    class Meta:
        model = ClassEnrollment
        fields = ['id', 'classroom', 'student', 'student_name', 'student_email', 'student_identifier', 'enrolled_at']

    def get_student_name(self, obj):
        return obj.student.get_full_name() or obj.student.email


class ExperimentSubmissionSerializer(serializers.ModelSerializer):
    student_name = serializers.SerializerMethodField()
    student_email = serializers.CharField(source='student.email', read_only=True)
    assignment_title = serializers.CharField(source='assignment.title', read_only=True)

    class Meta:
        model = ExperimentSubmission
        fields = '__all__'
        read_only_fields = ['student', 'submitted_at', 'graded_at']

    def get_student_name(self, obj):
        return obj.student.get_full_name() or obj.student.email


class ExperimentAssignmentSerializer(serializers.ModelSerializer):
    classroom_name = serializers.CharField(source='classroom.name', read_only=True)
    submissions_count = serializers.SerializerMethodField()

    class Meta:
        model = ExperimentAssignment
        fields = '__all__'
        read_only_fields = ['created_by', 'created_at']

    def get_submissions_count(self, obj):
        return obj.submissions.count()


class ProtocolSerializer(serializers.ModelSerializer):
    classroom_name = serializers.CharField(source='classroom.name', read_only=True)

    class Meta:
        model = Protocol
        fields = '__all__'
        read_only_fields = ['share_token', 'created_by', 'updated_at']
