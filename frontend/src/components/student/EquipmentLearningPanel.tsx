import React, { useEffect, useState } from 'react';
import { Microscope, Search, ShieldAlert, Wrench } from 'lucide-react';
import { apiFetch } from '../../lib/api';
import type { EquipmentItem } from '../../types';

export const EquipmentLearningPanel: React.FC = () => {
  const [items, setItems] = useState<EquipmentItem[]>([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [selected, setSelected] = useState<EquipmentItem | null>(null);

  useEffect(() => {
    apiFetch<EquipmentItem[]>('/equipment/items/').then(setItems).catch(() => {});
  }, []);

  const categories = ['all', ...Array.from(new Set(items.map((i) => i.category)))];
  const filtered = items.filter(
    (i) =>
      (category === 'all' || i.category === category) &&
      (!query.trim() ||
        i.name.toLowerCase().includes(query.toLowerCase()) ||
        i.purpose.toLowerCase().includes(query.toLowerCase()))
  );

  return (
    <div className="space-y-5">
      <div className="aayvagam-card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search equipment by name or purpose..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-[#E2EAE5] text-sm"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-[#E2EAE5] bg-white text-sm"
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              {c === 'all' ? 'All Categories' : c}
            </option>
          ))}
        </select>
      </div>

      {selected ? (
        <div className="aayvagam-card p-6 space-y-5">
          <button
            type="button"
            onClick={() => setSelected(null)}
            className="text-xs font-semibold text-[#0B8F68] hover:underline"
          >
            ← Back to Equipment Library
          </button>

          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="text-xs font-bold text-[#0B8F68] uppercase">
                {selected.equipment_id} • {selected.category}
              </span>
              <h2 className="font-heading text-2xl font-extrabold text-[#17212B] mt-1">
                {selected.name}
              </h2>
              <p className="text-sm text-[#64748B] mt-1">Location: {selected.location}</p>
            </div>
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold capitalize ${
                selected.status === 'available'
                  ? 'bg-[#D9F8E8] text-[#0B8F68]'
                  : 'bg-[#FEF9EC] text-[#B45309]'
              }`}
            >
              {selected.status.replace('_', ' ')}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="aayvagam-soft-card p-4">
              <h3 className="font-heading font-bold text-sm text-[#0B8F68] mb-1">Purpose</h3>
              <p className="text-sm text-[#17212B]">{selected.purpose}</p>
            </div>
            <div className="aayvagam-soft-card p-4">
              <h3 className="font-heading font-bold text-sm text-[#0B8F68] mb-1">
                Working Principle
              </h3>
              <p className="text-sm text-[#17212B]">{selected.working_principle}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl border border-[#E2EAE5]">
              <h3 className="font-heading font-bold text-sm text-[#17212B] mb-2">
                Parts & Components
              </h3>
              <ul className="list-disc list-inside text-sm text-[#64748B] space-y-1">
                {selected.parts_components.map((p, i) => (
                  <li key={i}>{p}</li>
                ))}
              </ul>
            </div>
            <div className="p-4 rounded-xl border border-[#E2EAE5]">
              <h3 className="font-heading font-bold text-sm text-[#17212B] mb-2">
                Operating Instructions
              </h3>
              <ol className="list-decimal list-inside text-sm text-[#64748B] space-y-1">
                {selected.operating_instructions.map((op, i) => (
                  <li key={i}>{op}</li>
                ))}
              </ol>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA]">
              <h3 className="font-heading font-bold text-sm text-[#EF4444] flex items-center gap-1.5 mb-2">
                <ShieldAlert className="w-4 h-4" /> Safety Precautions
              </h3>
              <ul className="list-disc list-inside text-sm text-[#7F1D1D] space-y-1">
                {selected.safety_precautions.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
            <div className="p-4 rounded-xl border border-[#E2EAE5]">
              <h3 className="font-heading font-bold text-sm text-[#17212B] flex items-center gap-1.5 mb-2">
                <Wrench className="w-4 h-4 text-[#0B8F68]" /> Maintenance & Applications
              </h3>
              <p className="text-sm text-[#64748B] mb-2">{selected.maintenance_info}</p>
              <div className="flex flex-wrap gap-1.5">
                {selected.applications.map((a, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-0.5 rounded-full bg-[#F0FAF4] border border-[#D9F8E8] text-xs font-medium text-[#0B8F68]"
                  >
                    {a}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelected(item)}
              className="aayvagam-card p-5 text-left hover:border-[#0B8F68] transition-colors flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#0B8F68]">{item.equipment_id}</span>
                  <Microscope className="w-5 h-5 text-[#0B8F68]" />
                </div>
                <h3 className="font-heading font-bold text-base text-[#17212B]">{item.name}</h3>
                <p className="text-xs text-[#64748B] line-clamp-3">{item.purpose}</p>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[#E2EAE5] text-xs">
                <span className="text-[#64748B]">{item.category}</span>
                <span className="font-semibold text-[#0B8F68]">View Guide →</span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
