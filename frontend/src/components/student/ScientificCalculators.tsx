import React, { useState } from 'react';
import { Calculator, RotateCcw } from 'lucide-react';

type CalcTab = 'molarity' | 'reagent' | 'serial' | 'units';

const UNIT_FACTORS: Record<string, Record<string, number>> = {
  volume: { L: 1, mL: 1e-3, 'µL': 1e-6, nL: 1e-9 },
  mass: { kg: 1e3, g: 1, mg: 1e-3, 'µg': 1e-6, ng: 1e-9 },
  concentration: { M: 1, mM: 1e-3, 'µM': 1e-6, nM: 1e-9 },
  length: { m: 1, cm: 1e-2, mm: 1e-3, 'µm': 1e-6, nm: 1e-9 },
};

export const ScientificCalculators: React.FC = () => {
  const [tab, setTab] = useState<CalcTab>('molarity');

  // A. Molarity & Dilution
  const [c1, setC1] = useState('10');
  const [c1Unit, setC1Unit] = useState('M');
  const [c2, setC2] = useState('1');
  const [c2Unit, setC2Unit] = useState('M');
  const [v2, setV2] = useState('100');
  const [v2Unit, setV2Unit] = useState('mL');

  // B. Reagent Prep
  const [chemName, setChemName] = useState('Sodium Chloride (NaCl)');
  const [desiredM, setDesiredM] = useState('0.5');
  const [reqVolMl, setReqVolMl] = useState('250');
  const [mw, setMw] = useState('58.44');

  // C. Serial Dilution
  const [initConc, setInitConc] = useState('100');
  const [initUnit, setInitUnit] = useState('mg/mL');
  const [dilFactor, setDilFactor] = useState('10');
  const [stepsCount, setStepsCount] = useState('5');
  const [transferVol, setTransferVol] = useState('1');

  // D. Unit Converter
  const [uCategory, setUCategory] = useState<'volume' | 'mass' | 'concentration' | 'length' | 'temperature'>('volume');
  const [uVal, setUVal] = useState('1');
  const [uFrom, setUFrom] = useState('mL');
  const [uTo, setUTo] = useState('µL');

  // Calculations
  const c1M = Number(c1) * (UNIT_FACTORS.concentration[c1Unit] || 1);
  const c2M = Number(c2) * (UNIT_FACTORS.concentration[c2Unit] || 1);
  const v2L = Number(v2) * (UNIT_FACTORS.volume[v2Unit] || 1);
  const validDilution = c1M > 0 && c2M > 0 && v2L > 0 && c2M <= c1M;
  const v1L = validDilution ? (c2M * v2L) / c1M : 0;
  const v1InV2Unit = v1L / (UNIT_FACTORS.volume[v2Unit] || 1);
  const solventInV2Unit = Math.max(0, Number(v2) - v1InV2Unit);

  const validReagent = Number(desiredM) > 0 && Number(reqVolMl) > 0 && Number(mw) > 0;
  const reqGrams = validReagent ? Number(desiredM) * (Number(reqVolMl) / 1000) * Number(mw) : 0;

  const validSerial = Number(initConc) > 0 && Number(dilFactor) > 1 && Number(stepsCount) >= 1 && Number(stepsCount) <= 12;
  const serialRows = validSerial
    ? Array.from({ length: Number(stepsCount) }, (_, idx) => {
        const step = idx + 1;
        const factor = Math.pow(Number(dilFactor), step);
        const conc = Number(initConc) / factor;
        return { step, factor, conc };
      })
    : [];

  const convertUnits = () => {
    const val = Number(uVal);
    if (Number.isNaN(val)) return '—';
    if (uCategory === 'temperature') {
      let c = val;
      if (uFrom === 'K') c = val - 273.15;
      if (uFrom === '°F') c = ((val - 32) * 5) / 9;
      if (uTo === 'K') return (c + 273.15).toFixed(2);
      if (uTo === '°F') return ((c * 9) / 5 + 32).toFixed(2);
      return c.toFixed(2);
    }
    const table = UNIT_FACTORS[uCategory];
    if (!table || !table[uFrom] || !table[uTo]) return '—';
    const base = val * table[uFrom];
    const out = base / table[uTo];
    return out < 0.001 || out > 1e5 ? out.toExponential(4) : Number(out.toPrecision(6)).toString();
  };

  const resetAll = () => {
    if (tab === 'molarity') { setC1('10'); setC2('1'); setV2('100'); }
    if (tab === 'reagent') { setChemName('Sodium Chloride (NaCl)'); setDesiredM('0.5'); setReqVolMl('250'); setMw('58.44'); }
    if (tab === 'serial') { setInitConc('100'); setDilFactor('10'); setStepsCount('5'); setTransferVol('1'); }
    if (tab === 'units') { setUVal('1'); }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            ['molarity', 'Molarity & Dilution'],
            ['reagent', 'Reagent Preparation'],
            ['serial', 'Serial Dilution'],
            ['units', 'Unit Converter'],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id as CalcTab)}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors ${
                tab === id
                  ? 'bg-[#0B8F68] text-white border-[#0B8F68]'
                  : 'bg-white text-[#17212B] border-[#E2EAE5] hover:bg-[#F0FAF4]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={resetAll}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#E2EAE5] bg-white text-xs font-semibold text-[#64748B] hover:text-[#0B8F68]"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset
        </button>
      </div>

      {tab === 'molarity' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="aayvagam-card p-5 space-y-4">
            <h3 className="font-heading font-bold text-base text-[#17212B] flex items-center gap-2">
              <Calculator className="w-4 h-4 text-[#0B8F68]" /> C₁V₁ = C₂V₂ Dilution Inputs
            </h3>
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-[#64748B] mb-1">Stock Conc. (C₁)</label>
                <input type="number" min="0" step="any" value={c1} onChange={(e) => setC1(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#64748B] mb-1">Unit</label>
                <select value={c1Unit} onChange={(e) => setC1Unit(e.target.value)} className="w-full px-2 py-2 rounded-xl border border-[#E2EAE5] text-sm bg-white">
                  {Object.keys(UNIT_FACTORS.concentration).map((u) => <option key={u}>{u}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-[#64748B] mb-1">Target Conc. (C₂)</label>
                <input type="number" min="0" step="any" value={c2} onChange={(e) => setC2(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#64748B] mb-1">Unit</label>
                <select value={c2Unit} onChange={(e) => setC2Unit(e.target.value)} className="w-full px-2 py-2 rounded-xl border border-[#E2EAE5] text-sm bg-white">
                  {Object.keys(UNIT_FACTORS.concentration).map((u) => <option key={u}>{u}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-[#64748B] mb-1">Final Volume (V₂)</label>
                <input type="number" min="0" step="any" value={v2} onChange={(e) => setV2(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#64748B] mb-1">Unit</label>
                <select value={v2Unit} onChange={(e) => setV2Unit(e.target.value)} className="w-full px-2 py-2 rounded-xl border border-[#E2EAE5] text-sm bg-white">
                  {Object.keys(UNIT_FACTORS.volume).map((u) => <option key={u}>{u}</option>)}
                </select>
              </div>
            </div>
          </div>

          <div className="aayvagam-soft-card p-5 space-y-3">
            <h3 className="font-heading font-bold text-base text-[#17212B]">Step-by-Step Result</h3>
            {validDilution ? (
              <>
                <div className="p-4 rounded-xl bg-white border border-[#D9F8E8]">
                  <p className="text-xs text-[#64748B]">Required Stock Volume (V₁)</p>
                  <p className="font-heading text-2xl font-extrabold text-[#0B8F68]">
                    {v1InV2Unit.toFixed(3)} {v2Unit}
                  </p>
                  <p className="text-xs text-[#64748B] mt-1">
                    Add <strong>{solventInV2Unit.toFixed(3)} {v2Unit}</strong> of diluent/buffer to reach {v2} {v2Unit}.
                  </p>
                </div>
                <ol className="text-xs text-[#17212B] space-y-1.5 list-decimal list-inside">
                  <li>Convert concentrations to Molar: C₁ = {c1M} M, C₂ = {c2M} M.</li>
                  <li>Apply V₁ = (C₂ × V₂) / C₁ = ({c2M} × {v2} {v2Unit}) / {c1M}.</li>
                  <li>Pipette {v1InV2Unit.toFixed(3)} {v2Unit} of stock into {solventInV2Unit.toFixed(3)} {v2Unit} solvent.</li>
                </ol>
              </>
            ) : (
              <p className="text-sm text-[#EF4444]">
                Enter positive values with Target Concentration (C₂) ≤ Stock Concentration (C₁).
              </p>
            )}
          </div>
        </div>
      )}

      {tab === 'reagent' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="aayvagam-card p-5 space-y-3">
            <h3 className="font-heading font-bold text-base text-[#17212B]">Reagent Preparation</h3>
            <div>
              <label className="block text-xs font-semibold text-[#64748B] mb-1">Chemical Name</label>
              <input value={chemName} onChange={(e) => setChemName(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm" />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#64748B] mb-1">Molarity (M)</label>
                <input type="number" min="0" step="any" value={desiredM} onChange={(e) => setDesiredM(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#64748B] mb-1">Volume (mL)</label>
                <input type="number" min="0" step="any" value={reqVolMl} onChange={(e) => setReqVolMl(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#64748B] mb-1">MW (g/mol)</label>
                <input type="number" min="0" step="any" value={mw} onChange={(e) => setMw(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm" />
              </div>
            </div>
          </div>

          <div className="aayvagam-soft-card p-5 space-y-3">
            <h3 className="font-heading font-bold text-base text-[#17212B]">Required Mass</h3>
            {validReagent ? (
              <>
                <div className="p-4 rounded-xl bg-white border border-[#D9F8E8]">
                  <p className="text-xs text-[#64748B]">Weigh for {chemName}</p>
                  <p className="font-heading text-2xl font-extrabold text-[#0B8F68]">
                    {reqGrams < 0.01 ? `${(reqGrams * 1000).toFixed(3)} mg` : `${reqGrams.toFixed(4)} g`}
                  </p>
                </div>
                <p className="text-xs text-[#17212B]">
                  <strong>Formula:</strong> Mass (g) = Molarity (mol/L) × Volume (L) × Molecular Weight (g/mol)
                  = {desiredM} × {(Number(reqVolMl) / 1000).toFixed(4)} × {mw} = <strong>{reqGrams.toFixed(4)} g</strong>.
                </p>
                <p className="text-xs text-[#64748B]">
                  Dissolve completely in ~70% of the final solvent volume, adjust pH if required, and make up to {reqVolMl} mL.
                </p>
              </>
            ) : (
              <p className="text-sm text-[#EF4444]">Enter positive Molarity, Volume, and Molecular Weight.</p>
            )}
          </div>
        </div>
      )}

      {tab === 'serial' && (
        <div className="space-y-4">
          <div className="aayvagam-card p-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#64748B] mb-1">Initial Conc.</label>
              <input type="number" min="0" step="any" value={initConc} onChange={(e) => setInitConc(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#64748B] mb-1">Dilution Factor (DF)</label>
              <input type="number" min="1.1" step="any" value={dilFactor} onChange={(e) => setDilFactor(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#64748B] mb-1">Steps (1–12)</label>
              <input type="number" min="1" max="12" value={stepsCount} onChange={(e) => setStepsCount(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#64748B] mb-1">Transfer Vol (mL)</label>
              <input type="number" min="0.01" step="any" value={transferVol} onChange={(e) => setTransferVol(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm" />
            </div>
          </div>

          <div className="aayvagam-card p-5 overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-[#E2EAE5] text-left text-[#64748B]">
                  <th className="py-2 pr-3">Tube #</th>
                  <th className="py-2 pr-3">Dilution</th>
                  <th className="py-2 pr-3">Diluent Volume</th>
                  <th className="py-2">Concentration ({initUnit})</th>
                </tr>
              </thead>
              <tbody>
                {serialRows.map((r) => (
                  <tr key={r.step} className="border-b border-[#E2EAE5]/60">
                    <td className="py-2 pr-3 font-semibold">Tube {r.step}</td>
                    <td className="py-2 pr-3">1 : {r.factor.toLocaleString()}</td>
                    <td className="py-2 pr-3">
                      {((Number(dilFactor) - 1) * Number(transferVol)).toFixed(2)} mL + {transferVol} mL transfer
                    </td>
                    <td className="py-2 font-semibold text-[#0B8F68]">{r.conc.toExponential(3)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'units' && (
        <div className="aayvagam-card p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#64748B] mb-1">Category</label>
              <select
                value={uCategory}
                onChange={(e) => {
                  const cat = e.target.value as any;
                  setUCategory(cat);
                  if (cat === 'temperature') { setUFrom('°C'); setUTo('K'); }
                  else {
                    const keys = Object.keys(UNIT_FACTORS[cat]);
                    setUFrom(keys[0]);
                    setUTo(keys[1] || keys[0]);
                  }
                }}
                className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm bg-white"
              >
                <option value="volume">Volume</option>
                <option value="mass">Mass</option>
                <option value="concentration">Concentration</option>
                <option value="length">Length</option>
                <option value="temperature">Temperature</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#64748B] mb-1">Value</label>
              <input type="number" step="any" value={uVal} onChange={(e) => setUVal(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#64748B] mb-1">From</label>
              <select value={uFrom} onChange={(e) => setUFrom(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm bg-white">
                {(uCategory === 'temperature' ? ['°C', 'K', '°F'] : Object.keys(UNIT_FACTORS[uCategory])).map((u) => (
                  <option key={u}>{u}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#64748B] mb-1">To</label>
              <select value={uTo} onChange={(e) => setUTo(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-[#E2EAE5] text-sm bg-white">
                {(uCategory === 'temperature' ? ['°C', 'K', '°F'] : Object.keys(UNIT_FACTORS[uCategory])).map((u) => (
                  <option key={u}>{u}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="aayvagam-soft-card p-4 flex items-center justify-between">
            <span className="text-sm text-[#64748B]">Converted Value</span>
            <span className="font-heading text-2xl font-extrabold text-[#0B8F68]">
              {convertUnits()} {uTo}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
