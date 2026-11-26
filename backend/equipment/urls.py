from django.urls import include, path
from rest_framework.routers import DefaultRouter
from .views import EquipmentViewSet, MaintenanceRecordViewSet, CalibrationRecordViewSet

router = DefaultRouter()
router.register('items', EquipmentViewSet)
router.register('maintenance', MaintenanceRecordViewSet)
router.register('calibration', CalibrationRecordViewSet)

urlpatterns = [path('', include(router.urls))]
