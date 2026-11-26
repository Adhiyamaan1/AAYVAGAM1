import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface FloatingDnaHeroProps {
  height?: number;
  className?: string;
}

export const FloatingDnaHero: React.FC<FloatingDnaHeroProps> = ({
  height = 420,
  className = '',
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // WebGL Renderer with alpha transparency
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    const width = container.clientWidth || 500;
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Scene & Camera
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0, 19);

    // Ambient & Directional Lighting tailored for translucent emerald & mint
    const ambLight = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambLight);

    const dirLight1 = new THREE.DirectionalLight(0x10b981, 1.2);
    dirLight1.position.set(6, 12, 10);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x38bdf8, 0.6);
    dirLight2.position.set(-8, -10, -5);
    scene.add(dirLight2);

    // Master Group for DNA
    const dnaGroup = new THREE.Group();
    scene.add(dnaGroup);

    // Geometry Generation
    const N = 26; // Base pair count
    const R = 2.1; // Helix radius
    const RISE = 0.52; // Vertical step per bp
    const TW = (34.3 * Math.PI) / 180; // Twist angle per bp
    const STRAND_OFFSET = (145 * Math.PI) / 180;
    const Y_AXIS = new THREE.Vector3(0, 1, 0);

    const pt = (i: number, s: number) => {
      const a = i * TW + (s ? STRAND_OFFSET : 0);
      return new THREE.Vector3(
        R * Math.cos(a),
        (i - (N - 1) / 2) * RISE,
        R * Math.sin(a)
      );
    };

    // Translucent emerald, mint and white materials
    const matEmerald = new THREE.MeshPhongMaterial({
      color: 0x10b981,
      transparent: true,
      opacity: 0.85,
      shininess: 90,
    });

    const matMint = new THREE.MeshPhongMaterial({
      color: 0x6ee7b7,
      transparent: true,
      opacity: 0.85,
      shininess: 85,
    });

    const matCyan = new THREE.MeshPhongMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.8,
      shininess: 95,
    });

    const matWhite = new THREE.MeshPhongMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.9,
      shininess: 100,
    });

    const matBackbone = new THREE.MeshPhongMaterial({
      color: 0xd1fae5,
      transparent: true,
      opacity: 0.75,
      shininess: 60,
    });

    const matSpheres = new THREE.MeshPhongMaterial({
      color: 0x059669,
      shininess: 100,
    });

    const pairs = [
      [matEmerald, matMint],
      [matCyan, matWhite],
      [matMint, matEmerald],
      [matWhite, matCyan],
    ];

    for (let i = 0; i < N; i++) {
      const pA = pt(i, 0);
      const pB = pt(i, 1);
      const pMid = pA.clone().add(pB).multiplyScalar(0.5);

      const pr = pairs[i % pairs.length];

      // Segment 1 (pA -> pMid)
      const dA = new THREE.Vector3().subVectors(pMid, pA);
      const geomA = new THREE.CylinderGeometry(0.15, 0.15, dA.length(), 14);
      const meshA = new THREE.Mesh(geomA, pr[0]);
      meshA.position.copy(pA).addScaledVector(dA, 0.5);
      meshA.quaternion.setFromUnitVectors(Y_AXIS, dA.clone().normalize());
      dnaGroup.add(meshA);

      // Segment 2 (pMid -> pB)
      const dB = new THREE.Vector3().subVectors(pB, pMid);
      const geomB = new THREE.CylinderGeometry(0.15, 0.15, dB.length(), 14);
      const meshB = new THREE.Mesh(geomB, pr[1]);
      meshB.position.copy(pMid).addScaledVector(dB, 0.5);
      meshB.quaternion.setFromUnitVectors(Y_AXIS, dB.clone().normalize());
      dnaGroup.add(meshB);

      // Spheres on nodes
      const sGeom = new THREE.SphereGeometry(0.3, 16, 14);
      const spA = new THREE.Mesh(sGeom, matSpheres);
      spA.position.copy(pA);
      dnaGroup.add(spA);

      const spB = new THREE.Mesh(sGeom, matSpheres);
      spB.position.copy(pB);
      dnaGroup.add(spB);

      // Continuous backbone ribbons
      if (i > 0) {
        const dStrand1 = new THREE.Vector3().subVectors(pA, pt(i - 1, 0));
        const gS1 = new THREE.CylinderGeometry(0.14, 0.14, dStrand1.length(), 12);
        const mS1 = new THREE.Mesh(gS1, matBackbone);
        mS1.position.copy(pt(i - 1, 0)).addScaledVector(dStrand1, 0.5);
        mS1.quaternion.setFromUnitVectors(Y_AXIS, dStrand1.clone().normalize());
        dnaGroup.add(mS1);

        const dStrand2 = new THREE.Vector3().subVectors(pB, pt(i - 1, 1));
        const gS2 = new THREE.CylinderGeometry(0.14, 0.14, dStrand2.length(), 12);
        const mS2 = new THREE.Mesh(gS2, matBackbone);
        mS2.position.copy(pt(i - 1, 1)).addScaledVector(dStrand2, 0.5);
        mS2.quaternion.setFromUnitVectors(Y_AXIS, dStrand2.clone().normalize());
        dnaGroup.add(mS2);
      }
    }

    // Subtle Glowing Particles aura
    const particleCount = 45;
    const pGeom = new THREE.BufferGeometry();
    const pPos = new Float32Array(particleCount * 3);
    for (let k = 0; k < particleCount * 3; k += 3) {
      pPos[k] = (Math.random() - 0.5) * 12;
      pPos[k + 1] = (Math.random() - 0.5) * 18;
      pPos[k + 2] = (Math.random() - 0.5) * 8;
    }
    pGeom.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0x34d399,
      size: 0.22,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(pGeom, pMat);
    scene.add(particles);

    // Initial orientation
    dnaGroup.rotation.set(0.35, 0.2, 0.1);

    // Mouse Parallax & Touch Behavior
    let targetRotY = 0;
    let targetRotX = 0.35;
    let isDragging = false;
    let prevPointerX = 0;
    let prevPointerY = 0;

    const el = renderer.domElement;
    el.style.touchAction = 'none';
    el.style.cursor = 'grab';

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevPointerX = e.clientX;
      prevPointerY = e.clientY;
      el.setPointerCapture(e.pointerId);
      el.style.cursor = 'grabbing';
    };

    const onPointerMove = (e: PointerEvent) => {
      if (isDragging) {
        const deltaX = e.clientX - prevPointerX;
        const deltaY = e.clientY - prevPointerY;
        targetRotY += deltaX * 0.012;
        targetRotX = Math.max(-1.3, Math.min(1.3, targetRotX + deltaY * 0.012));
        prevPointerX = e.clientX;
        prevPointerY = e.clientY;
      } else {
        // Subtle mouse parallax
        const rect = el.getBoundingClientRect();
        const normX = (e.clientX - rect.left) / rect.width - 0.5;
        const normY = (e.clientY - rect.top) / rect.height - 0.5;
        camera.position.x = normX * 2.2;
        camera.position.y = -normY * 1.8;
        camera.lookAt(0, 0, 0);
      }
    };

    const onPointerUp = () => {
      isDragging = false;
      el.style.cursor = 'grab';
    };

    el.addEventListener('pointerdown', onPointerDown);
    el.addEventListener('pointermove', onPointerMove);
    el.addEventListener('pointerup', onPointerUp);
    el.addEventListener('pointercancel', onPointerUp);

    // Resize Observer
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 500;
      renderer.setSize(w, height);
      camera.aspect = w / height;
      camera.updateProjectionMatrix();
    };

    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    // Animation Loop
    let animId = 0;
    let clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Slow continuous rotation
      if (!isDragging) {
        targetRotY += 0.007;
      }

      // Gentle floating levitation
      dnaGroup.position.y = Math.sin(elapsedTime * 1.2) * 0.45;
      particles.rotation.y = elapsedTime * 0.04;

      // Smooth interpolation
      dnaGroup.rotation.y += (targetRotY - dnaGroup.rotation.y) * 0.08;
      dnaGroup.rotation.x += (targetRotX - dnaGroup.rotation.x) * 0.08;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
      el.removeEventListener('pointerdown', onPointerDown);
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerup', onPointerUp);
      el.removeEventListener('pointercancel', onPointerUp);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [height]);

  return (
    <div
      ref={mountRef}
      style={{ height }}
      className={`w-full relative overflow-hidden select-none ${className}`}
      title="Interactive 3D DNA Double Helix. Drag to rotate in 3D space."
    />
  );
};
