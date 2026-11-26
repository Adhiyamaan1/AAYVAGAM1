from django.conf import settings
from django.db import models


class Subject(models.Model):
    name = models.CharField(max_length=120)
    slug = models.SlugField(unique=True)
    description = models.TextField()
    icon = models.CharField(max_length=50, default='microscope')
    color = models.CharField(max_length=30, default='#0B8F68')
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['order', 'name']

    def __str__(self):
        return self.name


class Module(models.Model):
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE, related_name='modules')
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['order', 'id']

    def __str__(self):
        return f"{self.subject.name} - {self.title}"


class Topic(models.Model):
    module = models.ForeignKey(Module, on_delete=models.CASCADE, related_name='topics')
    title = models.CharField(max_length=200)
    learning_objectives = models.JSONField(default=list)
    content = models.TextField()
    practical_notes = models.TextField(blank=True)
    diagram_url = models.URLField(blank=True)
    video_url = models.URLField(blank=True)
    related_experiments = models.JSONField(default=list)
    order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['order', 'id']

    def __str__(self):
        return self.title


class StudyMaterial(models.Model):
    MATERIAL_TYPES = [
        ('pdf', 'Downloadable PDF'),
        ('diagram', 'Diagram / Image'),
        ('video', 'Video Resource'),
        ('note', 'Practical Note'),
    ]
    topic = models.ForeignKey(Topic, on_delete=models.CASCADE, related_name='materials')
    title = models.CharField(max_length=200)
    material_type = models.CharField(max_length=20, choices=MATERIAL_TYPES, default='pdf')
    file = models.FileField(upload_to='learning_materials/', blank=True, null=True)
    external_url = models.URLField(blank=True)
    uploaded_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)
    created_at = models.DateTimeField(auto_now_add=True)


class DictionaryTerm(models.Model):
    CATEGORIES = [
        ('molecular_biology', 'Molecular Biology'),
        ('microbiology', 'Microbiology'),
        ('biochemistry', 'Biochemistry'),
        ('genetics', 'Genetics'),
        ('biotechnology', 'Biotechnology'),
    ]
    term = models.CharField(max_length=150, unique=True)
    category = models.CharField(max_length=40, choices=CATEGORIES)
    pronunciation = models.CharField(max_length=150, blank=True)
    definition_en = models.TextField()
    explanation_ta = models.TextField(blank=True)
    related_terms = models.JSONField(default=list)
    animation_key = models.CharField(max_length=60, blank=True)

    class Meta:
        ordering = ['term']

    def __str__(self):
        return self.term


class TechniqueAnimation(models.Model):
    title = models.CharField(max_length=200)
    slug = models.SlugField(unique=True)
    category = models.CharField(max_length=80)
    introduction = models.TextField()
    purpose = models.TextField()
    required_materials = models.JSONField(default=list)
    steps = models.JSONField(default=list)
    safety_notes = models.TextField()
    learning_objectives = models.JSONField(default=list)
    animation_type = models.CharField(max_length=60)
    video_url = models.URLField(blank=True)

    class Meta:
        ordering = ['title']

    def __str__(self):
        return self.title
