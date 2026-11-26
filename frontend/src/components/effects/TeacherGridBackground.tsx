import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { BIOTECH_COLORS, getDeviceTier } from './animationConfig';

export const TeacherGridBackground: React.FC = () => {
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
    camera.position.set(0, 5, 14);
    camera.lookAt(0, 0, 0);

    // 1. Perspective 3D Grid
    const gridHelper = new THREE.GridHelper(28, 28, 0x10b981, 0x0b8f68);
    (gridHelper.material as THREE.Material).transparent = true;
    (gridHelper.material as THREE.Material).opacity = 0.15;
    scene.add(gridHelper);

    // 2. Data Pulse Packets along Grid
    const packetCount = tier.isMobile ? 8 : 16;
    const packetGeom = new THREE.SphereGeometry(0.12, 8, 8);
    const packetMat = new THREE.MeshBasicMaterial({
      color: BIOTECH_COLORS.cyanHex,
      transparent: true,
      opacity: 0.65,
    });

    const packets: { mesh: THREE.Mesh; axis: 'x' | 'z'; speed: number; coord: number }[] = [];

    for (let i = 0; i < packetCount; i++) {
      const p = new THREE.Mesh(packetGeom, packetMat);
      const isX = Math.random() > 0.5;
      const coord = (Math.floor(Math.random() * 14) - 7) * 2;
      p.position.set(isX ? (Math.random() - 0.5) * 20 : coord, 0.05, isX ? coord : (Math.random() - 0.5) * 20);
      scene.add(p);
      packets.push({
        mesh: p,
        axis: isX ? 'x' : 'z',
        speed: (1.5 + Math.random() * 2.5) * (Math.random() > 0.5 ? 1 : -1),
        coord,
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

      const delta = clock.getDelta();

      for (let i = 0; i < packets.length; i++) {
        const item = packets[i];
        if (item.axis === 'x') {
          item.mesh.position.x += item.speed * delta;
          if (item.mesh.position.x > 14) item.mesh.position.x = -14;
          if (item.mesh.position.x < -14) item.mesh.position.x = 14;
        } else {
          item.mesh.position.z += item.speed * delta;
          if (item.mesh.position.z > 14) item.mesh.position.z = -14;
          if (item.mesh.position.z < -14) item.mesh.position.z = 14;
        }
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
      gridHelper.dispose();
      packetGeom.dispose();
      packetMat.dispose();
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
