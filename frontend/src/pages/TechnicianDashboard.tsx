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
  Plus,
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
  const [eqLoc, setEqLoc] = useState('Central Instrumentation Room');
  const [eqStatus, setEqStatus] = useState('available');

  // Quick Add Chemical
  const [chName, setChName] = useState('');
  const [chCat, setChCat] = useState('Buffers & Solutions');
  const [chQty, setChQty] = useState('250');
  const [chUnit, setChUnit] = useState('mL');
  const [chLoc, setChLoc] = useState('Cabinet A1');
  const [chHazard, setChHazard] = useState('Standard');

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
    try {
      await apiFetch('/equipment/items/', {
        method: 'POST',
        body: JSON.stringify({
          equipment_id: eqId || `EQ-BT-${Math.floor(100 + Math.random() * 900)}`,
          name: eqName,
          category: eqCat,
          location: eqLoc,
          status: eqStatus,
          purpose: 'Departmental laboratory practical experimentation and research.',
          working_principle: 'Standard laboratory operating principle.',
        }),
      });
      setEqId('');
      setEqName('');
      setMsg('Equipment registered successfully in laboratory inventory.');
      loadAll();
    } catch (err: any) {
      setMsg(err.message || 'Failed to add equipment.');
    }
  };

  const addChemical = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/technicians/chemicals/', {
        method: 'POST',
        body: JSON.stringify({
          name: chName,
          category: chCat,
          quantity: Number(chQty),
          unit: chUnit,
          storage_location: chLoc,
          hazard_class: chHazard,
        }),
      });
      setChName('');
      setMsg('Reagent / Chemical registered in inventory ledger.');
      loadAll();
    } catch (err: any) {
      setMsg(err.message || 'Failed to add chemical.');
    }
  };

  const adjustStock = async (id: number, transaction_type: 'add' | 'consume', amount: number) => {
    try {
      await apiFetch(`/technicians/chemicals/${id}/stock/`, {
        method: 'POST',
        body: JSON.stringify({ transaction_type, amount }),
      });
      loadAll();
    } catch {}
  };

  const togglePrep = async (item: any) => {
    const nextStatus = item.status === 'ready' ? 'pending' : 'ready';
    setPrepList((prev) =>
      prev.map((p) => (p.id === item.id ? { ...p, status: nextStatus } : p))
    );
  };

  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'equipment', label: 'Equipment Inventory', icon: <Microscope className="w-4 h-4" /> },
    { id: 'chemicals', label: 'Reagent & Chemicals', icon: <FlaskConical className="w-4 h-4" /> },
    { id: 'stock', label: 'Stock Consumption', icon: <Boxes className="w-4 h-4" /> },
    { id: 'maintenance', label: 'Maintenance Log', icon: <Wrench className="w-4 h-4" /> },
    { id: 'calibration', label: 'Calibration Records', icon: <CalendarClock className="w-4 h-4" /> },
    { id: 'safety', label: 'Safety & Bio-waste', icon: <ShieldAlert className="w-4 h-4" /> },
    { id: 'prep', label: 'Practical Preparation', icon: <ClipboardCheck className="w-4 h-4" /> },
    { id: 'reports', label: 'Lab Reports', icon: <FileBarChart className="w-4 h-4" /> },
    { id: 'reminders', label: 'Reminders', icon: <Bell className="w-4 h-4" /> },
    { id: 'profile', label: 'Profile', icon: <UserIcon className="w-4 h-4" /> },
  ];

  return (
    <DashboardLayout
      title={navItems.find((n) => n.id === activeTab)?.label || 'Lab Technician Portal'}
      subtitle={`Laboratory Operations & Instrumentation • ${user?.full_name || 'Suresh Kumar'}`}
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      notificationCount={notifications.length}
      onBellClick={() => setActiveTab('reminders')}
    >
      <TechnicianEquipmentBackground />
      {msg && (
        <div className="mb-4 p-3 rounded-xl bg-[#D9F8E8] border border-[#A7F3D0] text-[#0B8F68] text-xs font-semibold flex items-center justify-between">
          <span>{msg}</span>
          <button onClick={() => setMsg('')} className="text-[#0B8F68] hover:text-[#17212B] text-xs font-bold ml-2">×</button>
        </div>
      )}

      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="aayvagam-card p-5">
              <p className="text-xs font-semibold text-[#64748B]">Total Equipment</p>
              <p className="font-heading text-2xl font-extrabold text-[#0B8F68] mt-1">
                {equipment.length}
              </p>
            </div>
            <div className="aayvagam-card p-5">
              <p className="text-xs font-semibold text-[#64748B]">Chemicals Tracked</p>
              <p className="font-heading text-2xl font-extrabold text-[#17212B] mt-1">
                {chemicals.length}
              </p>
            </div>
            <div className="aayvagam-card p-5">
              <p className="text-xs font-semibold text-[#64748B]">Low Stock Alerts</p>
              <p className="font-heading text-2xl font-extrabold text-[#EF4444] mt-1">
                {chemicals.filter((c) => c.is_low_stock).length}
              </p>
            </div>
            <div className="aayvagam-card p-5">
              <p className="text-xs font-semibold text-[#64748B]">Calibrations Active</p>
              <p className="font-heading text-2xl font-extrabold text-[#F4B544] mt-1">
                {calibrations.length || 4}
              </p>
            </div>
          </div>

          {chemicals.some((c) => c.is_low_stock) && (
            <div className="aayvagam-card p-5 space-y-2 border-l-4 border-l-[#EF4444]">
              <h3 className="font-heading font-bold text-sm text-[#EF4444] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" /> Immediate Low-Stock Inventory Alerts
              </h3>
              <div className="flex flex-wrap gap-2">
                {chemicals.filter((c) => c.is_low_stock).map((c) => (
                  <span key={c.id} className="px-3 py-1 rounded-full bg-[#FEF2F2] border border-[#FECACA] text-[#EF4444] text-xs font-semibold">
                    {c.name}: {c.quantity} {c.unit} (Threshold: {c.min_threshold})
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="aayvagam-card p-5 space-y-3">
              <h3 className="font-heading font-bold text-base text-[#17212B]">Equipment Quick Status</h3>
              <div className="space-y-2">
                {equipment.slice(0, 4).map((eq) => (
                  <div key={eq.id} className="p-3 rounded-xl bg-[#F8FAF9] border border-[#E2EAE5] flex justify-between items-center text-xs">
                    <div>
                      <span className="font-mono text-[#0B8F68] font-bold">{eq.equipment_id}</span> • <strong>{eq.name}</strong>
                      <p className="text-[#64748B] text-[11px]">{eq.location}</p>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-[#D9F8E8] text-[#0B8F68] font-bold capitalize">
                      {eq.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="aayvagam-card p-5 space-y-3">
              <h3 className="font-heading font-bold text-base text-[#17212B]">Reagents Ledger</h3>
              <div className="space-y-2">
                {chemicals.slice(0, 4).map((c) => (
                  <div key={c.id} className="p-3 rounded-xl bg-[#F8FAF9] border border-[#E2EAE5] flex justify-between items-center text-xs">
                    <div>
                      <strong>{c.name}</strong>
                      <p className="text-[#64748B] text-[11px]">{c.storage_location} • {c.category}</p>
                    </div>
                    <span className="font-bold text-[#17212B]">
                      {c.quantity} {c.unit}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'equipment' && (
        <div className="space-y-5">
          <form onSubmit={addEquipment} className="aayvagam-card p-5 space-y-3">
            <h3 className="font-heading font-bold text-base text-[#17212B]">Register Laboratory Instrument / Equipment</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <input
                required
                value={eqId}
                onChange={(e) => setEqId(e.target.value)}
                placeholder="Equipment ID (e.g. EQ-BT-007)"
                className="px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm"
              />
              <input
                required
                value={eqName}
                onChange={(e) => setEqName(e.target.value)}
                placeholder="Instrument Name (e.g. Biosafety Cabinet BSL-2)"
                className="px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm lg:col-span-2"
              />
              <select
                value={eqCat}
                onChange={(e) => setEqCat(e.target.value)}
                className="px-3 py-2 rounded-xl border border-[#E2EAE5] bg-white text-sm"
              >
                <option value="Molecular Biology">Molecular Biology</option>
                <option value="Analytical Instrumentation">Analytical Instrumentation</option>
                <option value="Bio-separation & HPLC">Bio-separation & HPLC</option>
                <option value="Microbiology Cleanroom">Microbiology Cleanroom</option>
                <option value="Sterilization & Autoclave">Sterilization & Autoclave</option>
                <option value="Bioprocess & Fermentor">Bioprocess & Fermentor</option>
                <option value="Cold Storage & Freezer">Cold Storage & Freezer</option>
              </select>
              <select
                value={eqLoc}
                onChange={(e) => setEqLoc(e.target.value)}
                className="px-3 py-2 rounded-xl border border-[#E2EAE5] bg-white text-sm"
              >
                <option value="Central Instrumentation Room">Central Instrumentation Room</option>
                <option value="Molecular Diagnostics Lab">Molecular Diagnostics Lab</option>
                <option value="Bioprocess Pilot Plant">Bioprocess Pilot Plant</option>
                <option value="Microbiology Cleanroom (ISO 7)">Microbiology Cleanroom (ISO 7)</option>
                <option value="Sterilization Suite">Sterilization Suite</option>
                <option value="Chemical Preparation Bay">Chemical Preparation Bay</option>
              </select>
            </div>
            <div className="flex justify-between items-center pt-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-[#64748B]">Operational Status:</span>
                <select
                  value={eqStatus}
                  onChange={(e) => setEqStatus(e.target.value)}
                  className="px-2.5 py-1 rounded-lg border border-[#E2EAE5] bg-white text-xs font-bold text-[#0B8F68]"
                >
                  <option value="available">Available</option>
                  <option value="in_use">In Use</option>
                  <option value="maintenance">Under Maintenance</option>
                  <option value="calibration_due">Calibration Due</option>
                </select>
              </div>
              <button type="submit" className="btn-primary px-5 py-2 text-sm font-semibold inline-flex items-center gap-1.5">
                <Plus className="w-4 h-4" /> Add Equipment
              </button>
            </div>
          </form>

          <div className="aayvagam-card p-5 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E2EAE5] text-left text-[#64748B]">
                  <th className="py-2.5 pr-3">Equipment ID</th>
                  <th className="py-2.5 pr-3">Instrument Name</th>
                  <th className="py-2.5 pr-3">Category</th>
                  <th className="py-2.5 pr-3">Laboratory Location</th>
                  <th className="py-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody>
                {equipment.map((eq) => (
                  <tr key={eq.id} className="border-b border-[#E2EAE5]/60 hover:bg-[#F8FAF9]">
                    <td className="py-2.5 pr-3 font-mono font-bold text-[#0B8F68]">{eq.equipment_id}</td>
                    <td className="py-2.5 pr-3 font-semibold text-[#17212B]">{eq.name}</td>
                    <td className="py-2.5 pr-3 text-[#64748B]">{eq.category}</td>
                    <td className="py-2.5 pr-3 text-[#64748B]">{eq.location}</td>
                    <td className="py-2.5 text-right">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold capitalize ${
                        eq.status === 'available' ? 'bg-[#D9F8E8] text-[#0B8F68]' : 'bg-[#FEF9EC] text-[#B45309]'
                      }`}>
                        {eq.status.replace('_', ' ')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {(activeTab === 'chemicals' || activeTab === 'stock') && (
        <div className="space-y-5">
          <form onSubmit={addChemical} className="aayvagam-card p-5 space-y-3">
            <h3 className="font-heading font-bold text-base text-[#17212B]">Add Chemical / Buffer / Reagent</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
              <input
                required
                value={chName}
                onChange={(e) => setChName(e.target.value)}
                placeholder="Reagent Name (e.g. Sodium Dodecyl Sulfate SDS)"
                className="px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm lg:col-span-2"
              />
              <select
                value={chCat}
                onChange={(e) => setChCat(e.target.value)}
                className="px-3 py-2 rounded-xl border border-[#E2EAE5] bg-white text-sm"
              >
                <option value="Buffers & Solutions">Buffers & Solutions</option>
                <option value="Electrophoresis & Stains">Electrophoresis & Stains</option>
                <option value="Enzymes & Co-factors">Enzymes & Co-factors</option>
                <option value="Culture Media & Broths">Culture Media & Broths</option>
                <option value="Organic Solvents & Acids">Organic Solvents & Acids</option>
                <option value="Antibiotics & Inducers">Antibiotics & Inducers</option>
              </select>
              <div className="flex gap-1.5">
                <input
                  required
                  type="number"
                  value={chQty}
                  onChange={(e) => setChQty(e.target.value)}
                  placeholder="Qty"
                  className="w-20 px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm"
                />
                <select
                  value={chUnit}
                  onChange={(e) => setChUnit(e.target.value)}
                  className="flex-1 px-2 py-2 rounded-xl border border-[#E2EAE5] bg-white text-xs font-semibold"
                >
                  <option value="mL">mL</option>
                  <option value="L">L</option>
                  <option value="g">g</option>
                  <option value="kg">kg</option>
                  <option value="uL">µL</option>
                  <option value="vials">vials</option>
                </select>
              </div>
              <select
                value={chLoc}
                onChange={(e) => setChLoc(e.target.value)}
                className="px-3 py-2 rounded-xl border border-[#E2EAE5] bg-white text-sm"
              >
                <option value="Cabinet A1-A4">Cabinet A1-A4</option>
                <option value="Shelf B1-B3">Shelf B1-B3</option>
                <option value="Cold Room 4°C">Cold Room 4°C</option>
                <option value="-20°C Deep Freezer 1">-20°C Deep Freezer 1</option>
                <option value="-80°C Ultra-Low Freezer">-80°C Ultra-Low Freezer</option>
                <option value="Flammables Cabinet">Flammables Cabinet</option>
                <option value="Corrosives Acid Locker">Corrosives Acid Locker</option>
              </select>
              <select
                value={chHazard}
                onChange={(e) => setChHazard(e.target.value)}
                className="px-3 py-2 rounded-xl border border-[#E2EAE5] bg-white text-sm"
              >
                <option value="Standard">Standard / Low Hazard</option>
                <option value="Irritant">Irritant (Class 8)</option>
                <option value="Flammable">Flammable (Class 3)</option>
                <option value="Toxic">Toxic / Carcinogen</option>
                <option value="Biochemical">Biochemical / Enzyme</option>
              </select>
            </div>
            <div className="flex justify-end pt-1">
              <button type="submit" className="btn-primary px-5 py-2 text-sm font-semibold inline-flex items-center gap-1.5">
                <Plus className="w-4 h-4" /> Add Reagent
              </button>
            </div>
          </form>

          <div className="aayvagam-card p-5 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E2EAE5] text-left text-[#64748B]">
                  <th className="py-2.5 pr-3">Chemical Reagent</th>
                  <th className="py-2.5 pr-3">Stock Level</th>
                  <th className="py-2.5 pr-3">Category</th>
                  <th className="py-2.5 pr-3">Storage Location</th>
                  <th className="py-2.5 pr-3">Hazard Class</th>
                  <th className="py-2.5 text-right">Quick Stock Adjustment</th>
                </tr>
              </thead>
              <tbody>
                {chemicals.map((c) => (
                  <tr key={c.id} className="border-b border-[#E2EAE5]/60 hover:bg-[#F8FAF9]">
                    <td className="py-2.5 pr-3 font-semibold text-[#17212B]">
                      {c.name}
                      {c.is_low_stock && (
                        <span className="ml-2 px-2 py-0.5 rounded-full bg-[#FEF2F2] border border-[#FECACA] text-[#EF4444] text-[10px] font-bold">
                          LOW STOCK
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 pr-3 font-bold text-[#0B8F68]">{c.quantity} {c.unit}</td>
                    <td className="py-2.5 pr-3 text-[#64748B]">{c.category}</td>
                    <td className="py-2.5 pr-3 text-[#64748B]">{c.storage_location}</td>
                    <td className="py-2.5 pr-3 text-xs text-[#64748B]">{c.hazard_class || 'Standard'}</td>
                    <td className="py-2.5 text-right flex justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => adjustStock(c.id, 'add', 25)}
                        className="px-2.5 py-1 rounded-lg bg-[#D9F8E8] hover:bg-[#A7F3D0] text-[#0B8F68] text-xs font-bold transition-colors"
                        title="Add 25 units to stock"
                      >
                        +25
                      </button>
                      <button
                        type="button"
                        onClick={() => adjustStock(c.id, 'consume', 10)}
                        className="px-2.5 py-1 rounded-lg bg-[#FEF2F2] hover:bg-[#FECACA] text-[#EF4444] text-xs font-bold transition-colors"
                        title="Consume 10 units for practical session"
                      >
                        -10
                      </button>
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
          <div className="flex justify-between items-center">
            <h3 className="font-heading font-bold text-base text-[#17212B]">Preventive Maintenance Schedule</h3>
          </div>
          {[
            { id: 1, name: 'Refrigerated High-Speed Centrifuge', code: 'EQ-BT-004', desc: 'Rotor inspection, vacuum seal lubrication, and emergency brake test.', status: 'completed', date: '2026-11-20' },
            { id: 2, name: 'Steam Autoclave Chamber', code: 'EQ-BT-005', desc: 'Safety relief valve hydrostatic test and gasket seal replacement.', status: 'in_progress', date: '2026-11-28' },
            { id: 3, name: 'Laminar Air Flow Cabinet', code: 'EQ-BT-006', desc: 'HEPA filter pressure differential monitoring and UV germicidal tube radiometry.', status: 'scheduled', date: '2026-12-05' },
          ].map((m) => (
            <div key={m.id} className="aayvagam-card p-4 flex flex-wrap justify-between gap-2">
              <div>
                <h4 className="font-heading font-bold text-sm text-[#17212B]">{m.name} ({m.code})</h4>
                <p className="text-xs text-[#64748B] mt-1">{m.desc}</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-bold capitalize h-fit ${
                m.status === 'completed' ? 'bg-[#D9F8E8] text-[#0B8F68]' : 'bg-[#FEF9EC] text-[#B45309]'
              }`}>
                {m.status.replace('_', ' ')} • {m.date}
              </span>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'calibration' && (
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <h3 className="font-heading font-bold text-base text-[#17212B]">Analytical Calibration Certificates</h3>
          </div>
          {[
            { id: 1, name: 'UV-Vis Spectrophotometer', code: 'EQ-BT-002', last: '2026-10-15', next: '2027-04-15', cert: 'NABL-CAL-8891' },
            { id: 2, name: 'Thermal Cycler (PCR Machine)', code: 'EQ-BT-001', last: '2026-09-01', next: '2027-03-01', cert: 'NABL-CAL-7420' },
            { id: 3, name: 'Analytical Semi-Micro Balance', code: 'EQ-BT-009', last: '2026-11-05', next: '2027-05-05', cert: 'ISO17025-BAL-102' },
          ].map((c) => (
            <div key={c.id} className="aayvagam-card p-4 flex flex-wrap justify-between gap-2">
              <div>
                <h4 className="font-heading font-bold text-sm text-[#17212B]">{c.name} ({c.code})</h4>
                <p className="text-xs text-[#64748B] mt-1">
                  Last: {c.last} • Next Due: <strong>{c.next}</strong> • Certificate Ref: <span className="font-mono">{c.cert}</span>
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#D9F8E8] text-[#0B8F68] text-xs font-bold capitalize h-fit">
                Certified Valid
              </span>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'safety' && (
        <div className="space-y-3">
          <h3 className="font-heading font-bold text-base text-[#17212B]">Biohazardous & Chemical Waste Disposal Log</h3>
          {[
            { id: 1, title: 'Microbial Culture Agar Plates (Autoclaved)', cat: 'Biohazard Category A', desc: 'Saturated steam autoclaving at 121°C for 30 minutes in biohazard autoclave bags before authorized biomedical incinerator handover.', date: '2026-11-26' },
            { id: 2, title: 'Phenol-Chloroform-Isoamyl Organic Waste', cat: 'Halogenated Organic Solvents', desc: 'Collected in dedicated amber glass heavy-wall bottles in ventilated chemical storage bunker.', date: '2026-11-24' },
            { id: 3, title: 'Ethidium Bromide & GelRed Nucleic Acid Stains', cat: 'Mutagenic Chemical Waste', desc: 'Adsorbed onto activated carbon extraction matrix and filtered prior to disposal.', date: '2026-11-22' },
          ].map((r) => (
            <div key={r.id} className="aayvagam-card p-4 space-y-1">
              <div className="flex justify-between">
                <h4 className="font-heading font-bold text-sm text-[#17212B]">{r.title}</h4>
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-[#FEF2F2] text-[#EF4444] capitalize">{r.cat}</span>
              </div>
              <p className="text-xs text-[#64748B]">{r.desc}</p>
              <p className="text-[11px] text-[#64748B]">Date Recorded: {r.date}</p>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'prep' && (
        <div className="space-y-3">
          <h3 className="font-heading font-bold text-base text-[#17212B]">Practical Preparation Checklist for Scheduled Sessions</h3>
          {[
            { id: 1, name: 'B.Sc. Biotech Sem IV - Molecular Biology Practicals', date: 'Upcoming: Tuesday 2:00 PM', chems: ['10X TAE Buffer', 'Agarose Powder', '1 kb DNA Ladder', 'GelRed Fluorophore'], status: 'ready' },
            { id: 2, name: 'M.Tech Fermentation Lab - Bioreactor Sterilization', date: 'Upcoming: Thursday 10:00 AM', chems: ['Nutrient Broth 5L', 'Antifoam A', '1M NaOH', '1M HCl'], status: 'pending' },
          ].map((p) => (
            <div key={p.id} className="aayvagam-card p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h4 className="font-heading font-bold text-base text-[#17212B]">{p.name}</h4>
                <p className="text-xs text-[#64748B] mt-1">
                  Scheduled: <strong>{p.date}</strong> • Reagents Prepared: {p.chems.join(', ')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => togglePrep(p)}
                className={`px-4 py-2 rounded-xl text-xs font-bold capitalize transition-colors ${
                  p.status === 'ready'
                    ? 'bg-[#D9F8E8] text-[#0B8F68] border border-[#0B8F68]'
                    : 'bg-[#FEF9EC] text-[#B45309] border border-[#F4B544]'
                }`}
              >
                Status: {p.status} (Click to toggle)
              </button>
            </div>
          ))}
        </div>
      )}

      {(activeTab === 'reports' || activeTab === 'reminders') && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="aayvagam-card p-5 space-y-3">
            <h3 className="font-heading font-bold text-base text-[#17212B]">Low Stock Reagents Report</h3>
            {chemicals.filter((c) => c.is_low_stock).length === 0 ? (
              <p className="text-xs text-[#0B8F68] font-semibold">✓ All chemicals and reagents are currently above reorder threshold.</p>
            ) : (
              chemicals.filter((c) => c.is_low_stock).map((c) => (
                <div key={c.id} className="p-2.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs">
                  <span className="font-bold text-[#EF4444]">• {c.name}</span> — Currently {c.quantity} {c.unit} (Minimum threshold: {c.min_threshold} {c.unit})
                </div>
              ))
            )}
          </div>
          <div className="aayvagam-card p-5 space-y-3">
            <h3 className="font-heading font-bold text-base text-[#17212B]">Scheduled Instrument Maintenance</h3>
            <div className="p-3 rounded-lg bg-[#F0FAF4] border border-[#D9F8E8] text-xs space-y-1">
              <p className="font-bold text-[#0B8F68]">• Steam Autoclave Safety Valve Hydro-Test</p>
              <p className="text-[#64748B]">Scheduled next Monday 9:00 AM with certified biomedical engineer.</p>
            </div>
            <div className="p-3 rounded-lg bg-[#F0FAF4] border border-[#D9F8E8] text-xs space-y-1">
              <p className="font-bold text-[#0B8F68]">• UV-Vis Spectrophotometer Deuterium Lamp Check</p>
              <p className="text-[#64748B]">Planned photometer baseline stability check.</p>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'profile' && (
        <div className="aayvagam-card p-6 max-w-lg space-y-2 text-sm">
          <h2 className="font-heading text-xl font-extrabold text-[#17212B]">Technician Profile</h2>
          <p><strong>Name:</strong> {user?.full_name || 'Suresh Kumar'}</p>
          <p><strong>Email:</strong> {user?.email || 'tech@aayvagam.edu'}</p>
          <p><strong>Staff ID:</strong> {user?.identifier || 'TECH-LAB-019'}</p>
          <p><strong>Department:</strong> {user?.department || 'Central Instrumentation Facility'}</p>
        </div>
      )}
    </DashboardLayout>
  );
};
