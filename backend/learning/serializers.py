from rest_framework import serializers
from .models import Subject, Module, Topic, StudyMaterial, DictionaryTerm, TechniqueAnimation


class StudyMaterialSerializer(serializers.ModelSerializer):
    class Meta:
        model = StudyMaterial
        fields = '__all__'
        read_only_fields = ['uploaded_by', 'created_at']


class TopicSerializer(serializers.ModelSerializer):
    materials = StudyMaterialSerializer(many=True, read_only=True)

    class Meta:
        model = Topic
        fields = '__all__'


class ModuleSerializer(serializers.ModelSerializer):
    topics = TopicSerializer(many=True, read_only=True)

    class Meta:
        model = Module
        fields = '__all__'


class SubjectSerializer(serializers.ModelSerializer):
    modules = ModuleSerializer(many=True, read_only=True)

    class Meta:
        model = Subject
        fields = '__all__'


class DictionaryTermSerializer(serializers.ModelSerializer):
    class Meta:
        model = DictionaryTerm
        fields = '__all__'


class TechniqueAnimationSerializer(serializers.ModelSerializer):
    class Meta:
        model = TechniqueAnimation
        fields = '__all__'
