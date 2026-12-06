'use client';

import { Suspense, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import { CatCoin } from './Models';
import Lighting from './Lighting';
import { LEVELS, levelProgress, live, useCakeScroll } from '@/lib/cakeScroll';

/* ------------------------------------------------------------------ */
/* Cake definition                                                     */
/* ------------------------------------------------------------------ */

type Deco = 'dollops' | 'coins' | 'berries' | 'sprinkles';
interface Tier {
  r: number;
  h: number;
  body: string;
  top: string;
  drip: string;
  deco: Deco;
}

const TIERS: Tier[] = [
  { r: 3.0, h: 1.2, body: '#4a1d0c', top: '#2d1006', drip: '#2d1006', deco: 'dollops' },
  { r: 2.4, h: 1.05, body: '#c2721f', top: '#f5c26b', drip: '#e9a94a', deco: 'coins' },
  { r: 1.85, h: 0.95, body: '#f472b6', top: '#fff1f7', drip: '#ffffff', deco: 'berries' },
  { r: 1.35, h: 0.85, body: '#fcd34d', top: '#fffbeb', drip: '#fef3c7', deco: 'sprinkles' },
];
const FROST = 0.12;
/** y of the bottom of each tier (plate top is y=0) */
const BASES = TIERS.reduce<number[]>((acc, t, i) => [...acc, i === 0 ? 0 : acc[i - 1] + TIERS[i - 1].h + FROST], []);
const TOP_Y = BASES[3] + TIERS[3].h + FROST;

const bounceOut = gsap.parseEase('bounce.out');
const backOut = gsap.parseEase('back.out(2.2)');
const easeOut = gsap.parseEase('power2.out');
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ------------------------------------------------------------------ */
/* Stand                                                               */
/* ------------------------------------------------------------------ */

function CakeStand() {
  const shadow = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const ctx = c.getContext('2d')!;
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(0,0,0,0.65)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }, []);

  return (
    <group>
      {/* plate */}
      <mesh position={[0, -0.08, 0]}>
        <cylinderGeometry args={[3.8, 3.6, 0.16, 64]} />
        <meshStandardMaterial color="#fafaf9" roughness={0.25} metalness={0.05} />
      </mesh>
      <mesh position={[0, -0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[3.8, 0.07, 12, 72]} />
        <meshStandardMaterial color="#facc15" metalness={0.8} roughness={0.25} />
      </mesh>
      {/* stem + foot */}
      <mesh position={[0, -1.0, 0]}>
        <cylinderGeometry args={[0.45, 0.75, 1.7, 32]} />
        <meshStandardMaterial color="#fafaf9" roughness={0.25} />
      </mesh>
      <mesh position={[0, -1.9, 0]}>
        <cylinderGeometry args={[1.9, 2.2, 0.2, 48]} />
        <meshStandardMaterial color="#fafaf9" roughness={0.25} />
      </mesh>
      <mesh position={[0, -1.79, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.9, 0.05, 10, 48]} />
        <meshStandardMaterial color="#facc15" metalness={0.8} roughness={0.25} />
      </mesh>
      <mesh position={[0, -2.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[10, 10]} />
        <meshBasicMaterial map={shadow} transparent depthWrite={false} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Tier                                                                */
/* ------------------------------------------------------------------ */

interface TierRefs {
  drop: (g: THREE.Group | null) => void;
  drips: (g: THREE.Group | null) => void;
  deco: (g: THREE.Group | null) => void;
}

function Sprinkles({ radius, seed }: { radius: number; seed: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const count = 90;
  useLayoutEffect(() => {
    const rand = mulberry32(seed);
    const d = new THREE.Object3D();
    const c = new THREE.Color();
    const cols = ['#f472b6', '#22d3ee', '#a3e635', '#facc15', '#fb923c', '#a78bfa'];
    for (let i = 0; i < count; i++) {
      const a = rand() * Math.PI * 2;
      const rr = Math.sqrt(rand()) * radius;
      d.position.set(Math.cos(a) * rr, 0.03, Math.sin(a) * rr);
      d.rotation.set(Math.PI / 2, 0, rand() * Math.PI);
      d.updateMatrix();
      ref.current!.setMatrixAt(i, d.matrix);
      ref.current!.setColorAt(i, c.set(cols[i % cols.length]));
    }
    ref.current!.instanceMatrix.needsUpdate = true;
    if (ref.current!.instanceColor) ref.current!.instanceColor.needsUpdate = true;
  }, [radius, seed]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]}>
      <capsuleGeometry args={[0.03, 0.12, 2, 6]} />
      <meshStandardMaterial roughness={0.4} />
    </instancedMesh>
  );
}

function Decorations({ tier, index }: { tier: Tier; index: number }) {
  const ring = (n: number, radius: number) =>
    Array.from({ length: n }, (_, k) => {
      const a = (k / n) * Math.PI * 2;
      return { a, x: Math.cos(a) * radius, z: Math.sin(a) * radius };
    });

  switch (tier.deco) {
    case 'dollops':
      return (
        <>
          {ring(12, tier.r * 0.82).map(({ x, z }, k) => (
            <group key={k} position={[x, 0, z]}>
              <mesh scale={[1, 0.75, 1]}>
                <sphereGeometry args={[0.24, 16, 16]} />
                <meshStandardMaterial color="#3b1408" roughness={0.35} />
              </mesh>
              {k % 2 === 0 && (
                <mesh position={[0, 0.24, 0]}>
                  <sphereGeometry args={[0.13, 16, 16]} />
                  <meshStandardMaterial color="#dc2626" roughness={0.15} />
                </mesh>
              )}
            </group>
          ))}
        </>
      );
    case 'coins':
      return (
        <>
          {ring(8, tier.r * 0.74).map(({ a, x, z }, k) => (
            <group key={k} position={[x, 0.26, z]} rotation={[0, -a, 0]}>
              <mesh rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.26, 0.26, 0.06, 28]} />
                <meshStandardMaterial color="#fbbf24" metalness={0.85} roughness={0.2} />
              </mesh>
            </group>
          ))}
        </>
      );
    case 'berries':
      return (
        <>
          {ring(9, tier.r * 0.72).map(({ x, z }, k) => (
            <group key={k} position={[x, 0.2, z]} rotation={[0, k, 0.15]}>
              <mesh scale={[1, 1.25, 1]}>
                <sphereGeometry args={[0.19, 16, 16]} />
                <meshStandardMaterial color="#e11d48" roughness={0.3} />
              </mesh>
              <mesh position={[0, 0.22, 0]}>
                <coneGeometry args={[0.13, 0.12, 6]} />
                <meshStandardMaterial color="#16a34a" />
              </mesh>
            </group>
          ))}
        </>
      );
    case 'sprinkles':
      return <Sprinkles radius={tier.r * 0.92} seed={index + 11} />;
  }
}

function CakeTier({ tier, index, refs }: { tier: Tier; index: number; refs: TierRefs }) {
  const drips = useMemo(() => {
    const rand = mulberry32(index * 97 + 3);
    const n = Math.round(tier.r * 9);
    return Array.from({ length: n }, (_, k) => {
      const a = (k / n) * Math.PI * 2 + (rand() - 0.5) * 0.25;
      const len = 0.15 + rand() * tier.h * 0.6;
      return { a, len };
    });
  }, [tier, index]);

  return (
    <group position={[0, BASES[index], 0]}>
      <group ref={refs.drop} visible={false}>
        {/* sponge */}
        <mesh position={[0, tier.h / 2, 0]}>
          <cylinderGeometry args={[tier.r, tier.r, tier.h, 64]} />
          <meshStandardMaterial color={tier.body} roughness={0.7} />
        </mesh>
        {/* frosting top + rounded rim */}
        <mesh position={[0, tier.h + FROST / 2 - 0.02, 0]}>
          <cylinderGeometry args={[tier.r + 0.04, tier.r + 0.04, FROST, 64]} />
          <meshStandardMaterial color={tier.top} roughness={0.3} />
        </mesh>
        <mesh position={[0, tier.h, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[tier.r + 0.02, 0.11, 12, 72]} />
          <meshStandardMaterial color={tier.drip} roughness={0.3} />
        </mesh>
        {/* drips grow down from the rim */}
        <group ref={refs.drips} position={[0, tier.h, 0]} scale={[1, 0.0001, 1]}>
          {drips.map(({ a, len }, k) => (
            <mesh key={k} position={[Math.cos(a) * (tier.r + 0.04), -len / 2, Math.sin(a) * (tier.r + 0.04)]}>
              <capsuleGeometry args={[0.1, len, 4, 8]} />
              <meshStandardMaterial color={tier.drip} roughness={0.3} />
            </mesh>
          ))}
        </group>
        {/* toppings pop on */}
        <group ref={refs.deco} position={[0, tier.h + FROST - 0.02, 0]} scale={0.0001}>
          <Decorations tier={tier} index={index} />
        </group>
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Topper                                                              */
/* ------------------------------------------------------------------ */

function Topper({ rootRef, coinRef, flamesRef, sparkRef }: {
  rootRef: React.RefObject<THREE.Group | null>;
  coinRef: React.RefObject<THREE.Group | null>;
  flamesRef: React.RefObject<(THREE.Mesh | null)[]>;
  sparkRef: React.RefObject<THREE.Group | null>;
}) {
  const candles = [0, 1, 2, 3, 4].map((k) => {
    const a = (k / 5) * Math.PI * 2 + 0.3;
    return { x: Math.cos(a) * 1.0, z: Math.sin(a) * 1.0 };
  });
  return (
    <group position={[0, TOP_Y, 0]}>
      <group ref={rootRef} scale={0.0001} visible={false}>
        <CatCoin ref={coinRef} position={[0, 1.05, 0]} scale={0.75} />
        <mesh position={[0.55, 0.2, 0.55]}>
          <sphereGeometry args={[0.24, 20, 20]} />
          <meshStandardMaterial color="#dc2626" roughness={0.12} />
        </mesh>
        <mesh position={[0.6, 0.55, 0.5]} rotation={[0, 0, -0.4]}>
          <cylinderGeometry args={[0.02, 0.02, 0.45, 6]} />
          <meshStandardMaterial color="#166534" />
        </mesh>
        {candles.map(({ x, z }, k) => (
          <group key={k} position={[x, 0, z]}>
            <mesh position={[0, 0.35, 0]}>
              <cylinderGeometry args={[0.07, 0.07, 0.7, 12]} />
              <meshStandardMaterial color={k % 2 ? '#fbcfe8' : '#bae6fd'} roughness={0.4} />
            </mesh>
            <mesh
              ref={(m) => {
                flamesRef.current[k] = m;
              }}
              position={[0, 0.82, 0]}
              scale={[1, 1.7, 1]}
            >
              <sphereGeometry args={[0.08, 12, 12]} />
              <meshStandardMaterial color="#fde68a" emissive="#f97316" emissiveIntensity={3} toneMapped={false} />
            </mesh>
          </group>
        ))}
        <group ref={sparkRef} visible={false}>
          <Sparkles position={[0, 1.2, 0]} count={50} scale={[3.5, 2.5, 3.5]} size={5} speed={0.6} color="#fde68a" />
        </group>
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Scene                                                               */
/* ------------------------------------------------------------------ */

function Scene() {
  const { camera, size } = useThree();
  const mobile = size.width < 768;

  const drops = useRef<(THREE.Group | null)[]>([]);
  const drips = useRef<(THREE.Group | null)[]>([]);
  const decos = useRef<(THREE.Group | null)[]>([]);
  const topper = useRef<THREE.Group>(null);
  const coin = useRef<THREE.Group>(null);
  const flames = useRef<(THREE.Mesh | null)[]>([]);
  const spark = useRef<THREE.Group>(null);

  const pSmooth = useRef(live.progress);
  // Orbit-camera state, smoothed per component (not in a straight line) so the camera
  // always swings around the cake instead of cutting through it on big scroll jumps.
  const orbit = useRef({ angle: 0.5, dist: 12, lookY: 0.2, px: 0, py: 0 });
  const proj = useMemo(() => ({ v: new THREE.Vector3(), right: new THREE.Vector3() }), []);

  // Mobile: lift the cake into the upper part of the screen, above the slice coming out of it.
  useLayoutEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    if (mobile) cam.setViewOffset(size.width, size.height, 0, size.height * 0.06, size.width, size.height);
    else cam.clearViewOffset();
    cam.updateProjectionMatrix();
  }, [camera, size.width, size.height, mobile]);

  const tierRefs = useMemo(
    () =>
      TIERS.map((_, i) => ({
        drop: (g: THREE.Group | null) => void (drops.current[i] = g),
        drips: (g: THREE.Group | null) => void (drips.current[i] = g),
        deco: (g: THREE.Group | null) => void (decos.current[i] = g),
      })),
    []
  );

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const t = state.clock.elapsedTime;
    pSmooth.current = THREE.MathUtils.lerp(pSmooth.current, live.progress, 1 - Math.exp(-dt * 8));
    const p = pSmooth.current;
    const ranges = useCakeScroll.getState().ranges;

    // --- tiers ---
    let builtHeight = 0;
    TIERS.forEach((tier, i) => {
      const r = levelProgress(i, p, ranges);
      const drop = drops.current[i];
      if (drop) {
        const a = clamp01(r / 0.6);
        drop.visible = r > 0.001;
        drop.position.y = (1 - bounceOut(a)) * 7;
        drop.rotation.y = (1 - easeOut(a)) * 1.6;
      }
      const d = clamp01((r - 0.5) / 0.3);
      const dg = drips.current[i];
      if (dg) {
        dg.visible = d > 0;
        dg.scale.y = Math.max(0.0001, easeOut(d));
      }
      const e = clamp01((r - 0.72) / 0.28);
      const deco = decos.current[i];
      if (deco) {
        deco.visible = e > 0;
        deco.scale.setScalar(Math.max(0.0001, backOut(e)));
      }
      builtHeight += (tier.h + FROST) * easeOut(clamp01(r / 0.6));
    });

    // --- topper (last level) ---
    const rt = levelProgress(LEVELS.length - 1, p, ranges);
    if (topper.current) {
      topper.current.visible = rt > 0.001;
      const s = backOut(clamp01(rt / 0.6));
      topper.current.scale.setScalar(Math.max(0.0001, s));
      topper.current.position.y = (1 - s) * -0.6;
    }
    if (coin.current) coin.current.rotation.y += dt * 1.4;
    const lit = rt > 0.7;
    flames.current.forEach((f, k) => {
      if (!f) return;
      f.visible = lit;
      const flick = 1 + Math.sin(t * 18 + k * 2) * 0.12 + Math.sin(t * 31 + k) * 0.06;
      f.scale.set(flick, 1.7 * flick, flick);
    });
    if (spark.current) spark.current.visible = rt > 0.9;
    builtHeight += 1.8 * clamp01(rt);

    // --- camera: rises with the cake and slowly circles it ---
    const o = orbit.current;
    const k = 1 - Math.exp(-dt * 4);
    o.lookY += (0.2 + builtHeight * 0.5 - o.lookY) * k;
    // keep the bottom tier a steady on-screen width: the page's centre spine on desktop
    // (slices either side), the upper part of the screen on mobile (slices below it)
    const target = mobile ? size.width * 0.6 : THREE.MathUtils.clamp(size.width * 0.19, 230, 340);
    const base = (2 * TIERS[0].r * size.height) / (2 * Math.tan(THREE.MathUtils.degToRad(21)) * target);
    o.dist += (base + builtHeight * 0.9 - o.dist) * k;
    o.angle += (0.5 + p * Math.PI * 1.6 + t * 0.03 - o.angle) * k;
    o.px += (live.pointerX - o.px) * k;
    o.py += (live.pointerY - o.py) * k;
    const angle = o.angle + o.px * 0.3;
    camera.position.set(Math.sin(angle) * o.dist, o.lookY + o.dist * 0.23 - o.py * 0.6, Math.cos(angle) * o.dist);
    camera.lookAt(0, o.lookY, 0);
    camera.updateMatrixWorld();

    // --- publish where each level is on screen, so its section can emerge from it ---
    proj.right.setFromMatrixColumn(camera.matrixWorld, 0);
    const toScreen = (i: number, y: number, r: number) => {
      proj.v.set(0, y, 0).project(camera);
      const x = ((proj.v.x + 1) / 2) * size.width;
      const sy = ((1 - proj.v.y) / 2) * size.height;
      proj.v.set(0, y, 0).addScaledVector(proj.right, r).project(camera);
      const rx = Math.abs(((proj.v.x + 1) / 2) * size.width - x);
      const slot = live.tierScreen[i] ?? (live.tierScreen[i] = { x, y: sy, rx });
      slot.x = x;
      slot.y = sy;
      slot.rx = rx;
    };
    TIERS.forEach((tier, i) => {
      const dy = drops.current[i]?.position.y ?? 0;
      toScreen(i, BASES[i] + dy + tier.h / 2, tier.r);
    });
    toScreen(TIERS.length, TOP_Y + 0.9 + (topper.current?.position.y ?? 0), 0.7);
  });

  return (
    <>
      <CakeStand />
      {TIERS.map((tier, i) => (
        <CakeTier key={i} tier={tier} index={i} refs={tierRefs[i]} />
      ))}
      <Topper rootRef={topper} coinRef={coin} flamesRef={flames} sparkRef={spark} />
      <Sparkles count={mobile ? 60 : 120} scale={[18, 14, 18]} position={[0, 3, 0]} size={3} speed={0.25} color="#facc15" />
    </>
  );
}

export default function CakeStage() {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [5, 3.5, 9], fov: 42, near: 0.1, far: 100 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      style={{ pointerEvents: 'none' }}
    >
      <color attach="background" args={['#1a0806']} />
      <spotLight position={[3, 16, 8]} angle={0.45} penumbra={0.9} intensity={2.5} decay={0} color="#fff3d6" />
      <Suspense fallback={null}>
        <Lighting />
        <Scene />
      </Suspense>
    </Canvas>
  );
}
