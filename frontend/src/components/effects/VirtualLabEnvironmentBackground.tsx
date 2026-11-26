import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { BIOTECH_COLORS, getDeviceTier } from './animationConfig';
import { createMolecularParticles } from './MolecularParticles';

export const VirtualLabEnvironmentBackground: React.FC = () => {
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
    camera.position.set(0, 0, 16);

    // 1. Clean ambient lab light
    const amb = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(amb);

    const pLight = new THREE.PointLight(BIOTECH_COLORS.glowHex, 1.2, 20);
    pLight.position.set(0, 6, 8);
    scene.add(pLight);

    // 2. Dual optical grid horizons
    const grid1 = new THREE.GridHelper(30, 20, 0x10b981, 0xd1fae5);
    grid1.position.set(0, -6, 0);
    (grid1.material as THREE.Material).transparent = true;
    (grid1.material as THREE.Material).opacity = 0.12;
    scene.add(grid1);

    // 3. Floating Molecular Ions
    const particleSystem = createMolecularParticles(tier.isMobile ? 14 : 28, 9.0, 9.0);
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
      particleSystem.update(elapsed);
      grid1.position.z = (elapsed * 0.4) % 1.5;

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
      grid1.dispose();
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
      style={{ opacity: 0.6 }}
    />
  );
};
