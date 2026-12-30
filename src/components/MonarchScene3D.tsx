import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { GeometricParticleGroup, type ParticleFormation } from './ParticleCluster';

const FIELD_VERT = /* glsl */ `
  attribute vec3 aColor;
  attribute float aSeed;
  uniform float uTime;
  uniform vec2 uPointer;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;
    vec3 pos = position;

    // Slow organic vertical drift + gentle horizontal sway
    pos.y += sin(uTime * (0.28 + aSeed * 0.35) + aSeed * 15.0) * 0.35;
    pos.x += cos(uTime * (0.22 + aSeed * 0.28) + aSeed * 12.0) * 0.22;

    // Subtle reactive cursor attraction in screen-aligned XY space
    vec2 ptrWorld = vec2(uPointer.x * 5.2, uPointer.y * 3.1);
    vec2 toPtr = ptrWorld - pos.xy;
    float d = length(toPtr);
    float pull = smoothstep(3.8, 0.0, d) * 0.42 * (0.4 + aSeed * 0.6);
    pos.xy += normalize(toPtr + vec2(0.0001)) * pull;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;
    float sz = (18.0 + aSeed * 24.0) / max(1.4, -mvPos.z);
    gl_PointSize = clamp(sz, 1.4, 16.0);
    vAlpha = (0.34 + 0.36 * sin(uTime * 1.9 + aSeed * 18.0)) * smoothstep(10.0, 2.0, -mvPos.z);
  }
`;

const FIELD_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec2 p = gl_PointCoord - vec2(0.5);
    float dist = length(p);
    if (dist > 0.5) discard;
    float glow = pow(1.0 - dist * 2.0, 2.3);
    gl_FragColor = vec4(vColor, glow * vAlpha);
  }
`;

function ShadowParticleField({ isMobile }: { isMobile: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const shaderRef = useRef<THREE.ShaderMaterial>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const linesRef = useRef<THREE.LineSegments>(null);

  const count = isMobile ? 650 : 1400;

  const { geometry, lineGeom } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const seeds = new Float32Array(count);

    const palette = [
      new THREE.Color('#00c8ff'), // neon blue
      new THREE.Color('#246bff'), // electric blue
      new THREE.Color('#792eff'), // shadow purple
      new THREE.Color('#a855f7'), // neon violet
    ];

    for (let i = 0; i < count; i++) {
      const r = 1.6 + Math.random() * 8.2;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta) * 1.55;
      pos[i * 3 + 1] = r * Math.cos(phi) * 0.92;
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) - 3.2;

      const c = palette[i % palette.length];
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
      seeds[i] = Math.random();
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
    g.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));

    const segs: number[] = [];
    const anchorCount = isMobile ? 32 : 56;
    const anchors: THREE.Vector3[] = [];
    for (let i = 0; i < anchorCount; i++) {
      anchors.push(new THREE.Vector3(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]));
    }
    for (let i = 0; i < anchorCount; i++) {
      let links = 0;
      for (let j = i + 1; j < anchorCount && links < 3; j++) {
        if (anchors[i].distanceTo(anchors[j]) < 2.65) {
          segs.push(
            anchors[i].x, anchors[i].y, anchors[i].z,
            anchors[j].x, anchors[j].y, anchors[j].z
          );
          links++;
        }
      }
    }
    const lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(segs), 3));

    return { geometry: g, lineGeom: lg };
  }, [count, isMobile]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
    }),
    []
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
      lineGeom.dispose();
    };
  }, [geometry, lineGeom]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (shaderRef.current) {
      shaderRef.current.uniforms.uTime.value = t;
      shaderRef.current.uniforms.uPointer.value.lerp(state.pointer, 0.05);
    }
    if (groupRef.current) {
      const targetRotY = state.pointer.x * 0.14;
      const targetRotX = -state.pointer.y * 0.09;
      groupRef.current.rotation.y += (targetRotY - groupRef.current.rotation.y) * 0.04;
      groupRef.current.rotation.x += (targetRotX - groupRef.current.rotation.x) * 0.04;
    }
    if (linesRef.current) {
      linesRef.current.rotation.y += delta * 0.018;
      (linesRef.current.material as THREE.LineBasicMaterial).opacity =
        0.10 + Math.sin(t * 1.3) * 0.035;
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z = t * 0.12;
      ring1Ref.current.rotation.x = Math.PI / 2.3 + Math.sin(t * 0.4) * 0.06;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z = -t * 0.08;
      ring2Ref.current.rotation.y = t * 0.05;
    }
  });

  return (
    <group ref={groupRef}>
      <points geometry={geometry}>
        <shaderMaterial
          ref={shaderRef}
          vertexShader={FIELD_VERT}
          fragmentShader={FIELD_FRAG}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      <lineSegments ref={linesRef} geometry={lineGeom}>
        <lineBasicMaterial
          color="#246bff"
          transparent
          opacity={0.12}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>

      <mesh ref={ring1Ref} position={[2.2, -0.35, -3.5]}>
        <torusGeometry args={[2.75, 0.014, 16, 128]} />
        <meshBasicMaterial color="#00c8ff" transparent opacity={0.28} />
      </mesh>
      <mesh ref={ring2Ref} position={[2.2, -0.35, -3.9]}>
        <torusGeometry args={[3.45, 0.012, 16, 128]} />
        <meshBasicMaterial color="#a855f7" transparent opacity={0.24} />
      </mesh>
    </group>
  );
}

export function MonarchScene3D({
  formation = 'orbit',
}: {
  formation?: ParticleFormation;
}) {
  const [canWebGL, setCanWebGL] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setIsMobile(window.innerWidth < 768);
    setReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) setCanWebGL(false);
    } catch {
      setCanWebGL(false);
    }
  }, []);

  if (!canWebGL) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_70%_40%,rgba(0,200,255,0.16),transparent_52%),radial-gradient(ellipse_at_25%_30%,rgba(121,46,255,0.16),transparent_55%)]"
      />
    );
  }

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 opacity-95">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 5.2], fov: 56 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <ShadowParticleField isMobile={isMobile} />
        <GeometricParticleGroup
          formation={formation}
          countDesktop={480}
          countMobile={160}
          radius={3.1}
          center={[1.8, 0.0, -2.1]}
          isMobile={isMobile}
          reducedMotion={reducedMotion}
        />
      </Canvas>
    </div>
  );
}
