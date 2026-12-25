import { Environment, Lightformer } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { lens } from '../lens';

const { damp, lerp, smoothstep } = THREE.MathUtils;
const TAU = Math.PI * 2, BLADES = 9;

/** Barrel outline, drawn as [radius, depth] and spun around the lens axis. */
const profile = (pts: [number, number][]) => new THREE.LatheGeometry(pts.map(([r, z]) => new THREE.Vector2(r, z)), 128).rotateX(Math.PI / 2);

function useEngraving() {
  return useMemo(() => {
    const s = 2048, c = document.createElement('canvas'); c.width = c.height = s;
    const g = c.getContext('2d')!;
    g.translate(s / 2, s / 2); g.fillStyle = '#e8e5de'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 62px "Host Grotesk Variable", sans-serif';
    const write = (text: string, mid: number) => { const step = 0.052, a0 = mid - ((text.length - 1) * step) / 2; [...text].forEach((ch, i) => { g.save(); g.rotate(a0 + i * step); g.fillText(ch, 0, -s * 0.455); g.restore(); }); };
    write('SIDDHARTH SONI  1:1.4  50mm', 0); write('JHANSI  –  BENGALURU', Math.PI);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  }, []);
}
function useGlow(stops: [number, string][]) {
  return useMemo(() => {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d')!, r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    stops.forEach(([o, k]) => r.addColorStop(o, k)); g.fillStyle = r; g.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, []);
}

function Lens({ calm }: { calm: boolean }) {
  const all = useRef<THREE.Group>(null), focus = useRef<THREE.Group>(null), blades = useRef<(THREE.Group | null)[]>([]), ghosts = useRef<THREE.Group>(null);
  const s = useRef({ open: 0.05, blink: 0, next: 4, t: 0 });
  const { viewport } = useThree();
  const engraving = useEngraving();
  const violet = useGlow([[0, '#8a5cff'], [0.45, '#4a1fa0'], [1, '#00000000']]);
  const amber = useGlow([[0, '#ffb46b'], [0.4, '#b8401c'], [1, '#00000000']]);
  const teal = useGlow([[0, '#7dfff0'], [0.4, '#0d6f78'], [1, '#00000000']]);
  const deep = useGlow([[0, '#321a3c'], [0.5, '#140c1c'], [1, '#050506']]);

  const geo = useMemo(() => {
    const blade = new THREE.Shape(); blade.moveTo(0, -0.62); blade.quadraticCurveTo(0.03, 0, 0, 0.95); blade.lineTo(0.5, 0.85); blade.lineTo(0.86, 0.3); blade.lineTo(0.86, -0.3); blade.lineTo(0.5, -0.62); blade.closePath();
    return {
      barrel: profile([[1.34, -2.4], [1.5, -2.3], [1.5, -1.5], [1.62, -1.42], [1.62, -0.42], [1.55, -0.36], [1.55, -0.16], [1.68, -0.08], [1.68, 0.2], [1.64, 0.26], [1.5, 0.27]]),
      hood: profile([[1.5, 0.27], [1.47, 0.12], [1.4, 0.1]]),
      steps: profile([[1.18, 0.08], [1.16, -0.04], [1.08, -0.05], [1.07, -0.18], [0.99, -0.19], [0.98, -0.33], [0.9, -0.34], [0.89, -0.5], [0.8, -0.51]]),
      blade: new THREE.ShapeGeometry(blade),
      dome: new THREE.SphereGeometry(2.3, 96, 48, 0, TAU, 0, Math.asin(1.17 / 2.3)).rotateX(Math.PI / 2).translate(0, 0, -1.84),
      inner: new THREE.SphereGeometry(1.7, 64, 32, 0, TAU, 0, Math.asin(0.82 / 1.7)).rotateX(Math.PI / 2).translate(0, 0, -1.92),
    };
  }, []);
  const ribs = useMemo(() => { const n = 96, m = new THREE.InstancedMesh(new THREE.BoxGeometry(0.052, 0.07, 0.78), new THREE.MeshStandardMaterial({ color: '#161617', roughness: 0.62, metalness: 0.3 }), n), o = new THREE.Object3D();
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU; o.position.set(Math.cos(a) * 1.63, Math.sin(a) * 1.63, -0.92); o.rotation.z = a + Math.PI / 2; o.updateMatrix(); m.setMatrixAt(i, o.matrix); } return m; }, []);

  useFrame((_, dt) => {
    const g = all.current, v = s.current; if (!g) return;
    const d = Math.min(dt, 0.05); v.t += d;
    const narrow = viewport.width < 4.6, end = lens.contact > 0.02 && lens.hero > 2, zoom = end || calm ? 0 : smoothstep(lens.hero, 0, 1.05), idle = calm ? 0 : 1;
    // Blink now and then, and whenever someone presses the shutter.
    if (lens.shutter) { v.blink = 1; lens.shutter = 0; }
    if (!calm && v.t > v.next) { v.blink = 1; v.next = v.t + 5 + Math.random() * 5; }
    v.blink = Math.max(0, v.blink - d * 3.2);
    const near = Math.max(0, 1 - Math.hypot(lens.x, lens.y) * 0.9);
    v.open = damp(v.open, lerp(0.34 + near * 0.2 + Math.sin(v.t * 0.7) * 0.03 * idle, 0.84, zoom), 5, d);
    const open = v.open * (1 - Math.sin(Math.min(1, v.blink) * Math.PI) * 0.97);
    blades.current.forEach((b) => { if (b) { b.position.x = open * 0.92 + 0.004; b.rotation.z = 0.32 - open * 0.5; } });

    const scale = narrow ? 0.68 : 0.92;
    g.scale.setScalar(damp(g.scale.x, scale, 6, d));
    g.position.x = damp(g.position.x, end ? (narrow ? 0.1 : viewport.width * 0.2) : 0, 7, d);
    g.position.y = damp(g.position.y, end ? viewport.height * 0.17 : narrow ? 0.05 : -0.04, 7, d);
    g.position.z = damp(g.position.z, zoom * 5.1, 9, d);
    const look = (1 - zoom) * idle, px = lens.x - (end ? 0.4 : 0), py = lens.y - (end ? 0.35 : 0);
    g.rotation.y = damp(g.rotation.y, (px * 0.62 + Math.sin(v.t * 0.5) * 0.06) * look + (1 - zoom) * 0.16 * (1 - idle), 4.5, d);
    g.rotation.x = damp(g.rotation.x, (-py * 0.45 + Math.cos(v.t * 0.43) * 0.05) * look, 4.5, d);
    if (focus.current) focus.current.rotation.z = damp(focus.current.rotation.z, lens.x * 0.7 + zoom * 2.4, 3, d);
    if (ghosts.current) { ghosts.current.children.forEach((c, i) => { const k = [0.5, -0.42, 0.24, -0.2][i]; c.position.x = [-0.34, 0.36, 0.2, -0.1][i] - g.rotation.y * k * 1.6; c.position.y = [0.36, -0.3, 0.12, -0.46][i] + g.rotation.x * k * 1.6; }); }
  });

  const metal = <meshStandardMaterial color="#3a3a3f" metalness={0.85} roughness={0.38} side={THREE.DoubleSide} />;
  const add = { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false } as const;
  return (
    <group ref={all} position={[0, 0, -3]}>
      <mesh geometry={geo.barrel}>{metal}</mesh>
      <group ref={focus}><primitive object={ribs} /><mesh position={[0, 1.665, -0.3]}><boxGeometry args={[0.05, 0.03, 0.16]} /><meshBasicMaterial color="#ff4a33" toneMapped={false} /></mesh></group>
      <mesh position={[0, 0, 0.262]}><torusGeometry args={[1.565, 0.02, 16, 200]} /><meshStandardMaterial color="#b01206" emissive="#ff1a08" emissiveIntensity={0.55} roughness={0.35} /></mesh>
      <mesh geometry={geo.hood}><meshStandardMaterial color="#121213" roughness={0.5} metalness={0.6} side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, 0, 0.098]}><ringGeometry args={[1.16, 1.42, 160]} /><meshStandardMaterial color="#0e0e0f" roughness={0.55} metalness={0.4} /></mesh>
      <mesh position={[0, 0, 0.102]}><ringGeometry args={[1.16, 1.41, 160]} /><meshBasicMaterial map={engraving} transparent toneMapped={false} /></mesh>
      <mesh geometry={geo.steps}><meshStandardMaterial color="#0d0d0e" roughness={0.42} metalness={0.55} side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, 0, -0.95]}><circleGeometry args={[1.1, 64]} /><meshBasicMaterial map={deep} toneMapped={false} /></mesh>
      <group position={[0, 0, -0.62]}>
        {Array.from({ length: BLADES }, (_, i) => (
          <group key={i} rotation={[0, 0, (i / BLADES) * TAU]}><group ref={(e) => { blades.current[i] = e; }} rotation={[0.07, 0, 0]}>
            <mesh geometry={geo.blade}><meshStandardMaterial color="#74747c" emissive="#15151a" metalness={0.72} roughness={0.38} side={THREE.DoubleSide} /></mesh></group></group>
        ))}
      </group>
      <mesh position={[0, 0, -0.52]}><ringGeometry args={[0.8, 1.5, 96]} /><meshStandardMaterial color="#080809" roughness={0.7} /></mesh>
      <group ref={ghosts} position={[0, 0, -0.3]}>
        <mesh scale={[0.62, 0.5, 1]}><planeGeometry /><meshBasicMaterial map={violet} opacity={0.75} {...add} /></mesh>
        <mesh scale={[0.7, 0.55, 1]}><planeGeometry /><meshBasicMaterial map={amber} opacity={0.6} {...add} /></mesh>
        <mesh scale={0.26}><planeGeometry /><meshBasicMaterial map={teal} opacity={0.8} {...add} /></mesh>
        <mesh scale={[0.95, 0.4, 1]}><planeGeometry /><meshBasicMaterial map={violet} opacity={0.35} {...add} /></mesh>
      </group>
      <mesh geometry={geo.inner}><meshPhysicalMaterial color="#241236" transparent opacity={0.2} roughness={0.03} iridescence={1} iridescenceIOR={1.9} iridescenceThicknessRange={[260, 420]} envMapIntensity={1.2} depthWrite={false} /></mesh>
      <mesh geometry={geo.dome}><meshPhysicalMaterial color="#0a0814" transparent opacity={0.26} roughness={0.02} clearcoat={1} iridescence={1} iridescenceIOR={1.7} iridescenceThicknessRange={[180, 520]} envMapIntensity={1.7} depthWrite={false} /></mesh>
    </group>
  );
}

export default function LensScene({ live, calm }: { live: boolean; calm: boolean }) {
  return (
    <Canvas frameloop={live ? 'always' : 'never'} dpr={[1, 1.75]} camera={{ position: [0, 0, 7], fov: 36 }} gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}>
      <directionalLight position={[-4, 5, 6]} intensity={2.6} />
      <directionalLight position={[5, -2, 3]} intensity={1.6} color="#ffb59a" />
      <pointLight position={[-0.6, 0.9, 2.6]} intensity={9} distance={6} />
      <Lens calm={calm} />
      <Environment frames={1} resolution={256}>
        <Lightformer form="rect" intensity={5} position={[-3.5, 3.5, 4]} scale={[3.2, 1.5, 1]} />
        <Lightformer form="rect" intensity={2.2} position={[4.5, 0.5, 3]} scale={[0.7, 5, 1]} color="#ffd9c4" />
        <Lightformer form="rect" intensity={1.6} position={[0, -4.5, 3]} scale={[6, 0.6, 1]} color="#b9c4ff" />
        <Lightformer form="ring" intensity={1.2} position={[0, 0, 8]} scale={2.4} />
      </Environment>
    </Canvas>
  );
}
