import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface VisualProps {
  term: string;
  category: string;
  isInteractive?: boolean;
}

export const DictionaryVisualDispatcher: React.FC<VisualProps> = ({
  term,
  category,
  isInteractive = false,
}) => {
  const norm = term.toLowerCase();

  if (norm.includes('agarose')) return <AgaroseVisual isInteractive={isInteractive} />;
  if (norm.includes('autoclave')) return <AutoclaveVisual isInteractive={isInteractive} />;
  if (norm.includes('bioreactor')) return <BioreactorVisual isInteractive={isInteractive} />;
  if (norm.includes('bradford')) return <BradfordVisual isInteractive={isInteractive} />;
  if (norm.includes('colony') || norm.includes('cfu')) return <CfuVisual isInteractive={isInteractive} />;
  if (norm.includes('crispr')) return <CrisprVisual isInteractive={isInteractive} />;
  if (norm.includes('denaturation')) return <DenaturationVisual isInteractive={isInteractive} />;
  if (norm.includes('elisa')) return <ElisaVisual isInteractive={isInteractive} />;
  if (norm.includes('electroporation')) return <ElectroporationVisual isInteractive={isInteractive} />;
  if (norm.includes('hplc') || norm.includes('chromatography')) return <HplcVisual isInteractive={isInteractive} />;
  if (norm.includes('laminar')) return <LaminarVisual isInteractive={isInteractive} />;
  if (norm.includes('micropipette') || norm.includes('pipette')) return <MicropipetteVisual isInteractive={isInteractive} />;
  if (norm.includes('density') || norm.includes('optical')) return <OdVisual isInteractive={isInteractive} />;
  if (norm.includes('pcr') || norm.includes('polymerase')) return <PcrVisual isInteractive={isInteractive} />;
  if (norm.includes('plasmid')) return <PlasmidVisual isInteractive={isInteractive} />;
  if (norm.includes('rpm') || norm.includes('centrifuge')) return <RpmVisual isInteractive={isInteractive} />;

  return <GenericBiotechVisual term={term} category={category} isInteractive={isInteractive} />;
};

// 1. AGAROSE GEL VISUAL
const AgaroseVisual: React.FC<{ isInteractive: boolean }> = ({ isInteractive }) => {
  const [voltageOn, setVoltageOn] = useState(true);

  return (
    <div className={`w-full rounded-2xl bg-[#0B151E] p-3 text-white border border-[#16302B] ${isInteractive ? 'h-64' : 'h-36'} relative overflow-hidden flex flex-col justify-between`}>
      <div className="flex justify-between items-center text-[11px] font-mono text-emerald-400">
        <span>Agarose Gel Pores & DNA Migration</span>
        <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 font-bold">100V DC • 1X TAE</span>
      </div>

      <div className="relative flex-1 my-2 rounded-xl bg-slate-900/90 border border-slate-700/60 overflow-hidden flex items-center justify-around px-4">
        {/* Cathode & Anode */}
        <div className="absolute left-1 top-2 bottom-2 w-1.5 bg-slate-600 rounded flex flex-col justify-center items-center text-[8px] text-white font-mono">(-)</div>
        <div className="absolute right-1 top-2 bottom-2 w-1.5 bg-red-600 rounded flex flex-col justify-center items-center text-[8px] text-white font-mono">(+)</div>

        {/* Pores Grid */}
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#10B981_1px,transparent_1px)] [background-size:12px_12px]" />

        {/* Migrating DNA Bands */}
        {[
          { size: '1.5 kb', color: '#10B981', xRange: [20, 80], dur: 4.5 },
          { size: '500 bp', color: '#38BDF8', xRange: [20, 180], dur: 3.2 },
          { size: '100 bp', color: '#F59E0B', xRange: [20, 260], dur: 2.1 },
        ].map((band, idx) => (
          <motion.div
            key={idx}
            animate={voltageOn ? { x: band.xRange } : {}}
            transition={{ duration: band.dur, repeat: Infinity, ease: 'linear' }}
            className="absolute top-1/2 -translate-y-1/2 w-4 h-10 rounded shadow-md flex items-center justify-center text-[8px] font-mono font-bold"
            style={{ backgroundColor: band.color, boxShadow: `0 0 10px ${band.color}` }}
          >
            <span className="transform -rotate-90 text-[7px] text-black">{band.size}</span>
          </motion.div>
        ))}
      </div>

      {isInteractive && (
        <div className="flex justify-between items-center pt-1 border-t border-slate-800 text-[11px]">
          <span className="text-slate-400">Smaller 100 bp fragments sieve faster towards (+) anode</span>
          <button
            onClick={() => setVoltageOn(!voltageOn)}
            className="px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-[10px]"
          >
            {voltageOn ? 'Pause Voltage' : 'Resume 100V'}
          </button>
        </div>
      )}
    </div>
  );
};

// 2. AUTOCLAVE VISUAL
const AutoclaveVisual: React.FC<{ isInteractive: boolean }> = ({ isInteractive }) => {
  return (
    <div className={`w-full rounded-2xl bg-[#0E1A24] p-3 text-white border border-[#1E3A4C] ${isInteractive ? 'h-64' : 'h-36'} relative overflow-hidden flex flex-col justify-between`}>
      <div className="flex justify-between items-center text-[11px] font-mono text-cyan-400">
        <span>Saturated Steam Pressure Chamber</span>
        <span className="text-amber-400 font-bold">121°C • 15 PSI</span>
      </div>

      <div className="relative flex-1 my-2 rounded-xl bg-slate-900 border border-cyan-800/60 overflow-hidden flex items-center justify-center">
        {/* Chamber Hull */}
        <div className="w-24 h-20 rounded-full border-4 border-cyan-500/80 flex items-center justify-center relative shadow-[0_0_20px_rgba(6,182,212,0.2)]">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
            className="w-16 h-16 rounded-full border border-dashed border-cyan-300/40"
          />
          <div className="text-center z-10">
            <span className="text-xs font-mono font-extrabold text-amber-300">121°C</span>
            <span className="block text-[8px] text-slate-300">103 kPa</span>
          </div>
        </div>

        {/* Steam vapor particles */}
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            animate={{ y: [15, -20], opacity: [0, 0.8, 0], scale: [0.6, 1.2] }}
            transition={{ duration: 2, repeat: Infinity, delay: i * 0.35 }}
            className="absolute w-2 h-2 rounded-full bg-cyan-200 blur-[1px]"
            style={{ left: `${30 + i * 8}%`, bottom: '20%' }}
          />
        ))}
      </div>

      <div className="flex justify-between items-center text-[10px] text-slate-400">
        <span>Kills vegetative cells & Geobacillus endospores</span>
        <span className="text-emerald-400 font-semibold">Sterilization Verified</span>
      </div>
    </div>
  );
};

// 3. BIOREACTOR VISUAL
const BioreactorVisual: React.FC<{ isInteractive: boolean }> = () => {
  return (
    <div className="w-full rounded-2xl bg-[#09141E] p-3 text-white border border-[#153243] h-36 relative overflow-hidden flex flex-col justify-between">
      <div className="flex justify-between items-center text-[11px] font-mono text-emerald-400">
        <span>Stirred-Tank Bioreactor (STR)</span>
        <span className="text-cyan-300">DO 40% • pH 7.2</span>
      </div>

      <div className="relative flex-1 my-1 rounded-xl bg-slate-900 border border-slate-800 overflow-hidden flex items-center justify-center">
        {/* Impeller shaft */}
        <div className="absolute top-1 bottom-3 w-1 bg-slate-400 rounded" />
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
          className="w-12 h-3 rounded bg-emerald-500/80 shadow-[0_0_12px_#10B981]"
        />

        {/* Aeration bubbles */}
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={i}
            animate={{ y: [25, -25], opacity: [0.2, 0.9, 0], x: [0, (i % 2 === 0 ? 8 : -8)] }}
            transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.2 }}
            className="absolute w-1.5 h-1.5 rounded-full bg-cyan-300/80"
            style={{ left: `${35 + (i * 4)}%` }}
          />
        ))}
      </div>

      <div className="text-[10px] text-slate-400 flex justify-between">
        <span>Rushton Impeller & Oxygen Sparger</span>
        <span className="text-emerald-400 font-mono">350 RPM</span>
      </div>
    </div>
  );
};

// 4. BRADFORD ASSAY VISUAL
const BradfordVisual: React.FC<{ isInteractive: boolean }> = () => {
  return (
    <div className="w-full rounded-2xl bg-[#0F172A] p-3 text-white border border-slate-700 h-36 relative overflow-hidden flex flex-col justify-between">
      <div className="flex justify-between items-center text-[11px] font-mono">
        <span className="text-amber-400">Coomassie G-250 Shift</span>
        <span className="text-blue-400 font-bold">465 nm → 595 nm</span>
      </div>

      <div className="relative flex-1 my-2 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-around px-6">
        <div className="text-center">
          <div className="w-8 h-12 rounded-lg bg-amber-600/80 border border-amber-400 mx-auto shadow-inner flex items-center justify-center text-[8px] font-bold">
            Free
          </div>
          <span className="text-[9px] text-amber-300 block mt-1">465 nm (Red)</span>
        </div>

        <motion.div
          animate={{ x: [0, 6, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="text-xs text-slate-400 font-bold"
        >
          + Protein →
        </motion.div>

        <div className="text-center">
          <div className="w-8 h-12 rounded-lg bg-blue-600 border border-blue-400 mx-auto shadow-[0_0_12px_#3B82F6] flex items-center justify-center text-[8px] font-bold">
            Bound
          </div>
          <span className="text-[9px] text-blue-300 block mt-1">595 nm (Blue)</span>
        </div>
      </div>

      <div className="text-[10px] text-slate-400 flex justify-between">
        <span>Linear A595 ∝ BSA Protein [mg/mL]</span>
        <span className="text-blue-400 font-semibold">Beer-Lambert</span>
      </div>
    </div>
  );
};

// 5. CFU COLONY PLATE VISUAL
const CfuVisual: React.FC<{ isInteractive: boolean }> = () => {
  return (
    <div className="w-full rounded-2xl bg-[#091512] p-3 text-white border border-[#14352B] h-36 relative overflow-hidden flex flex-col justify-between">
      <div className="flex justify-between items-center text-[11px] font-mono text-emerald-400">
        <span>Colony Forming Units (CFU)</span>
        <span className="text-amber-300 font-bold">30–300 Range</span>
      </div>

      <div className="relative flex-1 my-1 rounded-xl bg-slate-950 flex items-center justify-center">
        <div className="w-20 h-20 rounded-full border-2 border-slate-500 bg-[#784d1c]/40 relative overflow-hidden flex items-center justify-center">
          {[...Array(12)].map((_, i) => (
            <motion.div
              key={i}
              animate={{ scale: [1, 1.25, 1], opacity: [0.7, 1, 0.7] }}
              transition={{ duration: 2, repeat: Infinity, delay: i * 0.15 }}
              className="absolute w-2 h-2 rounded-full bg-amber-200 border border-amber-400 shadow-[0_0_4px_#FDE047]"
              style={{
                top: `${20 + (i * 19) % 65}%`,
                left: `${20 + (i * 27) % 65}%`,
              }}
            />
          ))}
        </div>
      </div>

      <div className="text-[10px] text-slate-400 flex justify-between">
        <span>CFU/mL = (Count × 10ⁿ) / Vol</span>
        <span className="text-emerald-400 font-mono">1.84 × 10⁷ CFU/mL</span>
      </div>
    </div>
  );
};

// 6. CRISPR-CAS9 VISUAL
const CrisprVisual: React.FC<{ isInteractive: boolean }> = () => {
  return (
    <div className="w-full rounded-2xl bg-[#0B1522] p-3 text-white border border-[#18314F] h-36 relative overflow-hidden flex flex-col justify-between">
      <div className="flex justify-between items-center text-[11px] font-mono text-cyan-300">
        <span>CRISPR-Cas9 Endonuclease</span>
        <span className="text-rose-400 font-bold">PAM: 5'-NGG-3'</span>
      </div>

      <div className="relative flex-1 my-1 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center px-4">
        {/* Target DNA strand */}
        <div className="absolute h-1.5 left-4 right-4 bg-emerald-500 rounded" />
        <div className="absolute h-1.5 left-4 right-4 top-[56%] bg-teal-400 rounded" />

        {/* Cas9 Ribonucleoprotein bubble */}
        <motion.div
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="relative z-10 w-24 h-12 rounded-2xl bg-cyan-700/80 border border-cyan-400 flex flex-col items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.4)]"
        >
          <span className="text-[10px] font-bold text-white">Cas9 + sgRNA</span>
          <span className="text-[8px] text-cyan-200">Target Cleavage</span>
        </motion.div>
      </div>

      <div className="text-[10px] text-slate-400 flex justify-between">
        <span>Site-specific double-strand break</span>
        <span className="text-cyan-400 font-semibold">Target Gene KO</span>
      </div>
    </div>
  );
};

// 7. DENATURATION VISUAL
const DenaturationVisual: React.FC<{ isInteractive: boolean }> = () => {
  return (
    <div className="w-full rounded-2xl bg-[#1A0E12] p-3 text-white border border-[#3E1B24] h-36 relative overflow-hidden flex flex-col justify-between">
      <div className="flex justify-between items-center text-[11px] font-mono text-rose-400">
        <span>DNA Duplex Denaturation</span>
        <span className="text-amber-300 font-bold">95°C Thermal Energy</span>
      </div>

      <div className="relative flex-1 my-1 rounded-xl bg-slate-950 flex flex-col justify-center items-center gap-2 overflow-hidden">
        {/* Strand 1 */}
        <motion.div
          animate={{ y: [-2, -8, -2], opacity: [0.8, 1, 0.8] }}
          transition={{ duration: 2.2, repeat: Infinity }}
          className="h-1.5 w-44 rounded bg-rose-500 shadow-[0_0_8px_#F43F5E]"
        />
        {/* H-bond rupture */}
        <div className="text-[8px] text-amber-300 font-mono">H-Bonds Rupture (95°C)</div>
        {/* Strand 2 */}
        <motion.div
          animate={{ y: [2, 8, 2], opacity: [0.8, 1, 0.8] }}
          transition={{ duration: 2.2, repeat: Infinity }}
          className="h-1.5 w-44 rounded bg-blue-500 shadow-[0_0_8px_#3B82F6]"
        />
      </div>

      <div className="text-[10px] text-slate-400 flex justify-between">
        <span>dsDNA Double Helix → 2 × ssDNA</span>
        <span className="text-rose-400 font-semibold">PCR Cycle Phase 1</span>
      </div>
    </div>
  );
};

// 8. ELISA VISUAL
const ElisaVisual: React.FC<{ isInteractive: boolean }> = () => {
  return (
    <div className="w-full rounded-2xl bg-[#091722] p-3 text-white border border-[#15344D] h-36 relative overflow-hidden flex flex-col justify-between">
      <div className="flex justify-between items-center text-[11px] font-mono text-cyan-300">
        <span>Sandwich ELISA Complex</span>
        <span className="text-emerald-400 font-bold">HRP • 450 nm</span>
      </div>

      <div className="relative flex-1 my-1 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center gap-2">
        {/* Capture Ab */}
        <div className="text-center">
          <div className="w-4 h-6 border-2 border-emerald-400 border-t-0 rounded-b mx-auto" />
          <span className="text-[8px] text-emerald-300">Capture Ab</span>
        </div>
        {/* Antigen */}
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 1.8, repeat: Infinity }}
          className="w-4 h-4 rounded-full bg-amber-400 shadow-[0_0_6px_#FBBF24]"
        />
        {/* Detection Ab */}
        <div className="text-center">
          <div className="w-4 h-6 border-2 border-cyan-400 border-b-0 rounded-t mx-auto" />
          <span className="text-[8px] text-cyan-300">Detect Ab + HRP</span>
        </div>
      </div>

      <div className="text-[10px] text-slate-400 flex justify-between">
        <span>TMB substrate → Blue colorimetric signal</span>
        <span className="text-cyan-400 font-mono">A450 Quant</span>
      </div>
    </div>
  );
};

// 9. ELECTROPORATION VISUAL
const ElectroporationVisual: React.FC<{ isInteractive: boolean }> = () => {
  return (
    <div className="w-full rounded-2xl bg-[#130E20] p-3 text-white border border-[#2B1F4A] h-36 relative overflow-hidden flex flex-col justify-between">
      <div className="flex justify-between items-center text-[11px] font-mono text-purple-300">
        <span>Electroporation Nanopores</span>
        <span className="text-amber-300 font-bold">1.8 kV Pulse</span>
      </div>

      <div className="relative flex-1 my-1 rounded-xl bg-slate-950 flex items-center justify-around px-4">
        {/* Membrane with transient pore */}
        <div className="relative w-36 h-8 rounded-full border-2 border-purple-500 bg-purple-950/40 flex items-center justify-center">
          <motion.div
            animate={{ width: [6, 18, 6], opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 1.6, repeat: Infinity }}
            className="h-full bg-cyan-400/80 rounded"
          />
          <span className="absolute text-[8px] text-purple-200">Transient Pore</span>
        </div>
        {/* Plasmid DNA enters */}
        <motion.div
          animate={{ x: [-15, 10, -15], rotate: 360 }}
          transition={{ duration: 2.2, repeat: Infinity }}
          className="w-4 h-4 rounded-full border-2 border-dashed border-emerald-400"
        />
      </div>

      <div className="text-[10px] text-slate-400 flex justify-between">
        <span>Electrocompetent E. coli transformation</span>
        <span className="text-purple-400 font-mono">1.8 kV / 0.1 cm</span>
      </div>
    </div>
  );
};

// 10. HPLC VISUAL
const HplcVisual: React.FC<{ isInteractive: boolean }> = () => {
  return (
    <div className="w-full rounded-2xl bg-[#08171E] p-3 text-white border border-[#123644] h-36 relative overflow-hidden flex flex-col justify-between">
      <div className="flex justify-between items-center text-[11px] font-mono text-teal-400">
        <span>Reversed-Phase HPLC Column</span>
        <span className="text-cyan-300">C18 • 400 Bar</span>
      </div>

      <div className="relative flex-1 my-1 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-around px-3">
        {/* Column */}
        <div className="w-16 h-8 rounded-lg bg-teal-900/80 border border-teal-500 flex items-center justify-center text-[9px] font-mono text-teal-200">
          C18 Column
        </div>
        {/* Chromatogram peak */}
        <div className="w-24 h-12 flex items-end border-b border-slate-600 px-1">
          <motion.div
            animate={{ height: ['15%', '85%', '15%'] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="w-6 mx-auto bg-cyan-400 rounded-t shadow-[0_0_8px_#22D3EE]"
          />
        </div>
      </div>

      <div className="text-[10px] text-slate-400 flex justify-between">
        <span>Hydrophobic partitioning & retention time</span>
        <span className="text-teal-400 font-bold">99.2% Purity</span>
      </div>
    </div>
  );
};

// 11. LAMINAR AIRFLOW VISUAL
const LaminarVisual: React.FC<{ isInteractive: boolean }> = () => {
  return (
    <div className="w-full rounded-2xl bg-[#091819] p-3 text-white border border-[#16383B] h-36 relative overflow-hidden flex flex-col justify-between">
      <div className="flex justify-between items-center text-[11px] font-mono text-emerald-400">
        <span>Laminar Flow Streamlines</span>
        <span className="text-cyan-300">HEPA 99.97%</span>
      </div>

      <div className="relative flex-1 my-1 rounded-xl bg-slate-900 overflow-hidden flex flex-col justify-around py-1">
        {[...Array(4)].map((_, i) => (
          <motion.div
            key={i}
            animate={{ x: [-80, 240] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'linear', delay: i * 0.25 }}
            className="h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent w-24 rounded-full"
          />
        ))}
      </div>

      <div className="text-[10px] text-slate-400 flex justify-between">
        <span>Unidirectional air at 0.45 m/s (90 FPM)</span>
        <span className="text-emerald-400 font-semibold">ISO Class 5</span>
      </div>
    </div>
  );
};

// 12. MICROPIPETTE VISUAL
const MicropipetteVisual: React.FC<{ isInteractive: boolean }> = () => {
  return (
    <div className="w-full rounded-2xl bg-[#0E1624] p-3 text-white border border-[#1E2E4A] h-36 relative overflow-hidden flex flex-col justify-between">
      <div className="flex justify-between items-center text-[11px] font-mono text-blue-300">
        <span>Air-Displacement Micropipette</span>
        <span className="text-emerald-400">P200 • First/Second Stop</span>
      </div>

      <div className="relative flex-1 my-1 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-around px-4">
        {/* Tip with liquid */}
        <div className="w-6 h-14 rounded-b-full border border-slate-400 bg-slate-800/80 relative overflow-hidden flex flex-col justify-end">
          <motion.div
            animate={{ height: ['15%', '70%', '15%'] }}
            transition={{ duration: 2.5, repeat: Infinity }}
            className="w-full bg-emerald-500/80"
          />
        </div>
        <div className="text-xs space-y-1">
          <div className="text-[10px] text-slate-300">Stop 1: Aspiration (200 µL)</div>
          <div className="text-[10px] text-amber-300">Stop 2: Blow-Out Droplet</div>
        </div>
      </div>

      <div className="text-[10px] text-slate-400 flex justify-between">
        <span>Air cushion volumetric displacement</span>
        <span className="text-blue-400 font-mono">ISO 8655 ± 0.6%</span>
      </div>
    </div>
  );
};

// 13. OPTICAL DENSITY VISUAL
const OdVisual: React.FC<{ isInteractive: boolean }> = () => {
  return (
    <div className="w-full rounded-2xl bg-[#141208] p-3 text-white border border-[#3A3315] h-36 relative overflow-hidden flex flex-col justify-between">
      <div className="flex justify-between items-center text-[11px] font-mono text-amber-400">
        <span>Optical Density Turbidity (OD600)</span>
        <span className="text-cyan-300">Beer-Lambert</span>
      </div>

      <div className="relative flex-1 my-1 rounded-xl bg-slate-900 flex items-center justify-around px-4">
        {/* Incoming light */}
        <div className="w-12 h-1 bg-amber-400 shadow-[0_0_8px_#F59E0B]" />
        {/* Cuvette with bacterial scattering */}
        <div className="w-8 h-12 rounded bg-cyan-950/60 border border-cyan-400 flex items-center justify-center text-[8px] text-cyan-200">
          Bacteria
        </div>
        {/* Attenuated transmitted light */}
        <div className="w-12 h-0.5 bg-amber-400/50" />
      </div>

      <div className="text-[10px] text-slate-400 flex justify-between">
        <span>OD = -log₁₀(T) @ 600 nm</span>
        <span className="text-amber-400 font-bold">Mid-Log: OD = 0.60</span>
      </div>
    </div>
  );
};

// 14. PCR CYCLER VISUAL
const PcrVisual: React.FC<{ isInteractive: boolean }> = () => {
  return (
    <div className="w-full rounded-2xl bg-[#0B1522] p-3 text-white border border-[#19334D] h-36 relative overflow-hidden flex flex-col justify-between">
      <div className="flex justify-between items-center text-[11px] font-mono text-cyan-400">
        <span>Thermal Cycling Kinetics</span>
        <span className="text-amber-300 font-bold">Cycle 30 • 2³⁰ Copies</span>
      </div>

      <div className="relative flex-1 my-1 rounded-xl bg-slate-900 flex items-center justify-around px-2 text-[10px] font-mono">
        <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.5, repeat: Infinity }} className="p-1.5 rounded bg-rose-950 text-rose-300 border border-rose-800">
          95°C Denat
        </motion.div>
        <span>→</span>
        <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.5, repeat: Infinity, delay: 0.5 }} className="p-1.5 rounded bg-blue-950 text-blue-300 border border-blue-800">
          55°C Anneal
        </motion.div>
        <span>→</span>
        <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.5, repeat: Infinity, delay: 1 }} className="p-1.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
          72°C Taq Ext
        </motion.div>
      </div>

      <div className="text-[10px] text-slate-400 flex justify-between">
        <span>Taq Polymerase: 1,000 nt/min</span>
        <span className="text-cyan-400 font-semibold">1.07 Billion Amplicons</span>
      </div>
    </div>
  );
};

// 15. PLASMID VECTOR VISUAL
const PlasmidVisual: React.FC<{ isInteractive: boolean }> = () => {
  return (
    <div className="w-full rounded-2xl bg-[#09171C] p-3 text-white border border-[#14373F] h-36 relative overflow-hidden flex flex-col justify-between">
      <div className="flex justify-between items-center text-[11px] font-mono text-teal-400">
        <span>Circular Plasmid Vector (pUC19)</span>
        <span className="text-amber-300">2.68 kb</span>
      </div>

      <div className="relative flex-1 my-1 rounded-xl bg-slate-900 flex items-center justify-center">
        <div className="w-16 h-16 rounded-full border-4 border-emerald-500 border-t-amber-400 border-r-cyan-400 relative flex items-center justify-center shadow-[0_0_12px_#10B981]">
          <span className="text-[8px] font-mono text-white font-bold">ori / AmpR</span>
        </div>
      </div>

      <div className="text-[10px] text-slate-400 flex justify-between">
        <span>Multiple Cloning Site (MCS) + Selectable Marker</span>
        <span className="text-teal-400 font-semibold">Extrachromosomal</span>
      </div>
    </div>
  );
};

// 16. RPM CENTRIFUGE VISUAL
const RpmVisual: React.FC<{ isInteractive: boolean }> = () => {
  return (
    <div className="w-full rounded-2xl bg-[#12131C] p-3 text-white border border-[#26283D] h-36 relative overflow-hidden flex flex-col justify-between">
      <div className="flex justify-between items-center text-[11px] font-mono text-purple-300">
        <span>Centrifugal Acceleration (RCF)</span>
        <span className="text-emerald-400">8,000 RPM</span>
      </div>

      <div className="relative flex-1 my-1 rounded-xl bg-slate-900 flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-14 h-14 rounded-full border-2 border-dashed border-purple-400 flex items-center justify-around"
        >
          <div className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
          <div className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
        </motion.div>
      </div>

      <div className="text-[10px] text-slate-400 flex justify-between">
        <span>RCF = 1.118 × 10⁻⁵ × r(cm) × RPM²</span>
        <span className="text-purple-400 font-bold">5,200 × g</span>
      </div>
    </div>
  );
};

// GENERIC FALLBACK BIOTECH VISUAL
const GenericBiotechVisual: React.FC<{ term: string; category: string; isInteractive: boolean }> = ({ term }) => {
  return (
    <div className="w-full rounded-2xl bg-[#0B151E] p-3 text-white border border-slate-700 h-36 relative overflow-hidden flex flex-col justify-between">
      <div className="flex justify-between items-center text-[11px] font-mono text-emerald-400">
        <span>Biomolecular System</span>
        <span className="text-cyan-300">{term}</span>
      </div>

      <div className="relative flex-1 my-1 rounded-xl bg-slate-900 flex items-center justify-center">
        <motion.div
          animate={{ scale: [1, 1.2, 1], rotate: 360 }}
          transition={{ duration: 6, repeat: Infinity }}
          className="w-10 h-10 rounded-full border-2 border-emerald-400 border-t-cyan-400"
        />
      </div>

      <div className="text-[10px] text-slate-400 flex justify-between">
        <span>Biotechnology Digital Laboratory</span>
        <span className="text-emerald-400">Standard Spec</span>
      </div>
    </div>
  );
};
