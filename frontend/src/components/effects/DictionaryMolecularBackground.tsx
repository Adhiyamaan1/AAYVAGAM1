import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { BIOTECH_COLORS, getDeviceTier } from './animationConfig';
import { createMolecularParticles } from './MolecularParticles';

export const DictionaryMolecularBackground: React.FC = () => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const tier = getDeviceTier();
    if (!tier.hasWebGL || tier.prefersReducedMotion) return;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(tier.dpr);
    renderer.setSize(window.innerWidth, window.innerHeight);

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    camera.position.set(0, 0, 15);

    const amb = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(amb);

    const dirLight = new THREE.DirectionalLight(BIOTECH_COLORS.glowHex, 1.2);
    dirLight.position.set(6, 10, 8);
    scene.add(dirLight);

    // 1. Floating Hexagonal Molecular Rings (Benzene / Glucose / ATP rings)
    const ringGroup = new THREE.Group();
    scene.add(ringGroup);

    const ringCount = tier.isMobile ? 3 : 6;
    const ringMat = new THREE.LineBasicMaterial({
      color: 0x10b981,
      transparent: true,
      opacity: 0.35,
      linewidth: 1.5,
    });

    const atomGeom = new THREE.SphereGeometry(0.12, 10, 10);
    const atomMat = new THREE.MeshPhongMaterial({
      color: 0x06b6d4,
      transparent: true,
      opacity: 0.7,
    });

    const rings: { group: THREE.Group; basePos: THREE.Vector3; speed: number }[] = [];

    for (let i = 0; i < ringCount; i++) {
      const g = new THREE.Group();
      const r = 1.0 + Math.random() * 0.4;
      const pts: THREE.Vector3[] = [];

      for (let s = 0; s < 6; s++) {
        const ang = (s * Math.PI) / 3;
        const pt = new THREE.Vector3(r * Math.cos(ang), r * Math.sin(ang), 0);
        pts.push(pt);

        // Atom at vertex
        const atom = new THREE.Mesh(atomGeom, atomMat);
        atom.position.copy(pt);
        g.add(atom);
      }
      pts.push(pts[0]); // close loop

      const lineGeom = new THREE.BufferGeometry().setFromPoints(pts);
      const ringLine = new THREE.Line(lineGeom, ringMat);
      g.add(ringLine);

      const x = (Math.random() - 0.5) * 16;
      const y = (Math.random() - 0.5) * 12;
      const z = -2 - Math.random() * 6;
      g.position.set(x, y, z);

      ringGroup.add(g);
      rings.push({
        group: g,
        basePos: new THREE.Vector3(x, y, z),
        speed: 0.3 + Math.random() * 0.3,
      });
    }

    // 2. Ambient Particles
    const particleSystem = createMolecularParticles(tier.isMobile ? 12 : 22, 8.0, 8.0);
    scene.add(particleSystem.group);

    let animId = 0;
    const clock = new THREE.Clock();
    let isVisible = true;

    const handleVisibility = () => {
      isVisible = !document.hidden;
    };
    document.addEventListener('visibilitychange', handleVisibility);

    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (!isVisible) return;

      const elapsed = clock.getElapsedTime();

      for (let i = 0; i < rings.length; i++) {
        const item = rings[i];
        item.group.position.y = item.basePos.y + Math.sin(elapsed * item.speed + i) * 0.4;
        item.group.rotation.z = elapsed * 0.2;
        item.group.rotation.y = elapsed * 0.25;
      }

      particleSystem.update(elapsed);
      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibility);
      particleSystem.dispose();
      atomGeom.dispose();
      atomMat.dispose();
      ringMat.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden"
      style={{ opacity: 0.65 }}
    />
  );
};
