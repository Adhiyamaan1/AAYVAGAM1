import React, { useCallback, useEffect, useRef, useState } from 'react';
import { RefreshCw, Upload, AlertTriangle } from 'lucide-react';

const W = 480;
const H = 320;
const DC = { x: 240, y: 160, r: 148 };

function createRng(s: number) {
  return () => {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const ColonyCounter: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const baseRef = useRef<ImageData | null>(null);
  const insideRef = useRef<(x: number, y: number) => boolean>(
    (x, y) => (x - DC.x) ** 2 + (y - DC.y) ** 2 <= (DC.r - 8) ** 2
  );

  const [seed, setSeed] = useState(7);
  const [isDemo, setIsDemo] = useState(true);
  const [truth, setTruth] = useState(0);
  const [polarity, setPolarity] = useState<'light' | 'dark'>('light');
  const [threshold, setThreshold] = useState(145);
  const [minSize, setMinSize] = useState(12);
  const [dilutionPow, setDilutionPow] = useState(5);
  const [volumeMl, setVolumeMl] = useState(0.1);

  const [stats, setStats] = useState({
    total: 0,
    objects: 0,
    clumps: 0,
    ignored: 0,
  });

  const computeOtsu = (img: ImageData) => {
    const h = new Array(256).fill(0);
    const d = img.data;
    let n = 0;
    let sum = 0;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        if (!insideRef.current(x, y)) continue;
        const o = (y * W + x) * 4;
        h[Math.round((d[o] + d[o + 1] + d[o + 2]) / 3)]++;
        n++;
      }
    }
    for (let i = 0; i < 256; i++) sum += i * h[i];
    let wB = 0;
    let sB = 0;
    let best = 0;
    let t = 128;
    for (let i = 0; i < 256; i++) {
      wB += h[i];
      if (!wB) continue;
      const wF = n - wB;
      if (!wF) break;
      sB += i * h[i];
      const mB = sB / wB;
      const mF = (sum - sB) / wF;
      const v = wB * wF * (mB - mF) ** 2;
      if (v > best) {
        best = v;
        t = i;
      }
    }
    return t;
  };

  const drawDemoPlate = useCallback((s: number) => {
    const cc = canvasRef.current;
    if (!cc) return;
    const cx2 = cc.getContext('2d', { willReadFrequently: true });
    if (!cx2) return;

    const R = createRng(s);
    cx2.fillStyle = '#0b0f14';
    cx2.fillRect(0, 0, W, H);
    const g = cx2.createRadialGradient(DC.x, DC.y, 20, DC.x, DC.y, DC.r);
    g.addColorStop(0, '#9a6b2a');
    g.addColorStop(1, '#7d5420');
    cx2.fillStyle = g;
    cx2.beginPath();
    cx2.arc(DC.x, DC.y, DC.r, 0, Math.PI * 2);
    cx2.fill();
    cx2.strokeStyle = '#cfd8e3';
    cx2.lineWidth = 4;
    cx2.stroke();

    for (let i = 0; i < 4000; i++) {
      const a = R() * 6.283;
      const d = Math.sqrt(R()) * DC.r;
      cx2.fillStyle = `rgba(${R() < 0.5 ? 0 : 255},${R() < 0.5 ? 0 : 255},0,.04)`;
      cx2.fillRect(DC.x + d * Math.cos(a), DC.y + d * Math.sin(a), 2, 2);
    }

    const blob = (x: number, y: number, r: number, c1: string, c2: string) => {
      const gr = cx2.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, c1);
      gr.addColorStop(1, c2);
      cx2.fillStyle = gr;
      cx2.beginPath();
      cx2.arc(x, y, r, 0, Math.PI * 2);
      cx2.fill();
    };

    let tCount = 0;
    for (let i = 0; i < 58; i++) {
      const a = R() * 6.283;
      const d = Math.sqrt(R()) * (DC.r - 20);
      blob(DC.x + d * Math.cos(a), DC.y + d * Math.sin(a), 4.5 + R() * 2, '#f6ebcc', '#dcc58f');
      tCount++;
    }
    for (let i = 0; i < 6; i++) {
      const a = R() * 6.283;
      const d = Math.sqrt(R()) * (DC.r - 20);
      blob(DC.x + d * Math.cos(a), DC.y + d * Math.sin(a), 1.3, '#f6ebcc', '#e8d9ae');
    }

    insideRef.current = (x, y) => (x - DC.x) ** 2 + (y - DC.y) ** 2 <= (DC.r - 8) ** 2;
    const img = cx2.getImageData(0, 0, W, H);
    baseRef.current = img;
    setIsDemo(true);
    setTruth(tCount);
    setThreshold(computeOtsu(img));
  }, []);

  const runAnalysis = useCallback(() => {
    const cc = canvasRef.current;
    const base = baseRef.current;
    if (!cc || !base) return;
    const cx2 = cc.getContext('2d', { willReadFrequently: true });
    if (!cx2) return;

    cx2.putImageData(base, 0, 0);
    const dark = polarity === 'dark';
    const d = base.data;
    const m = new Uint8Array(W * H);

    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        if (!insideRef.current(x, y)) continue;
        const o = (y * W + x) * 4;
        const v = (d[o] + d[o + 1] + d[o + 2]) / 3;
        if (dark ? v < threshold : v > threshold) m[y * W + x] = 1;
      }
    }

    const seen = new Uint8Array(W * H);
    const comps: { a: number; x: number; y: number; n?: number }[] = [];
    const st: number[] = [];

    for (let i = 0; i < W * H; i++) {
      if (!m[i] || seen[i]) continue;
      let a = 0;
      let sx = 0;
      let sy = 0;
      st.length = 0;
      st.push(i);
      seen[i] = 1;
      while (st.length) {
        const k = st.pop()!;
        const x = k % W;
        const y = (k / W) | 0;
        a++;
        sx += x;
        sy += y;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
          const q = ny * W + nx;
          if (m[q] && !seen[q]) {
            seen[q] = 1;
            st.push(q);
          }
        }
      }
      comps.push({ a, x: sx / a, y: sy / a });
    }

    const ok = comps.filter((c) => c.a >= minSize);
    const ign = comps.length - ok.length;
    const as = ok.map((c) => c.a).sort((p, q) => p - q);
    const med = as.length ? as[as.length >> 1] : 1;

    let total = 0;
    let clumps = 0;
    ok.forEach((c) => {
      c.n = c.a > 1.7 * med ? Math.round(c.a / med) : 1;
      total += c.n;
      if (c.n > 1) clumps++;
      const rr = Math.sqrt(c.a / Math.PI) + 3;
      cx2.strokeStyle = c.n > 1 ? '#ff9f1a' : '#2dd4a7';
      cx2.lineWidth = 2;
      cx2.beginPath();
      cx2.arc(c.x, c.y, rr, 0, Math.PI * 2);
      cx2.stroke();
      if (c.n > 1) {
        cx2.fillStyle = '#ff9f1a';
        cx2.font = 'bold 12px Inter, system-ui, sans-serif';
        cx2.textAlign = 'center';
        cx2.fillText('×' + c.n, c.x, c.y - rr - 3);
      }
    });

    setStats({ total, objects: ok.length, clumps, ignored: ign });
  }, [polarity, threshold, minSize]);

  useEffect(() => {
    drawDemoPlate(seed);
  }, [seed, drawDemoPlate]);

  useEffect(() => {
    runAnalysis();
  }, [runAnalysis, threshold, minSize, polarity, truth]);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    const cc = canvasRef.current;
    if (!f || !cc) return;
    const cx2 = cc.getContext('2d', { willReadFrequently: true });
    if (!cx2) return;

    const im = new Image();
    im.onload = () => {
      const s = Math.min(W / im.width, H / im.height);
      const w = im.width * s;
      const h = im.height * s;
      const x0 = (W - w) / 2;
      const y0 = (H - h) / 2;
      cx2.fillStyle = '#000';
      cx2.fillRect(0, 0, W, H);
      cx2.drawImage(im, x0, y0, w, h);
      const img = cx2.getImageData(0, 0, W, H);
      baseRef.current = img;
      setIsDemo(false);
      setTruth(0);
      insideRef.current = (x, y) => x >= x0 + 4 && x <= x0 + w - 4 && y >= y0 + 4 && y <= y0 + h - 4;
      setThreshold(computeOtsu(img));
    };
    im.src = URL.createObjectURL(f);
  };

  const cfuPerMl =
    stats.total > 0 && volumeMl > 0
      ? ((stats.total * Math.pow(10, dilutionPow)) / volumeMl).toExponential(2)
      : '—';

  const rangeMsg =
    stats.total < 30
      ? 'Below the usual 30–300 countable range, so this count is statistically weak. Try a lower dilution.'
      : stats.total > 300
      ? 'Above 300: too many colonies to count reliably. Use a higher dilution.'
      : 'Within the standard 30–300 countable range.';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-7 space-y-3">
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          className="w-full h-auto rounded-xl border border-[#E2EAE5] bg-[#0b0f14]"
        />
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setSeed((s) => s + 1)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#0B8F68] text-white text-sm font-semibold hover:bg-[#097A58]"
          >
            <RefreshCw className="w-4 h-4" />
            New Demo Plate
          </button>
          <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#E2EAE5] bg-[#F0FAF4] text-[#0B8F68] text-sm font-semibold cursor-pointer hover:bg-[#D9F8E8]">
            <Upload className="w-4 h-4" />
            Upload Plate Photo
            <input type="file" accept="image/*" hidden onChange={handleUpload} />
          </label>
        </div>
      </div>

      <div className="lg:col-span-5 space-y-4">
        <div className="aayvagam-card p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 text-sm">
            <span className="font-medium text-[#17212B]">Colony Polarity</span>
            <select
              value={polarity}
              onChange={(e) => setPolarity(e.target.value as 'light' | 'dark')}
              className="px-3 py-1.5 rounded-lg border border-[#E2EAE5] bg-white text-sm"
            >
              <option value="light">Lighter than background</option>
              <option value="dark">Darker than background</option>
            </select>
          </div>

          <div>
            <div className="flex justify-between text-xs font-medium text-[#64748B] mb-1">
              <span>Threshold</span>
              <span className="text-[#17212B] font-semibold">{threshold}</span>
            </div>
            <input
              type="range"
              min={0}
              max={255}
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
              className="w-full accent-[#0B8F68]"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-medium text-[#64748B] mb-1">
              <span>Minimum Colony Size</span>
              <span className="text-[#17212B] font-semibold">{minSize} px</span>
            </div>
            <input
              type="range"
              min={2}
              max={60}
              value={minSize}
              onChange={(e) => setMinSize(Number(e.target.value))}
              className="w-full accent-[#0B8F68]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div>
              <label className="block text-xs font-medium text-[#64748B] mb-1">
                Dilution (10⁻ⁿ)
              </label>
              <input
                type="number"
                min={0}
                max={12}
                value={dilutionPow}
                onChange={(e) => setDilutionPow(Math.max(0, Number(e.target.value)))}
                className="w-full px-3 py-1.5 rounded-lg border border-[#E2EAE5] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#64748B] mb-1">
                Plated Volume (mL)
              </label>
              <input
                type="number"
                step={0.05}
                min={0.01}
                value={volumeMl}
                onChange={(e) => setVolumeMl(Math.max(0.01, Number(e.target.value)))}
                className="w-full px-3 py-1.5 rounded-lg border border-[#E2EAE5] text-sm"
              />
            </div>
          </div>
        </div>

        <div className="aayvagam-soft-card p-4 space-y-2">
          <div className="flex items-baseline justify-between">
            <span className="text-sm font-medium text-[#64748B]">Estimated Colonies</span>
            <span className="font-heading text-2xl font-extrabold text-[#0B8F68]">
              {stats.total}
            </span>
          </div>
          <div className="text-xs space-y-1 text-[#17212B] border-t border-[#D9F8E8] pt-2">
            <div className="flex justify-between">
              <span>Separate objects detected</span>
              <span className="font-semibold">{stats.objects}</span>
            </div>
            <div className="flex justify-between">
              <span>Touching clumps split</span>
              <span className="font-semibold">{stats.clumps}</span>
            </div>
            <div className="flex justify-between">
              <span>Tiny specks ignored</span>
              <span className="font-semibold">{stats.ignored}</span>
            </div>
            {isDemo && truth > 0 && (
              <div className="flex justify-between text-[#0B8F68]">
                <span>Actual colonies (demo plate)</span>
                <span className="font-semibold">{truth}</span>
              </div>
            )}
          </div>
          <div className="pt-2 border-t border-[#D9F8E8] flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">Estimated Concentration</span>
            <span className="text-sm font-bold text-[#17212B]">{cfuPerMl} CFU/mL</span>
          </div>
          <p className="text-xs text-[#64748B]">{rangeMsg}</p>
        </div>

        <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#FEF9EC] border border-[#F4B544]/40 text-xs text-[#78530E]">
          <AlertTriangle className="w-4 h-4 text-[#F4B544] shrink-0 mt-0.5" />
          <span>
            Green circles = single colonies; orange = touching colonies split by area. Automated colony detection is an estimate only and requires visual verification.
          </span>
        </div>
      </div>
    </div>
  );
};
