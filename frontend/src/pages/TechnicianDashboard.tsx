import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Boxes,
  CalendarClock,
  ClipboardCheck,
  FileBarChart,
  FlaskConical,
  LayoutDashboard,
  Microscope,
  ShieldAlert,
  User as UserIcon,
  Wrench,
} from 'lucide-react';
import { DashboardLayout, type NavItem } from '../components/DashboardLayout';
import { TechnicianEquipmentBackground } from '../components/effects/TechnicianEquipmentBackground';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import type { ChemicalItem, EquipmentItem, LabNotification } from '../types';

export const TechnicianDashboard: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [equipment, setEquipment] = useState<EquipmentItem[]>([]);
  const [chemicals, setChemicals] = useState<ChemicalItem[]>([]);
  const [maintenance, setMaintenance] = useState<any[]>([]);
  const [calibrations, setCalibrations] = useState<any[]>([]);
  const [safetyRecords, setSafetyRecords] = useState<any[]>([]);
  const [prepList, setPrepList] = useState<any[]>([]);
  const [reports, setReports] = useState<any>(null);
  const [notifications, setNotifications] = useState<LabNotification[]>([]);
  const [msg, setMsg] = useState('');

  // Quick Add Equipment
  const [eqId, setEqId] = useState('');
  const [eqName, setEqName] = useState('');
  const [eqCat, setEqCat] = useState('Molecular Biology');
  const [eqLoc, setEqLoc] = useState('Central Lab');

  // Quick Add Chemical
  const [chName, setChName] = useState('');
  const [chCat, setChCat] = useState('Buffers');
  const [chQty, setChQty] = useState('100');
  const [chUnit, setChUnit] = useState('mL');
  const [chLoc, setChLoc] = useState('Shelf A1');

  const loadAll = () => {
    apiFetch<EquipmentItem[]>('/equipment/items/').then(setEquipment).catch(() => {});
    apiFetch<ChemicalItem[]>('/technicians/chemicals/').then(setChemicals).catch(() => {});
    apiFetch<any[]>('/equipment/maintenance/').then(setMaintenance).catch(() => {});
    apiFetch<any[]>('/equipment/calibration/').then(setCalibrations).catch(() => {});
    apiFetch<any[]>('/technicians/safety-waste/').then(setSafetyRecords).catch(() => {});
    apiFetch<any[]>('/technicians/prep-checklists/').then(setPrepList).catch(() => {});
    apiFetch<any>('/technicians/reports/').then(setReports).catch(() => {});
    apiFetch<LabNotification[]>('/technicians/notifications/').then(setNotifications).catch(() => {});
  };

  useEffect(() => {
    loadAll();
  }, []);

  const addEquipment = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/equipment/items/', {
      method: 'POST',
      body: JSON.stringify({
        equipment_id: eqId,
        name: eqName,
        category: eqCat,
        location: eqLoc,
        status: 'available',
        purpose: 'Departmental laboratory instrument',
        working_principle: 'Standard operating principle',
      }),
    });
    setEqId('');
    setEqName('');
    setMsg('Equipment added.');
    loadAll();
  };

  const addChemical = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/technicians/chemicals/', {
      method: 'POST',
      body: JSON.stringify({
        name: chName,
        category: chCat,
        quantity: Number(chQty),
        unit: chUnit,
        storage_location: chLoc,
      }),
    });
    setChName('');
    setMsg('Chemical added to inventory.');
    loadAll();
  };

  const adjustStock = async (id: number, transaction_type: 'add' | 'consume', amount: number) => {
    await apiFetch(`/technicians/chemicals/${id}/adjust_stock/`, {
      method: 'POST',
      body: JSON.stringify({ transaction_type, amount, notes: 'Quick technician adjustment' }),
    });
    setMsg('Stock updated.');
    loadAll();
  };

  const togglePrep = async (item: any) => {
    const nextStatus = item.status === 'ready' ? 'completed' : 'ready';
    await apiFetch(`/technicians/prep-checklists/${item.id}/`, {
      method: 'PATCH',
      body: JSON.stringify({
        chemicals_verified: true,
        equipment_verified: true,
        status: nextStatus,
      }),
    });
    loadAll();
  };

  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'equipment', label: 'Equipment Management', icon: <Microscope className="w-4 h-4" /> },
    { id: 'chemicals', label: 'Chemical Inventory', icon: <FlaskConical className="w-4 h-4" /> },
    { id: 'stock', label: 'Stock Management', icon: <Boxes className="w-4 h-4" />, badge: reports?.summary?.low_stock_count },
    { id: 'maintenance', label: 'Maintenance & Repair', icon: <Wrench className="w-4 h-4" /> },
    { id: 'calibration', label: 'Equipment Calibration', icon: <CalendarClock className="w-4 h-4" /> },
    { id: 'safety', label: 'Safety & Waste Management', icon: <ShieldAlert className="w-4 h-4" /> },
    { id: 'prep', label: 'Practical Preparation', icon: <ClipboardCheck className="w-4 h-4" /> },
    { id: 'reports', label: 'Lab Reports', icon: <FileBarChart className="w-4 h-4" /> },
    { id: 'reminders', label: 'Reminders', icon: <Bell className="w-4 h-4" /> },
    { id: 'profile', label: 'Profile', icon: <UserIcon className="w-4 h-4" /> },
  ];

  return (
    <DashboardLayout
      title={navItems.find((n) => n.id === activeTab)?.label || 'Lab Technician Portal'}
      subtitle={`Laboratory Operations • ${user?.full_name}`}
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      notificationCount={(reports?.summary?.low_stock_count || 0) + (reports?.summary?.expiring_soon_count || 0)}
      onBellClick={() => setActiveTab('reminders')}
    >
      <TechnicianEquipmentBackground />
      {msg && (
        <div className="mb-4 p-3 rounded-xl bg-[#D9F8E8] text-[#0B8F68] text-xs font-semibold">
          {msg}
        </div>
      )}

      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="aayvagam-card p-5">
              <p className="text-xs font-semibold text-[#64748B]">Total Equipment</p>
              <p className="font-heading text-2xl font-extrabold text-[#0B8F68] mt-1">
                {reports?.summary?.total_equipment ?? equipment.length}
              </p>
            </div>
            <div className="aayvagam-card p-5">
              <p className="text-xs font-semibold text-[#64748B]">Chemicals Tracked</p>
              <p className="font-heading text-2xl font-extrabold text-[#17212B] mt-1">
                {reports?.summary?.total_chemicals ?? chemicals.length}
              </p>
            </div>
            <div className="aayvagam-card p-5">
              <p className="text-xs font-semibold text-[#64748B]">Low Stock Alerts</p>
              <p className="font-heading text-2xl font-extrabold text-[#EF4444] mt-1">
                {reports?.summary?.low_stock_count ?? 0}
              </p>
            </div>
            <div className="aayvagam-card p-5">
              <p className="text-xs font-semibold text-[#64748B]">Calibrations Due</p>
              <p className="font-heading text-2xl font-extrabold text-[#F4B544] mt-1">
                {reports?.summary?.calibrations_due_count ?? 0}
              </p>
            </div>
          </div>

          {reports?.low_stock?.length > 0 && (
            <div className="aayvagam-card p-5 space-y-2 border-l-4 border-l-[#EF4444]">
              <h3 className="font-heading font-bold text-sm text-[#EF4444] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" /> Immediate Low-Stock Alerts
              </h3>
              <div className="flex flex-wrap gap-2">
                {reports.low_stock.map((c: ChemicalItem) => (
                  <span key={c.id} className="px-3 py-1 rounded-full bg-[#FEF2F2] text-[#EF4444] text-xs font-semibold">
                    {c.name}: {c.quantity} {c.unit}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'equipment' && (
        <div className="space-y-5">
          <form onSubmit={addEquipment} className="aayvagam-card p-5 grid grid-cols-1 sm:grid-cols-5 gap-3">
            <input required value={eqId} onChange={(e) => setEqId(e.target.value)} placeholder="ID (EQ-BT-010)" className="px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm" />
            <input required value={eqName} onChange={(e) => setEqName(e.target.value)} placeholder="Equipment Name" className="px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm sm:col-span-2" />
            <input value={eqLoc} onChange={(e) => setEqLoc(e.target.value)} placeholder="Location" className="px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm" />
            <button type="submit" className="btn-primary py-2 text-sm">Add Equipment</button>
          </form>

          <div className="aayvagam-card p-5 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E2EAE5] text-left text-[#64748B]">
                  <th className="py-2 pr-3">ID</th>
                  <th className="py-2 pr-3">Name</th>
                  <th className="py-2 pr-3">Category</th>
                  <th className="py-2 pr-3">Location</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {equipment.map((eq) => (
                  <tr key={eq.id} className="border-b border-[#E2EAE5]/60">
                    <td className="py-2.5 pr-3 font-semibold text-[#0B8F68]">{eq.equipment_id}</td>
                    <td className="py-2.5 pr-3 font-medium">{eq.name}</td>
                    <td className="py-2.5 pr-3 text-[#64748B]">{eq.category}</td>
                    <td className="py-2.5 pr-3 text-[#64748B]">{eq.location}</td>
                    <td className="py-2.5 capitalize font-semibold">{eq.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {(activeTab === 'chemicals' || activeTab === 'stock') && (
        <div className="space-y-5">
          <form onSubmit={addChemical} className="aayvagam-card p-5 grid grid-cols-1 sm:grid-cols-6 gap-3">
            <input required value={chName} onChange={(e) => setChName(e.target.value)} placeholder="Chemical Name" className="px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm sm:col-span-2" />
            <input value={chCat} onChange={(e) => setChCat(e.target.value)} placeholder="Category" className="px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm" />
            <input required type="number" value={chQty} onChange={(e) => setChQty(e.target.value)} placeholder="Qty" className="px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm" />
            <input value={chLoc} onChange={(e) => setChLoc(e.target.value)} placeholder="Location" className="px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm" />
            <button type="submit" className="btn-primary py-2 text-sm">Add Chemical</button>
          </form>

          <div className="aayvagam-card p-5 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E2EAE5] text-left text-[#64748B]">
                  <th className="py-2 pr-3">Chemical</th>
                  <th className="py-2 pr-3">Quantity</th>
                  <th className="py-2 pr-3">Storage</th>
                  <th className="py-2 pr-3">Expiry</th>
                  <th className="py-2">Quick Stock</th>
                </tr>
              </thead>
              <tbody>
                {chemicals.map((c) => (
                  <tr key={c.id} className="border-b border-[#E2EAE5]/60">
                    <td className="py-2.5 pr-3 font-medium">
                      {c.name}
                      {c.is_low_stock && (
                        <span className="ml-2 px-2 py-0.5 rounded-full bg-[#FEF2F2] text-[#EF4444] text-[10px] font-bold">
                          LOW
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 pr-3 font-semibold">{c.quantity} {c.unit}</td>
                    <td className="py-2.5 pr-3 text-[#64748B]">{c.storage_location}</td>
                    <td className="py-2.5 pr-3 text-[#64748B]">{c.expiry_date || '—'}</td>
                    <td className="py-2.5 flex gap-1.5">
                      <button type="button" onClick={() => adjustStock(c.id, 'add', 25)} className="px-2.5 py-1 rounded-lg bg-[#D9F8E8] text-[#0B8F68] text-xs font-bold">+25</button>
                      <button type="button" onClick={() => adjustStock(c.id, 'consume', 10)} className="px-2.5 py-1 rounded-lg bg-[#FEF2F2] text-[#EF4444] text-xs font-bold">-10</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'maintenance' && (
        <div className="space-y-3">
          {maintenance.map((m) => (
            <div key={m.id} className="aayvagam-card p-4 flex flex-wrap justify-between gap-2">
              <div>
                <h4 className="font-heading font-bold text-sm">{m.equipment_name} ({m.equipment_code})</h4>
                <p className="text-xs text-[#64748B] mt-1">{m.description}</p>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#FEF9EC] text-[#B45309] text-xs font-bold capitalize h-fit">
                {m.status.replace('_', ' ')} • {m.service_date}
              </span>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'calibration' && (
        <div className="space-y-3">
          {calibrations.map((c) => (
            <div key={c.id} className="aayvagam-card p-4 flex flex-wrap justify-between gap-2">
              <div>
                <h4 className="font-heading font-bold text-sm">{c.equipment_name} ({c.equipment_code})</h4>
                <p className="text-xs text-[#64748B] mt-1">
                  Last: {c.last_calibration_date} • Next Due: {c.next_calibration_date} • Cert: {c.certificate_ref}
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#D9F8E8] text-[#0B8F68] text-xs font-bold capitalize h-fit">
                {c.status.replace('_', ' ')}
              </span>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'safety' && (
        <div className="space-y-3">
          {safetyRecords.map((r) => (
            <div key={r.id} className="aayvagam-card p-4 space-y-1">
              <div className="flex justify-between">
                <h4 className="font-heading font-bold text-sm">{r.title}</h4>
                <span className="text-xs font-semibold text-[#0B8F68] capitalize">{r.waste_category}</span>
              </div>
              <p className="text-xs text-[#64748B]">{r.description}</p>
              <p className="text-[11px] text-[#64748B]">Method: {r.disposal_method} • Date: {r.record_date}</p>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'prep' && (
        <div className="space-y-3">
          {prepList.map((p) => (
            <div key={p.id} className="aayvagam-card p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h4 className="font-heading font-bold text-base">{p.experiment_name}</h4>
                <p className="text-xs text-[#64748B] mt-1">
                  Scheduled: {p.scheduled_date} • Chemicals: {p.required_chemicals?.join(', ')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => togglePrep(p)}
                className="btn-primary px-4 py-2 text-xs capitalize"
              >
                Status: {p.status} (Toggle)
              </button>
            </div>
          ))}
        </div>
      )}

      {(activeTab === 'reports' || activeTab === 'reminders') && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="aayvagam-card p-5 space-y-2">
            <h3 className="font-heading font-bold text-base">Low Stock Report</h3>
            {reports?.low_stock?.map((c: ChemicalItem) => (
              <p key={c.id} className="text-xs text-[#EF4444] font-medium">
                • {c.name} — {c.quantity} {c.unit} (Threshold: {c.min_threshold})
              </p>
            ))}
          </div>
          <div className="aayvagam-card p-5 space-y-2">
            <h3 className="font-heading font-bold text-base">Expiring Within 30 Days</h3>
            {reports?.expiring_soon?.map((c: ChemicalItem) => (
              <p key={c.id} className="text-xs text-[#B45309] font-medium">
                • {c.name} — Expires {c.expiry_date}
              </p>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'profile' && (
        <div className="aayvagam-card p-6 max-w-lg space-y-2 text-sm">
          <h2 className="font-heading text-xl font-extrabold">Technician Profile</h2>
          <p><strong>Name:</strong> {user?.full_name}</p>
          <p><strong>Email:</strong> {user?.email}</p>
          <p><strong>ID:</strong> {user?.identifier}</p>
          <p><strong>Department:</strong> {user?.department}</p>
        </div>
      )}
    </DashboardLayout>
  );
};
