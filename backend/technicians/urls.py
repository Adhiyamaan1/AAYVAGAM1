from django.urls import include, path
from rest_framework.routers import DefaultRouter
from .views import (
    ChemicalInventoryViewSet,
    StockTransactionViewSet,
    SafetyWasteRecordViewSet,
    PracticalPrepChecklistViewSet,
    LabNotificationViewSet,
    TechnicianReportsView,
)

router = DefaultRouter()
router.register('chemicals', ChemicalInventoryViewSet)
router.register('transactions', StockTransactionViewSet)
router.register('safety-waste', SafetyWasteRecordViewSet)
router.register('prep-checklists', PracticalPrepChecklistViewSet)
router.register('notifications', LabNotificationViewSet, basename='notifications')

urlpatterns = [
    path('reports/', TechnicianReportsView.as_view()),
    path('', include(router.urls)),
]
