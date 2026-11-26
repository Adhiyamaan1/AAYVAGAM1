import React, { useState } from 'react';
import { Dna, Image as ImageIcon, CircleDot } from 'lucide-react';
import { DnaViewer3D } from '../virtual-lab/DnaViewer3D';
import { GelImageAnalysis } from '../virtual-lab/GelImageAnalysis';
import { ColonyCounter } from '../virtual-lab/ColonyCounter';

export const VirtualLabPanel: React.FC = () => {
  const [labTab, setLabTab] = useState<'dna' | 'gel' | 'colony'>('dna');

  return (
    <div className="space-y-5">
      <div className="aayvagam-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setLabTab('dna')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border transition-colors ${
              labTab === 'dna'
                ? 'bg-[#0B8F68] text-white border-[#0B8F68]'
                : 'bg-white text-[#17212B] border-[#E2EAE5] hover:bg-[#F0FAF4]'
            }`}
          >
            <Dna className="w-4 h-4" /> 3D DNA Viewer
          </button>
          <button
            type="button"
            onClick={() => setLabTab('gel')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border transition-colors ${
              labTab === 'gel'
                ? 'bg-[#0B8F68] text-white border-[#0B8F68]'
                : 'bg-white text-[#17212B] border-[#E2EAE5] hover:bg-[#F0FAF4]'
            }`}
          >
            <ImageIcon className="w-4 h-4" /> Gel Image Analysis
          </button>
          <button
            type="button"
            onClick={() => setLabTab('colony')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border transition-colors ${
              labTab === 'colony'
                ? 'bg-[#0B8F68] text-white border-[#0B8F68]'
                : 'bg-white text-[#17212B] border-[#E2EAE5] hover:bg-[#F0FAF4]'
            }`}
          >
            <CircleDot className="w-4 h-4" /> Colony Counting
          </button>
        </div>
      </div>

      <div className="aayvagam-card p-5">
        {labTab === 'dna' && <DnaViewer3D height={400} />}
        {labTab === 'gel' && <GelImageAnalysis />}
        {labTab === 'colony' && <ColonyCounter />}
      </div>
    </div>
  );
};
