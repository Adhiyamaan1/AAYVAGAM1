import React, { useState, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { 
  Dna, Eye, Upload, RefreshCw, ZoomIn, ZoomOut, RotateCcw, 
  Info, AlertTriangle, CheckCircle, BarChart3, Activity, Download, FileSpreadsheet
} from 'lucide-react';

import { VirtualLabEnvironmentBackground } from '../components/effects/VirtualLabEnvironmentBackground';

export function VirtualLabPage() {
  const [activeTab, setActiveTab] = useState('dna'); // 'dna' | 'gel' | 'colony'

  return (
    <div className="min-h-screen bg-[#EAF8F0] dark:bg-[#EAF8F0] py-8 px-4 sm:px-6 lg:px-8 transition-colors relative">
      <VirtualLabEnvironmentBackground />
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Header Banner */}
        <div className="rounded-3xl bg-gradient-to-r from-[#0B8F68] via-[#10B981] to-[#0B8F68] p-8 text-white shadow-xl shadow-[#0B8F68]/20 relative overflow-hidden border border-[#E5E7EB]">
          <div className="absolute -right-10 -bottom-10 opacity-10 pointer-events-none">
            <Dna className="w-80 h-80" />
          </div>
          <div className="relative z-10 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold backdrop-blur-md mb-3 border border-emerald-400/20">
              <Activity className="w-3.5 h-3.5" />
              <span>Interactive Central Virtual Laboratory</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Virtual Biotechnology Suite
            </h1>
            <p className="mt-2 text-sm text-emerald-100/90 leading-relaxed">
              Explore 3D macromolecular structures, execute digital agarose gel lane densitometry, and perform computer-vision assisted colony enumeration with automated CFU/mL calculation.
            </p>
          </div>

          {/* Module Switcher Tabs */}
          <div className="mt-6 flex flex-wrap gap-2.5 pt-4 border-t border-emerald-700/60">
            <button
              onClick={() => setActiveTab('dna')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                activeTab === 'dna'
                  ? 'bg-white text-emerald-950 shadow-lg scale-[1.02]'
                  : 'bg-emerald-950/40 text-white hover:bg-emerald-800/80'
              }`}
            >
              <Dna className="w-4 h-4 text-emerald-600" />
              1. 3D DNA Helix Viewer
            </button>
            <button
              onClick={() => setActiveTab('gel')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                activeTab === 'gel'
                  ? 'bg-white text-emerald-950 shadow-lg scale-[1.02]'
                  : 'bg-emerald-950/40 text-white hover:bg-emerald-800/80'
              }`}
            >
              <BarChart3 className="w-4 h-4 text-teal-600" />
              2. Gel Electrophoresis Analysis
            </button>
            <button
              onClick={() => setActiveTab('colony')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                activeTab === 'colony'
                  ? 'bg-white text-emerald-950 shadow-lg scale-[1.02]'
                  : 'bg-emerald-950/40 text-white hover:bg-emerald-800/80'
              }`}
            >
              <Eye className="w-4 h-4 text-cyan-600" />
              3. Bacterial Colony Counter (CFU/mL)
            </button>
          </div>
        </div>

        {/* Tab 1: 3D DNA Viewer */}
        {activeTab === 'dna' && <DnaViewerSection />}

        {/* Tab 2: Gel Electrophoresis Analysis */}
        {activeTab === 'gel' && <GelElectrophoresisSection />}

        {/* Tab 3: Bacterial Colony Counter */}
        {activeTab === 'colony' && <ColonyCounterSection />}

      </div>
    </div>
  );
}

// -------------------------------------------------------------
// MODULE 1: 3D DNA HELIX VIEWER (Three.js WebGL)
// -------------------------------------------------------------
function DnaViewerSection() {
  const mountRef = useRef(null);
  const [autoRotate, setAutoRotate] = useState(true);
  const [basePairCount, setBasePairCount] = useState(24);
  const [activeBaseInfo, setActiveBaseInfo] = useState(null);

  const sceneRef = useRef(null);
  const rendererRef = useRef(null);
  const groupRef = useRef(null);
  const cameraRef = useRef(null);
  const autoRotateRef = useRef(autoRotate);
  autoRotateRef.current = autoRotate;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    const width = container.clientWidth || 600;
    const height = 480;
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Scene & Camera
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, 18);
    cameraRef.current = camera;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 0.9);
    dirLight1.position.set(6, 10, 10);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x06b6d4, 0.4);
    dirLight2.position.set(-8, -10, -5);
    scene.add(dirLight2);

    // Group for DNA Double Helix
    const grp = new THREE.Group();
    scene.add(grp);
    groupRef.current = grp;

    // Geometry Construction
    const N = basePairCount;
    const R = 2.0;          // Radius of double helix
    const RISE = 0.55;       // Vertical distance per base pair
    const TW = (34.3 * Math.PI) / 180; // Twist angle per base pair (approx 10.5 bp per full 360 deg turn)
    const STRAND_OFFSET = (145 * Math.PI) / 180; // Major vs minor groove separation
    const Y_AXIS = new THREE.Vector3(0, 1, 0);

    const pt = (i, s) => {
      const a = i * TW + (s ? STRAND_OFFSET : 0);
      return new THREE.Vector3(
        R * Math.cos(a),
        (i - (N - 1) / 2) * RISE,
        R * Math.sin(a)
      );
    };

    function addCylinder(a, b, r, colorHex) {
      const d = new THREE.Vector3().subVectors(b, a);
      const geom = new THREE.CylinderGeometry(r, r, d.length(), 14);
      const mat = new THREE.MeshPhongMaterial({ color: colorHex, shininess: 80 });
      const mesh = new THREE.Mesh(geom, mat);
      mesh.position.copy(a).addScaledVector(d, 0.5);
      mesh.quaternion.setFromUnitVectors(Y_AXIS, d.clone().normalize());
      grp.add(mesh);
    }

    function addSphere(p, r, colorHex) {
      const geom = new THREE.SphereGeometry(r, 16, 14);
      const mat = new THREE.MeshPhongMaterial({ color: colorHex, shininess: 90 });
      const mesh = new THREE.Mesh(geom, mat);
      mesh.position.copy(p);
      grp.add(mesh);
    }

    // Base pairs: [A, T] and [G, C]
    const A_COLOR = '#ef4444'; // Adenine - Red
    const T_COLOR = '#3b82f6'; // Thymine - Blue
    const G_COLOR = '#10b981'; // Guanine - Green
    const C_COLOR = '#f59e0b'; // Cytosine - Amber
    const BACKBONE_COLOR = '#94a3b8'; // Phosphate/Sugar backbone - Slate

    const sequencePairs = [
      [A_COLOR, T_COLOR, 'Adenine (A) = Thymine (T)', '2 Hydrogen Bonds'],
      [G_COLOR, C_COLOR, 'Guanine (G) ≡ Cytosine (C)', '3 Hydrogen Bonds'],
      [T_COLOR, A_COLOR, 'Thymine (T) = Adenine (A)', '2 Hydrogen Bonds'],
      [C_COLOR, G_COLOR, 'Cytosine (C) ≡ Guanine (G)', '3 Hydrogen Bonds'],
    ];

    for (let i = 0; i < N; i++) {
      const pA = pt(i, 0);
      const pB = pt(i, 1);
      const pMid = pA.clone().add(pB).multiplyScalar(0.5);

      const pr = sequencePairs[(i * 3 + 1) % sequencePairs.length];

      // Nitrogenous bases connected at middle
      addCylinder(pA, pMid, 0.16, pr[0]);
      addCylinder(pMid, pB, 0.16, pr[1]);

      // Phosphate-sugar backbone nodes
      addSphere(pA, 0.34, BACKBONE_COLOR);
      addSphere(pB, 0.34, BACKBONE_COLOR);

      // Connecting backbone strands
      if (i > 0) {
        addCylinder(pt(i - 1, 0), pA, 0.15, BACKBONE_COLOR);
        addCylinder(pt(i - 1, 1), pB, 0.15, BACKBONE_COLOR);
      }
    }

    grp.rotation.set(0.3, 0, 0);

    // Mouse / Touch Drag Interaction
    let isDragging = false;
    let prevMouseX = 0;
    let prevMouseY = 0;

    const el = renderer.domElement;

    const onPointerDown = (e) => {
      isDragging = true;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
      el.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e) => {
      if (!isDragging) return;
      const deltaX = e.clientX - prevMouseX;
      const deltaY = e.clientY - prevMouseY;

      grp.rotation.y += deltaX * 0.01;
      grp.rotation.x = Math.max(-1.4, Math.min(1.4, grp.rotation.x + deltaY * 0.01));

      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    const onWheel = (e) => {
      e.preventDefault();
      camera.position.z = Math.max(9, Math.min(32, camera.position.z + e.deltaY * 0.015));
    };

    el.addEventListener('pointerdown', onPointerDown);
    el.addEventListener('pointermove', onPointerMove);
    el.addEventListener('pointerup', onPointerUp);
    el.addEventListener('wheel', onWheel, { passive: false });

    // Window Resize Handler
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 600;
      renderer.setSize(w, height);
      camera.aspect = w / height;
      camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', handleResize);

    // Animation Loop
    let animId;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (autoRotateRef.current && !isDragging) {
        grp.rotation.y += 0.009;
      }
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      el.removeEventListener('pointerdown', onPointerDown);
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerup', onPointerUp);
      el.removeEventListener('wheel', onWheel);
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [basePairCount]);

  const resetCamera = () => {
    if (groupRef.current && cameraRef.current) {
      groupRef.current.rotation.set(0.3, 0, 0);
      cameraRef.current.position.set(0, 0, 18);
    }
  };

  const zoomIn = () => {
    if (cameraRef.current) {
      cameraRef.current.position.z = Math.max(9, cameraRef.current.position.z - 2);
    }
  };

  const zoomOut = () => {
    if (cameraRef.current) {
      cameraRef.current.position.z = Math.min(32, cameraRef.current.position.z + 2);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* 3D Canvas Column */}
      <div className="lg:col-span-2 rounded-2xl bg-white dark:bg-[#FFFFFF] border border-slate-200 dark:border-[#E2E8F0] p-4 shadow-sm flex flex-col">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[#E2E8F0]">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Dna className="w-4 h-4 text-emerald-600" />
              B-DNA Double Helix Macromolecular Viewer
            </h2>
            <p className="text-xs text-slate-500">Antiparallel Right-Handed Watson-Crick Helical Conformation</p>
          </div>
          <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-1 rounded-full border border-emerald-200 dark:border-emerald-800">
            Three.js WebGL (60 FPS)
          </span>
        </div>

        {/* The WebGL Canvas Container */}
        <div 
          ref={mountRef} 
          className="relative w-full h-[460px] rounded-xl overflow-hidden cursor-grab active:cursor-grabbing bg-radial from-[#0E5A75] via-[#0A485E] to-[#063344] my-3 border border-slate-800"
          title="Drag mouse or finger to rotate in 3D. Use scroll wheel to zoom."
        >
          {/* On-canvas Controls overlay */}
          <div className="absolute top-3 left-3 flex gap-2 z-10">
            <button
              onClick={() => setAutoRotate(!autoRotate)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 shadow-md ${
                autoRotate 
                  ? 'bg-emerald-600 text-white' 
                  : 'bg-[#0E5A75]/80 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${autoRotate ? 'animate-spin' : ''}`} />
              Auto-Rotate: {autoRotate ? 'ON' : 'OFF'}
            </button>
            <button
              onClick={resetCamera}
              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[#0E5A75]/90 hover:bg-[#0095D9] text-slate-300 flex items-center gap-1.5 shadow-md"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset View
            </button>
          </div>

          <div className="absolute top-3 right-3 flex flex-col gap-1.5 z-10">
            <button
              onClick={zoomIn}
              className="p-2 rounded-lg bg-[#0E5A75]/90 hover:bg-[#0095D9] text-slate-200 shadow-md"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={zoomOut}
              className="p-2 rounded-lg bg-[#0E5A75]/90 hover:bg-[#0095D9] text-slate-200 shadow-md"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Base Pair Palette Legend */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-slate-600 dark:text-[#334155] border-t border-slate-100 dark:border-[#E2E8F0]">
          <div className="flex items-center gap-4 flex-wrap">
            <span className="font-semibold text-slate-800 dark:text-[#1E293B]">Base Pairing Legend:</span>
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-full bg-red-500 inline-block shadow-sm"></span>
              <span className="font-bold text-red-600 dark:text-red-400">Adenine (A)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-full bg-blue-500 inline-block shadow-sm"></span>
              <span className="font-bold text-blue-600 dark:text-blue-400">Thymine (T)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-full bg-emerald-500 inline-block shadow-sm"></span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400">Guanine (G)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-full bg-amber-500 inline-block shadow-sm"></span>
              <span className="font-bold text-amber-600 dark:text-amber-400">Cytosine (C)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-full bg-slate-400 inline-block"></span>
              <span>Sugar-Phosphate</span>
            </div>
          </div>
          <span className="text-[11px] text-slate-400 italic">
            💡 Drag cursor to tumble. Mouse wheel to zoom.
          </span>
        </div>
      </div>

      {/* Structural Chemistry Info Sidebar */}
      <div className="space-y-4">
        
        <div className="rounded-2xl bg-white dark:bg-[#FFFFFF] border border-slate-200 dark:border-[#E2E8F0] p-5 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Info className="w-4 h-4 text-emerald-600" />
            Structural Biology Parameters
          </h3>

          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#E6F4FA] border border-slate-100 dark:border-[#E2E8F0] space-y-1">
              <span className="text-slate-500 dark:text-[#64748B]">Helical Conformation:</span>
              <p className="font-bold text-slate-800 dark:text-[#0F172A]">Right-Handed B-DNA Double Helix</p>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#E6F4FA] border border-slate-100 dark:border-[#E2E8F0] space-y-1">
              <span className="text-slate-500 dark:text-[#64748B]">Helical Turn Geometry:</span>
              <p className="font-bold text-slate-800 dark:text-[#0F172A]">
                10.5 base pairs per helical turn (360°), Pitch: 3.4 nm (34 Å), Diameter: 2.0 nm (20 Å)
              </p>
            </div>

            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/60 space-y-1">
              <span className="text-emerald-700 dark:text-emerald-300 font-bold">Hydrogen Bonding Energy:</span>
              <p className="text-slate-700 dark:text-[#334155]">
                • <strong>A = T:</strong> 2 Hydrogen bonds (N1-H···N3, N6-H···O4)<br/>
                • <strong>G ≡ C:</strong> 3 Hydrogen bonds (O6···H-N4, N1-H···N3, N2-H···O2)
              </p>
            </div>

            <div className="p-3 rounded-xl bg-teal-50 dark:bg-teal-950/40 border border-teal-100 dark:border-teal-900/60 space-y-1">
              <span className="text-teal-700 dark:text-teal-300 font-bold">Groove Architecture:</span>
              <p className="text-slate-700 dark:text-[#334155]">
                Major groove (2.2 nm) exposes sequence-specific hydrogen bond donors/acceptors for transcription factor recognition. Minor groove (1.2 nm) binds water spines.
              </p>
            </div>
          </div>
        </div>

        {/* Dynamic Controls card */}
        <div className="rounded-2xl bg-white dark:bg-[#FFFFFF] border border-slate-200 dark:border-[#E2E8F0] p-5 shadow-sm space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Sequence Simulation Scale
          </h4>
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-600 dark:text-[#334155]">Rungs (Base Pairs):</span>
            <span className="font-bold text-emerald-600">{basePairCount} bp</span>
          </div>
          <input
            type="range"
            min="12"
            max="36"
            value={basePairCount}
            onChange={(e) => setBasePairCount(Number(e.target.value))}
            className="w-full accent-emerald-600"
          />
          <p className="text-[11px] text-slate-400">
            Adjusting rungs renders extended polymeric nucleic acid segments for helical pitch observation.
          </p>
        </div>

      </div>
    </div>
  );
}

// -------------------------------------------------------------
// MODULE 2: GEL ELECTROPHORESIS IMAGE ANALYSIS TOOL
// -------------------------------------------------------------
function GelElectrophoresisSection() {
  const canvasRef = useRef(null);
  const profileCanvasRef = useRef(null);

  const [selectedLane, setSelectedLane] = useState(2); // Index into lanes
  const [detectedBands, setDetectedBands] = useState([]);
  const [profileData, setProfileData] = useState([]);
  const [peakYPositions, setPeakYPositions] = useState([]);
  const [isDemoImage, setIsDemoImage] = useState(true);
  const [statusMessage, setStatusMessage] = useState('Lane 2 selected. 2 distinct DNA bands detected.');

  const W = 480;
  const H = 320;
  const LX = [45, 123, 201, 279, 357, 435];
  const LADDER = [1500, 1000, 700, 500, 300, 100]; // Base pairs
  const SAMPLES = [
    [[500, 0.8]],                  // Lane 1
    [[1000, 0.7], [300, 0.9]],     // Lane 2
    [[700, 0.8]],                  // Lane 3
    [],                            // Lane 4 (negative control / blank)
    [[500, 0.8], [100, 0.3]]       // Lane 5
  ];

  const baseImageDataRef = useRef(null);
  const calibFnRef = useRef(null);

  // Calibration helper: log10(bp) linear regression
  const yOf = (size) => 40 + (Math.log10(1500) - Math.log10(size)) * 200;

  const drawDemoGel = () => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d', { willReadFrequently: true });

    // Background gel dark agarose
    ctx.fillStyle = '#0b0f14';
    ctx.fillRect(0, 0, W, H);

    // Subtle background grain/noise
    for (let i = 0; i < 1500; i++) {
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.random() * 0.04})`;
      ctx.fillRect(Math.random() * W, Math.random() * H, 2, 2);
    }

    // Wells at top of gel
    LX.forEach((x) => {
      ctx.fillStyle = '#2a3442';
      ctx.fillRect(x - 24, 12, 48, 8);
    });

    // Helper to draw realistic Gaussian blurred DNA band
    const drawBand = (x, size, k) => {
      const y = yOf(size);
      for (let dy = -6; dy <= 6; dy++) {
        const alpha = k * Math.exp((-dy * dy) / 8);
        ctx.fillStyle = `rgba(130, 225, 255, ${alpha})`;
        ctx.fillRect(x - 24, y + dy, 48, 1);
      }
    };

    // Draw calibrated ladder in Lane 0 (LX[0])
    LADDER.forEach((s) => drawBand(LX[0], s, 0.85));

    // Draw samples in Lane 1-5
    SAMPLES.forEach((bands, i) => {
      bands.forEach(([size, k]) => drawBand(LX[i + 1], size, k));
    });

    // Faint primer dimer smear in lane 4
    ctx.fillStyle = 'rgba(130, 225, 255, 0.04)';
    ctx.fillRect(LX[4] - 24, 60, 48, 200);

    // Labels at bottom
    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px system-ui';
    ctx.textAlign = 'center';
    ['Ladder', 'Lane 1', 'Lane 2', 'Lane 3', 'Lane 4', 'Lane 5'].forEach((t, i) => {
      ctx.fillText(t, LX[i], H - 8);
    });

    baseImageDataRef.current = ctx.getImageData(0, 0, W, H);
    setIsDemoImage(true);

    // Build calibration curve from ladder peaks
    buildLadderCalibration();
  };

  const getProfile = (x) => {
    const cv = canvasRef.current;
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    const d = ctx.getImageData(Math.max(0, x - 15), 0, 30, H);
    const w = d.width;
    const p = [];

    for (let y = 0; y < H; y++) {
      let sum = 0;
      for (let i = 0; i < w; i++) {
        const offset = (y * w + i) * 4;
        sum += (d.data[offset] + d.data[offset + 1] + d.data[offset + 2]) / 3;
      }
      p.push(sum / w);
    }

    // Moving average smoothing
    const smoothed = p.map((_, i) => {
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

    const minVal = Math.min(...smoothed);
    return smoothed.map((v) => v - minVal);
  };

  const findPeaks = (p, threshold) => {
    const peaks = [];
    for (let y = 26; y < H - 14; y++) {
      let isPeak = p[y] > threshold;
      for (let j = -5; j <= 5 && isPeak; j++) {
        if (j !== 0 && p[y + j] !== undefined && p[y + j] > p[y]) {
          isPeak = false;
        }
      }
      if (isPeak && (!peaks.length || y - peaks[peaks.length - 1] > 6)) {
        peaks.push(y);
      }
    }
    return peaks;
  };

  const buildLadderCalibration = () => {
    const p = getProfile(LX[0]);
    const peaks = findPeaks(p, 35);
    if (peaks.length !== LADDER.length) {
      calibFnRef.current = null;
      return;
    }
    const xs = peaks;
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
    calibFnRef.current = (y) => Math.pow(10, my + m * (y - mx));
  };

  const analyzeLane = (xCoord, laneIndex = null) => {
    const cv = canvasRef.current;
    if (!cv || !baseImageDataRef.current) return;
    const ctx = cv.getContext('2d', { willReadFrequently: true });

    // Restore base image
    ctx.putImageData(baseImageDataRef.current, 0, 0);

    // Draw active bounding box on lane
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 2;
    ctx.strokeRect(xCoord - 25, 10, 50, H - 28);

    const p = getProfile(xCoord);
    const maxVal = Math.max(...p, 1);
    const peaks = findPeaks(p, isDemoImage ? 25 : 30);

    setProfileData(p);
    setPeakYPositions(peaks);

    // Render intensity graph on 2nd canvas
    const pc = profileCanvasRef.current;
    if (pc) {
      const pCtx = pc.getContext('2d');
      pCtx.clearRect(0, 0, W, 110);

      // Plot intensity curve
      pCtx.strokeStyle = '#10b981';
      pCtx.lineWidth = 2;
      pCtx.beginPath();
      p.forEach((v, y) => {
        const plotX = (y * W) / H;
        const plotY = 95 - (v / maxVal) * 80;
        if (y === 0) pCtx.moveTo(plotX, plotY);
        else pCtx.lineTo(plotX, plotY);
      });
      pCtx.stroke();

      // Plot vertical peak markers
      pCtx.fillStyle = '#f59e0b';
      peaks.forEach((y) => {
        const markerX = (y * W) / H;
        pCtx.fillRect(markerX - 1, 8, 2, 88);
      });

      pCtx.fillStyle = '#64748b';
      pCtx.font = '10px system-ui';
      pCtx.textAlign = 'left';
      pCtx.fillText('Luminosity / Band Optical Density (Top of Gel → Bottom)', 6, 105);
    }

    // Build bands table
    const calib = calibFnRef.current;
    const results = peaks.map((y, i) => {
      const relIntensity = Math.round((p[y] / maxVal) * 100);
      const estBp = (isDemoImage && calib) ? Math.round(calib(y) / 10) * 10 : null;
      return {
        bandNo: i + 1,
        yPos: y,
        intensity: relIntensity,
        estBp
      };
    });

    setDetectedBands(results);
    setSelectedLane(laneIndex);

    if (results.length === 0) {
      setStatusMessage('No distinct DNA bands detected in this lane. Possible blank or failed amplification.');
    } else {
      setStatusMessage(`${results.length} band${results.length > 1 ? 's' : ''} detected. Densitometry peaks matched.`);
    }
  };

  useEffect(() => {
    drawDemoGel();
    setTimeout(() => {
      analyzeLane(LX[2], 2);
    }, 100);
  }, []);

  const handleCustomUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const img = new Image();
    img.onload = () => {
      const cv = canvasRef.current;
      const ctx = cv.getContext('2d', { willReadFrequently: true });
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, W, H);
      ctx.drawImage(img, 0, 0, W, H);
      baseImageDataRef.current = ctx.getImageData(0, 0, W, H);
      setIsDemoImage(false);
      calibFnRef.current = null;
      setStatusMessage('Custom gel image loaded. Click on any lane or tap buttons to analyze.');
      analyzeLane(W / 2);
    };
    img.src = URL.createObjectURL(file);
  };

  const handleCanvasClick = (e) => {
    const cv = canvasRef.current;
    if (!cv) return;
    const rect = cv.getBoundingClientRect();
    const clickX = Math.round(((e.clientX - rect.left) * W) / rect.width);
    analyzeLane(clickX);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* Gel Image & Profile Canvas (7 Cols) */}
      <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#FFFFFF] border border-slate-200 dark:border-[#E2E8F0] p-5 shadow-sm space-y-4">
        
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-emerald-600" />
              Agarose Gel Electrophoresis Densitometer
            </h3>
            <p className="text-xs text-slate-500">1.0% Agarose in 1X TAE Buffer with UV Transillumination</p>
          </div>

          <label className="cursor-pointer px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-[#E6F4FA] dark:hover:bg-[#BAE6FD] text-xs font-bold text-slate-700 dark:text-[#1E293B] flex items-center gap-1.5 transition-colors">
            <Upload className="w-3.5 h-3.5 text-emerald-600" />
            Upload Custom Gel
            <input type="file" accept="image/*" onChange={handleCustomUpload} className="hidden" />
          </label>
        </div>

        {/* Gel Image Canvas */}
        <div className="relative rounded-xl overflow-hidden bg-black flex justify-center border border-slate-800">
          <canvas
            ref={canvasRef}
            width={W}
            height={H}
            onClick={handleCanvasClick}
            className="w-full max-w-[480px] h-auto cursor-crosshair block"
            title="Click directly on any lane to scan its optical density profile"
          />
        </div>

        {/* Quick Lane Selector Buttons */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-bold text-slate-500 mr-1">Select Lane:</span>
          {['Ladder (Std)', 'Lane 1', 'Lane 2', 'Lane 3', 'Lane 4 (Blank)', 'Lane 5'].map((name, idx) => (
            <button
              key={idx}
              onClick={() => analyzeLane(LX[idx], idx)}
              className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors ${
                selectedLane === idx
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-[#E6F4FA] text-slate-700 dark:text-[#334155] hover:bg-slate-200'
              }`}
            >
              {name}
            </button>
          ))}
          {!isDemoImage && (
            <button
              onClick={drawDemoGel}
              className="ml-auto px-2 py-1 text-xs text-slate-500 underline hover:text-emerald-600"
            >
              Reset to Demo Gel
            </button>
          )}
        </div>

        {/* Optical Density Profile Graph */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-semibold text-slate-700 dark:text-[#334155]">Lane Densitometry Luminosity Scan</span>
            <span className="text-[11px] text-amber-500 font-bold">Orange bars = Detected Band Peaks</span>
          </div>
          <div className="rounded-xl bg-[#0E5A75] p-2 border border-[#0A485E]">
            <canvas
              ref={profileCanvasRef}
              width={W}
              height={110}
              className="w-full max-w-[480px] h-auto block"
            />
          </div>
        </div>

        {/* Scientific Interpretation Warning */}
        <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 flex items-start gap-2 text-xs text-amber-800 dark:text-amber-300">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <p>
            <strong>Educational Automated Estimate:</strong> Fragment size estimation requires calibrated ladder regression in identical buffer conditions. Visual verification by laboratory technician is required before experimental conclusion.
          </p>
        </div>

      </div>

      {/* Analysis Results & Band Table (5 Cols) */}
      <div className="lg:col-span-5 space-y-4">
        
        <div className="rounded-2xl bg-white dark:bg-[#FFFFFF] border border-slate-200 dark:border-[#E2E8F0] p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-600" />
              Lane Quantitative Report
            </h3>
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              {detectedBands.length} Band{detectedBands.length !== 1 ? 's' : ''}
            </span>
          </div>

          <p className="text-xs text-slate-600 dark:text-[#334155] bg-slate-50 dark:bg-[#E6F4FA] p-2.5 rounded-xl border border-slate-100 dark:border-[#E2E8F0]">
            {statusMessage}
          </p>

          {/* Bands Table */}
          {detectedBands.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-[#E2E8F0] text-slate-500 dark:text-[#64748B]">
                    <th className="py-2 px-2 font-bold">Band #</th>
                    <th className="py-2 px-2 font-bold">Position (px)</th>
                    <th className="py-2 px-2 font-bold">Intensity</th>
                    {isDemoImage && <th className="py-2 px-2 font-bold text-emerald-600">Est. Size</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#E2E8F0] text-slate-800 dark:text-[#1E293B]">
                  {detectedBands.map((band) => (
                    <tr key={band.bandNo} className="hover:bg-slate-50 dark:hover:bg-[#E6F4FA]">
                      <td className="py-2 px-2 font-bold">{band.bandNo}</td>
                      <td className="py-2 px-2 font-mono">{band.yPos} px</td>
                      <td className="py-2 px-2">
                        <div className="flex items-center gap-2">
                          <div className="w-12 bg-slate-200 dark:bg-[#E6F4FA] h-2 rounded-full overflow-hidden">
                            <div 
                              className="bg-emerald-500 h-full rounded-full" 
                              style={{ width: `${band.intensity}%` }}
                            />
                          </div>
                          <span>{band.intensity}%</span>
                        </div>
                      </td>
                      {isDemoImage && (
                        <td className="py-2 px-2 font-bold text-emerald-700 dark:text-emerald-400">
                          {band.estBp ? `~${band.estBp} bp` : 'N/A'}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-8 text-center text-xs text-slate-400">
              No bands found in the selected lane.
            </div>
          )}

          {/* Densitometry Diagnostics */}
          <div className="pt-2 border-t border-slate-100 dark:border-[#E2E8F0] space-y-2 text-xs text-slate-600 dark:text-[#334155]">
            <h4 className="font-bold text-slate-800 dark:text-[#1E293B]">Biochemical Interpretation:</h4>
            {selectedLane === 0 && (
              <p>Calibrated 100 bp - 1.5 kb reference DNA ladder. Semi-log regression calibration established.</p>
            )}
            {selectedLane === 1 && (
              <p>Single crisp band at ~500 bp indicates specific PCR amplification without primer-dimers.</p>
            )}
            {selectedLane === 2 && (
              <p>Two distinct bands (~1000 bp and ~300 bp) indicating complete restriction endonuclease cleavage of plasmid DNA.</p>
            )}
            {selectedLane === 4 && (
              <p>Negative template control. No genomic contamination detected in master mix reagents.</p>
            )}
            {selectedLane === 5 && (
              <p>Primary product at ~500 bp with faint low-molecular-weight band (~100 bp) representing primer-dimer formation.</p>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}

// -------------------------------------------------------------
// MODULE 3: BACTERIAL COLONY COUNTER & CFU/mL CALCULATION
// -------------------------------------------------------------
function ColonyCounterSection() {
  const canvasRef = useRef(null);
  const W = 480;
  const H = 320;
  const DC = { x: 240, y: 160, r: 148 };

  const [threshold, setThreshold] = useState(128);
  const [minSize, setMinSize] = useState(12);
  const [polarity, setPolarity] = useState('light'); // 'light' | 'dark'
  const [dilutionPower, setDilutionPower] = useState(5); // 10^-5
  const [platedVolumeMl, setPlatedVolumeMl] = useState(0.1);
  const [seed, setSeed] = useState(7);

  const [stats, setStats] = useState({
    totalCount: 0,
    separateObjects: 0,
    touchingClumps: 0,
    tinySpecksIgnored: 0,
    cfuPerMl: '0',
    countableRangeStatus: 'Within standard 30-300 countable range'
  });

  const baseImageDataRef = useRef(null);
  const isInsideRef = useRef((x, y) => (x - DC.x) ** 2 + (y - DC.y) ** 2 <= (DC.r - 8) ** 2);

  // Pseudo-random generator for reproducible demo plates
  const rng = (s) => {
    return () => {
      s |= 0;
      s = (s + 0x6D2B79F5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  const drawPlate = () => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    const R = rng(seed);

    // Background workspace
    ctx.fillStyle = '#0b0f14';
    ctx.fillRect(0, 0, W, H);

    // Agar Petri dish radial gradient (Luria-Bertani Agar amber tint)
    const g = ctx.createRadialGradient(DC.x, DC.y, 20, DC.x, DC.y, DC.r);
    g.addColorStop(0, '#9a6b2a');
    g.addColorStop(1, '#7d5420');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(DC.x, DC.y, DC.r, 0, Math.PI * 2);
    ctx.fill();

    // Petri dish glass rim
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Agar surface noise texture
    for (let i = 0; i < 4000; i++) {
      const a = R() * 6.283;
      const d = Math.sqrt(R()) * DC.r;
      ctx.fillStyle = `rgba(${R() < 0.5 ? 0 : 255}, ${R() < 0.5 ? 0 : 255}, 0, 0.04)`;
      ctx.fillRect(DC.x + d * Math.cos(a), DC.y + d * Math.sin(a), 2, 2);
    }

    const drawBlob = (x, y, r, c1, c2) => {
      const gr = ctx.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, c1);
      gr.addColorStop(1, c2);
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    };

    // Draw realistic cream/yellow bacterial colonies (e.g. E. coli / S. aureus)
    for (let i = 0; i < 58; i++) {
      const a = R() * 6.283;
      const d = Math.sqrt(R()) * (DC.r - 20);
      drawBlob(DC.x + d * Math.cos(a), DC.y + d * Math.sin(a), 4.5 + R() * 2, '#fef08a', '#eab308');
    }

    // A few tiny background dust specks
    for (let i = 0; i < 6; i++) {
      const a = R() * 6.283;
      const d = Math.sqrt(R()) * (DC.r - 20);
      drawBlob(DC.x + d * Math.cos(a), DC.y + d * Math.sin(a), 1.2, '#fef08a', '#ca8a04');
    }

    baseImageDataRef.current = ctx.getImageData(0, 0, W, H);
    isInsideRef.current = (x, y) => (x - DC.x) ** 2 + (y - DC.y) ** 2 <= (DC.r - 8) ** 2;

    autoCalculateThreshold(ctx.getImageData(0, 0, W, H));
  };

  const autoCalculateThreshold = (imgData) => {
    const h = new Array(256).fill(0);
    const d = imgData.data;
    let n = 0;
    let sum = 0;

    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        if (!isInsideRef.current(x, y)) continue;
        const o = (y * W + x) * 4;
        const lum = Math.round((d[o] + d[o + 1] + d[o + 2]) / 3);
        h[lum]++;
        n++;
      }
    }

    for (let i = 0; i < 256; i++) sum += i * h[i];

    let wB = 0;
    let sB = 0;
    let best = 0;
    let optThresh = 128;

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
        optThresh = i;
      }
    }

    setThreshold(optThresh);
  };

  const runAnalysis = () => {
    const cv = canvasRef.current;
    if (!cv || !baseImageDataRef.current) return;
    const ctx = cv.getContext('2d', { willReadFrequently: true });

    // Restore clean image
    ctx.putImageData(baseImageDataRef.current, 0, 0);

    const th = Number(threshold);
    const minA = Number(minSize);
    const isDarkColony = polarity === 'dark';
    const d = baseImageDataRef.current.data;
    const m = new Uint8Array(W * H);

    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        if (!isInsideRef.current(x, y)) continue;
        const o = (y * W + x) * 4;
        const lum = (d[o] + d[o + 1] + d[o + 2]) / 3;
        if (isDarkColony ? lum < th : lum > th) {
          m[y * W + x] = 1;
        }
      }
    }

    // Connected component labeling (Breadth-first flood fill)
    const seen = new Uint8Array(W * H);
    const comps = [];
    const stack = [];

    for (let i = 0; i < W * H; i++) {
      if (!m[i] || seen[i]) continue;
      let area = 0;
      let sumX = 0;
      let sumY = 0;
      stack.length = 0;
      stack.push(i);
      seen[i] = 1;

      while (stack.length) {
        const k = stack.pop();
        const x = k % W;
        const y = (k / W) | 0;
        area++;
        sumX += x;
        sumY += y;

        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
          const q = ny * W + nx;
          if (m[q] && !seen[q]) {
            seen[q] = 1;
            stack.push(q);
          }
        }
      }

      comps.push({
        area,
        x: sumX / area,
        y: sumY / area
      });
    }

    // Filter by min colony size
    const validColonies = comps.filter((c) => c.area >= minA);
    const ignoredSpecks = comps.length - validColonies.length;

    // Median area estimation to split touching colonies
    const areas = validColonies.map((c) => c.area).sort((a, b) => a - b);
    const medianArea = areas.length ? areas[areas.length >> 1] : 1;

    let totalColonies = 0;
    let touchingClumps = 0;

    validColonies.forEach((c) => {
      // If clump is significantly larger than median, estimate number of touching cells
      const n = c.area > 1.7 * medianArea ? Math.round(c.area / medianArea) : 1;
      c.n = n;
      totalColonies += n;
      if (n > 1) touchingClumps++;

      const radius = Math.sqrt(c.area / Math.PI) + 3;

      // Draw detection indicator circle (Green for isolated, Orange for clump)
      ctx.strokeStyle = n > 1 ? '#f97316' : '#10b981';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(c.x, c.y, radius, 0, Math.PI * 2);
      ctx.stroke();

      if (n > 1) {
        ctx.fillStyle = '#f97316';
        ctx.font = 'bold 11px system-ui';
        ctx.textAlign = 'center';
        ctx.fillText(`×${n}`, c.x, c.y - radius - 3);
      }
    });

    // Calculate CFU/mL using standard microbiological formula:
    // CFU/mL = (Total Colonies × 10^dilution) / Volume plated in mL
    const dilutionFactor = Math.pow(10, Number(dilutionPower));
    const vol = Number(platedVolumeMl);
    const cfuVal = vol > 0 ? (totalColonies * dilutionFactor) / vol : 0;

    let rangeStatus = 'Within standard 30-300 countable range';
    if (totalColonies < 30) {
      rangeStatus = 'Below 30 colonies: Statistically less accurate. Recommended lower dilution.';
    } else if (totalColonies > 300) {
      rangeStatus = 'Above 300 colonies: Too numerous to count (TNTC). Recommended higher dilution.';
    }

    setStats({
      totalCount: totalColonies,
      separateObjects: validColonies.length,
      touchingClumps,
      tinySpecksIgnored: ignoredSpecks,
      cfuPerMl: cfuVal.toExponential(2),
      countableRangeStatus: rangeStatus
    });
  };

  useEffect(() => {
    drawPlate();
  }, [seed]);

  useEffect(() => {
    runAnalysis();
  }, [threshold, minSize, polarity, dilutionPower, platedVolumeMl]);

  const handleCustomPlateUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const img = new Image();
    img.onload = () => {
      const cv = canvasRef.current;
      const ctx = cv.getContext('2d', { willReadFrequently: true });
      const scale = Math.min(W / img.width, H / img.height);
      const w = img.width * scale;
      const h = img.height * scale;
      const x0 = (W - w) / 2;
      const y0 = (H - h) / 2;

      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, W, H);
      ctx.drawImage(img, x0, y0, w, h);

      baseImageDataRef.current = ctx.getImageData(0, 0, W, H);
      isInsideRef.current = (x, y) => x >= x0 + 4 && x <= x0 + w - 4 && y >= y0 + 4 && y <= y0 + h - 4;

      autoCalculateThreshold(ctx.getImageData(0, 0, W, H));
    };
    img.src = URL.createObjectURL(file);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* Plate Canvas & Controls (7 Cols) */}
      <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#FFFFFF] border border-slate-200 dark:border-[#E2E8F0] p-5 shadow-sm space-y-4">
        
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Eye className="w-4 h-4 text-emerald-600" />
              Digital Petri Dish Colony Segmentation
            </h3>
            <p className="text-xs text-slate-500">Automated Image Thresholding & Connected Component Morphometry</p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setSeed((s) => s + 1)}
              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-[#E6F4FA] dark:hover:bg-[#BAE6FD] text-xs font-bold text-slate-700 dark:text-[#1E293B] flex items-center gap-1.5 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5 text-emerald-600" />
              New Demo Plate
            </button>
            <label className="cursor-pointer px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-xs font-bold text-white flex items-center gap-1.5 transition-colors">
              <Upload className="w-3.5 h-3.5" />
              Upload Photo
              <input type="file" accept="image/*" onChange={handleCustomPlateUpload} className="hidden" />
            </label>
          </div>
        </div>

        {/* Canvas */}
        <div className="rounded-xl overflow-hidden bg-black flex justify-center border border-slate-800 p-1">
          <canvas
            ref={canvasRef}
            width={W}
            height={H}
            className="w-full max-w-[480px] h-auto block rounded-lg"
          />
        </div>

        {/* Real-time Parameter Sliders */}
        <div className="space-y-3 pt-1">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-slate-700 dark:text-[#334155]">Segmentation Threshold:</span>
                <span className="font-mono font-bold text-emerald-600">{threshold}</span>
              </div>
              <input
                type="range"
                min="0"
                max="255"
                value={threshold}
                onChange={(e) => setThreshold(Number(e.target.value))}
                className="w-full accent-emerald-600"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-slate-700 dark:text-[#334155]">Min Colony Diameter:</span>
                <span className="font-mono font-bold text-emerald-600">{minSize} px</span>
              </div>
              <input
                type="range"
                min="2"
                max="50"
                value={minSize}
                onChange={(e) => setMinSize(Number(e.target.value))}
                className="w-full accent-emerald-600"
              />
            </div>

          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">Colony Contrast</label>
              <select
                value={polarity}
                onChange={(e) => setPolarity(e.target.value)}
                className="w-full p-2 text-xs rounded-lg border border-slate-200 dark:border-[#E2E8F0] bg-slate-50 dark:bg-[#E6F4FA] font-semibold"
              >
                <option value="light">Lighter than agar</option>
                <option value="dark">Darker than agar</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">
                Dilution Factor (10<sup>-x</sup>)
              </label>
              <input
                type="number"
                min="0"
                max="12"
                value={dilutionPower}
                onChange={(e) => setDilutionPower(Number(e.target.value))}
                className="w-full p-2 text-xs rounded-lg border border-slate-200 dark:border-[#E2E8F0] bg-slate-50 dark:bg-[#E6F4FA] font-semibold"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">Plated Volume (mL)</label>
              <input
                type="number"
                step="0.05"
                min="0.01"
                value={platedVolumeMl}
                onChange={(e) => setPlatedVolumeMl(Number(e.target.value))}
                className="w-full p-2 text-xs rounded-lg border border-slate-200 dark:border-[#E2E8F0] bg-slate-50 dark:bg-[#E6F4FA] font-semibold"
              />
            </div>
          </div>

        </div>

        {/* Legend */}
        <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#E6F4FA] border border-slate-100 dark:border-[#E2E8F0] flex items-center justify-between text-xs">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full border-2 border-emerald-500 inline-block"></span>
              <span className="text-emerald-700 dark:text-emerald-300 font-bold">Single Colony</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full border-2 border-orange-500 inline-block"></span>
              <span className="text-orange-700 dark:text-orange-300 font-bold">Touching Clump (Split)</span>
            </span>
          </div>
          <span className="text-slate-400 text-[11px]">Formula: CFU/mL = (Colonies × 10<sup>DF</sup>) / Vol</span>
        </div>

      </div>

      {/* CFU/mL Quantitative Enumeration Results (5 Cols) */}
      <div className="lg:col-span-5 space-y-4">
        
        <div className="rounded-2xl bg-white dark:bg-[#FFFFFF] border border-slate-200 dark:border-[#E2E8F0] p-5 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600" />
            Microbial Viable Cell Density Report
          </h3>

          {/* Big Highlight CFU/mL */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-50 via-teal-50 to-emerald-100 dark:from-emerald-950/60 dark:to-teal-950/40 border border-emerald-200 dark:border-emerald-800/60 text-center">
            <span className="text-xs uppercase font-extrabold tracking-wider text-emerald-800 dark:text-emerald-300">
              Estimated Viable Concentration
            </span>
            <div className="mt-1 text-3xl font-extrabold text-emerald-950 dark:text-emerald-100 font-mono">
              {stats.cfuPerMl} <span className="text-base font-bold text-emerald-700 dark:text-emerald-400">CFU / mL</span>
            </div>
            <p className="mt-1 text-[11px] text-emerald-800/80 dark:text-emerald-300/80">
              Colony Forming Units per Milliliter of Original Culture
            </p>
          </div>

          {/* Breakdown Table */}
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-[#E6F4FA]">
              <span className="text-slate-600 dark:text-[#64748B]">Total Counted Colonies:</span>
              <span className="font-bold text-slate-900 dark:text-white font-mono text-sm">{stats.totalCount}</span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-[#E6F4FA]">
              <span className="text-slate-600 dark:text-[#64748B]">Separate Objects Detected:</span>
              <span className="font-bold text-slate-900 dark:text-white font-mono">{stats.separateObjects}</span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-[#E6F4FA]">
              <span className="text-slate-600 dark:text-[#64748B]">Touching Clumps Split (Area Deconvolution):</span>
              <span className="font-bold text-orange-600 font-mono">{stats.touchingClumps}</span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-[#E6F4FA]">
              <span className="text-slate-600 dark:text-[#64748B]">Ignored Sub-threshold Noise Specks:</span>
              <span className="font-bold text-slate-500 font-mono">{stats.tinySpecksIgnored}</span>
            </div>
          </div>

          {/* Countable range advice */}
          <div className="p-3 rounded-xl bg-[#E6F4FA] border border-[#B3DDF2] text-xs text-[#0E5A75]">
            <strong>Microbiological Statistical Standard:</strong> {stats.countableRangeStatus}
          </div>

          {/* Scientific Disclaimer */}
          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <p>
              Automated computer-vision detection provides statistical estimates. Lighting reflections, meniscus shadows, and colony morphology variations require visual verification prior to official microbiological reporting.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}

