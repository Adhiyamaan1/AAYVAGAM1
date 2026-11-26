import * as THREE from 'three';
import { BIOTECH_COLORS, getDeviceTier } from './animationConfig';

export interface ParticleSystemResult {
  group: THREE.Group;
  update: (time: number) => void;
  dispose: () => void;
}

/**
 * Creates high-performance instanced molecular particles with dynamic bonding connections
 */
export function createMolecularParticles(
  count = 36,
  radiusSpread = 5.5,
  heightSpread = 7.0
): ParticleSystemResult {
  const tier = getDeviceTier();
  const actualCount = Math.min(count, tier.maxParticles);
  const group = new THREE.Group();

  if (actualCount === 0) {
    return {
      group,
      update: () => {},
      dispose: () => {},
    };
  }

  // 1. Instanced mesh for molecular nodes
  const sphereGeom = new THREE.SphereGeometry(0.12, 12, 12);
  const sphereMat = new THREE.MeshPhongMaterial({
    color: BIOTECH_COLORS.emerald,
    emissive: 0x054a36,
    specular: 0x6ee7b7,
    shininess: 90,
    transparent: true,
    opacity: 0.88,
  });

  const instancedMesh = new THREE.InstancedMesh(sphereGeom, sphereMat, actualCount);
  instancedMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

  // Particle data tracking
  interface ParticleData {
    baseRadius: number;
    angle: number;
    speed: number;
    y: number;
    yVelocity: number;
    scale: number;
    color: THREE.Color;
  }

  const dummy = new THREE.Object3D();
  const particles: ParticleData[] = [];
  const colorCyan = new THREE.Color(BIOTECH_COLORS.cyanHex);
  const colorEmerald = new THREE.Color(BIOTECH_COLORS.glowHex);
  const colorMint = new THREE.Color(BIOTECH_COLORS.mintHex);

  for (let i = 0; i < actualCount; i++) {
    const isEmerald = Math.random() > 0.45;
    const isCyan = !isEmerald && Math.random() > 0.4;
    const chosenColor = isEmerald ? colorEmerald : isCyan ? colorCyan : colorMint;

    particles.push({
      baseRadius: 1.8 + Math.random() * (radiusSpread - 1.8),
      angle: Math.random() * Math.PI * 2,
      speed: (0.4 + Math.random() * 0.8) * (Math.random() > 0.5 ? 1 : -1),
      y: (Math.random() - 0.5) * heightSpread,
      yVelocity: (Math.random() - 0.5) * 0.4,
      scale: 0.7 + Math.random() * 0.7,
      color: chosenColor,
    });

    instancedMesh.setColorAt(i, chosenColor);
  }

  if (instancedMesh.instanceColor) {
    instancedMesh.instanceColor.needsUpdate = true;
  }
  group.add(instancedMesh);

  // 2. Dynamic molecular bonds (LineSegments)
  const maxBonds = actualCount * 2;
  const linePositions = new Float32Array(maxBonds * 6); // 2 vertices per line (x,y,z, x,y,z)
  const lineColors = new Float32Array(maxBonds * 6);
  const lineGeom = new THREE.BufferGeometry();
  lineGeom.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
  lineGeom.setAttribute('color', new THREE.BufferAttribute(lineColors, 3));

  const lineMat = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.45,
    blending: THREE.AdditiveBlending,
    linewidth: 1,
  });

  const lineSegments = new THREE.LineSegments(lineGeom, lineMat);
  group.add(lineSegments);

  // 3. Animation update loop
  const tempPos = new THREE.Vector3();
  const currentPositions: THREE.Vector3[] = Array.from(
    { length: actualCount },
    () => new THREE.Vector3()
  );

  const update = (time: number) => {
    // Update particle positions
    for (let i = 0; i < actualCount; i++) {
      const p = particles[i];
      p.angle += p.speed * 0.012;
      const currentRadius = p.baseRadius + Math.sin(time * 0.8 + i) * 0.35;
      const x = Math.cos(p.angle) * currentRadius;
      const z = Math.sin(p.angle) * currentRadius;
      const y = p.y + Math.sin(time * 0.6 + p.angle) * 0.4;

      dummy.position.set(x, y, z);
      const s = p.scale * (1 + Math.sin(time * 1.5 + i) * 0.15);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();

      instancedMesh.setMatrixAt(i, dummy.matrix);
      currentPositions[i].set(x, y, z);
    }
    instancedMesh.instanceMatrix.needsUpdate = true;

    // Connect close neighbors with glowing bonds
    let lineIdx = 0;
    const maxBondDistanceSq = 2.4 * 2.4;

    for (let i = 0; i < actualCount && lineIdx < maxBonds * 6; i++) {
      for (let j = i + 1; j < actualCount && lineIdx < maxBonds * 6; j++) {
        const distSq = currentPositions[i].distanceToSquared(currentPositions[j]);
        if (distSq < maxBondDistanceSq) {
          const alpha = 1 - Math.sqrt(distSq) / 2.4;
          const p1 = currentPositions[i];
          const p2 = currentPositions[j];

          // Point 1
          linePositions[lineIdx] = p1.x;
          linePositions[lineIdx + 1] = p1.y;
          linePositions[lineIdx + 2] = p1.z;
          lineColors[lineIdx] = 0.06;
          lineColors[lineIdx + 1] = 0.72 * alpha;
          lineColors[lineIdx + 2] = 0.5 * alpha;

          // Point 2
          linePositions[lineIdx + 3] = p2.x;
          linePositions[lineIdx + 4] = p2.y;
          linePositions[lineIdx + 5] = p2.z;
          lineColors[lineIdx + 3] = 0.04;
          lineColors[lineIdx + 4] = 0.5 * alpha;
          lineColors[lineIdx + 5] = 0.8 * alpha;

          lineIdx += 6;
        }
      }
    }

    // Zero out unused line segments
    for (let k = lineIdx; k < maxBonds * 6; k++) {
      linePositions[k] = 0;
      lineColors[k] = 0;
    }

    lineGeom.attributes.position.needsUpdate = true;
    lineGeom.attributes.color.needsUpdate = true;
  };

  const dispose = () => {
    sphereGeom.dispose();
    sphereMat.dispose();
    lineGeom.dispose();
    lineMat.dispose();
    group.clear();
  };

  return { group, update, dispose };
}
