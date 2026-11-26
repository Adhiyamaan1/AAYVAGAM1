from rest_framework import serializers
from .models import (
    ChemicalInventory,
    StockTransaction,
    SafetyWasteRecord,
    PracticalPrepChecklist,
    LabNotification,
)


class ChemicalInventorySerializer(serializers.ModelSerializer):
    is_low_stock = serializers.BooleanField(read_only=True)

    class Meta:
        model = ChemicalInventory
        fields = '__all__'


class StockTransactionSerializer(serializers.ModelSerializer):
    chemical_name = serializers.CharField(source='chemical.name', read_only=True)
    performed_by_name = serializers.SerializerMethodField()

    class Meta:
        model = StockTransaction
        fields = '__all__'
        read_only_fields = ['performed_by', 'created_at']

    def get_performed_by_name(self, obj):
        return obj.performed_by.get_full_name() if obj.performed_by else 'System'


class SafetyWasteRecordSerializer(serializers.ModelSerializer):
    class Meta:
        model = SafetyWasteRecord
        fields = '__all__'
        read_only_fields = ['recorded_by', 'created_at']


class PracticalPrepChecklistSerializer(serializers.ModelSerializer):
    class Meta:
        model = PracticalPrepChecklist
        fields = '__all__'
        read_only_fields = ['updated_at']


class LabNotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = LabNotification
        fields = '__all__'
        read_only_fields = ['created_at']
