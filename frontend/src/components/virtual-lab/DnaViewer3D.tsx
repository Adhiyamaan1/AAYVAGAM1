import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RotateCcw, Play, Pause, ZoomIn, ZoomOut } from 'lucide-react';

interface DnaViewer3DProps {
  height?: number;
  compact?: boolean;
}

export const DnaViewer3D: React.FC<DnaViewer3DProps> = ({
  height = 360,
  compact = false,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [autoRotate, setAutoRotate] = useState(true);
  const autoRef = useRef(true);
  const camRef = useRef<THREE.PerspectiveCamera | null>(null);
  const grpRef = useRef<THREE.Group | null>(null);

  useEffect(() => {
    autoRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    const wrap = containerRef.current;
    if (!wrap) return;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    wrap.innerHTML = '';
    wrap.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    cam.position.set(0, 0, 16);
    camRef.current = cam;

    scene.add(new THREE.AmbientLight(0xffffff, 0.75));
    const dl = new THREE.DirectionalLight(0xffffff, 0.85);
    dl.position.set(5, 8, 10);
    scene.add(dl);

    const grp = new THREE.Group();
    grpRef.current = grp;
    scene.add(grp);

    const N = 22;
    const R = 1.6;
    const RISE = 0.5;
    const TW = (36 * Math.PI) / 180;
    const OFF = (150 * Math.PI) / 180;
    const Y = new THREE.Vector3(0, 1, 0);

    const pt = (i: number, s: number) => {
      const a = i * TW + (s ? OFF : 0);
      return new THREE.Vector3(
        R * Math.cos(a),
        (i - (N - 1) / 2) * RISE,
        R * Math.sin(a)
      );
    };

    const cyl = (a: THREE.Vector3, b: THREE.Vector3, r: number, color: string) => {
      const d = new THREE.Vector3().subVectors(b, a);
      const m = new THREE.Mesh(
        new THREE.CylinderGeometry(r, r, d.length(), 10),
        new THREE.MeshPhongMaterial({ color })
      );
      m.position.copy(a).addScaledVector(d, 0.5);
      m.quaternion.setFromUnitVectors(Y, d.clone().normalize());
      grp.add(m);
    };

    const ball = (p: THREE.Vector3, r: number, color: string) => {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(r, 16, 12),
        new THREE.MeshPhongMaterial({ color })
      );
      m.position.copy(p);
      grp.add(m);
    };

    const pairs: [string, string][] = [
      ['#e5484d', '#3b82f6'], // A - T
      ['#22a06b', '#f5b301'], // G - C
    ];
    const BB = '#94a3b8';

    for (let i = 0; i < N; i++) {
      const a = pt(i, 0);
      const b = pt(i, 1);
      const mid = a.clone().add(b).multiplyScalar(0.5);
      const pr = pairs[(i * 7 + 3) % 5 < 3 ? 0 : 1];
      cyl(a, mid, 0.13, pr[0]);
      cyl(mid, b, 0.13, pr[1]);
      ball(a, 0.28, BB);
      ball(b, 0.28, BB);
      if (i > 0) {
        cyl(pt(i - 1, 0), a, 0.12, BB);
        cyl(pt(i - 1, 1), b, 0.12, BB);
      }
    }

    grp.rotation.set(0.35, 0, 0);

    const fit = () => {
      const w = wrap.clientWidth || 300;
      renderer.setSize(w, height);
      cam.aspect = w / height;
      cam.updateProjectionMatrix();
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(wrap);

    let drag = false;
    let lx = 0;
    let ly = 0;
    const el = renderer.domElement;
    el.style.touchAction = 'none';
    el.style.cursor = 'grab';

    const onDown = (e: PointerEvent) => {
      drag = true;
      lx = e.clientX;
      ly = e.clientY;
      el.style.cursor = 'grabbing';
      el.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!drag) return;
      grp.rotation.y += (e.clientX - lx) * 0.01;
      grp.rotation.x = Math.max(
        -1.4,
        Math.min(1.4, grp.rotation.x + (e.clientY - ly) * 0.01)
      );
      lx = e.clientX;
      ly = e.clientY;
    };
    const onUp = () => {
      drag = false;
      el.style.cursor = 'grab';
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      cam.position.z = Math.max(8, Math.min(30, cam.position.z + e.deltaY * 0.01));
    };

    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
    el.addEventListener('wheel', onWheel, { passive: false });

    let rafId = 0;
    const loop = () => {
      rafId = requestAnimationFrame(loop);
      if (autoRef.current && !drag) {
        grp.rotation.y += 0.008;
      }
      renderer.render(scene, cam);
    };
    loop();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
      el.removeEventListener('wheel', onWheel);
      renderer.dispose();
    };
  }, [height]);

  const handleReset = () => {
    if (grpRef.current && camRef.current) {
      grpRef.current.rotation.set(0.35, 0, 0);
      camRef.current.position.z = 16;
    }
  };

  const handleZoom = (delta: number) => {
    if (camRef.current) {
      camRef.current.position.z = Math.max(8, Math.min(30, camRef.current.position.z + delta));
    }
  };

  return (
    <div className="w-full">
      <div
        ref={containerRef}
        style={{ height: `${height}px` }}
        className="w-full rounded-xl bg-gradient-to-b from-[#0E1A24] to-[#132A22] overflow-hidden border border-[#E2EAE5]"
      />
      {!compact && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setAutoRotate((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold border transition-colors ${
                autoRotate
                  ? 'bg-[#0B8F68] text-white border-[#0B8F68]'
                  : 'bg-white text-[#17212B] border-[#E2EAE5] hover:bg-[#F0FAF4]'
              }`}
            >
              {autoRotate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {autoRotate ? 'Auto-Rotate On' : 'Auto-Rotate Off'}
            </button>
            <button
              type="button"
              onClick={() => handleZoom(-2.5)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium bg-white text-[#17212B] border border-[#E2EAE5] hover:bg-[#F0FAF4]"
              aria-label="Zoom in"
            >
              <ZoomIn className="w-4 h-4" />
              Zoom In
            </button>
            <button
              type="button"
              onClick={() => handleZoom(2.5)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium bg-white text-[#17212B] border border-[#E2EAE5] hover:bg-[#F0FAF4]"
              aria-label="Zoom out"
            >
              <ZoomOut className="w-4 h-4" />
              Zoom Out
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium bg-white text-[#17212B] border border-[#E2EAE5] hover:bg-[#F0FAF4]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset View
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-[#64748B]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#e5484d]" /> A (Adenine)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#3b82f6]" /> T (Thymine)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#22a06b]" /> G (Guanine)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#f5b301]" /> C (Cytosine)
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
