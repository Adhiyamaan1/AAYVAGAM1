import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { BIOTECH_COLORS, getDeviceTier } from './animationConfig';

export const StudentCellularBackground: React.FC = () => {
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
    camera.position.set(0, 0, 14);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.95);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(BIOTECH_COLORS.glowHex, 1.2);
    dirLight.position.set(8, 10, 8);
    scene.add(dirLight);

    // Microscopic Biological Cells with soft membranes
    const cellGroup = new THREE.Group();
    scene.add(cellGroup);

    const cellCount = tier.isMobile ? 4 : 8;
    const cellMat = new THREE.MeshPhysicalMaterial({
      color: 0x10b981,
      roughness: 0.35,
      transmission: 0.75,
      thickness: 1.0,
      transparent: true,
      opacity: 0.22, // Very low opacity for dashboard clarity
    });

    const nucleusMat = new THREE.MeshPhongMaterial({
      color: 0x06b6d4,
      emissive: 0x023b44,
      transparent: true,
      opacity: 0.35,
      shininess: 80,
    });

    const cells: { group: THREE.Group; basePos: THREE.Vector3; speed: number; rotSpeed: number }[] = [];

    for (let i = 0; i < cellCount; i++) {
      const g = new THREE.Group();
      const radius = 0.8 + Math.random() * 0.9;
      const membrane = new THREE.Mesh(new THREE.SphereGeometry(radius, 16, 16), cellMat);
      g.add(membrane);

      const nucleus = new THREE.Mesh(
        new THREE.SphereGeometry(radius * 0.34, 12, 12),
        nucleusMat
      );
      nucleus.position.set(0.12, -0.08, 0.1);
      g.add(nucleus);

      const x = (Math.random() - 0.5) * 18;
      const y = (Math.random() - 0.5) * 14;
      const z = -2 - Math.random() * 7;
      g.position.set(x, y, z);

      cellGroup.add(g);
      cells.push({
        group: g,
        basePos: new THREE.Vector3(x, y, z),
        speed: 0.25 + Math.random() * 0.35,
        rotSpeed: (0.15 + Math.random() * 0.25) * (Math.random() > 0.5 ? 1 : -1),
      });
    }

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

      for (let i = 0; i < cells.length; i++) {
        const c = cells[i];
        c.group.position.y = c.basePos.y + Math.sin(elapsed * c.speed + i) * 0.5;
        c.group.position.x = c.basePos.x + Math.cos(elapsed * (c.speed * 0.7) + i) * 0.35;
        c.group.rotation.y = elapsed * c.rotSpeed;
        c.group.rotation.x = elapsed * (c.rotSpeed * 0.6);
      }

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
      cellMat.dispose();
      nucleusMat.dispose();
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
      style={{ opacity: 0.7 }}
    />
  );
};
