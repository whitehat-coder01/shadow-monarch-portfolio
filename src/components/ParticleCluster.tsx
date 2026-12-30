import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ErrorBoundary } from './ErrorBoundary';

export type ParticleFormation =
  | 'scattered'
  | 'attract'
  | 'cluster'
  | 'orbit'
  | 'explode'
  | 'reassemble';

interface ParticleData {
  scatter: THREE.Vector3;
  cluster: THREE.Vector3;
  orbitRadius: number;
  orbitSpeed: number;
  orbitInclination: number;
  orbitPhase: number;
  grid: THREE.Vector3;
  current: THREE.Vector3;
  vel: THREE.Vector3;
  rotSpeed: THREE.Vector3;
  scale: number;
  seed: number;
}

const PALETTE = ['#00c8ff', '#246bff', '#792eff', '#a855f7', '#38bdf8', '#c084fc'];

/**
 * Reusable 6-state Three.js InstancedMesh geometric particle cluster.
 * Uses zero React state updates inside useFrame for butter-smooth 60 FPS.
 * Shapes: tetrahedra (triangles), octahedra (diamonds), icosahedra (shards).
 */
export function GeometricParticleGroup({
  formation = 'orbit',
  countDesktop = 540,
  countMobile = 210,
  radius = 3.2,
  center = [0, 0, -1.6],
  isMobile = false,
  reducedMotion = false,
}: {
  formation?: ParticleFormation;
  countDesktop?: number;
  countMobile?: number;
  radius?: number;
  center?: [number, number, number];
  isMobile?: boolean;
  reducedMotion?: boolean;
}) {
  const total = isMobile ? countMobile : countDesktop;
  const tetCount = Math.floor(total * 0.42);
  const octCount = Math.floor(total * 0.36);
  const icoCount = total - tetCount - octCount;

  const tetRef = useRef<THREE.InstancedMesh>(null);
  const octRef = useRef<THREE.InstancedMesh>(null);
  const icoRef = useRef<THREE.InstancedMesh>(null);
  const burstClockRef = useRef(0);
  const prevFormationRef = useRef<ParticleFormation>(formation);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tempTarget = useMemo(() => new THREE.Vector3(), []);
  const tempPtr = useMemo(() => new THREE.Vector3(), []);

  const { tetGeom, octGeom, icoGeom, mat } = useMemo(() => {
    const tG = new THREE.TetrahedronGeometry(0.085, 0);
    const oG = new THREE.OctahedronGeometry(0.075, 0);
    const iG = new THREE.IcosahedronGeometry(0.068, 0);
    const m = new THREE.MeshBasicMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    return { tetGeom: tG, octGeom: oG, icoGeom: iG, mat: m };
  }, []);

  const particles = useMemo<ParticleData[]>(() => {
    const list: ParticleData[] = [];
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const side = Math.ceil(Math.cbrt(total));

    for (let i = 0; i < total; i++) {
      // 1. Scattered cloud
      const scatter = new THREE.Vector3(
        (Math.random() - 0.5) * 12.5,
        (Math.random() - 0.5) * 7.8,
        (Math.random() - 0.5) * 6.0 - 2.0
      );

      // 2. Fibonacci sphere cluster
      const y = 1 - (i / Math.max(1, total - 1)) * 2;
      const rSphere = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      const cRad = radius * (0.48 + (i % 7) * 0.085);
      const cluster = new THREE.Vector3(
        Math.cos(theta) * rSphere * cRad + center[0],
        y * cRad * 0.88 + center[1],
        Math.sin(theta) * rSphere * cRad + center[2]
      );

      // 3. Reassemble geometric lattice (double ring + diamond prism)
      const ix = (i % side) - side / 2;
      const iy = (Math.floor(i / side) % side) - side / 2;
      const iz = Math.floor(i / (side * side)) - side / 2;
      const grid = new THREE.Vector3(
        ix * 0.55 + center[0],
        iy * 0.45 + center[1],
        iz * 0.55 + center[2]
      );

      list.push({
        scatter,
        cluster,
        orbitRadius: radius * (0.58 + Math.random() * 0.88),
        orbitSpeed: (0.28 + Math.random() * 0.42) * (i % 2 === 0 ? 1 : -1),
        orbitInclination: (Math.random() - 0.5) * 0.95,
        orbitPhase: Math.random() * Math.PI * 2,
        grid,
        current: scatter.clone(),
        vel: new THREE.Vector3(),
        rotSpeed: new THREE.Vector3(
          (Math.random() - 0.5) * 1.4,
          (Math.random() - 0.5) * 1.4,
          (Math.random() - 0.5) * 1.4
        ),
        scale: 0.55 + Math.random() * 0.95,
        seed: Math.random(),
      });
    }
    return list;
  }, [total, radius, center[0], center[1], center[2]]);

  // Assign per-instance electric blue / cyan / violet / purple colors once
  useEffect(() => {
    const color = new THREE.Color();
    const applyColors = (mesh: THREE.InstancedMesh | null, offset: number, count: number) => {
      if (!mesh) return;
      for (let i = 0; i < count; i++) {
        color.set(PALETTE[(i + offset) % PALETTE.length]);
        mesh.setColorAt(i, color);
      }
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    };
    applyColors(tetRef.current, 0, tetCount);
    applyColors(octRef.current, tetCount, octCount);
    applyColors(icoRef.current, tetCount + octCount, icoCount);
  }, [tetCount, octCount, icoCount]);

  // Clean disposal
  useEffect(() => {
    return () => {
      tetGeom.dispose();
      octGeom.dispose();
      icoGeom.dispose();
      mat.dispose();
    };
  }, [tetGeom, octGeom, icoGeom, mat]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    if (prevFormationRef.current !== formation) {
      if (formation === 'explode') {
        burstClockRef.current = 0;
        for (const p of particles) {
          const dir = p.current
            .clone()
            .sub(new THREE.Vector3(center[0], center[1], center[2]));
          if (dir.lengthSq() < 0.01) dir.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5);
          dir.normalize();
          p.vel.copy(dir.multiplyScalar(5.5 + p.seed * 6.5));
        }
      }
      prevFormationRef.current = formation;
    }

    burstClockRef.current += dt;
    tempPtr.set(state.pointer.x * 4.8, state.pointer.y * 2.8, center[2] + 1.0);
    const lerpFactor = reducedMotion ? 1.0 : 1 - Math.exp(-3.4 * dt);

    const updateMesh = (mesh: THREE.InstancedMesh | null, startIdx: number, count: number) => {
      if (!mesh) return;
      for (let i = 0; i < count; i++) {
        const p = particles[startIdx + i];

        if (formation === 'scattered') {
          tempTarget.set(
            p.scatter.x + Math.sin(t * 0.45 + p.seed * 12) * 0.55,
            p.scatter.y + Math.cos(t * 0.38 + p.seed * 10) * 0.45,
            p.scatter.z + Math.sin(t * 0.3 + p.seed * 8) * 0.4
          );
          p.current.lerp(tempTarget, lerpFactor * 0.7);
        } else if (formation === 'attract') {
          const swirl = t * (0.9 + p.seed * 0.7) + p.orbitPhase;
          const rLocal = 0.45 + p.seed * 1.45;
          tempTarget.set(
            tempPtr.x + Math.cos(swirl) * rLocal,
            tempPtr.y + Math.sin(swirl * 1.1) * rLocal * 0.72,
            tempPtr.z + Math.sin(swirl * 0.7) * 0.9
          );
          p.current.lerp(tempTarget, lerpFactor * 1.25);
        } else if (formation === 'cluster') {
          const rotY = t * 0.35;
          const cs = Math.cos(rotY);
          const sn = Math.sin(rotY);
          const rx = (p.cluster.x - center[0]) * cs - (p.cluster.z - center[2]) * sn;
          const rz = (p.cluster.x - center[0]) * sn + (p.cluster.z - center[2]) * cs;
          const pulse = 1 + Math.sin(t * 1.8 + p.seed * 6) * 0.06;
          tempTarget.set(
            rx * pulse + center[0] + state.pointer.x * 0.45,
            (p.cluster.y - center[1]) * pulse + center[1] + state.pointer.y * 0.3,
            rz * pulse + center[2]
          );
          p.current.lerp(tempTarget, lerpFactor);
        } else if (formation === 'orbit') {
          const ang = p.orbitPhase + t * p.orbitSpeed;
          const ox = Math.cos(ang) * p.orbitRadius;
          const oz = Math.sin(ang) * p.orbitRadius * 0.65;
          const oy = Math.sin(ang + p.orbitInclination * 3.0) * p.orbitRadius * 0.42;
          tempTarget.set(
            ox + center[0] + state.pointer.x * 0.55,
            oy + center[1] + state.pointer.y * 0.35,
            oz + center[2]
          );
          p.current.lerp(tempTarget, lerpFactor * 0.95);
        } else if (formation === 'explode') {
          p.current.addScaledVector(p.vel, dt);
          p.vel.multiplyScalar(0.955);
          p.vel.y -= 0.04 * dt;
        } else {
          // reassemble
          const sway = Math.sin(t * 1.1 + p.seed * 6) * 0.06;
          tempTarget.set(
            p.grid.x + state.pointer.x * 0.35,
            p.grid.y + sway + state.pointer.y * 0.25,
            p.grid.z
          );
          p.current.lerp(tempTarget, lerpFactor * 1.15);
        }

        dummy.position.copy(p.current);
        if (!reducedMotion) {
          dummy.rotation.set(
            t * p.rotSpeed.x + p.seed * 6,
            t * p.rotSpeed.y + p.seed * 4,
            t * p.rotSpeed.z
          );
        }
        const scalePulse = p.scale * (0.88 + 0.22 * Math.sin(t * 2.2 + p.seed * 14));
        dummy.scale.setScalar(scalePulse);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    };

    updateMesh(tetRef.current, 0, tetCount);
    updateMesh(octRef.current, tetCount, octCount);
    updateMesh(icoRef.current, tetCount + octCount, icoCount);
  });

  return (
    <group>
      <instancedMesh ref={tetRef} args={[tetGeom, mat, tetCount]} frustumCulled={false} />
      <instancedMesh ref={octRef} args={[octGeom, mat, octCount]} frustumCulled={false} />
      <instancedMesh ref={icoRef} args={[icoGeom, mat, icoCount]} frustumCulled={false} />
    </group>
  );
}

/**
 * Standalone lazy-mounted ParticleCluster canvas (used in Contact / Guild Recruitment finale).
 */
export function ParticleCluster({
  formation = 'cluster',
  className = '',
  radius = 2.65,
}: {
  formation?: ParticleFormation;
  className?: string;
  radius?: number;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [canWebGL, setCanWebGL] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setIsMobile(window.innerWidth < 768);
    setReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    try {
      const c = document.createElement('canvas');
      if (!c.getContext('webgl') && !c.getContext('experimental-webgl')) setCanWebGL(false);
    } catch {
      setCanWebGL(false);
    }

    const el = hostRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        setVisible(entries.some((e) => e.isIntersecting));
      },
      { rootMargin: '180px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={hostRef} aria-hidden="true" className={`pointer-events-none ${className}`}>
      {visible && canWebGL && (
        <ErrorBoundary fallback={null}>
          <Canvas
            dpr={[1, 1.5]}
            camera={{ position: [0, 0, 5.2], fov: 50 }}
            gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          >
            <GeometricParticleGroup
              formation={formation}
              countDesktop={420}
              countMobile={160}
              radius={radius}
              center={[0, 0, -0.8]}
              isMobile={isMobile}
              reducedMotion={reducedMotion}
            />
          </Canvas>
        </ErrorBoundary>
      )}
    </div>
  );
}
