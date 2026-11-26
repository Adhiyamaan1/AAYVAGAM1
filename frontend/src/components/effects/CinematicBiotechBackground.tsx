import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BIOTECH_COLORS, getDeviceTier } from './animationConfig';
import { createMolecularParticles, type ParticleSystemResult } from './MolecularParticles';

gsap.registerPlugin(ScrollTrigger);

interface CinematicBiotechBackgroundProps {
  className?: string;
}

export const CinematicBiotechBackground: React.FC<CinematicBiotechBackgroundProps> = ({
  className = '',
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const tier = getDeviceTier();
    if (!tier.hasWebGL || tier.prefersReducedMotion) return;

    // 1. Renderer Setup
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(tier.dpr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // 2. Scene & Camera
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xeaf8f0, 0.028);

    const camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    camera.position.set(0, 0, 16);

    // 3. Atmospheric Volumetric Lighting
    const ambLight = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambLight);

    const dirLight1 = new THREE.DirectionalLight(BIOTECH_COLORS.glowHex, 1.8);
    dirLight1.position.set(10, 15, 12);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(BIOTECH_COLORS.cyanHex, 1.2);
    dirLight2.position.set(-12, -8, 6);
    scene.add(dirLight2);

    // 4. Layer A: DNA Double Helix Group
    const dnaGroup = new THREE.Group();
    scene.add(dnaGroup);
    dnaGroup.position.set(tier.isMobile ? 0 : 4.5, 0, -2);

    const bpCount = tier.isMobile ? 18 : 28;
    const helixRadius = 1.6;
    const rise = 0.44;
    const twist = (34.3 * Math.PI) / 180;
    const strandOffset = (145 * Math.PI) / 180;

    const emeraldMat = new THREE.MeshPhongMaterial({
      color: BIOTECH_COLORS.glowHex,
      emissive: 0x054834,
      specular: 0xa7f3d0,
      shininess: 90,
      transparent: true,
      opacity: 0.82,
    });

    const cyanMat = new THREE.MeshPhongMaterial({
      color: BIOTECH_COLORS.cyanHex,
      emissive: 0x044855,
      specular: 0xa5f3fc,
      shininess: 90,
      transparent: true,
      opacity: 0.82,
    });

    const rungMat = new THREE.MeshPhongMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.65,
      shininess: 80,
    });

    const sphereGeom = new THREE.SphereGeometry(0.16, 12, 12);
    const cylinderGeom = new THREE.CylinderGeometry(0.04, 0.04, 1, 8);
    const yAxis = new THREE.Vector3(0, 1, 0);

    for (let i = 0; i < bpCount; i++) {
      const a1 = i * twist;
      const a2 = a1 + strandOffset;
      const y = (i - (bpCount - 1) / 2) * rise;

      const p1 = new THREE.Vector3(helixRadius * Math.cos(a1), y, helixRadius * Math.sin(a1));
      const p2 = new THREE.Vector3(helixRadius * Math.cos(a2), y, helixRadius * Math.sin(a2));

      const n1 = new THREE.Mesh(sphereGeom, emeraldMat);
      n1.position.copy(p1);
      dnaGroup.add(n1);

      const n2 = new THREE.Mesh(sphereGeom, cyanMat);
      n2.position.copy(p2);
      dnaGroup.add(n2);

      const rung = new THREE.Mesh(cylinderGeom, rungMat);
      const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
      const len = p1.distanceTo(p2);
      rung.position.copy(mid);
      rung.scale.set(1, len, 1);
      rung.quaternion.setFromUnitVectors(yAxis, new THREE.Vector3().subVectors(p2, p1).normalize());
      dnaGroup.add(rung);
    }

    // 5. Layer B: Translucent Biological Cells
    const cellGroup = new THREE.Group();
    scene.add(cellGroup);

    const cellCount = tier.isMobile ? 3 : 6;
    const cellMeshes: { mesh: THREE.Group; basePos: THREE.Vector3; speed: number }[] = [];

    const cellMat = new THREE.MeshPhysicalMaterial({
      color: 0x10b981,
      roughness: 0.2,
      transmission: 0.85,
      thickness: 1.2,
      ior: 1.33,
      transparent: true,
      opacity: 0.45,
      specularIntensity: 1,
    });

    const nucleusMat = new THREE.MeshPhongMaterial({
      color: 0x06b6d4,
      emissive: 0x023b44,
      transparent: true,
      opacity: 0.65,
      shininess: 90,
    });

    for (let i = 0; i < cellCount; i++) {
      const singleCell = new THREE.Group();
      const cellRadius = 1.0 + Math.random() * 0.8;
      const membrane = new THREE.Mesh(
        new THREE.SphereGeometry(cellRadius, 20, 20),
        cellMat
      );
      singleCell.add(membrane);

      // Nucleus inside cell
      const nucleus = new THREE.Mesh(
        new THREE.SphereGeometry(cellRadius * 0.38, 14, 14),
        nucleusMat
      );
      nucleus.position.set(0.1, -0.1, 0.1);
      singleCell.add(nucleus);

      const x = (Math.random() - 0.5) * 16;
      const y = (Math.random() - 0.5) * 12;
      const z = -3 - Math.random() * 8;
      singleCell.position.set(x, y, z);

      cellGroup.add(singleCell);
      cellMeshes.push({
        mesh: singleCell,
        basePos: new THREE.Vector3(x, y, z),
        speed: 0.3 + Math.random() * 0.4,
      });
    }

    // 6. Layer C: Instanced Molecular Particles & Dynamic Bonds
    const particleCount = tier.isMobile ? 22 : 45;
    const particleSystem: ParticleSystemResult = createMolecularParticles(
      particleCount,
      9.0,
      11.0
    );
    scene.add(particleSystem.group);
    particleSystem.group.position.set(0, 0, -4);

    // 7. Layer D: Protein Structure / Organelle Group (for Scroll Stage 3)
    const proteinGroup = new THREE.Group();
    scene.add(proteinGroup);
    proteinGroup.position.set(tier.isMobile ? 0 : -4.5, -12, -2);

    const torusKnot = new THREE.Mesh(
      new THREE.TorusKnotGeometry(1.6, 0.35, 80, 16, 2, 3),
      new THREE.MeshPhongMaterial({
        color: BIOTECH_COLORS.teal,
        specular: 0xa7f3d0,
        shininess: 95,
        transparent: true,
        opacity: 0.75,
      })
    );
    proteinGroup.add(torusKnot);

    // 8. Mouse Parallax Tracking
    let targetMouseX = 0;
    let targetMouseY = 0;
    let currentMouseX = 0;
    let currentMouseY = 0;

    const handleMouseMove = (e: MouseEvent) => {
      targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    // 9. GSAP ScrollTrigger Integration
    // Scientific Journey: DNA -> Biological Cell -> Cell Organelles -> Protein -> Laboratory Grid
    const scrollState = {
      progress: 0,
    };

    const st = ScrollTrigger.create({
      trigger: document.body,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 1.2,
      onUpdate: (self) => {
        scrollState.progress = self.progress;

        // Stage 1 (0 -> 0.25): DNA Double Helix hero focus
        // Stage 2 (0.25 -> 0.5): Cell membranes float into view
        // Stage 3 (0.5 -> 0.75): Protein structures & organelles center
        // Stage 4 (0.75 -> 1.0): Laboratory grid depth

        gsap.to(dnaGroup.position, {
          y: -self.progress * 14,
          x: tier.isMobile ? 0 : 4.5 - self.progress * 8,
          duration: 0.5,
          overwrite: 'auto',
        });

        gsap.to(cellGroup.position, {
          y: -self.progress * 6,
          z: self.progress * 3,
          duration: 0.6,
          overwrite: 'auto',
        });

        gsap.to(proteinGroup.position, {
          y: -12 + self.progress * 14,
          duration: 0.5,
          overwrite: 'auto',
        });
      },
    });

    // 10. Animation Loop
    let animId = 0;
    let clock = new THREE.Clock();
    let isVisible = true;

    const handleVisibilityChange = () => {
      isVisible = !document.hidden;
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    const animate = () => {
      animId = requestAnimationFrame(animate);

      if (!isVisible) return;

      const elapsed = clock.getElapsedTime();

      // Smooth mouse parallax
      currentMouseX += (targetMouseX - currentMouseX) * 0.04;
      currentMouseY += (targetMouseY - currentMouseY) * 0.04;

      camera.position.x = currentMouseX * 1.2;
      camera.position.y = -currentMouseY * 1.0;
      camera.lookAt(0, -scrollState.progress * 4, 0);

      // DNA continuous rotation
      dnaGroup.rotation.y = elapsed * 0.45;
      dnaGroup.rotation.z = Math.sin(elapsed * 0.5) * 0.08;

      // Floating cells gentle oscillation
      for (let i = 0; i < cellMeshes.length; i++) {
        const c = cellMeshes[i];
        c.mesh.position.y = c.basePos.y + Math.sin(elapsed * c.speed + i) * 0.6;
        c.mesh.position.x = c.basePos.x + Math.cos(elapsed * (c.speed * 0.8) + i) * 0.4;
        c.mesh.rotation.y = elapsed * 0.2;
      }

      // Torus protein rotation
      torusKnot.rotation.x = elapsed * 0.35;
      torusKnot.rotation.y = elapsed * 0.4;

      // Update molecular particles
      particleSystem.update(elapsed);

      renderer.render(scene, camera);
    };

    animate();

    // 11. Handle Window Resize
    const handleResize = () => {
      if (!renderer || !camera) return;
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      st.kill();
      particleSystem.dispose();
      sphereGeom.dispose();
      cylinderGeom.dispose();
      emeraldMat.dispose();
      cyanMat.dispose();
      rungMat.dispose();
      cellMat.dispose();
      nucleusMat.dispose();
      torusKnot.geometry.dispose();
      (torusKnot.material as THREE.Material).dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className={`fixed inset-0 pointer-events-none z-0 overflow-hidden ${className}`}
      style={{ opacity: 0.85 }}
    />
  );
};
