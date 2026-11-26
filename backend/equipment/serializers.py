from rest_framework import serializers
from .models import Equipment, MaintenanceRecord, CalibrationRecord


class MaintenanceRecordSerializer(serializers.ModelSerializer):
    equipment_name = serializers.CharField(source='equipment.name', read_only=True)
    equipment_code = serializers.CharField(source='equipment.equipment_id', read_only=True)

    class Meta:
        model = MaintenanceRecord
        fields = '__all__'
        read_only_fields = ['reported_by', 'created_at']


class CalibrationRecordSerializer(serializers.ModelSerializer):
    equipment_name = serializers.CharField(source='equipment.name', read_only=True)
    equipment_code = serializers.CharField(source='equipment.equipment_id', read_only=True)

    class Meta:
        model = CalibrationRecord
        fields = '__all__'
        read_only_fields = ['created_at']


class EquipmentSerializer(serializers.ModelSerializer):
    maintenance_records = MaintenanceRecordSerializer(many=True, read_only=True)
    calibration_records = CalibrationRecordSerializer(many=True, read_only=True)

    class Meta:
        model = Equipment
        fields = '__all__'
