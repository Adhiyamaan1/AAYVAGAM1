from rest_framework import viewsets
from accounts.permissions import IsTechnicianOrAdminReadOnly, IsTechnician
from .models import Equipment, MaintenanceRecord, CalibrationRecord
from .serializers import EquipmentSerializer, MaintenanceRecordSerializer, CalibrationRecordSerializer


class EquipmentViewSet(viewsets.ModelViewSet):
    queryset = Equipment.objects.prefetch_related('maintenance_records', 'calibration_records').all()
    serializer_class = EquipmentSerializer
    permission_classes = [IsTechnicianOrAdminReadOnly]

    def get_queryset(self):
        qs = super().get_queryset()
        q = self.request.query_params.get('q')
        cat = self.request.query_params.get('category')
        if q:
            qs = qs.filter(name__icontains=q) | qs.filter(purpose__icontains=q) | qs.filter(equipment_id__icontains=q)
        if cat and cat != 'all':
            qs = qs.filter(category=cat)
        return qs.distinct()


class MaintenanceRecordViewSet(viewsets.ModelViewSet):
    queryset = MaintenanceRecord.objects.select_related('equipment').all()
    serializer_class = MaintenanceRecordSerializer
    permission_classes = [IsTechnician]

    def perform_create(self, serializer):
        serializer.save(reported_by=self.request.user)


class CalibrationRecordViewSet(viewsets.ModelViewSet):
    queryset = CalibrationRecord.objects.select_related('equipment').all()
    serializer_class = CalibrationRecordSerializer
    permission_classes = [IsTechnician]
