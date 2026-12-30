import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SITE_CONFIG } from '../data/portfolio';
import { ErrorBoundary } from './ErrorBoundary';

interface NeonHunter3DProps {
  className?: string;
  compact?: boolean;
  /** Entrance reveal progress (0..1) for the Hunter Awakening Intro */
  revealProgress?: number;
  /** Subtle ambient glow framing */
  showFrame?: boolean;
}

// Exact measured UV coordinates for Neon_Hunter_Profile_Avatar.png (1291 x 1218)
// Shadow Monarch Left Eye: (0.716, 0.736) | Right Eye: (0.842, 0.753)
// Purple Chest Crest: (0.652, 0.222) | Portal Center: (0.485, 0.38)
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
    // Physical 3D sculpted relief: face/nose/hood pop forward relative to portal & shadow monarch
    pos.z += (d - 0.14) * uRelief;

    // Subtle living torso breathing
    float breath = sin(uTime * 1.5) * 0.011 * smoothstep(0.55, 0.05, uv.y) * smoothstep(0.08, 0.45, d);
    pos.y += breath;

    // Gentle parallax bias on head vs shoulders while keeping baked HUD corners anchored
    float headMask = smoothstep(0.32, 0.62, uv.y) * smoothstep(0.18, 0.55, d);
    pos.x += uPointer.x * headMask * 0.068;
    pos.y += uPointer.y * headMask * 0.036;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uColor;
  uniform sampler2D uDepth;
  uniform vec2 uPointer;
  uniform float uParallax;
  uniform float uTime;
  uniform float uReveal;
  varying vec2 vUv;
  varying float vDepth;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  void main() {
    // 3-step iterative depth parallax for convincing 3D head/coat/portal separation
    vec2 uvCur = vUv;
    float dCur = texture2D(uDepth, uvCur).r;
    for (int i = 0; i < 3; i++) {
      uvCur = clamp(vUv - uPointer * (dCur - 0.28) * uParallax, 0.002, 0.998);
      dCur = texture2D(uDepth, uvCur).r;
    }

    vec3 col = texture2D(uColor, uvCur).rgb;

    // Estimate 3D surface normals from depth gradients for cinematic cursor-reactive lighting
    float eps = 0.0052;
    float dL = texture2D(uDepth, clamp(uvCur - vec2(eps, 0.0), 0.0, 1.0)).r;
    float dR = texture2D(uDepth, clamp(uvCur + vec2(eps, 0.0), 0.0, 1.0)).r;
    float dD = texture2D(uDepth, clamp(uvCur - vec2(0.0, eps), 0.0, 1.0)).r;
    float dU = texture2D(uDepth, clamp(uvCur + vec2(0.0, eps), 0.0, 1.0)).r;
    vec3 normal = normalize(vec3((dL - dR) * 4.2, (dD - dU) * 4.2, 1.0));

    // Dual interactive cinematic rim lights (neon cyan left + shadow violet right)
    vec3 viewDir = vec3(0.0, 0.0, 1.0);
    vec3 lightCyan = normalize(vec3(-0.8 + uPointer.x * 0.75, 0.35 + uPointer.y * 0.45, 0.58));
    vec3 lightViolet = normalize(vec3(0.8 + uPointer.x * 0.65, 0.28 - uPointer.y * 0.45, 0.55));
    float ndotv = max(0.0, dot(normal, viewDir));
    float fresnel = pow(1.0 - ndotv, 1.85);

    vec3 cCyan = vec3(0.0, 0.784, 1.0);     // #00C8FF
    vec3 cViolet = vec3(0.659, 0.333, 0.969); // #A855F7
    vec3 cPurple = vec3(0.475, 0.180, 1.0); // #792EFF

    float subjectMask = smoothstep(0.16, 0.50, dCur);
    float specCyan = max(0.0, dot(normal, lightCyan)) * fresnel * subjectMask;
    float specViolet = max(0.0, dot(normal, lightViolet)) * fresnel * subjectMask;
    col += cCyan * specCyan * 0.55 + cViolet * specViolet * 0.62;

    // 1. Live pulsing violet Shadow Monarch eyes (exact measured UVs!)
    float eyePulse = 0.58 + 0.42 * sin(uTime * 2.8) + 0.18 * sin(uTime * 7.3);
    float eyeL = exp(-dot((uvCur - vec2(0.716, 0.736)) * vec2(22.0, 34.0), (uvCur - vec2(0.716, 0.736)) * vec2(22.0, 34.0)));
    float eyeR = exp(-dot((uvCur - vec2(0.842, 0.753)) * vec2(22.0, 34.0), (uvCur - vec2(0.842, 0.753)) * vec2(22.0, 34.0)));
    col += mix(cViolet, vec3(0.95, 0.90, 1.0), 0.45) * (eyeL + eyeR) * eyePulse * 0.85;

    // 2. Breathing purple chest crest glow
    float crestPulse = 0.5 + 0.5 * sin(uTime * 2.1);
    vec2 crestDelta = (uvCur - vec2(0.652, 0.222)) * vec2(15.0, 15.0);
    float crestGlow = exp(-dot(crestDelta, crestDelta));
    col += mix(cPurple, cViolet, 0.5) * crestGlow * (0.28 + 0.30 * crestPulse);

    // 3. Swirling energy shimmer traveling along the glowing circular portal ring behind Harsh
    vec2 pVec = (uvCur - vec2(0.485, 0.38)) * vec2(1.06, 1.0);
    float pDist = length(pVec);
    float pAng = atan(pVec.y, pVec.x);
    float ringBand = exp(-pow((pDist - 0.275) / 0.032, 2.0));
    float swirlWave = 0.5 + 0.5 * sin(pAng * 3.0 - uTime * 2.0);
    float bgOnly = 1.0 - smoothstep(0.32, 0.54, dCur);
    col += mix(cCyan, cViolet, swirlWave) * ringBand * swirlWave * bgOnly * 0.42;

    // 4. Subtle moving specular light sweep across the whole holographic surface
    float sweepCoord = uvCur.x * 0.7 + uvCur.y * 0.35 - uPointer.x * 0.18 - sin(uTime * 0.45) * 0.65 - 0.45;
    float sheen = exp(-sweepCoord * sweepCoord * 48.0) * 0.11;
    col += mix(cCyan, cViolet, uvCur.x) * sheen;

    // 5. Subtle cinema film micro-grain (removes plastic flat look)
    float grain = (hash(vUv * 540.0 + fract(uTime * 0.3)) - 0.5) * 0.022;
    col += grain;

    // 6. Soft dark-fantasy edge vignette so frame melts seamlessly into #03040B
    vec2 edge = abs(vUv - 0.5) * 2.0;
    float roundedEdge = max(edge.x, edge.y);
    float vignette = 1.0 - smoothstep(0.84, 1.02, roundedEdge);
    float alpha = vignette * smoothstep(0.0, 0.9, uReveal);

    // Awakening energy scan bar during entrance
    float scanLine = smoothstep(0.045, 0.0, abs(vUv.y - (1.0 - uReveal))) * step(uReveal, 0.99);
    col += cCyan * scanLine * 1.2;

    gl_FragColor = vec4(col, alpha);
  }
`;

const EMBER_VERT = /* glsl */ `
  attribute vec3 aColor;
  attribute float aSeed;
  uniform float uTime;
  uniform vec2 uPointer;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;
    vec3 pos = position;
    pos.y = mod(pos.y + uTime * (0.18 + aSeed * 0.25) + 1.8, 3.6) - 1.8;
    pos.x += sin(uTime * (0.7 + aSeed * 0.8) + aSeed * 18.0) * 0.12 + uPointer.x * (0.22 + aSeed * 0.25);
    pos.y += uPointer.y * (0.12 + aSeed * 0.16);
    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = clamp((14.0 + aSeed * 18.0) / max(1.0, -mvPos.z), 1.5, 11.0);
    vAlpha = (0.35 + 0.5 * sin(uTime * 2.6 + aSeed * 14.0)) * smoothstep(1.8, 1.1, abs(pos.y));
  }
`;

const EMBER_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float g = pow(1.0 - d * 2.0, 2.2);
    gl_FragColor = vec4(vColor, g * vAlpha);
  }
`;

function NeonHunterMesh({
  pointerRef,
  compact,
  revealProgress,
  reducedMotion,
}: {
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  compact: boolean;
  revealProgress: number;
  reducedMotion: boolean;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const emberMatRef = useRef<THREE.ShaderMaterial>(null);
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

    loader.load(SITE_CONFIG.hunterAvatarHQ, (t) => {
      loadedColor = t;
      if (!active) return t.dispose();
      tryFinish();
    });
    loader.load(SITE_CONFIG.hunterAvatarDepth, (t) => {
      loadedDepth = t;
      if (!active) return t.dispose();
      tryFinish();
    });

    return () => {
      active = false;
      loadedColor?.dispose();
      loadedDepth?.dispose();
    };
  }, []);

  // Exact aspect ratio of Neon_Hunter_Profile_Avatar.png (1291 / 1218 = 1.06)
  const segX = compact ? 64 : 112;
  const segY = compact ? 60 : 104;
  const geometry = useMemo(() => new THREE.PlaneGeometry(3.48, 3.28, segX, segY), [segX, segY]);

  const material = useMemo(() => {
    if (!textures) return null;
    return new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
      uniforms: {
        uColor: { value: textures.color },
        uDepth: { value: textures.depth },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uRelief: { value: compact ? 0.34 : 0.44 },
        uParallax: { value: compact ? 0.028 : 0.042 },
        uTime: { value: 0 },
        uReveal: { value: revealProgress },
      },
    });
  }, [textures, compact]);

  // Foreground floating mana embers sitting in front of Harsh for true 3D depth occlusion
  const emberGeom = useMemo(() => {
    const count = compact ? 28 : 54;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    const palette = [
      new THREE.Color('#00c8ff'),
      new THREE.Color('#246bff'),
      new THREE.Color('#a855f7'),
    ];
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 3.5;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 3.4;
      pos[i * 3 + 2] = 0.25 + Math.random() * 0.65;
      const c = palette[i % palette.length];
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
      seed[i] = Math.random();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    return g;
  }, [compact]);

  const emberUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
    }),
    []
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
      emberGeom.dispose();
    };
  }, [geometry, emberGeom]);

  useEffect(() => {
    return () => {
      material?.dispose();
    };
  }, [material]);

  useFrame((state) => {
    if (!material || !meshRef.current) return;
    const t = state.clock.elapsedTime;

    let targetX = pointerRef.current.x;
    let targetY = pointerRef.current.y;
    if (!reducedMotion && Math.abs(targetX) < 0.01 && Math.abs(targetY) < 0.01) {
      targetX = Math.sin(t * 0.48) * 0.14;
      targetY = Math.cos(t * 0.36) * 0.08;
    }

    const lerpK = reducedMotion ? 0.25 : 0.072;
    currentPtr.current.x += (targetX - currentPtr.current.x) * lerpK;
    currentPtr.current.y += (targetY - currentPtr.current.y) * lerpK;

    material.uniforms.uPointer.value.copy(currentPtr.current);
    material.uniforms.uTime.value = reducedMotion ? 0 : t;
    material.uniforms.uReveal.value = revealProgress;

    if (emberMatRef.current) {
      emberMatRef.current.uniforms.uTime.value = reducedMotion ? 0 : t;
      emberMatRef.current.uniforms.uPointer.value.copy(currentPtr.current);
    }

    meshRef.current.rotation.y = currentPtr.current.x * 0.18;
    meshRef.current.rotation.x = -currentPtr.current.y * 0.12;
  });

  if (!material) return null;

  return (
    <group>
      <mesh ref={meshRef} geometry={geometry} material={material} />
      {!reducedMotion && (
        <points geometry={emberGeom}>
          <shaderMaterial
            ref={emberMatRef}
            vertexShader={EMBER_VERT}
            fragmentShader={EMBER_FRAG}
            uniforms={emberUniforms}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </points>
      )}
    </group>
  );
}

export function NeonHunter3D({
  className = '',
  compact = false,
  revealProgress = 1,
  showFrame = true,
}: NeonHunter3DProps) {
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

  useEffect(() => {
    const onWinMove = (e: PointerEvent) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / Math.max(window.innerWidth * 0.44, rect.width);
      const dy = -(e.clientY - cy) / Math.max(window.innerHeight * 0.46, rect.height);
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

  const fallback = (
    <img
      src={SITE_CONFIG.hunterAvatarHQ}
      alt="Harsh Rakesh Jadhav — S-Rank Shadow Monarch Hunter Profile"
      className="h-full w-full rounded-2xl object-cover shadow-[0_0_38px_rgba(36,107,255,0.35)]"
      draggable={false}
    />
  );

  return (
    <div
      ref={containerRef}
      onPointerMove={handleTouchMove}
      onPointerLeave={resetCenter}
      className={`relative aspect-[1291/1218] w-full select-none ${
        showFrame
          ? 'overflow-hidden rounded-2xl border border-[#00c8ff]/35 bg-[#03040b] shadow-[0_0_48px_rgba(36,107,255,0.32),0_0_72px_rgba(121,46,255,0.22)]'
          : ''
      } ${className}`}
      aria-label="Interactive 3D Realistic Neon Hunter Avatar of Harsh Jadhav"
    >
      {/* Subtle outer energy glow border */}
      {showFrame && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 rounded-2xl ring-1 ring-inset ring-[#a855f7]/30"
        />
      )}

      <div className="relative z-10 h-full w-full">
        {canWebGL ? (
          <ErrorBoundary fallback={fallback}>
            <Canvas
              dpr={[1, 2]}
              camera={{ position: [0, 0, 4.1], fov: 44 }}
              gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
            >
              <NeonHunterMesh
                pointerRef={pointerRef}
                compact={compact}
                revealProgress={revealProgress}
                reducedMotion={reducedMotion}
              />
            </Canvas>
          </ErrorBoundary>
        ) : (
          fallback
        )}
      </div>
    </div>
  );
}
