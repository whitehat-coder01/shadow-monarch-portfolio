import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SITE_CONFIG } from '../data/portfolio';
import { ErrorBoundary } from './ErrorBoundary';

interface RealPortrait3DProps {
  className?: string;
  compact?: boolean;
  /** Render atmospheric portal rings & shadow aura behind the 3D head mesh */
  showAura?: boolean;
  /** Optional externally driven entrance reveal (0..1) for the Awakening Intro */
  revealProgress?: number;
  /** Allow switching subtle holographic rim intensity */
  rimIntensity?: number;
}

const VERTEX_SHADER = /* glsl */ `
  uniform sampler2D uDepth;
  uniform vec2 uPointer;
  uniform float uRelief;
  uniform float uTime;
  varying vec2 vUv;
  varying float vDepth;

  void main() {
    vUv = uv;
    float d = texture2D(uDepth, uv).r;
    vDepth = d;

    vec3 pos = position;
    // Physical 3D relief: nose/cheeks/chin protrude toward the camera relative to neck/shoulders
    pos.z += (d - 0.16) * uRelief;

    // Gentle breathing vertical motion strongest on torso/shoulders
    float breath = sin(uTime * 1.45) * 0.012;
    pos.y += breath * smoothstep(0.55, 0.0, uv.y);

    // Subtle anatomical head turn bias toward cursor (head turns slightly more than shoulders)
    float headMask = smoothstep(0.32, 0.62, uv.y);
    pos.x += uPointer.x * headMask * d * 0.075;
    pos.y += uPointer.y * headMask * d * 0.042;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uColor;
  uniform sampler2D uDepth;
  uniform vec2 uPointer;
  uniform float uParallax;
  uniform float uTime;
  uniform float uRimIntensity;
  uniform float uReveal;
  varying vec2 vUv;
  varying float vDepth;

  void main() {
    // 2-step iterative depth-map parallax mapping for artifact-free 3D face separation
    float d0 = texture2D(uDepth, vUv).r;
    vec2 shift1 = uPointer * (d0 - 0.36) * uParallax * 0.55;
    vec2 uv1 = clamp(vUv - shift1, 0.002, 0.998);
    float d1 = texture2D(uDepth, uv1).r;
    vec2 uvFinal = clamp(vUv - uPointer * (d1 - 0.36) * uParallax, 0.002, 0.998);

    vec4 base = texture2D(uColor, uvFinal);

    // Smoothly feather the very bottom blazer edge into shadow aura
    float bottomFade = smoothstep(0.0, 0.14, vUv.y);
    // Slight horizontal vignette right at outer corners to hide clipped edges cleanly
    float sideFade = smoothstep(0.0, 0.06, vUv.x) * smoothstep(1.0, 0.94, vUv.x);
    float alpha = base.a * bottomFade * sideFade;

    if (alpha < 0.01) discard;

    // Estimate 3D surface normal from depth gradients for dynamic blue/violet rim lighting
    float eps = 0.0055;
    float dL = texture2D(uDepth, clamp(uvFinal - vec2(eps, 0.0), 0.0, 1.0)).r;
    float dR = texture2D(uDepth, clamp(uvFinal + vec2(eps, 0.0), 0.0, 1.0)).r;
    float dD = texture2D(uDepth, clamp(uvFinal - vec2(0.0, eps), 0.0, 1.0)).r;
    float dU = texture2D(uDepth, clamp(uvFinal + vec2(0.0, eps), 0.0, 1.0)).r;
    vec3 normal = normalize(vec3((dL - dR) * 3.4, (dD - dU) * 3.4, 1.0));

    // Dual Solo Leveling rim lights following cursor gently
    vec3 lightBlueDir = normalize(vec3(-0.75 + uPointer.x * 0.5, 0.35 + uPointer.y * 0.35, 0.55));
    vec3 lightVioletDir = normalize(vec3(0.75 + uPointer.x * 0.45, 0.25 - uPointer.y * 0.35, 0.52));

    float rimBlue = pow(max(0.0, 1.0 - max(0.0, dot(normal, vec3(0.0, 0.0, 1.0)))), 1.8)
                    * max(0.0, dot(normal, lightBlueDir));
    float rimViolet = pow(max(0.0, 1.0 - max(0.0, dot(normal, vec3(0.0, 0.0, 1.0)))), 1.8)
                      * max(0.0, dot(normal, lightVioletDir));

    // Alpha edge glow right along hair/ear/shoulder silhouette
    float aL = texture2D(uColor, clamp(uvFinal - vec2(0.011, 0.0), 0.0, 1.0)).a;
    float aR = texture2D(uColor, clamp(uvFinal + vec2(0.011, 0.0), 0.0, 1.0)).a;
    float aD = texture2D(uColor, clamp(uvFinal - vec2(0.0, 0.011), 0.0, 1.0)).a;
    float aU = texture2D(uColor, clamp(uvFinal + vec2(0.0, 0.011), 0.0, 1.0)).a;
    float edgeMask = clamp(1.0 - min(min(aL, aR), min(aD, aU)), 0.0, 1.0) * base.a;

    // Preserve authentic facial skin/eyes/beard; focus neon energy along rims & silhouettes
    vec3 cyanGlow = vec3(0.0, 0.784, 1.0);     // #00C8FF
    vec3 blueGlow = vec3(0.141, 0.420, 1.0);   // #246BFF
    vec3 violetGlow = vec3(0.659, 0.333, 0.969); // #A855F7

    float sideMix = smoothstep(0.25, 0.75, uvFinal.x);
    vec3 edgeColor = mix(cyanGlow, violetGlow, sideMix);

    vec3 col = base.rgb;
    // Gentle cool key fill to blend studio photo naturally inside dark fantasy atmosphere
    col = mix(col, col * vec3(0.95, 0.98, 1.05), 0.25);
    col += (cyanGlow * rimBlue * 0.42 + violetGlow * rimViolet * 0.45) * uRimIntensity;
    col += mix(blueGlow, edgeColor, 0.7) * edgeMask * (0.58 + 0.16 * sin(uTime * 2.2)) * uRimIntensity;

    // Subtle rising holographic scanline pass
    float scanY = fract(uTime * 0.18);
    float scanBand = smoothstep(0.035, 0.0, abs(vUv.y - scanY)) * 0.11 * uRimIntensity;
    col += mix(cyanGlow, violetGlow, 0.5) * scanBand;

    // Entrance awakening reveal sweep (bottom -> top or alpha fade-in)
    float revealAlpha = clamp(uReveal, 0.0, 1.0);
    float energyLine = smoothstep(0.04, 0.0, abs(vUv.y - (1.0 - revealAlpha))) * step(revealAlpha, 0.99);
    col += cyanGlow * energyLine * 1.4;

    gl_FragColor = vec4(col, alpha * smoothstep(0.0, 0.92, revealAlpha));
  }
`;

function DepthPortraitMesh({
  pointerRef,
  compact,
  revealProgress,
  rimIntensity,
  reducedMotion,
}: {
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  compact: boolean;
  revealProgress: number;
  rimIntensity: number;
  reducedMotion: boolean;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const currentPtr = useRef(new THREE.Vector2(0, 0));
  const [textures, setTextures] = useState<{ color: THREE.Texture; depth: THREE.Texture } | null>(null);

  useEffect(() => {
    let active = true;
    const loader = new THREE.TextureLoader();
    let loadedColor: THREE.Texture | null = null;
    let loadedDepth: THREE.Texture | null = null;

    const tryFinish = () => {
      if (!active || !loadedColor || !loadedDepth) return;
      loadedColor.colorSpace = THREE.SRGBColorSpace;
      loadedColor.minFilter = THREE.LinearFilter;
      loadedColor.magFilter = THREE.LinearFilter;
      loadedDepth.minFilter = THREE.LinearFilter;
      loadedDepth.magFilter = THREE.LinearFilter;
      setTextures({ color: loadedColor, depth: loadedDepth });
    };

    loader.load(SITE_CONFIG.portrait, (tex) => {
      loadedColor = tex;
      if (!active) {
        tex.dispose();
        return;
      }
      tryFinish();
    });

    loader.load(SITE_CONFIG.portraitDepth, (tex) => {
      loadedDepth = tex;
      if (!active) {
        tex.dispose();
        return;
      }
      tryFinish();
    });

    return () => {
      active = false;
      loadedColor?.dispose();
      loadedDepth?.dispose();
    };
  }, []);

  const segs = compact ? 64 : 112;
  const geometry = useMemo(() => new THREE.PlaneGeometry(3.25, 3.25, segs, segs), [segs]);

  const material = useMemo(() => {
    if (!textures) return null;
    return new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
      depthWrite: true,
      uniforms: {
        uColor: { value: textures.color },
        uDepth: { value: textures.depth },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uRelief: { value: compact ? 0.36 : 0.48 },
        uParallax: { value: compact ? 0.032 : 0.045 },
        uTime: { value: 0 },
        uRimIntensity: { value: rimIntensity },
        uReveal: { value: revealProgress },
      },
    });
  }, [textures, compact, rimIntensity]);

  // Dispose geometry & shader material cleanly on unmount or rebuild
  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useEffect(() => {
    return () => {
      material?.dispose();
    };
  }, [material]);

  useFrame((state) => {
    if (!material || !meshRef.current) return;
    const t = state.clock.elapsedTime;

    // Gentle autonomous idle drift on touch devices or when pointer is idle at center
    let targetX = pointerRef.current.x;
    let targetY = pointerRef.current.y;
    if (!reducedMotion && Math.abs(targetX) < 0.01 && Math.abs(targetY) < 0.01) {
      targetX = Math.sin(t * 0.55) * 0.16;
      targetY = Math.cos(t * 0.4) * 0.09;
    }

    // Smooth exponential interpolation for natural weighted head movement
    const lerpK = reducedMotion ? 0.25 : 0.075;
    currentPtr.current.x += (targetX - currentPtr.current.x) * lerpK;
    currentPtr.current.y += (targetY - currentPtr.current.y) * lerpK;

    material.uniforms.uPointer.value.copy(currentPtr.current);
    material.uniforms.uTime.value = reducedMotion ? 0 : t;
    material.uniforms.uReveal.value = revealProgress;
    material.uniforms.uRimIntensity.value = rimIntensity;

    // True 3D mesh orientation synchronized with depth shader
    meshRef.current.rotation.y = currentPtr.current.x * 0.22;
    meshRef.current.rotation.x = -currentPtr.current.y * 0.14;
    meshRef.current.position.y = reducedMotion ? -0.06 : -0.06 + Math.sin(t * 1.1) * 0.032;
  });

  if (!material) return null;

  return <mesh ref={meshRef} geometry={geometry} material={material} />;
}

export function RealPortrait3D({
  className = '',
  compact = false,
  showAura = true,
  revealProgress = 1,
  rimIntensity = 1,
}: RealPortrait3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const [canWebGL, setCanWebGL] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    try {
      const c = document.createElement('canvas');
      const gl = c.getContext('webgl') || c.getContext('experimental-webgl');
      if (!gl) setCanWebGL(false);
    } catch {
      setCanWebGL(false);
    }
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Track cursor across window subtly when hero/intro is visible so face follows naturally
  useEffect(() => {
    const onWinMove = (e: PointerEvent) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / Math.max(window.innerWidth * 0.42, rect.width);
      const dy = -(e.clientY - cy) / Math.max(window.innerHeight * 0.45, rect.height);
      pointerRef.current.x = Math.max(-1, Math.min(1, dx));
      pointerRef.current.y = Math.max(-1, Math.min(1, dy));
    };

    const onLeave = () => {
      pointerRef.current.x = 0;
      pointerRef.current.y = 0;
    };

    window.addEventListener('pointermove', onWinMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onWinMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  const handleTouchMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = -((e.clientY - rect.top) / rect.height - 0.5) * 2;
    pointerRef.current.x = Math.max(-1, Math.min(1, nx));
    pointerRef.current.y = Math.max(-1, Math.min(1, ny));
  };

  const resetCenter = () => {
    pointerRef.current.x = 0;
    pointerRef.current.y = 0;
  };

  const fallbackPortrait = (
    <div className="relative flex h-full w-full items-end justify-center overflow-hidden">
      <img
        src={SITE_CONFIG.portrait}
        alt="Harsh Rakesh Jadhav — AI/ML & Data Engineer"
        className="h-full w-full object-contain object-bottom drop-shadow-[0_0_28px_rgba(0,200,255,0.45)]"
        draggable={false}
      />
    </div>
  );

  return (
    <div
      ref={containerRef}
      onPointerMove={handleTouchMove}
      onPointerLeave={resetCenter}
      className={`relative aspect-square w-full select-none ${className}`}
      aria-label="Interactive 3D Portrait of Harsh Rakesh Jadhav"
    >
      {/* Dramatic Shadow Silhouette & Purple-Blue Energy Portal Aura */}
      {showAura && (
        <>
          <div
            aria-hidden="true"
            className="animate-mana-pulse pointer-events-none absolute inset-[6%] rounded-full bg-[radial-gradient(circle,rgba(36,107,255,0.34)_0%,rgba(121,46,255,0.28)_44%,transparent_72%)] blur-2xl"
          />
          <div
            aria-hidden="true"
            className="animate-slow-spin pointer-events-none absolute inset-[4%] rounded-full border border-[#00c8ff]/35 shadow-[0_0_32px_rgba(0,200,255,0.22),inset_0_0_32px_rgba(121,46,255,0.18)]"
            style={{ borderStyle: 'dashed' }}
          />
          <div
            aria-hidden="true"
            className="animate-slow-spin-reverse pointer-events-none absolute inset-[10%] rounded-full border border-[#a855f7]/35 shadow-[0_0_24px_rgba(168,85,247,0.2)]"
          />
          {/* Subtle shadow monarch backdrop silhouette */}
          <img
            src={SITE_CONFIG.portrait}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full scale-[1.07] object-contain opacity-30 blur-[10px] brightness-0 invert-[0.18] sepia saturate-[600%] hue-rotate-[225deg]"
          />
        </>
      )}

      {/* True WebGL 3D Depth-Displaced Portrait Canvas */}
      <div className="relative z-10 h-full w-full">
        {canWebGL ? (
          <ErrorBoundary fallback={fallbackPortrait}>
            <Canvas
              dpr={[1, 2]}
              camera={{ position: [0, 0, 3.85], fov: 44 }}
              gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
            >
              <DepthPortraitMesh
                pointerRef={pointerRef}
                compact={compact}
                revealProgress={revealProgress}
                rimIntensity={rimIntensity}
                reducedMotion={reducedMotion}
              />
            </Canvas>
          </ErrorBoundary>
        ) : (
          fallbackPortrait
        )}
      </div>
    </div>
  );
}
