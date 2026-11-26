import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { BIOTECH_COLORS, getDeviceTier } from './animationConfig';
import { createMolecularParticles } from './MolecularParticles';

export const AuthBiotechBackground: React.FC = () => {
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

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(BIOTECH_COLORS.glowHex, 1.4);
    dirLight.position.set(5, 10, 8);
    scene.add(dirLight);

    // Minimal DNA Double Helix off to the side
    const dnaGroup = new THREE.Group();
    scene.add(dnaGroup);
    dnaGroup.position.set(tier.isMobile ? 0 : 5.8, -1.0, -3);

    const bpCount = tier.isMobile ? 12 : 20;
    const radius = 1.35;
    const rise = 0.45;
    const twist = (34.3 * Math.PI) / 180;
    const offset = (145 * Math.PI) / 180;

    const emeraldMat = new THREE.MeshPhongMaterial({
      color: BIOTECH_COLORS.glowHex,
      transparent: true,
      opacity: 0.65,
    });
    const cyanMat = new THREE.MeshPhongMaterial({
      color: BIOTECH_COLORS.cyanHex,
      transparent: true,
      opacity: 0.65,
    });
    const rungMat = new THREE.MeshPhongMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.45,
    });

    const sphereGeom = new THREE.SphereGeometry(0.14, 10, 10);
    const cylinderGeom = new THREE.CylinderGeometry(0.035, 0.035, 1, 8);
    const yAxis = new THREE.Vector3(0, 1, 0);

    for (let i = 0; i < bpCount; i++) {
      const a1 = i * twist;
      const a2 = a1 + offset;
      const y = (i - (bpCount - 1) / 2) * rise;

      const p1 = new THREE.Vector3(radius * Math.cos(a1), y, radius * Math.sin(a1));
      const p2 = new THREE.Vector3(radius * Math.cos(a2), y, radius * Math.sin(a2));

      const n1 = new THREE.Mesh(sphereGeom, emeraldMat);
      n1.position.copy(p1);
      dnaGroup.add(n1);

      const n2 = new THREE.Mesh(sphereGeom, cyanMat);
      n2.position.copy(p2);
      dnaGroup.add(n2);

      const rung = new THREE.Mesh(cylinderGeom, rungMat);
      const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
      rung.position.copy(mid);
      rung.scale.set(1, p1.distanceTo(p2), 1);
      rung.quaternion.setFromUnitVectors(yAxis, new THREE.Vector3().subVectors(p2, p1).normalize());
      dnaGroup.add(rung);
    }

    // Sparse, calming molecular particles
    const particleSystem = createMolecularParticles(tier.isMobile ? 12 : 24, 7.5, 9.0);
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
      dnaGroup.rotation.y = elapsed * 0.4;
      dnaGroup.position.y = -1.0 + Math.sin(elapsed * 0.8) * 0.25;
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
      sphereGeom.dispose();
      cylinderGeom.dispose();
      emeraldMat.dispose();
      cyanMat.dispose();
      rungMat.dispose();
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
