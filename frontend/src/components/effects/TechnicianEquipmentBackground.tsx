import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { BIOTECH_COLORS, getDeviceTier } from './animationConfig';

export const TechnicianEquipmentBackground: React.FC = () => {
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

    // 1. Technical Laboratory Equipment Wireframe Outlines (Bioreactor tank, Centrifuge rotor, Cuvette)
    const lineMat = new THREE.LineBasicMaterial({
      color: 0x10b981,
      transparent: true,
      opacity: 0.22,
    });

    const equipmentGroup = new THREE.Group();
    scene.add(equipmentGroup);
    equipmentGroup.position.set(tier.isMobile ? 0 : 5.0, 0, -3);

    // Bioreactor cylinder wireframe
    const cylGeom = new THREE.CylinderGeometry(1.8, 1.8, 5.0, 16, 4, true);
    const wireCyl = new THREE.WireframeGeometry(cylGeom);
    const cylLines = new THREE.LineSegments(wireCyl, lineMat);
    equipmentGroup.add(cylLines);

    // Top dome
    const domeGeom = new THREE.SphereGeometry(1.8, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
    const wireDome = new THREE.WireframeGeometry(domeGeom);
    const domeLines = new THREE.LineSegments(wireDome, lineMat);
    domeLines.position.set(0, 2.5, 0);
    equipmentGroup.add(domeLines);

    // Agitator impeller rings
    for (let r = -1.5; r <= 1.5; r += 1.5) {
      const ringGeom = new THREE.RingGeometry(0.3, 1.5, 16);
      const wireRing = new THREE.WireframeGeometry(ringGeom);
      const ringLines = new THREE.LineSegments(wireRing, lineMat);
      ringLines.position.set(0, r, 0);
      ringLines.rotation.x = Math.PI / 2;
      equipmentGroup.add(ringLines);
    }

    // 2. Technical Scanning Laser Beam Plane
    const scanGeom = new THREE.PlaneGeometry(12, 0.08);
    const scanMat = new THREE.MeshBasicMaterial({
      color: BIOTECH_COLORS.cyanHex,
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
    });
    const scanPlane = new THREE.Mesh(scanGeom, scanMat);
    scene.add(scanPlane);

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

      // Slow tech rotation
      equipmentGroup.rotation.y = elapsed * 0.25;

      // Laser scanning vertical sweep
      scanPlane.position.y = Math.sin(elapsed * 0.9) * 4.2;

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
      cylGeom.dispose();
      wireCyl.dispose();
      domeGeom.dispose();
      wireDome.dispose();
      scanGeom.dispose();
      scanMat.dispose();
      lineMat.dispose();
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
