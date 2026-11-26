import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Upload, RotateCcw, AlertTriangle } from 'lucide-react';

const W = 480;
const H = 320;
const LX = [45, 123, 201, 279, 357, 435];
const LADDER = [1500, 1000, 700, 500, 300, 100];
const SAMPLES: [number, number][][] = [
  [[500, 0.8]],
  [[1000, 0.7], [300, 0.9]],
  [[700, 0.8]],
  [],
  [[500, 0.8], [100, 0.3]],
];
const yOf = (s: number) => 40 + (Math.log10(1500) - Math.log10(s)) * 200;

interface BandResult {
  index: number;
  positionPx: number;
  intensityPct: number;
  estimatedBp?: number;
}

export const GelImageAnalysis: React.FC = () => {
  const gelRef = useRef<HTMLCanvasElement | null>(null);
  const profRef = useRef<HTMLCanvasElement | null>(null);
  const baseRef = useRef<ImageData | null>(null);
  const calibRef = useRef<((y: number) => number) | null>(null);
  const [isDemo, setIsDemo] = useState(true);
  const isDemoRef = useRef(true);
  const [selectedLane, setSelectedLane] = useState<number>(2);
  const [bands, setBands] = useState<BandResult[]>([]);
  const [statusNote, setStatusNote] = useState<string>('');

  const getProfile = (ctx: CanvasRenderingContext2D, x: number) => {
    const d = ctx.getImageData(Math.max(0, x - 15), 0, 30, H);
    const w = d.width;
    const p: number[] = [];
    for (let y = 0; y < H; y++) {
      let s = 0;
      for (let i = 0; i < w; i++) {
        const o = (y * w + i) * 4;
        s += (d.data[o] + d.data[o + 1] + d.data[o + 2]) / 3;
      }
      p.push(s / w);
    }
    const sm = p.map((_, i) => {
      let a = 0;
      let n = 0;
      for (let j = -2; j <= 2; j++) {
        if (p[i + j] !== undefined) {
          a += p[i + j];
          n++;
        }
      }
      return a / n;
    });
    const mn = Math.min(...sm);
    return sm.map((v) => v - mn);
  };

  const getPeaks = (p: number[], thr: number) => {
    const r: number[] = [];
    for (let y = 26; y < H - 14; y++) {
      let ok = p[y] > thr;
      for (let j = -5; j <= 5 && ok; j++) {
        if (j && p[y + j] !== undefined && p[y + j] > p[y]) ok = false;
      }
      if (ok && (!r.length || y - r[r.length - 1] > 6)) r.push(y);
    }
    return r;
  };

  const buildCalib = (ctx: CanvasRenderingContext2D) => {
    const pk = getPeaks(getProfile(ctx, LX[0]), 40);
    if (pk.length !== LADDER.length) return null;
    const xs = pk;
    const ys = LADDER.map(Math.log10);
    const n = xs.length;
    const mx = xs.reduce((a, b) => a + b) / n;
    const my = ys.reduce((a, b) => a + b) / n;
    let num = 0;
    let den = 0;
    xs.forEach((x, i) => {
      num += (x - mx) * (ys[i] - my);
      den += (x - mx) ** 2;
    });
    const m = num / den;
    return (y: number) => Math.pow(10, my + m * (y - mx));
  };

  const analyzeAtX = useCallback((x: number, laneIdx?: number) => {
    const cv = gelRef.current;
    const pc = profRef.current;
    if (!cv || !pc || !baseRef.current) return;
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    ctx.putImageData(baseRef.current, 0, 0);
    ctx.strokeStyle = '#10B981';
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 26, 10, 52, H - 30);

    const p = getProfile(ctx, x);
    const demoMode = isDemoRef.current;
    const pk = getPeaks(p, demoMode ? 25 : 30);
    const mx = Math.max(...p, 1);

    const c = pc.getContext('2d');
    if (c) {
      c.clearRect(0, 0, 480, 110);
      c.strokeStyle = '#0B8F68';
      c.lineWidth = 2;
      c.beginPath();
      p.forEach((v, y) => {
        const X = (y * 480) / H;
        const Yv = 100 - (v / mx) * 85;
        if (y) c.lineTo(X, Yv);
        else c.moveTo(X, Yv);
      });
      c.stroke();
      c.fillStyle = '#64748B';
      c.font = '11px Inter, system-ui, sans-serif';
      pk.forEach((y) => {
        c.fillRect((y * 480) / H - 1, 8, 2, 92);
      });
      c.textAlign = 'left';
      c.fillText('Brightness along lane (top to bottom of gel)', 4, 108);
    }

    if (laneIdx !== undefined) setSelectedLane(laneIdx);

    const results: BandResult[] = pk.map((y, i) => ({
      index: i + 1,
      positionPx: y,
      intensityPct: Math.round((p[y] / mx) * 100),
      estimatedBp:
        demoMode && calibRef.current
          ? Math.round(calibRef.current(y) / 10) * 10
          : undefined,
    }));
    setBands(results);

    if (!pk.length) {
      setStatusNote('No clear band detected. Possible failed reaction: check template DNA, primers, cycle number, and loading.');
    } else if (!demoMode) {
      setStatusNote('Size estimates require a calibrated ladder lane; shown for the demo gel only.');
    } else if (pk.length > 1 && x !== LX[0]) {
      setStatusNote('Multiple bands detected: possible non-specific products or primer dimers (faint band near bottom).');
    } else {
      setStatusNote('Single distinct band profile within expected migration range.');
    }
  }, []);

  const drawDemo = useCallback(() => {
    const cv = gelRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    ctx.fillStyle = '#0b0f14';
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 1500; i++) {
      ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.04})`;
      ctx.fillRect(Math.random() * W, Math.random() * H, 2, 2);
    }
    LX.forEach((x) => {
      ctx.fillStyle = '#2a3442';
      ctx.fillRect(x - 24, 12, 48, 8);
    });
    const drawBand = (x: number, size: number, k: number) => {
      const y = yOf(size);
      for (let dy = -6; dy <= 6; dy++) {
        ctx.fillStyle = `rgba(130,225,255,${k * Math.exp((-dy * dy) / 8)})`;
        ctx.fillRect(x - 24, y + dy, 48, 1);
      }
    };
    LADDER.forEach((s) => drawBand(LX[0], s, 0.85));
    SAMPLES.forEach((b, i) => b.forEach(([s, k]) => drawBand(LX[i + 1], s, k)));
    if (!SAMPLES[3].length) {
      ctx.fillStyle = 'rgba(130,225,255,.06)';
      ctx.fillRect(LX[4] - 24, 60, 48, 200);
    }
    ctx.fillStyle = '#8895a7';
    ctx.font = '11px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ['Ladder', '1', '2', '3', '4', '5'].forEach((t, i) => ctx.fillText(t, LX[i], H - 6));

    baseRef.current = ctx.getImageData(0, 0, W, H);
    isDemoRef.current = true;
    setIsDemo(true);
    calibRef.current = buildCalib(ctx);
    analyzeAtX(LX[2], 2);
  }, [analyzeAtX]);

  useEffect(() => {
    drawDemo();
  }, [drawDemo]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const cv = gelRef.current;
    if (!cv) return;
    const r = cv.getBoundingClientRect();
    const x = Math.round(((e.clientX - r.left) * W) / r.width);
    setSelectedLane(-1);
    analyzeAtX(x);
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    const cv = gelRef.current;
    if (!f || !cv) return;
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const im = new Image();
    im.onload = () => {
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, W, H);
      ctx.drawImage(im, 0, 0, W, H);
      baseRef.current = ctx.getImageData(0, 0, W, H);
      isDemoRef.current = false;
      setIsDemo(false);
      setBands([]);
      setSelectedLane(-1);
      setStatusNote('Custom gel image loaded. Click or tap directly on a lane in the gel image to analyze its intensity profile.');
      const pc = profRef.current;
      if (pc) pc.getContext('2d')?.clearRect(0, 0, 480, 110);
    };
    im.src = URL.createObjectURL(f);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-7 space-y-3">
        <canvas
          ref={gelRef}
          width={W}
          height={H}
          onClick={handleCanvasClick}
          className="w-full h-auto rounded-xl border border-[#E2EAE5] cursor-crosshair bg-[#0b0f14]"
        />

        <div className="flex flex-wrap items-center gap-2">
          {['Ladder', 'Lane 1', 'Lane 2', 'Lane 3', 'Lane 4', 'Lane 5'].map((label, idx) => (
            <button
              key={label}
              type="button"
              disabled={!isDemo}
              onClick={() => analyzeAtX(LX[idx], idx)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                isDemo && selectedLane === idx
                  ? 'bg-[#0B8F68] text-white border-[#0B8F68]'
                  : 'bg-white text-[#17212B] border-[#E2EAE5] hover:bg-[#F0FAF4] disabled:opacity-40'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#E2EAE5] bg-[#F0FAF4] text-[#0B8F68] text-sm font-semibold cursor-pointer hover:bg-[#D9F8E8]">
            <Upload className="w-4 h-4" />
            Upload Gel Image
            <input type="file" accept="image/*" hidden onChange={handleUpload} />
          </label>
          {!isDemo && (
            <button
              type="button"
              onClick={drawDemo}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E2EAE5] bg-white text-sm font-medium text-[#17212B] hover:bg-[#F0FAF4]"
            >
              <RotateCcw className="w-4 h-4" />
              Restore Demo Gel
            </button>
          )}
        </div>
      </div>

      <div className="lg:col-span-5 space-y-4">
        <div className="aayvagam-soft-card p-4">
          <h3 className="font-heading font-bold text-sm text-[#17212B] mb-2">
            Lane Intensity Profile
          </h3>
          <canvas
            ref={profRef}
            width={480}
            height={110}
            className="w-full h-auto bg-white rounded-lg border border-[#E2EAE5]"
          />
        </div>

        <div className="aayvagam-card p-4">
          <h3 className="font-heading font-bold text-sm text-[#17212B] mb-2">
            Analysis Summary ({bands.length} band{bands.length === 1 ? '' : 's'} detected)
          </h3>

          {bands.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="border-b border-[#E2EAE5] text-[#64748B] text-left">
                    <th className="py-1.5 pr-2">#</th>
                    <th className="py-1.5 pr-2">Position (px)</th>
                    <th className="py-1.5 pr-2">Intensity</th>
                    {isDemo && <th className="py-1.5">Est. Size</th>}
                  </tr>
                </thead>
                <tbody>
                  {bands.map((b) => (
                    <tr key={b.index} className="border-b border-[#E2EAE5]/60">
                      <td className="py-1.5 pr-2 font-medium">{b.index}</td>
                      <td className="py-1.5 pr-2">{b.positionPx}</td>
                      <td className="py-1.5 pr-2">{b.intensityPct}%</td>
                      {isDemo && (
                        <td className="py-1.5 font-semibold text-[#0B8F68]">
                          {b.estimatedBp ? `~${b.estimatedBp} bp` : '—'}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {statusNote && <p className="mt-3 text-xs text-[#64748B]">{statusNote}</p>}
        </div>

        <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#FEF9EC] border border-[#F4B544]/40 text-xs text-[#78530E]">
          <AlertTriangle className="w-4 h-4 text-[#F4B544] shrink-0 mt-0.5" />
          <span>
            <strong>Interpretation Limitations:</strong> Automated pixel-profile detection provides a suggested educational interpretation only and is not a definitive scientific diagnosis. Verify results with a laboratory supervisor.
          </span>
        </div>
      </div>
    </div>
  );
};
