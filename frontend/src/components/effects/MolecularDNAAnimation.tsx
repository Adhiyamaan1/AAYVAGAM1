import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { BIOTECH_COLORS, getDeviceTier } from './animationConfig';
import { createMolecularParticles, type ParticleSystemResult } from './MolecularParticles';

interface MolecularDNAAnimationProps {
  size?: number;
  className?: string;
  active?: boolean;
}

export const MolecularDNAAnimation: React.FC<MolecularDNAAnimationProps> = ({
  size = 280,
  className = '',
  active = true,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const tier = getDeviceTier();
    if (!tier.hasWebGL || tier.prefersReducedMotion) {
      return;
    }

    // 1. Renderer Setup
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(tier.dpr);
    renderer.setSize(size, size);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // 2. Scene & Camera
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 0, 11.5);

    // 3. Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(BIOTECH_COLORS.glowHex, 2.2);
    dirLight1.position.set(5, 8, 8);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(BIOTECH_COLORS.cyanHex, 1.6);
    dirLight2.position.set(-6, -6, 5);
    scene.add(dirLight2);

    const pointLight = new THREE.PointLight(BIOTECH_COLORS.whiteHex, 1.2, 14);
    pointLight.position.set(0, 0, 4);
    scene.add(pointLight);

    // 4. DNA Master Group
    const dnaMaster = new THREE.Group();
    scene.add(dnaMaster);

    // Materials
    const emeraldMat = new THREE.MeshPhongMaterial({
      color: BIOTECH_COLORS.glowHex,
      emissive: 0x054834,
      specular: 0xa7f3d0,
      shininess: 90,
      transparent: true,
      opacity: 0.9,
    });

    const cyanMat = new THREE.MeshPhongMaterial({
      color: BIOTECH_COLORS.cyanHex,
      emissive: 0x044855,
      specular: 0xa5f3fc,
      shininess: 90,
      transparent: true,
      opacity: 0.9,
    });

    const whiteMat = new THREE.MeshPhongMaterial({
      color: 0xffffff,
      emissive: 0x1a332d,
      specular: 0xffffff,
      shininess: 100,
      transparent: true,
      opacity: 0.92,
    });

    const rungMat = new THREE.MeshPhongMaterial({
      color: 0x6ee7b7,
      transparent: true,
      opacity: 0.78,
      shininess: 60,
    });

    // 5. Construct 3D DNA Helix (22 base pairs)
    const bpCount = tier.isMobile ? 16 : 22;
    const radius = 1.45;
    const verticalRise = 0.42;
    const twistPerBp = (34.3 * Math.PI) / 180;
    const strand2Offset = (145 * Math.PI) / 180; // Major & minor groove architecture

    const nodeGeom = new THREE.SphereGeometry(0.18, 16, 16);
    const rungGeom = new THREE.CylinderGeometry(0.045, 0.045, 1, 10);
    const yAxis = new THREE.Vector3(0, 1, 0);

    const strand1Points: THREE.Vector3[] = [];
    const strand2Points: THREE.Vector3[] = [];

    for (let i = 0; i < bpCount; i++) {
      const angle1 = i * twistPerBp;
      const angle2 = angle1 + strand2Offset;
      const y = (i - (bpCount - 1) / 2) * verticalRise;

      const p1 = new THREE.Vector3(radius * Math.cos(angle1), y, radius * Math.sin(angle1));
      const p2 = new THREE.Vector3(radius * Math.cos(angle2), y, radius * Math.sin(angle2));

      strand1Points.push(p1);
      strand2Points.push(p2);

      // Strand 1 node (Emerald)
      const node1 = new THREE.Mesh(nodeGeom, emeraldMat);
      node1.position.copy(p1);
      dnaMaster.add(node1);

      // Strand 2 node (Cyan)
      const node2 = new THREE.Mesh(nodeGeom, cyanMat);
      node2.position.copy(p2);
      dnaMaster.add(node2);

      // Base pair connector rung
      const rung = new THREE.Mesh(rungGeom, i % 2 === 0 ? rungMat : whiteMat);
      const midpoint = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
      const dist = p1.distanceTo(p2);
      rung.position.copy(midpoint);
      rung.scale.set(1, dist, 1);
      rung.quaternion.setFromUnitVectors(yAxis, new THREE.Vector3().subVectors(p2, p1).normalize());
      dnaMaster.add(rung);
    }

    // Continuous smooth backbone curves
    const curve1 = new THREE.CatmullRomCurve3(strand1Points);
    const curve2 = new THREE.CatmullRomCurve3(strand2Points);
    const tubeGeom1 = new THREE.TubeGeometry(curve1, bpCount * 3, 0.06, 8, false);
    const tubeGeom2 = new THREE.TubeGeometry(curve2, bpCount * 3, 0.06, 8, false);

    const tubeMat = new THREE.MeshPhongMaterial({
      color: 0xa7f3d0,
      transparent: true,
      opacity: 0.65,
      shininess: 70,
    });

    const tube1 = new THREE.Mesh(tubeGeom1, tubeMat);
    const tube2 = new THREE.Mesh(tubeGeom2, tubeMat);
    dnaMaster.add(tube1);
    dnaMaster.add(tube2);

    // 6. Orbiting & Ambient Molecular Particles
    const particleCount = tier.isMobile ? 18 : 32;
    let particleSystem: ParticleSystemResult | null = createMolecularParticles(
      particleCount,
      3.8,
      5.5
    );
    scene.add(particleSystem.group);

    // 7. Subtle Glowing Aura Halo
    const haloGeom = new THREE.RingGeometry(1.6, 2.8, 32);
    const haloMat = new THREE.MeshBasicMaterial({
      color: BIOTECH_COLORS.glowHex,
      transparent: true,
      opacity: 0.12,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });
    const halo = new THREE.Mesh(haloGeom, haloMat);
    halo.position.set(0, 0, -0.5);
    scene.add(halo);

    // 8. Animation Loop
    let animId = 0;
    let clock = new THREE.Clock();

    const animate = () => {
      if (!active) {
        return;
      }
      animId = requestAnimationFrame(animate);

      const elapsedTime = clock.getElapsedTime();

      // Continuous slow vertical axis rotation
      dnaMaster.rotation.y = elapsedTime * 0.95;

      // Gentle floating oscillation
      dnaMaster.position.y = Math.sin(elapsedTime * 1.3) * 0.18;
      dnaMaster.rotation.z = Math.sin(elapsedTime * 0.7) * 0.05;

      // Pulse halo
      halo.scale.setScalar(1 + Math.sin(elapsedTime * 2.0) * 0.08);

      // Update orbiting molecular particles
      if (particleSystem) {
        particleSystem.update(elapsedTime);
      }

      renderer.render(scene, camera);
    };

    if (active) {
      animate();
    }

    // Cleanup
    return () => {
      cancelAnimationFrame(animId);
      if (particleSystem) {
        particleSystem.dispose();
      }
      nodeGeom.dispose();
      rungGeom.dispose();
      tubeGeom1.dispose();
      tubeGeom2.dispose();
      haloGeom.dispose();
      emeraldMat.dispose();
      cyanMat.dispose();
      whiteMat.dispose();
      rungMat.dispose();
      tubeMat.dispose();
      haloMat.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [size, active]);

  const tier = getDeviceTier();

  // CSS Fallback for reduced motion or devices without WebGL
  if (!tier.hasWebGL || tier.prefersReducedMotion) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`flex items-center justify-center relative ${className}`}
      >
        <div className="w-24 h-24 rounded-full border-4 border-dashed border-[#10B981] animate-spin flex items-center justify-center">
          <div className="w-12 h-12 rounded-full border-4 border-[#06B6D4] animate-ping" />
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      style={{ width: size, height: size }}
      className={`relative flex items-center justify-center pointer-events-none ${className}`}
    />
  );
};
