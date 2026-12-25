import { Environment, Lightformer } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { board, isDown, press } from '../keys';

const { damp, clamp, smoothstep } = THREE.MathUtils;
type Key = { id: string; label: string; w: number; x: number; z: number; seed: [number, number, number, number] };

// id, or [id, label, width in key units]
const rows: (string | [string, string, number])[][] = [
  ['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', ['backspace', 'delete', 2]],
  [['tab', 'tab', 1.5], ...'qwertyuiop[]', ['\\', '\\', 1.5]],
  [['caps', 'caps', 1.75], ...'asdfghjkl;', "'", ['enter', 'enter', 2.25]],
  [['shift', 'shift', 2.25], ...'zxcvbnm,./', ['shift2', 'shift', 2.75]],
  [['ctrl', 'ctrl', 1.25], ['alt', 'alt', 1.25], ['cmd', 'cmd', 1.25], [' ', '', 6.25], ['cmd2', 'cmd', 1.25], ['alt2', 'alt', 1.25], ['fn', 'fn', 1.25], ['ctrl2', 'ctrl', 1.25]],
];
const rand = (n: number) => { const v = Math.sin(n * 91.7 + 4.1) * 43758.5453; return v - Math.floor(v); };
const keys: Key[] = rows.flatMap((row, r) => { let at = -7.5; return row.map((k, i) => { const [id, label, w] = typeof k === 'string' ? [k, k.toUpperCase(), 1] as const : k; const x = at + w / 2; at += w; const n = r * 20 + i; return { id, label, w, x, z: r - 2, seed: [rand(n), rand(n + 0.3), rand(n + 0.6), rand(n + 0.9)] as Key['seed'] }; }); });
const place = new Map(keys.map((k) => [k.id, k]));

/** A keycap: a rounded box that narrows towards a slightly dished top. */
function capGeometry(w: number) {
  const g = new RoundedBoxGeometry(w - 0.09, 0.52, 0.91, 5, 0.1), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const t = (p.getY(i) + 0.26) / 0.52, inset = 0.115 * t, x = p.getX(i), z = p.getZ(i), hw = (w - 0.09) / 2;
    p.setX(i, x * (1 - inset / hw)); p.setZ(i, z * (1 - inset / 0.455) - 0.03 * t);
    if (t > 0.9) p.setY(i, p.getY(i) - 0.045 * Math.max(0, 1 - (x / hw) ** 2));
  }
  g.computeVertexNormals(); return g;
}
/** All legends share one texture; each key's label plane looks at its own cell. */
function useLegends() {
  return useMemo(() => {
    const cell = 160, cols = 8, c = document.createElement('canvas'); c.width = cell * cols; c.height = cell * Math.ceil(keys.length / cols);
    const g = c.getContext('2d')!; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const geos = keys.map((k, i) => { const cx = i % cols, cy = Math.floor(i / cols); g.font = `600 ${k.label.length > 1 ? 40 : 66}px "Schibsted Grotesk Variable", sans-serif`; g.fillText(k.label, (cx + 0.5) * cell, (cy + 0.5) * cell);
      const q = new THREE.PlaneGeometry(0.78, 0.78), uv = q.attributes.uv; for (let j = 0; j < 4; j++) uv.setXY(j, (cx + uv.getX(j)) / cols, 1 - (cy + 1 - uv.getY(j)) * (cell / c.height)); return q; });
    const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; return { map, geos };
  }, []);
}
/** Light under the keys. Each press sends out a ring that shows through the gaps. */
const glow = {
  uniforms: { t: { value: 0 }, fade: { value: 1 }, hits: { value: Array.from({ length: 6 }, () => new THREE.Vector3(0, 0, 99)) } },
  vertexShader: 'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec2 p;uniform float t,fade;uniform vec3 hits[6];void main(){float a=.16+.07*sin(p.x*.5+t*.9)+.05*sin(p.y*1.4-t*.7);vec3 c=vec3(.62,.9,.12)*a;
for(int i=0;i<6;i++){float age=hits[i].z;float d=distance(p,hits[i].xy);float ring=exp(-pow((d-age*8.)*1.05,2.))*exp(-age*2.1);float spot=exp(-d*d*1.3)*exp(-age*5.);c+=vec3(.79,1.,.23)*(ring*1.5+spot*2.4);}
gl_FragColor=vec4(c*fade,1.);
#include <colorspace_fragment>
}`,
};

function Keyboard({ calm }: { calm: boolean }) {
  const all = useRef<THREE.Group>(null), base = useRef<THREE.Group>(null), caps = useRef<(THREE.Group | null)[]>([]);
  const { viewport } = useThree();
  const s = useRef({ t: 0, down: keys.map(() => 0) });
  const legends = useLegends();
  const geo = useMemo(() => new Map([...new Set(keys.map((k) => k.w))].map((w) => [w, capGeometry(w)])), []);
  const frame = useMemo(() => new RoundedBoxGeometry(15.9, 0.72, 5.9, 6, 0.3), []);
  const mats = useMemo(() => ({
    dark: new THREE.MeshStandardMaterial({ color: '#1d1d20', roughness: 0.48, metalness: 0.12 }),
    deep: new THREE.MeshStandardMaterial({ color: '#111113', roughness: 0.5, metalness: 0.12 }),
    lime: new THREE.MeshStandardMaterial({ color: '#b9f020', roughness: 0.42, emissive: '#6f9a08', emissiveIntensity: 0.35 }),
  }), []);

  useFrame((_, dt) => {
    const g = all.current, v = s.current; if (!g) return;
    const d = Math.min(dt, 0.05), narrow = viewport.width / viewport.height < 0.95, lift = calm ? 0 : clamp(board.lift, 0, 1.4); v.t += d;
    const size = narrow ? viewport.width * 0.102 : Math.min(viewport.width * 0.0545, viewport.height * 0.094);
    g.scale.setScalar(size);
    g.position.y = -viewport.height * (narrow ? 0.17 : 0.262) + lift * viewport.height * 0.12;
    const mx = calm ? 0 : board.x, my = calm ? 0 : board.y;
    g.rotation.x = damp(g.rotation.x, 0.82 - my * 0.07 + lift * 0.35, 4, d);
    g.rotation.y = damp(g.rotation.y, (narrow ? -0.42 : -0.1) + mx * 0.13 + (calm ? 0 : Math.sin(v.t * 0.4) * 0.03) - lift * 0.3, 4, d);
    g.rotation.z = narrow ? 0.1 : 0.02;
    keys.forEach((k, i) => {
      const c = caps.current[i]; if (!c) return;
      v.down[i] = damp(v.down[i], isDown(k.id) ? 1 : 0, isDown(k.id) ? 34 : 15, d);
      const [a, b, e, f] = k.seed, go = smoothstep(lift, a * 0.32, a * 0.32 + 0.85), fly = go * go;
      c.position.set(k.x + (k.x * 0.28 + (b - 0.5) * 5) * fly, 0.42 - v.down[i] * 0.2 + fly * (5 + e * 11), k.z + (f - 0.5) * 5 * fly);
      c.rotation.set((b - 0.5) * 6 * fly, (e - 0.5) * 4 * fly, (f - 0.5) * 6 * fly);
    });
    if (base.current) base.current.position.y = -lift * 5;
    glow.uniforms.t.value = v.t; glow.uniforms.fade.value = 1 - smoothstep(lift, 0.3, 1);
    const now = performance.now();
    glow.uniforms.hits.value.forEach((h, i) => { const hit = board.hits[i], k = hit && place.get(hit.id); if (k) h.set(k.x, -k.z, (now - hit.at) / 1000); else h.z = 99; });
  });
  return (
    <group ref={all} rotation={[0.82, -0.1, 0]}>
      <group ref={base}>
        <mesh geometry={frame} position={[0, -0.24, 0]}><meshStandardMaterial color="#17171a" metalness={0.75} roughness={0.36} /></mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.125, 0]}><planeGeometry args={[15.15, 5.15]} /><shaderMaterial args={[glow]} /></mesh>
      </group>
      {keys.map((k, i) => { const lime = k.id === 'enter', wide = k.label.length > 1 || k.id === ' '; return (
        <group key={k.id} ref={(e) => { caps.current[i] = e; }} position={[k.x, 0.42, k.z]}>
          <mesh geometry={geo.get(k.w)} material={lime ? mats.lime : wide ? mats.deep : mats.dark}
            onPointerDown={(e) => { e.stopPropagation(); press(k.id, 150); board.typed?.(k.id); }}
            onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; if (e.pointerType === 'mouse') board.held.set(k.id, performance.now() + 90); }} onPointerOut={() => { document.body.style.cursor = ''; }} />
          {k.label && <mesh geometry={legends.geos[i]} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.266, -0.03]}><meshBasicMaterial map={legends.map} color={lime ? '#0a0a0b' : wide ? '#a5a5a0' : '#f2f2ee'} transparent depthWrite={false} polygonOffset polygonOffsetFactor={-2} toneMapped={false} /></mesh>}
        </group>); })}
    </group>
  );
}

export default function KeyboardScene({ live, calm }: { live: boolean; calm: boolean }) {
  return (
    <Canvas frameloop={live ? 'always' : 'never'} dpr={[1, 1.75]} camera={{ position: [0, 0, 16], fov: 32 }} gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }} style={{ touchAction: 'pan-y' }}>
      <directionalLight position={[-6, 9, 4]} intensity={2.1} />
      <directionalLight position={[8, 3, -4]} intensity={1.5} color="#e6ffd0" />
      <Keyboard calm={calm} />
      <Environment frames={1} resolution={256}>
        <Lightformer form="rect" intensity={3.2} position={[-3, 7, -4]} rotation-x={Math.PI / 2} scale={[12, 3, 1]} />
        <Lightformer form="rect" intensity={1.6} position={[7, 4, 4]} scale={[2, 6, 1]} />
        <Lightformer form="rect" intensity={0.8} position={[0, 2, 9]} scale={[14, 1.2, 1]} />
      </Environment>
    </Canvas>
  );
}
