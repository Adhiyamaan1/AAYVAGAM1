import datetime
from django.db.models import F
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from accounts.permissions import IsTechnician, IsAdminUserRole
from equipment.models import Equipment, MaintenanceRecord, CalibrationRecord
from .models import (
    ChemicalInventory,
    StockTransaction,
    SafetyWasteRecord,
    PracticalPrepChecklist,
    LabNotification,
)
from .serializers import (
    ChemicalInventorySerializer,
    StockTransactionSerializer,
    SafetyWasteRecordSerializer,
    PracticalPrepChecklistSerializer,
    LabNotificationSerializer,
)


class ChemicalInventoryViewSet(viewsets.ModelViewSet):
    queryset = ChemicalInventory.objects.all()
    serializer_class = ChemicalInventorySerializer
    permission_classes = [IsTechnician]

    @action(detail=True, methods=['post'])
    def adjust_stock(self, request, pk=None):
        chem = self.get_object()
        tx_type = request.data.get('transaction_type', 'adjust')
        amount = float(request.data.get('amount', 0))
        notes = request.data.get('notes', '')

        if tx_type == 'add':
            chem.quantity += abs(amount)
            delta = abs(amount)
        elif tx_type in ('issue', 'consume'):
            if chem.quantity < abs(amount):
                return Response({'detail': 'Insufficient stock quantity.'}, status=status.HTTP_400_BAD_REQUEST)
            chem.quantity -= abs(amount)
            delta = -abs(amount)
        else:
            chem.quantity = max(0.0, amount)
            delta = amount

        chem.save()
        tx = StockTransaction.objects.create(
            chemical=chem,
            transaction_type=tx_type,
            quantity_change=delta,
            performed_by=request.user,
            notes=notes,
        )
        return Response({
            'chemical': ChemicalInventorySerializer(chem).data,
            'transaction': StockTransactionSerializer(tx).data,
        })


class StockTransactionViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = StockTransaction.objects.select_related('chemical', 'performed_by').all()[:100]
    serializer_class = StockTransactionSerializer
    permission_classes = [IsTechnician]


class SafetyWasteRecordViewSet(viewsets.ModelViewSet):
    queryset = SafetyWasteRecord.objects.all()
    serializer_class = SafetyWasteRecordSerializer
    permission_classes = [IsTechnician]

    def perform_create(self, serializer):
        serializer.save(recorded_by=self.request.user)


class PracticalPrepChecklistViewSet(viewsets.ModelViewSet):
    queryset = PracticalPrepChecklist.objects.all()
    serializer_class = PracticalPrepChecklistSerializer
    permission_classes = [IsTechnician]


class LabNotificationViewSet(viewsets.ModelViewSet):
    serializer_class = LabNotificationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        role = self.request.user.role
        if role == 'admin':
            return LabNotification.objects.all()
        return LabNotification.objects.filter(target_role__in=['all', role])

    def get_permissions(self):
        if self.action in ('create', 'destroy'):
            return [IsAdminUserRole()]
        return [permissions.IsAuthenticated()]

    @action(detail=True, methods=['post'])
    def mark_read(self, request, pk=None):
        notif = self.get_object()
        notif.is_read = True
        notif.save()
        return Response({'status': 'ok'})


class TechnicianReportsView(APIView):
    permission_classes = [IsTechnician]

    def get(self, request):
        today = datetime.date.today()
        soon = today + datetime.timedelta(days=30)
        low_stock = ChemicalInventory.objects.filter(quantity__lte=F('min_threshold'))
        expiring_soon = ChemicalInventory.objects.filter(expiry_date__isnull=False, expiry_date__lte=soon)
        calibrations_due = CalibrationRecord.objects.filter(next_calibration_date__lte=soon)
        open_maintenance = MaintenanceRecord.objects.exclude(status='completed')

        return Response({
            'summary': {
                'total_equipment': Equipment.objects.count(),
                'equipment_maintenance': Equipment.objects.filter(status='maintenance').count(),
                'total_chemicals': ChemicalInventory.objects.count(),
                'low_stock_count': low_stock.count(),
                'expiring_soon_count': expiring_soon.count(),
                'calibrations_due_count': calibrations_due.count(),
                'open_maintenance_count': open_maintenance.count(),
            },
            'low_stock': ChemicalInventorySerializer(low_stock, many=True).data,
            'expiring_soon': ChemicalInventorySerializer(expiring_soon, many=True).data,
        })
