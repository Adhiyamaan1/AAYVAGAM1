import React from 'react';
import { motion } from 'framer-motion';

interface SimulatorProps {
  techKey: string;
  step: number;
  isPlaying: boolean;
  audioEnabled: boolean;
}

export const TechniqueSimulatorDispatcher: React.FC<SimulatorProps> = ({
  techKey,
  step,
  isPlaying,
}) => {
  switch (techKey) {
    case 'dna_extraction':
      return <DnaExtractionSimulator step={step} isPlaying={isPlaying} />;
    case 'pcr':
      return <PcrSimulator step={step} isPlaying={isPlaying} />;
    case 'gel_electrophoresis':
      return <GelElectrophoresisSimulator step={step} isPlaying={isPlaying} />;
    case 'gram_staining':
      return <GramStainingSimulator step={step} isPlaying={isPlaying} />;
    case 'streak_plating':
      return <StreakPlatingSimulator step={step} isPlaying={isPlaying} />;
    case 'serial_dilution':
      return <SerialDilutionSimulator step={step} isPlaying={isPlaying} />;
    case 'spectrophotometry':
      return <SpectrophotometrySimulator step={step} isPlaying={isPlaying} />;
    case 'micropipetting':
      return <MicropipettingSimulator step={step} isPlaying={isPlaying} />;
    default:
      return <PcrSimulator step={step} isPlaying={isPlaying} />;
  }
};

// 1. DNA EXTRACTION SIMULATOR
const DnaExtractionSimulator: React.FC<{ step: number; isPlaying: boolean }> = ({ step }) => {
  return (
    <div className="w-full h-72 rounded-2xl bg-gradient-to-b from-[#0B151F] to-[#061017] border border-[#162E40] p-4 text-white relative overflow-hidden flex flex-col justify-between">
      <div className="flex justify-between items-center text-xs font-mono">
        <span className="text-emerald-400 font-bold">STAGE 0{step}: Genomic DNA Isolation</span>
        <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 text-[10px]">
          {step === 1 && 'Microbial Pellet & Resuspension'}
          {step === 2 && 'Enzymatic Lysis & Proteinase K'}
          {step === 3 && 'Phenol:Chloroform Phase Separation'}
          {step === 4 && 'Isopropanol DNA Spooling'}
        </span>
      </div>

      <div className="relative flex-1 my-3 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-center overflow-hidden">
        {step === 1 && (
          <div className="text-center space-y-2">
            <div className="w-16 h-28 mx-auto rounded-b-3xl border-2 border-slate-500 bg-slate-900/60 relative overflow-hidden flex flex-col justify-end p-1">
              <motion.div animate={{ height: ['40%', '25%'] }} transition={{ duration: 2 }} className="w-full bg-cyan-950/80 rounded-b" />
              <div className="w-6 h-3 mx-auto bg-amber-600 rounded-full shadow-[0_0_8px_#D97706]" />
            </div>
            <span className="text-xs text-slate-300 block">Centrifugation at 8,000 RPM · Dense Pellet Resuspended in TE Buffer</span>
          </div>
        )}

        {step === 2 && (
          <div className="text-center space-y-2">
            <div className="w-16 h-28 mx-auto rounded-b-3xl border-2 border-slate-500 bg-slate-900/60 relative overflow-hidden flex items-center justify-center">
              <motion.div
                animate={{ scale: [0.8, 1.2, 0.9], opacity: [0.6, 1, 0.6] }}
                transition={{ duration: 1.8, repeat: Infinity }}
                className="w-10 h-10 rounded-full bg-emerald-500/30 border border-emerald-400 flex items-center justify-center text-[9px] font-mono text-emerald-200"
              >
                Lysate
              </motion.div>
            </div>
            <span className="text-xs text-emerald-300 block">Lysozyme + 10% SDS Cell Wall Cleavage & Proteinase K Digestion (56°C)</span>
          </div>
        )}

        {step === 3 && (
          <div className="text-center space-y-2">
            <div className="w-16 h-28 mx-auto rounded-b-3xl border-2 border-slate-500 bg-slate-900/60 relative overflow-hidden flex flex-col justify-between">
              <div className="h-10 bg-cyan-500/40 border-b border-cyan-300 flex items-center justify-center text-[8px] font-bold text-cyan-200">
                Aqueous (DNA)
              </div>
              <div className="h-4 bg-white/90 border-y border-slate-300 flex items-center justify-center text-[7px] font-bold text-slate-900">
                Interphase (Protein)
              </div>
              <div className="h-12 bg-amber-900/80 flex items-center justify-center text-[8px] font-bold text-amber-200">
                Organic (Lipids)
              </div>
            </div>
            <span className="text-xs text-cyan-300 block">Phenol:Chloroform:Isoamyl Alcohol (25:24:1) Phase Demarcation</span>
          </div>
        )}

        {step === 4 && (
          <div className="text-center space-y-2">
            <div className="w-16 h-28 mx-auto rounded-b-3xl border-2 border-slate-500 bg-slate-900/60 relative overflow-hidden flex items-center justify-center">
              <motion.div
                animate={{ y: [10, -5, 5], rotate: [0, 45, -45, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="w-8 h-12 rounded border-2 border-dashed border-white bg-white/20 shadow-[0_0_12px_#FFFFFF] flex items-center justify-center text-[8px] font-bold text-white"
              >
                DNA
              </motion.div>
            </div>
            <span className="text-xs text-amber-300 block">Cold 100% Isopropanol Spooling: High-Molecular-Weight DNA Fibers Precipitate</span>
          </div>
        )}
      </div>

      <div className="flex justify-between items-center text-[11px] text-slate-400 font-mono">
        <span>Standard Operating Protocol: Certified</span>
        <span className="text-emerald-400 font-bold">A260/A280 Target: 1.80</span>
      </div>
    </div>
  );
};

// 2. PCR SIMULATOR
const PcrSimulator: React.FC<{ step: number; isPlaying: boolean }> = ({ step }) => {
  return (
    <div className="w-full h-72 rounded-2xl bg-gradient-to-b from-[#0B1522] to-[#06111C] border border-[#18314A] p-4 text-white relative overflow-hidden flex flex-col justify-between">
      <div className="flex justify-between items-center text-xs font-mono">
        <span className="text-cyan-400 font-bold">PCR CYCLE SIMULATION: Stage 0{step}</span>
        <span className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800 text-[10px]">
          {step === 1 && '95°C Denaturation'}
          {step === 2 && '55°C Primer Annealing'}
          {step === 3 && '72°C Taq Extension'}
          {step === 4 && 'Cycle 30 Plateau (2³⁰ Amplicons)'}
        </span>
      </div>

      <div className="relative flex-1 my-3 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col items-center justify-center overflow-hidden px-8">
        {step === 1 && (
          <div className="w-full space-y-6 text-center">
            <motion.div animate={{ y: [-4, -14, -4] }} transition={{ duration: 2, repeat: Infinity }} className="h-2 w-3/4 mx-auto rounded bg-rose-500 shadow-[0_0_10px_#F43F5E]" />
            <div className="text-xs font-mono text-amber-300">95°C: Inter-strand Hydrogen Bonds Melt (ssDNA Templates Form)</div>
            <motion.div animate={{ y: [4, 14, 4] }} transition={{ duration: 2, repeat: Infinity }} className="h-2 w-3/4 mx-auto rounded bg-blue-500 shadow-[0_0_10px_#3B82F6]" />
          </div>
        )}

        {step === 2 && (
          <div className="w-full space-y-4 text-center">
            <div className="relative w-3/4 mx-auto h-3 bg-rose-500/80 rounded flex items-center justify-start">
              <motion.div animate={{ x: [0, 40, 0] }} transition={{ duration: 1.5, repeat: Infinity }} className="w-16 h-4 rounded bg-amber-400 border border-white text-[8px] font-bold text-black flex items-center justify-center shadow-[0_0_8px_#FBBF24]">
                Forward Primer
              </motion.div>
            </div>
            <div className="text-xs font-mono text-cyan-300">55°C: 20-mer Oligonucleotide Primers Anneal to 3' Flanking Strands</div>
            <div className="relative w-3/4 mx-auto h-3 bg-blue-500/80 rounded flex items-center justify-end">
              <motion.div animate={{ x: [0, -40, 0] }} transition={{ duration: 1.5, repeat: Infinity }} className="w-16 h-4 rounded bg-amber-400 border border-white text-[8px] font-bold text-black flex items-center justify-center shadow-[0_0_8px_#FBBF24]">
                Reverse Primer
              </motion.div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="w-full space-y-4 text-center">
            <div className="w-3/4 mx-auto h-4 rounded bg-slate-800 border border-emerald-500 flex items-center overflow-hidden">
              <motion.div animate={{ width: ['20%', '95%'] }} transition={{ duration: 2, repeat: Infinity }} className="h-full bg-emerald-500 shadow-[0_0_12px_#10B981]" />
            </div>
            <div className="text-xs font-mono text-emerald-300">72°C: Thermostable Taq DNA Polymerase Synthesizes Daughter Strands with dNTPs</div>
            <div className="text-[11px] text-slate-400">Synthesis Rate: 1,000 nucleotides/min (Requires Mg²⁺ cofactor)</div>
          </div>
        )}

        {step === 4 && (
          <div className="w-full text-center space-y-2">
            <motion.div animate={{ scale: [1, 1.08, 1] }} transition={{ duration: 2, repeat: Infinity }} className="text-3xl font-mono font-extrabold text-cyan-300">
              1,073,741,824
            </motion.div>
            <span className="text-xs text-amber-300 block font-bold">2³⁰ Amplicon Copies Synthesized at Cycle 30</span>
            <div className="text-[11px] text-slate-400">Target Segment Amplified 1 Billion-Fold for Agarose Gel Electrophoresis</div>
          </div>
        )}
      </div>

      <div className="flex justify-between items-center text-[11px] text-slate-400 font-mono">
        <span>Taq from Thermus aquaticus</span>
        <span className="text-cyan-400 font-bold">30 Cycles Complete</span>
      </div>
    </div>
  );
};

// 3. GEL ELECTROPHORESIS SIMULATOR
const GelElectrophoresisSimulator: React.FC<{ step: number; isPlaying: boolean }> = ({ step }) => {
  return (
    <div className="w-full h-72 rounded-2xl bg-gradient-to-b from-[#08181A] to-[#041012] border border-[#113539] p-4 text-white relative overflow-hidden flex flex-col justify-between">
      <div className="flex justify-between items-center text-xs font-mono">
        <span className="text-teal-400 font-bold">Agarose Gel Sieving: Stage 0{step}</span>
        <span className="px-2 py-0.5 rounded bg-teal-950 text-teal-300 border border-teal-800 text-[10px]">
          {step === 1 && 'Submarine Loading'}
          {step === 2 && '100V DC Applied'}
          {step === 3 && 'Matrix Molecular Sieving'}
          {step === 4 && '302 nm UV Fluorophore Visualization'}
        </span>
      </div>

      <div className="relative flex-1 my-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-around px-8 overflow-hidden">
        {step === 1 && (
          <div className="text-center space-y-3">
            <div className="w-48 h-20 rounded border-2 border-slate-600 bg-teal-950/40 relative flex items-start justify-around p-2">
              <div className="w-6 h-6 rounded bg-slate-800 border border-cyan-400 flex items-center justify-center text-[8px]">Well 1</div>
              <div className="w-6 h-6 rounded bg-slate-800 border border-cyan-400 flex items-center justify-center text-[8px]">Well 2</div>
              <div className="w-6 h-6 rounded bg-slate-800 border border-cyan-400 flex items-center justify-center text-[8px]">Well 3</div>
            </div>
            <span className="text-xs text-cyan-300 block">Submarine Loading: 6X Glycerol Density Dye Makes DNA Sink Into Well</span>
          </div>
        )}

        {step === 2 && (
          <div className="text-center space-y-3 w-full">
            <div className="flex items-center justify-between text-xs font-mono px-4 text-slate-400">
              <span className="text-slate-300 font-bold">(-) Cathode</span>
              <span className="text-emerald-400 font-bold">100V DC (Run to Red)</span>
              <span className="text-rose-400 font-bold">(+) Anode</span>
            </div>
            <div className="w-full h-12 bg-slate-900 border border-teal-500 rounded flex items-center px-4 overflow-hidden">
              <motion.div animate={{ x: [0, 240] }} transition={{ duration: 3, repeat: Infinity, ease: 'linear' }} className="w-6 h-8 bg-blue-500/80 rounded shadow-[0_0_10px_#3B82F6]" />
            </div>
            <span className="text-xs text-emerald-300 block">Phosphate Backbone Charges Drive Migration Towards Positive Anode</span>
          </div>
        )}

        {step === 3 && (
          <div className="text-center space-y-3 w-full">
            <div className="w-full h-20 bg-slate-900 border border-slate-700 rounded relative flex items-center px-4">
              <div className="absolute left-10 top-2 bottom-2 w-3 bg-emerald-500 rounded text-[7px] text-black font-bold flex items-center justify-center">1.5kb</div>
              <div className="absolute left-32 top-2 bottom-2 w-3 bg-cyan-400 rounded text-[7px] text-black font-bold flex items-center justify-center">500bp</div>
              <div className="absolute left-56 top-2 bottom-2 w-3 bg-amber-400 rounded text-[7px] text-black font-bold flex items-center justify-center">100bp</div>
            </div>
            <span className="text-xs text-teal-300 block">Agarose Pores Retard High Molecular Weight Bands (Inverse Log10 Relation)</span>
          </div>
        )}

        {step === 4 && (
          <div className="text-center space-y-3 w-full">
            <div className="w-full h-20 bg-black border-2 border-emerald-400 rounded relative flex items-center justify-around shadow-[0_0_20px_rgba(16,185,129,0.3)]">
              <div className="w-5 h-12 bg-cyan-300 shadow-[0_0_12px_#67E8F9] rounded" />
              <div className="w-5 h-12 bg-cyan-300 shadow-[0_0_12px_#67E8F9] rounded" />
              <div className="w-5 h-12 bg-cyan-300 shadow-[0_0_12px_#67E8F9] rounded" />
            </div>
            <span className="text-xs text-emerald-300 block">302 nm UV Transillumination: GelRed/EtBr Intercalated Fluorophore Emits Bright Bands</span>
          </div>
        )}
      </div>

      <div className="flex justify-between items-center text-[11px] text-slate-400 font-mono">
        <span>1.0% Agarose in 1X TAE</span>
        <span className="text-teal-400 font-bold">Resolution: 100 bp – 3 kb</span>
      </div>
    </div>
  );
};

// 4. GRAM STAINING SIMULATOR
const GramStainingSimulator: React.FC<{ step: number; isPlaying: boolean }> = ({ step }) => {
  return (
    <div className="w-full h-72 rounded-2xl bg-gradient-to-b from-[#180E24] to-[#0D0614] border border-[#371E54] p-4 text-white relative overflow-hidden flex flex-col justify-between">
      <div className="flex justify-between items-center text-xs font-mono">
        <span className="text-purple-300 font-bold">Gram Differential Staining: Stage 0{step}</span>
        <span className="px-2 py-0.5 rounded bg-purple-950 text-purple-200 border border-purple-800 text-[10px]">
          {step === 1 && 'Crystal Violet Primary Stain (1 min)'}
          {step === 2 && 'Gram\'s Iodine Mordant (1 min)'}
          {step === 3 && '95% Ethanol Decolorizer (15 sec)'}
          {step === 4 && 'Safranin Counterstain (45 sec)'}
        </span>
      </div>

      <div className="relative flex-1 my-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-around px-8 overflow-hidden">
        {step === 1 && (
          <div className="text-center space-y-3">
            <div className="flex gap-8 justify-center">
              <div className="text-center">
                <div className="w-14 h-14 rounded-full bg-purple-700 border-2 border-purple-400 shadow-[0_0_10px_#7E22CE] flex items-center justify-center text-[8px] font-bold">G(+) Cocci</div>
              </div>
              <div className="text-center">
                <div className="w-14 h-14 rounded-full bg-purple-700 border-2 border-purple-400 shadow-[0_0_10px_#7E22CE] flex items-center justify-center text-[8px] font-bold">G(-) Bacilli</div>
              </div>
            </div>
            <span className="text-xs text-purple-300 block">Step 1: Crystal Violet Hexyl Dye Stains All Bacterial Cell Envelopes Deep Purple</span>
          </div>
        )}

        {step === 2 && (
          <div className="text-center space-y-3">
            <div className="flex gap-8 justify-center">
              <div className="w-14 h-14 rounded-full bg-indigo-900 border-2 border-indigo-400 shadow-[0_0_10px_#312E81] flex items-center justify-center text-[8px] font-bold text-center">CV-I Complex</div>
              <div className="w-14 h-14 rounded-full bg-indigo-900 border-2 border-indigo-400 shadow-[0_0_10px_#312E81] flex items-center justify-center text-[8px] font-bold text-center">CV-I Complex</div>
            </div>
            <span className="text-xs text-indigo-300 block">Step 2: Iodine Mordant Forms Large Insoluble Crystal Violet-Iodine Complex in Cytoplasm</span>
          </div>
        )}

        {step === 3 && (
          <div className="text-center space-y-3">
            <div className="flex gap-8 justify-center">
              <div className="w-14 h-14 rounded-full bg-purple-800 border-2 border-purple-400 shadow-[0_0_10px_#6B21A8] flex items-center justify-center text-[8px] font-bold">Purple (G+)</div>
              <div className="w-14 h-14 rounded-full bg-slate-700 border-2 border-dashed border-slate-400 flex items-center justify-center text-[8px] font-bold text-slate-300">Colorless (G-)</div>
            </div>
            <span className="text-xs text-amber-300 block">Step 3: 95% Ethanol Dissolves Gram-Negative Lipids (Decolorizes). Gram-Positive Peptidoglycan Traps CV-I</span>
          </div>
        )}

        {step === 4 && (
          <div className="text-center space-y-3">
            <div className="flex gap-8 justify-center">
              <div className="w-14 h-14 rounded-full bg-purple-800 border-2 border-purple-400 shadow-[0_0_12px_#7E22CE] flex items-center justify-center text-[8px] font-bold text-white">Gram (+) Purple</div>
              <div className="w-14 h-14 rounded-full bg-rose-600 border-2 border-rose-300 shadow-[0_0_12px_#E11D48] flex items-center justify-center text-[8px] font-bold text-white">Gram (-) Pink</div>
            </div>
            <span className="text-xs text-rose-300 block">Step 4: Safranin Counterstains Decolorized Gram-Negatives Bright Pink (100x Oil Immersion Diagnosis)</span>
          </div>
        )}
      </div>

      <div className="flex justify-between items-center text-[11px] text-slate-400 font-mono">
        <span>Differential Cell Wall Diagnostic</span>
        <span className="text-purple-300 font-bold">100x Oil Immersion Ready</span>
      </div>
    </div>
  );
};

// 5. STREAK PLATING SIMULATOR
const StreakPlatingSimulator: React.FC<{ step: number; isPlaying: boolean }> = ({ step }) => {
  return (
    <div className="w-full h-72 rounded-2xl bg-gradient-to-b from-[#1C1608] to-[#0F0C04] border border-[#3D3012] p-4 text-white relative overflow-hidden flex flex-col justify-between">
      <div className="flex justify-between items-center text-xs font-mono">
        <span className="text-amber-400 font-bold">Quadrant Streak Plating: Stage 0{step}</span>
        <span className="px-2 py-0.5 rounded bg-amber-950 text-amber-200 border border-amber-800 text-[10px]">
          {step === 1 && 'Flame Sterilizing Nichrome Loop'}
          {step === 2 && 'Dense Primary Inoculation (Q1)'}
          {step === 3 && 'Dilution Dragging (Q2 & Q3)'}
          {step === 4 && 'Isolated Discrete Clonal CFUs (Q4)'}
        </span>
      </div>

      <div className="relative flex-1 my-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center overflow-hidden">
        <div className="w-36 h-36 rounded-full border-4 border-slate-400 bg-[#784d1c]/40 relative overflow-hidden flex items-center justify-center">
          {step === 1 && (
            <motion.div animate={{ opacity: [0.6, 1, 0.6] }} transition={{ duration: 1.5, repeat: Infinity }} className="text-center">
              <div className="w-8 h-8 rounded-full bg-orange-500 shadow-[0_0_18px_#F97316] mx-auto mb-1" />
              <span className="text-[9px] text-amber-300 font-bold">Flame Loop (1,000°C)</span>
            </motion.div>
          )}

          {step === 2 && (
            <div className="absolute top-2 left-2 right-2 h-14 border-b-2 border-amber-300 border-dashed flex items-center justify-center text-[10px] text-amber-200 font-bold">
              Q1: Confluent Lawn
            </div>
          )}

          {step === 3 && (
            <div className="text-center space-y-1">
              <span className="text-[10px] text-amber-300 font-bold block">Dilution Streaking:</span>
              <span className="text-[9px] text-slate-300 block">Rotate 90° & Drag Lines Into Q2 & Q3</span>
            </div>
          )}

          {step === 4 && (
            <div className="w-full h-full relative">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="absolute w-2.5 h-2.5 rounded-full bg-amber-200 border border-amber-400 shadow-[0_0_6px_#FDE047]" style={{ bottom: `${15 + i * 8}%`, right: `${15 + (i * 12) % 60}%` }} />
              ))}
              <span className="absolute bottom-2 left-4 text-[9px] font-bold text-emerald-400">Isolated Clonal Colonies</span>
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-between items-center text-[11px] text-slate-400 font-mono">
        <span>Pure Culture Isolation Technique</span>
        <span className="text-amber-400 font-bold">Single Colony Verification</span>
      </div>
    </div>
  );
};

// 6. SERIAL DILUTION SIMULATOR
const SerialDilutionSimulator: React.FC<{ step: number; isPlaying: boolean }> = ({ step }) => {
  return (
    <div className="w-full h-72 rounded-2xl bg-gradient-to-b from-[#08181A] to-[#041012] border border-[#113539] p-4 text-white relative overflow-hidden flex flex-col justify-between">
      <div className="flex justify-between items-center text-xs font-mono">
        <span className="text-teal-400 font-bold">10-Fold Serial Dilution Cascade: Stage 0{step}</span>
        <span className="px-2 py-0.5 rounded bg-teal-950 text-teal-300 border border-teal-800 text-[10px]">
          {step === 1 && 'Primary 1:10 Transfer in Saline'}
          {step === 2 && 'Vortexing & 1.0 mL Cascading'}
          {step === 3 && 'Spread Plating 100 µL with L-Rod'}
          {step === 4 && 'Viable Countable Range (30–300 CFU)'}
        </span>
      </div>

      <div className="relative flex-1 my-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-around px-4 overflow-hidden">
        {['10⁻¹', '10⁻²', '10⁻³', '10⁻⁴', '10⁻⁵', '10⁻⁶'].map((dil, idx) => (
          <div key={idx} className="text-center space-y-1">
            <div className={`w-8 h-20 rounded-b-xl border-2 ${idx + 1 === step ? 'border-teal-400 bg-teal-950/80 shadow-[0_0_10px_#2DD4BF]' : 'border-slate-600 bg-slate-900'} relative flex flex-col justify-end p-0.5`}>
              <div className="w-full bg-teal-500/50 rounded-b" style={{ height: `${80 - idx * 10}%` }} />
            </div>
            <span className="text-[9px] font-mono font-bold text-slate-300">{dil}</span>
          </div>
        ))}
      </div>

      <div className="flex justify-between items-center text-[11px] text-slate-400 font-mono">
        <span>Inoculum: 0.1 mL Spread Plate</span>
        <span className="text-teal-400 font-bold">CFU/mL = (Count × 10ⁿ) / Vol</span>
      </div>
    </div>
  );
};

// 7. SPECTROPHOTOMETRY SIMULATOR
const SpectrophotometrySimulator: React.FC<{ step: number; isPlaying: boolean }> = ({ step }) => {
  return (
    <div className="w-full h-72 rounded-2xl bg-gradient-to-b from-[#181206] to-[#0A0702] border border-[#3B2C0D] p-4 text-white relative overflow-hidden flex flex-col justify-between">
      <div className="flex justify-between items-center text-xs font-mono">
        <span className="text-amber-400 font-bold">UV-Vis Spectrophotometry: Stage 0{step}</span>
        <span className="px-2 py-0.5 rounded bg-amber-950 text-amber-200 border border-amber-800 text-[10px]">
          {step === 1 && 'Optical Blank Auto-Zero (A = 0.000)'}
          {step === 2 && 'Quartz Cuvette Sample Loading'}
          {step === 3 && 'Monochromator 260 nm Isolation'}
          {step === 4 && 'Digital Absorbance & Quantitation'}
        </span>
      </div>

      <div className="relative flex-1 my-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-around px-8 overflow-hidden">
        {/* Monochromatic Light Beam */}
        <div className="w-20 h-1.5 bg-amber-400 shadow-[0_0_12px_#F59E0B]" />
        {/* Cuvette */}
        <div className="w-10 h-24 rounded border-2 border-cyan-400 bg-cyan-950/60 relative flex items-center justify-center shadow-[0_0_12px_rgba(6,182,212,0.4)]">
          <span className="text-[8px] font-mono text-cyan-200">1.0 cm</span>
        </div>
        {/* Detector */}
        <div className="w-24 h-16 rounded-xl bg-slate-900 border border-slate-600 flex flex-col items-center justify-center font-mono">
          <span className="text-[9px] text-slate-400">Photodiode</span>
          <span className="text-sm font-bold text-amber-300">
            {step === 1 ? 'A = 0.000' : 'A = 0.624'}
          </span>
          <span className="text-[8px] text-emerald-400">31.2 µg/mL DNA</span>
        </div>
      </div>

      <div className="flex justify-between items-center text-[11px] text-slate-400 font-mono">
        <span>Beer-Lambert Law: A = ε · c · l</span>
        <span className="text-amber-400 font-bold">Pure DNA Ratio: ~1.80</span>
      </div>
    </div>
  );
};

// 8. MICROPIPETTING SIMULATOR
const MicropipettingSimulator: React.FC<{ step: number; isPlaying: boolean }> = ({ step }) => {
  return (
    <div className="w-full h-72 rounded-2xl bg-gradient-to-b from-[#08151D] to-[#040C12] border border-[#112E3F] p-4 text-white relative overflow-hidden flex flex-col justify-between">
      <div className="flex justify-between items-center text-xs font-mono">
        <span className="text-blue-400 font-bold">Volumetric Micropipetting: Stage 0{step}</span>
        <span className="px-2 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800 text-[10px]">
          {step === 1 && 'Volume Dial Calibration'}
          {step === 2 && 'First Stop Plunger Depression'}
          {step === 3 && 'Smooth Liquid Aspiration'}
          {step === 4 && 'Dispense & Second Stop Blow-Out'}
        </span>
      </div>

      <div className="relative flex-1 my-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-around px-8 overflow-hidden">
        {/* Pipette body representation */}
        <div className="w-12 h-36 rounded-2xl border-2 border-slate-500 bg-slate-800 relative flex flex-col items-center justify-between p-1">
          <div className="w-6 h-3 rounded bg-emerald-500 shadow-sm" />
          <div className="text-[8px] font-mono font-bold text-white bg-black px-1 rounded">200 µL</div>
          <div className="w-3 h-10 border-l border-r border-slate-400 bg-cyan-900/40 relative">
            <motion.div animate={{ height: step >= 3 ? '80%' : '15%' }} transition={{ duration: 1.5 }} className="w-full bg-emerald-400 absolute bottom-0" />
          </div>
        </div>

        <div className="space-y-2 text-xs">
          <div className={`p-2 rounded-lg border ${step === 2 ? 'border-amber-400 bg-amber-950/60 text-amber-200' : 'border-slate-700 bg-slate-900 text-slate-400'}`}>
            1. First Stop: Calibrated Sample Aspiration (90° Vertical)
          </div>
          <div className={`p-2 rounded-lg border ${step === 4 ? 'border-blue-400 bg-blue-950/60 text-blue-200' : 'border-slate-700 bg-slate-900 text-slate-400'}`}>
            2. Second Stop: Final Blow-Out Expulsion at 45° Vessel Angle
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center text-[11px] text-slate-400 font-mono">
        <span>ISO 8655 Volumetric Accuracy: ± 0.6%</span>
        <span className="text-blue-400 font-bold">Zero Meniscus Air Bubbles</span>
      </div>
    </div>
  );
};
