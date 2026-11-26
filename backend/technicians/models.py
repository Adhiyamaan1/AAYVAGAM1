from django.conf import settings
from django.db import models


class ChemicalInventory(models.Model):
    name = models.CharField(max_length=180)
    category = models.CharField(max_length=100)
    quantity = models.FloatField(default=0.0)
    unit = models.CharField(max_length=30, default='mL')
    min_threshold = models.FloatField(default=50.0)
    storage_location = models.CharField(max_length=120)
    expiry_date = models.DateField(null=True, blank=True)
    hazard_class = models.CharField(max_length=80, default='Standard')
    safety_info = models.TextField(blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['name']

    @property
    def is_low_stock(self):
        return self.quantity <= self.min_threshold


class StockTransaction(models.Model):
    TX_TYPES = [
        ('add', 'Stock Added'),
        ('issue', 'Stock Issued'),
        ('consume', 'Consumed'),
        ('adjust', 'Adjusted'),
    ]
    chemical = models.ForeignKey(ChemicalInventory, on_delete=models.CASCADE, related_name='transactions')
    transaction_type = models.CharField(max_length=20, choices=TX_TYPES)
    quantity_change = models.FloatField()
    performed_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']


class SafetyWasteRecord(models.Model):
    RECORD_TYPES = [
        ('safety_audit', 'Safety Audit'),
        ('chemical_handling', 'Chemical Handling'),
        ('waste_disposal', 'Waste Disposal'),
    ]
    WASTE_CATEGORIES = [
        ('none', 'N/A'),
        ('biohazard', 'Biohazard'),
        ('chemical', 'Chemical Waste'),
        ('sharps', 'Sharps'),
        ('general', 'General Lab Waste'),
    ]
    record_type = models.CharField(max_length=30, choices=RECORD_TYPES)
    waste_category = models.CharField(max_length=20, choices=WASTE_CATEGORIES, default='none')
    title = models.CharField(max_length=200)
    description = models.TextField()
    quantity_disposed = models.CharField(max_length=60, blank=True)
    disposal_method = models.CharField(max_length=120, blank=True)
    recorded_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True)
    record_date = models.DateField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-record_date', '-id']


class PracticalPrepChecklist(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('in_progress', 'In Progress'),
        ('ready', 'Ready'),
        ('completed', 'Completed'),
    ]
    experiment_name = models.CharField(max_length=200)
    scheduled_date = models.DateField()
    required_chemicals = models.JSONField(default=list)
    required_equipment = models.JSONField(default=list)
    chemicals_verified = models.BooleanField(default=False)
    equipment_verified = models.BooleanField(default=False)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    assigned_to = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True)
    notes = models.TextField(blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['scheduled_date', '-id']


class LabNotification(models.Model):
    CATEGORIES = [
        ('announcement', 'Announcement'),
        ('assignment', 'Assignment'),
        ('low_stock', 'Low Stock Alert'),
        ('expiry', 'Expiry Alert'),
        ('calibration', 'Calibration Reminder'),
        ('maintenance', 'Maintenance'),
        ('system', 'System'),
    ]
    title = models.CharField(max_length=200)
    message = models.TextField()
    category = models.CharField(max_length=30, choices=CATEGORIES, default='announcement')
    target_role = models.CharField(max_length=20, default='all')
    recipient = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, null=True, blank=True)
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
