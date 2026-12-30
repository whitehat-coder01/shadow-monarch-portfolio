import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Shield, Sparkles } from 'lucide-react';
import { SITE_CONFIG } from '../data/portfolio';
import { playAriseAudio } from '../utils/sound';
import { ErrorBoundary } from './ErrorBoundary';

interface HunterAwakeningIntroProps {
  open: boolean;
  onComplete: () => void;
}

const PARTICLE_VERT = /* glsl */ `
  attribute vec3 aTarget;
  attribute vec3 aColor;
  attribute float aSeed;
  uniform float uCluster;
  uniform float uExplode;
  uniform float uTime;
  uniform vec2 uPointer;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;

    // Swirl spiral trajectory during magnetic clustering
    float swirl = (1.0 - uCluster) * 3.8 * (0.5 + aSeed * 0.8);
    vec3 basePos = mix(position, aTarget, smoothstep(0.0, 1.0, uCluster));
    float angle = swirl + uTime * (0.25 + aSeed * 0.35) * uCluster;
    float cs = cos(angle * 0.28);
    float sn = sin(angle * 0.28);
    vec2 rotXY = vec2(basePos.x * cs - basePos.y * sn, basePos.x * sn + basePos.y * cs);
    basePos.xy = mix(basePos.xy, rotXY, 0.72);

    // Outward explosion when clicking ENTER THE SYSTEM
    vec3 dir = normalize(basePos + vec3(0.001));
    basePos += dir * uExplode * (5.5 + aSeed * 7.0);

    // Subtle cursor magnetic pull
    basePos.x += uPointer.x * (0.35 + aSeed * 0.35);
    basePos.y += uPointer.y * (0.28 + aSeed * 0.28);

    vec4 mvPos = modelViewMatrix * vec4(basePos, 1.0);
    gl_Position = projectionMatrix * mvPos;
    float sz = (22.0 + aSeed * 26.0) / max(1.2, -mvPos.z);
    gl_PointSize = clamp(sz * (1.0 + uExplode * 0.6), 1.5, 22.0);
    vAlpha = (0.45 + 0.45 * sin(uTime * 2.4 + aSeed * 12.0)) * (1.0 - uExplode * 0.85);
  }
`;

const PARTICLE_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec2 p = gl_PointCoord - vec2(0.5);
    float dist = length(p);
    if (dist > 0.5) discard;
    float glow = pow(1.0 - dist * 2.0, 2.2);
    gl_FragColor = vec4(vColor, glow * vAlpha);
  }
`;

function PortalParticles({
  phaseRef,
  explodingRef,
  isMobile,
}: {
  phaseRef: React.MutableRefObject<number>;
  explodingRef: React.MutableRefObject<number>;
  isMobile: boolean;
}) {
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const count = isMobile ? 1200 : 2800;

  const { geometry, lineGeom } = useMemo(() => {
    const startPos = new Float32Array(count * 3);
    const targetPos = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const seeds = new Float32Array(count);

    const cCyan = new THREE.Color('#00c8ff');
    const cBlue = new THREE.Color('#246bff');
    const cPurple = new THREE.Color('#792eff');
    const cViolet = new THREE.Color('#a855f7');
    const palette = [cCyan, cBlue, cPurple, cViolet];

    for (let i = 0; i < count; i++) {
      // Scene 1 scattered field in deep space
      const sx = (Math.random() - 0.5) * 14.0;
      const sy = (Math.random() - 0.5) * 9.5;
      const sz = (Math.random() - 0.5) * 9.0 - 1.5;
      startPos[i * 3] = sx;
      startPos[i * 3 + 1] = sy;
      startPos[i * 3 + 2] = sz;

      // Scene 2 circular energy portal target ring + ambient corona
      const isCoreRing = i < count * 0.62;
      const theta = Math.random() * Math.PI * 2;
      const r = isCoreRing
        ? 1.85 + (Math.random() - 0.5) * 0.55
        : 2.35 + Math.random() * 2.8;
      targetPos[i * 3] = Math.cos(theta) * r;
      targetPos[i * 3 + 1] = Math.sin(theta) * r;
      targetPos[i * 3 + 2] = -0.7 + (Math.random() - 0.5) * (isCoreRing ? 0.55 : 2.8);

      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
      seeds[i] = Math.random();
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(startPos, 3));
    g.setAttribute('aTarget', new THREE.BufferAttribute(targetPos, 3));
    g.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    g.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));

    // Electric blue/purple lightning energy arc segments around the portal rim
    const segs: number[] = [];
    const arcCount = 14;
    for (let a = 0; a < arcCount; a++) {
      let ang = (a / arcCount) * Math.PI * 2;
      let r = 1.95;
      for (let s = 0; s < 5; s++) {
        const x1 = Math.cos(ang) * r;
        const y1 = Math.sin(ang) * r;
        ang += 0.08 + Math.random() * 0.08;
        r = 1.82 + (Math.random() - 0.5) * 0.45;
        const x2 = Math.cos(ang) * r;
        const y2 = Math.sin(ang) * r;
        segs.push(x1, y1, -0.5, x2, y2, -0.5);
      }
    }
    const lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(segs), 3));

    return { geometry: g, lineGeom: lg };
  }, [count]);

  const uniforms = useMemo(
    () => ({
      uCluster: { value: 0 },
      uExplode: { value: 0 },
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

  const clusterCurrent = useRef(0);
  const explodeCurrent = useRef(0);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const targetCluster = phaseRef.current >= 2 ? 1.0 : 0.0;
    const targetExplode = explodingRef.current;

    clusterCurrent.current += (targetCluster - clusterCurrent.current) * 0.045;
    explodeCurrent.current += (targetExplode - explodeCurrent.current) * 0.08;

    if (matRef.current) {
      matRef.current.uniforms.uTime.value = t;
      matRef.current.uniforms.uCluster.value = clusterCurrent.current;
      matRef.current.uniforms.uExplode.value = explodeCurrent.current;
      matRef.current.uniforms.uPointer.value.lerp(state.pointer, 0.06);
    }

    if (ring1Ref.current) {
      ring1Ref.current.rotation.z = t * 0.42;
      ring1Ref.current.scale.setScalar(
        Math.max(0.01, clusterCurrent.current * (1 + explodeCurrent.current * 2.5))
      );
      (ring1Ref.current.material as THREE.MeshBasicMaterial).opacity =
        clusterCurrent.current * 0.55 * (1 - explodeCurrent.current);
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z = -t * 0.28;
      ring2Ref.current.rotation.x = Math.sin(t * 0.35) * 0.2;
      ring2Ref.current.scale.setScalar(
        Math.max(0.01, clusterCurrent.current * (1.12 + explodeCurrent.current * 2.8))
      );
      (ring2Ref.current.material as THREE.MeshBasicMaterial).opacity =
        clusterCurrent.current * 0.42 * (1 - explodeCurrent.current);
    }
  });

  return (
    <group>
      <points geometry={geometry}>
        <shaderMaterial
          ref={matRef}
          vertexShader={PARTICLE_VERT}
          fragmentShader={PARTICLE_FRAG}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      <lineSegments geometry={lineGeom}>
        <lineBasicMaterial
          color="#00c8ff"
          transparent
          opacity={0.32}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </lineSegments>

      <mesh ref={ring1Ref} position={[0, 0, -0.6]}>
        <torusGeometry args={[2.0, 0.018, 16, 128]} />
        <meshBasicMaterial color="#00c8ff" transparent opacity={0} />
      </mesh>
      <mesh ref={ring2Ref} position={[0, 0, -0.9]}>
        <torusGeometry args={[2.38, 0.015, 16, 128]} />
        <meshBasicMaterial color="#a855f7" transparent opacity={0} />
      </mesh>
    </group>
  );
}

export function HunterAwakeningIntro({ open, onComplete }: HunterAwakeningIntroProps) {
  const [scene, setScene] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [exploding, setExploding] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [canWebGL, setCanWebGL] = useState(true);

  const phaseRef = useRef(1);
  const explodingRef = useRef(0);

  useEffect(() => {
    setIsMobile(window.innerWidth < 768);
    try {
      const c = document.createElement('canvas');
      const gl = c.getContext('webgl') || c.getContext('experimental-webgl');
      if (!gl) setCanWebGL(false);
    } catch {
      setCanWebGL(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    phaseRef.current = 1;
    explodingRef.current = 0;
    setExploding(false);

    // Respect prefers-reduced-motion: go straight to Scene 5 cleanly
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setScene(5);
      phaseRef.current = 5;
      return;
    }

    setScene(1);

    const t2 = window.setTimeout(() => {
      setScene(2);
      phaseRef.current = 2;
    }, 1150);
    const t3 = window.setTimeout(() => {
      setScene(3);
      phaseRef.current = 3;
    }, 2400);
    const t4 = window.setTimeout(() => {
      setScene(4);
      phaseRef.current = 4;
    }, 3550);
    const t5 = window.setTimeout(() => {
      setScene(5);
      phaseRef.current = 5;
    }, 4650);

    return () => {
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
      window.clearTimeout(t5);
    };
  }, [open]);

  const handleEnter = () => {
    if (exploding) return;
    playAriseAudio(0.88);
    setExploding(true);
    explodingRef.current = 1;
    window.setTimeout(() => {
      onComplete();
    }, 680);
  };

  const handleSkip = () => {
    onComplete();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="awakening-intro"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.08 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#03040b]"
          role="dialog"
          aria-modal="true"
          aria-label="Hunter Awakening Intro"
        >
          {/* Atmospheric Deep Fog & Purple-Blue Energy Backdrop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_60%_at_50%_46%,rgba(36,107,255,0.22),transparent_62%),radial-gradient(ellipse_55%_55%_at_50%_54%,rgba(121,46,255,0.20),transparent_68%)]"
          />

          {/* Three.js Custom Particle Portal (Scenes 1–5 + Explosion on Enter) */}
          {canWebGL && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
              <ErrorBoundary fallback={null}>
                <Canvas
                  dpr={[1, 1.5]}
                  camera={{ position: [0, 0, 5.2], fov: 56 }}
                  gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
                >
                  <PortalParticles
                    phaseRef={phaseRef}
                    explodingRef={explodingRef}
                    isMobile={isMobile}
                  />
                </Canvas>
              </ErrorBoundary>
            </div>
          )}

          {/* Subtle Top Skip Control (Never blocks navigation) */}
          <button
            id="intro-skip-btn"
            type="button"
            onClick={handleSkip}
            className="absolute top-5 right-5 z-40 rounded-lg border border-[#00c8ff]/35 bg-[#080d25]/80 px-3.5 py-1.5 font-mono text-[10px] font-semibold tracking-[0.2em] text-slate-200 backdrop-blur-md transition hover:border-[#00c8ff] hover:text-white"
          >
            SKIP INTRO →
          </button>

          {/* SCENE 1 & 2 — SYSTEM INITIALIZATION & PARTICLE CLUSTERING */}
          <AnimatePresence>
            {scene <= 2 && (
              <motion.div
                key="intro-init-text"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.45 }}
                className="pointer-events-none relative z-20 px-6 text-center"
              >
                <p className="font-mono text-[11px] tracking-[0.34em] text-[#00c8ff] uppercase">
                  {scene === 1 ? '[ SYSTEM INITIALIZATION ]' : '[ ENERGY PORTAL CONVERGING ]'}
                </p>
                <h2 className="mt-3 font-[family-name:var(--font-display)] text-2xl font-bold tracking-[0.16em] text-[#f4f6ff] text-glow-mana sm:text-3xl">
                  {scene === 1 ? 'AWAKENING SHADOW SYSTEM...' : 'FORMING MONARCH GATE...'}
                </h2>
                <div className="mx-auto mt-5 h-1 w-56 overflow-hidden rounded-full bg-slate-800/80">
                  <motion.div
                    initial={{ width: '0%' }}
                    animate={{ width: scene === 1 ? '45%' : '90%' }}
                    transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full rounded-full bg-gradient-to-r from-[#00c8ff] via-[#246bff] to-[#a855f7] shadow-[0_0_16px_rgba(0,200,255,0.75)]"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* SCENE 3, 4, 5 — HUNTER AWAKENING, S-RANK REVELATION & ENTRY */}
          {scene >= 3 && (
            <div className="relative z-20 flex w-full max-w-6xl flex-col items-center justify-center gap-5 px-4 sm:px-6">
              {/* Top System Announcement Banner */}
              <motion.div
                initial={{ opacity: 0, y: -16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="flex items-center gap-2 rounded-full border border-[#00c8ff]/45 bg-[#080d25]/85 px-4 py-1.5 backdrop-blur-md"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#00c8ff]" />
                <span className="font-mono text-[10px] font-bold tracking-[0.26em] text-[#00c8ff] uppercase sm:text-[11px]">
                  {scene === 3
                    ? 'HUNTER IDENTIFIED.'
                    : scene === 4
                    ? 'S-RANK AWAKENING CONFIRMED'
                    : 'THE SYSTEM IS READY.'}
                </span>
              </motion.div>

              {/* Center Stage: Left HUD | Real 3D Portrait | Right HUD */}
              <div className="grid w-full grid-cols-1 items-center gap-4 lg:grid-cols-12 lg:gap-6">
                {/* LEFT HUD — PLAYER PROFILE & RANK */}
                <motion.div
                  initial={{ opacity: 0, x: -34 }}
                  animate={{ opacity: scene >= 4 ? 1 : 0, x: scene >= 4 ? 0 : -34 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="system-panel system-corners hidden rounded-xl border-[#00c8ff]/40 bg-[#080d25]/82 p-5 lg:col-span-4 lg:block"
                >
                  <span className="corner-tr" />
                  <span className="corner-bl" />
                  <div className="mb-3 flex items-center gap-2 text-[#00c8ff]">
                    <Shield className="h-4 w-4" />
                    <span className="font-mono text-[10px] font-bold tracking-[0.24em]">
                      HUNTER STATUS
                    </span>
                  </div>
                  <p className="font-[family-name:var(--font-display)] text-3xl font-black tracking-[0.14em] text-[#a855f7] text-glow-violet">
                    S-RANK
                  </p>
                  <div className="mt-4 space-y-2.5 border-t border-slate-800/80 pt-3.5 font-mono text-[11px]">
                    <div>
                      <p className="text-[9px] tracking-[0.22em] text-slate-400">PLAYER PROFILE</p>
                      <p className="font-bold tracking-[0.12em] text-[#f4f6ff]">
                        {SITE_CONFIG.displayName}
                      </p>
                    </div>
                    <div>
                      <p className="text-[9px] tracking-[0.22em] text-slate-400">CLASS</p>
                      <p className="font-semibold text-[#00c8ff]">
                        AI/ML ENGINEER | DATA ENGINEER
                      </p>
                    </div>
                  </div>
                </motion.div>

                {/* CENTER — STATIC CRISP NEON HUNTER AVATAR (ZERO MOVEMENT) */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: exploding ? 0 : 1 }}
                  transition={{ duration: 0.55 }}
                  className="mx-auto w-[280px] sm:w-[350px] lg:col-span-4 lg:w-[370px]"
                >
                  <div className="relative aspect-[1291/1218] w-full overflow-hidden rounded-2xl border border-[#00c8ff]/40 bg-[#03040b] shadow-[0_0_48px_rgba(36,107,255,0.34),0_0_72px_rgba(121,46,255,0.22)]">
                    <img
                      src={SITE_CONFIG.hunterAvatarHQ}
                      alt="Harsh Rakesh Jadhav — S-Rank Shadow Monarch Hunter Profile"
                      className="h-full w-full object-cover"
                      draggable={false}
                    />
                  </div>
                </motion.div>

                {/* RIGHT HUD — SPECIALIZATION */}
                <motion.div
                  initial={{ opacity: 0, x: 34 }}
                  animate={{ opacity: scene >= 4 ? 1 : 0, x: scene >= 4 ? 0 : 34 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="system-panel system-panel-violet system-corners hidden rounded-xl border-[#a855f7]/45 bg-[#080d25]/82 p-5 lg:col-span-4 lg:block"
                >
                  <span className="corner-tr" />
                  <span className="corner-bl" />
                  <p className="font-mono text-[10px] font-bold tracking-[0.24em] text-[#a855f7]">
                    SPECIALIZATION
                  </p>
                  <ul className="mt-3 space-y-2 font-[family-name:var(--font-system)] text-sm font-bold tracking-[0.14em] text-[#f4f6ff]">
                    <li className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#00c8ff] shadow-[0_0_8px_#00c8ff]" />
                      ARTIFICIAL INTELLIGENCE
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#246bff] shadow-[0_0_8px_#246bff]" />
                      MACHINE LEARNING
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#a855f7] shadow-[0_0_8px_#a855f7]" />
                      DATA ENGINEERING
                    </li>
                  </ul>
                  <p className="mt-4 border-t border-slate-800/80 pt-3 font-mono text-[10px] text-slate-300">
                    &ldquo;{SITE_CONFIG.secondaryTagline}&rdquo;
                  </p>
                </motion.div>
              </div>

              {/* Compact Mobile/Tablet Identity Readout */}
              {scene >= 4 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-center lg:hidden"
                >
                  <p className="font-mono text-[11px] font-bold tracking-[0.22em] text-[#a855f7]">
                    HUNTER STATUS: S-RANK
                  </p>
                  <h2 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-extrabold tracking-[0.1em] text-[#f4f6ff]">
                    {SITE_CONFIG.displayName}
                  </h2>
                  <p className="mt-1 font-mono text-[10px] tracking-[0.18em] text-[#00c8ff]">
                    AI/ML ENGINEER | DATA ENGINEER
                  </p>
                </motion.div>
              )}

              {/* SCENE 5 — PORTFOLIO ENTRY CTA */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: scene >= 5 ? 1 : 0, y: scene >= 5 ? 0 : 18 }}
                transition={{ duration: 0.45 }}
                className="flex flex-col items-center gap-3 text-center"
              >
                <p className="font-[family-name:var(--font-display)] text-sm font-bold tracking-[0.2em] text-[#f4f6ff] sm:text-base">
                  &ldquo;YOUR NEXT LEVEL STARTS HERE.&rdquo;
                </p>
                <button
                  id="intro-enter-btn"
                  type="button"
                  disabled={scene < 5 || exploding}
                  onClick={handleEnter}
                  className="group relative inline-flex items-center gap-2.5 overflow-hidden rounded-lg border border-[#00c8ff]/80 bg-gradient-to-r from-[#246bff]/45 via-[#792eff]/45 to-[#a855f7]/45 px-8 py-3.5 font-[family-name:var(--font-display)] text-xs font-bold tracking-[0.2em] text-[#f4f6ff] shadow-[0_0_32px_rgba(0,200,255,0.35),0_0_54px_rgba(121,46,255,0.28)] transition duration-200 hover:-translate-y-0.5 hover:border-[#00c8ff] hover:shadow-[0_0_46px_rgba(0,200,255,0.55)] disabled:pointer-events-none sm:text-sm"
                >
                  <span>[ ENTER THE SYSTEM ]</span>
                </button>
              </motion.div>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
