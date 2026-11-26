from django.conf import settings
from django.db import models


class Equipment(models.Model):
    STATUS_CHOICES = [
        ('available', 'Available'),
        ('in_use', 'In Use'),
        ('maintenance', 'Under Maintenance'),
        ('out_of_order', 'Out of Order'),
    ]
    equipment_id = models.CharField(max_length=40, unique=True)
    name = models.CharField(max_length=180)
    category = models.CharField(max_length=100)
    location = models.CharField(max_length=120, default='Central Biotech Lab')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='available')
    image_url = models.URLField(blank=True)
    purpose = models.TextField()
    working_principle = models.TextField()
    parts_components = models.JSONField(default=list)
    operating_instructions = models.JSONField(default=list)
    applications = models.JSONField(default=list)
    safety_precautions = models.JSONField(default=list)
    maintenance_info = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return f"{self.equipment_id} - {self.name}"


class MaintenanceRecord(models.Model):
    RECORD_TYPES = [
        ('routine', 'Routine Maintenance'),
        ('repair', 'Repair Request'),
        ('inspection', 'Safety Inspection'),
    ]
    STATUS_CHOICES = [
        ('scheduled', 'Scheduled'),
        ('in_progress', 'In Progress'),
        ('completed', 'Completed'),
    ]
    equipment = models.ForeignKey(Equipment, on_delete=models.CASCADE, related_name='maintenance_records')
    record_type = models.CharField(max_length=20, choices=RECORD_TYPES, default='routine')
    description = models.TextField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='scheduled')
    reported_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)
    service_date = models.DateField()
    completed_date = models.DateField(null=True, blank=True)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-service_date', '-id']


class CalibrationRecord(models.Model):
    STATUS_CHOICES = [
        ('valid', 'Valid'),
        ('due_soon', 'Due Soon'),
        ('overdue', 'Overdue'),
    ]
    equipment = models.ForeignKey(Equipment, on_delete=models.CASCADE, related_name='calibration_records')
    last_calibration_date = models.DateField()
    next_calibration_date = models.DateField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='valid')
    calibrated_by = models.CharField(max_length=120)
    certificate_ref = models.CharField(max_length=100, blank=True)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['next_calibration_date', '-id']
