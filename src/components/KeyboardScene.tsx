import { Environment, Lightformer, PerformanceMonitor } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { board, isDown, press } from '../keys';

const { damp, clamp, lerp, smoothstep } = THREE.MathUtils;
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

/** Where each key goes when the board spells "AI": most build the letters, the rest circle them. */
const word: { x: number; z: number; orbit: number }[] = (() => {
  const A = ['..###..', '.##.##.', '.##.##.', '##...##', '.......', '##...##', '##...##'];
  const I = ['#..#', '.##.', '.##.', '.##.', '.##.', '.##.', '####'];
  const cells: [number, number][] = [];
  A.forEach((row, r) => [...row].forEach((c, i) => c === '#' && cells.push([i - 5.625, r - 3])));
  I.forEach((row, r) => [...row].forEach((c, i) => c === '#' && cells.push([i + 2.5 + (r ? 0 : i ? 0.125 : -0.125), r - 3])));
  const out = keys.map(() => ({ x: 0, z: 0, orbit: -1 }));
  let n = 0, spare = 0;
  keys.forEach((k, i) => {
    if (k.id === ' ') out[i] = { x: -2.625, z: 1, orbit: -1 }; // the space bar is the bar of the A
    else if (k.id === 'enter') out[i] = { x: 4, z: -3, orbit: -1 }; // and Enter tops the I
    else if (k.w === 1 && n < cells.length) { const [x, z] = cells[n++]; out[i] = { x, z, orbit: -1 }; }
    else out[i].orbit = spare++;
  });
  out.forEach((o) => { if (o.orbit >= 0) o.orbit /= spare; });
  return out;
})();

/** A keycap: a rounded box that narrows towards a slightly dished top. */
function capGeometry(w: number) {
  const g = new RoundedBoxGeometry(w - 0.09, 0.52, 0.91, 5, 0.1), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const t = (p.getY(i) + 0.26) / 0.52, inset = 0.115 * t, x = p.getX(i), z = p.getZ(i), hw = (w - 0.09) / 2;
    p.setX(i, x * (1 - inset / hw)); p.setZ(i, z * (1 - inset / 0.455) - 0.03 * t);
    if (t > 0.9) p.setY(i, p.getY(i) - 0.045 * Math.max(0, 1 - (x / hw) ** 2));
  }
  g.deleteAttribute('uv'); g.deleteAttribute('normal');
  const smooth = mergeVertices(g, 1e-4); smooth.computeVertexNormals(); return smooth;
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
const ink = new THREE.Color('#1d1d20'), bone = new THREE.Color('#f2f2ee');
/** Soft light behind the word. */
const haloMat = new THREE.ShaderMaterial({
  uniforms: { a: { value: 0 } }, transparent: true, depthWrite: false,
  vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'varying vec2 u;uniform float a;void main(){float r=max(0.,1.-length(u));float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)-.5;gl_FragColor=vec4(.8,.86,.74,max(0.,r*r*a*.13+n*.012*a*r));}',
});

function Keyboard({ calm }: { calm: boolean }) {
  const all = useRef<THREE.Group>(null), base = useRef<THREE.Group>(null), halo = useRef<THREE.Mesh>(null), caps = useRef<(THREE.Group | null)[]>([]);
  const { viewport } = useThree();
  const s = useRef({ t: 0, p: calm ? 0 : board.scroll, mx: 0, my: 0, down: keys.map(() => 0) });
  const legends = useLegends();
  const geo = useMemo(() => new Map([...new Set(keys.map((k) => k.w))].map((w) => [w, capGeometry(w)])), []);
  const frame = useMemo(() => new RoundedBoxGeometry(15.9, 0.72, 5.9, 6, 0.3), []);
  const mats = useMemo(() => ({
    dark: new THREE.MeshStandardMaterial({ color: '#1d1d20', roughness: 0.48, metalness: 0.12 }),
    deep: new THREE.MeshStandardMaterial({ color: '#111113', roughness: 0.5, metalness: 0.12 }),
    word: new THREE.MeshStandardMaterial({ color: '#1d1d20', roughness: 0.45, metalness: 0.12, emissive: '#f2f2ee', emissiveIntensity: 0 }),
    wordText: new THREE.MeshBasicMaterial({ map: legends.map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, toneMapped: false }),
    enterText: new THREE.MeshBasicMaterial({ map: legends.map, color: '#0a0a0b', transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, toneMapped: false }),
    lime: new THREE.MeshStandardMaterial({ color: '#b9f020', roughness: 0.42, emissive: '#6f9a08', emissiveIntensity: 0.35 }),
  }), [legends]);

  useFrame((_, dt) => {
    const g = all.current, v = s.current; if (!g) return;
    const d = Math.min(dt, 0.25), narrow = viewport.width / viewport.height < 0.95; v.t += d;
    // Follow the scroll with a little lag, so fast flicks still look smooth.
    v.p = damp(v.p, calm ? 0 : board.scroll, 16, d);
    const p = v.p, form = smoothstep(p, 0.3, 0.62), burst = smoothstep(p, 0.03, 0.4);
    const small = narrow ? viewport.width * 0.102 : Math.min(viewport.width * 0.0545, viewport.height * 0.094);
    const large = narrow ? viewport.width * 0.076 : Math.min(viewport.width * 0.056, viewport.height * 0.088), size = lerp(small, large, form);
    g.scale.setScalar(size);
    g.position.y = lerp(-viewport.height * (narrow ? 0.17 : 0.262), 0, smoothstep(p, 0.05, 0.6));
    const mx = calm ? 0 : board.x, my = calm ? 0 : board.y;
    v.mx = damp(v.mx, mx, 4, d); v.my = damp(v.my, my, 4, d);
    g.rotation.x = lerp(0.82 - v.my * 0.07 + burst * 0.3, Math.PI / 2 - v.my * 0.22, form);
    g.rotation.y = lerp((narrow ? -0.42 : -0.1) + v.mx * 0.13 + (calm ? 0 : Math.sin(v.t * 0.4) * 0.03) - burst * 0.25, 0, form);
    g.rotation.z = lerp(narrow ? 0.1 : 0.02, -v.mx * 0.26, form);
    const px = (v.mx * viewport.width) / 2 / size, pz = (-v.my * viewport.height) / 2 / size;
    keys.forEach((k, i) => {
      const c = caps.current[i]; if (!c) return;
      v.down[i] = damp(v.down[i], p < 0.12 && isDown(k.id) ? 1 : 0, isDown(k.id) ? 34 : 15, d);
      const [a, b, e, f] = k.seed, w = word[i];
      // Opening: every key drops into place, left to right.
      const land = calm ? 1 : clamp((v.t - 0.05 - (k.x + 7.5) * 0.03 - a * 0.15) / 0.5, 0, 1), up = (1 - land) ** 3;
      // Scroll: lift off, then settle into the word.
      const go = smoothstep(p, 0.03 + a * 0.1, 0.4 + a * 0.05) ** 2, join = smoothstep(p, 0.31 + b * 0.11, 0.54 + b * 0.11), loose = go * (1 - join);
      let x = k.x + (k.x * 0.15 + (b - 0.5) * 6) * go, y = 0.42 - v.down[i] * 0.2 + go * (2 + e * 9) + up * (9 + e * 8), z = k.z + (f - 0.5) * 9 * go;
      let tx = w.x, ty = 0, tz = w.z, spin = 0;
      if (w.orbit >= 0) { const t = w.orbit * Math.PI * 2 + v.t * 0.16; tx = Math.cos(t) * (10.2 + b * 1.6); tz = Math.sin(t) * (5.6 + e * 0.9); ty = Math.sin(t * 2 + a * 6) * 1.2 - 3; spin = 1; }
      else { const near = Math.exp(-((w.x - px) ** 2 + (w.z - pz) ** 2) * 0.22); ty = Math.sin(v.t * 1.5 - w.x * 0.55 + w.z * 0.3) * 0.16 + near * 1.5; }
      x = lerp(x, tx, join); y = lerp(y, ty, join); z = lerp(z, tz, join);
      c.position.set(x, y, z);
      if (w.orbit < 0) c.scale.set(1 + (k.id === ' ' ? 0.135 : 0.075) * join, 1, 1 + 0.075 * join); // close the gaps between letters' keys
      const turn = spin * join;
      c.rotation.set((b - 0.5) * 6 * loose + (e - 0.5) * 3 * up + turn * Math.sin(v.t * 0.5 + a * 6) * 0.7, (e - 0.5) * 4 * loose + turn * (f - 0.5) * 1.6, (f - 0.5) * 6 * loose + (b - 0.5) * 3 * up + turn * Math.cos(v.t * 0.4 + b * 6) * 0.7);
    });
    // The word lights up as it locks together, and the legends fade so the letters read cleanly.
    const lit = smoothstep(p, 0.46, 0.68);
    mats.word.color.lerpColors(ink, bone, lit); mats.word.emissiveIntensity = lit * 0.34;
    mats.wordText.opacity = mats.enterText.opacity = 1 - smoothstep(p, 0.36, 0.5);
    mats.lime.emissiveIntensity = 0.35 + lit * 0.45;
    if (base.current) { const drop = smoothstep(p, 0.12, 0.5) ** 2; base.current.position.set(0, -drop * 10, drop * 26); base.current.visible = drop < 0.98; }
    if (halo.current) { halo.current.visible = form > 0.01; haloMat.uniforms.a.value = form * (0.85 + Math.sin(v.t * 1.1) * 0.15); }
    glow.uniforms.t.value = v.t; glow.uniforms.fade.value = (calm ? 1 : smoothstep(v.t, 0.3, 1)) * (1 - smoothstep(p, 0.15, 0.4));
    const now = performance.now();
    glow.uniforms.hits.value.forEach((h, i) => { const hit = board.hits[i], k = hit && place.get(hit.id); if (k) h.set(k.x, -k.z, (now - hit.at) / 1000); else h.z = 99; });
  });
  return (
    <group ref={all} rotation={[0.82, -0.1, 0]}>
      <mesh ref={halo} visible={false} material={haloMat} rotation={[-Math.PI / 2, 0, 0]} position={[0, -3, 0]} raycast={() => null}><planeGeometry args={[26, 17]} /></mesh>
      <group ref={base}>
        <mesh geometry={frame} position={[0, -0.24, 0]}><meshStandardMaterial color="#17171a" metalness={0.75} roughness={0.36} /></mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.125, 0]}><planeGeometry args={[15.15, 5.15]} /><shaderMaterial args={[glow]} /></mesh>
      </group>
      {keys.map((k, i) => { const isEnter = k.id === 'enter', wide = k.label.length > 1 || k.id === ' ', inWord = word[i].orbit < 0; return (
        <group key={k.id} ref={(e) => { caps.current[i] = e; }} position={[k.x, 0.42, k.z]}>
          <mesh geometry={geo.get(k.w)} material={isEnter ? mats.lime : inWord ? mats.word : wide ? mats.deep : mats.dark}
            onPointerDown={(e) => { e.stopPropagation(); if (board.scroll > 0.12) return; press(k.id, 150); board.typed?.(k.id); }}
            onPointerOver={(e) => { e.stopPropagation(); if (board.scroll > 0.12) return; document.body.style.cursor = 'pointer'; if (e.pointerType === 'mouse') board.held.set(k.id, performance.now() + 90); }} onPointerOut={() => { document.body.style.cursor = ''; }} />
          {k.label && <mesh geometry={legends.geos[i]} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.266, -0.03]}>{inWord ? <primitive object={isEnter ? mats.enterText : mats.wordText} attach="material" /> : <meshBasicMaterial map={legends.map} color={wide ? '#a5a5a0' : '#f2f2ee'} transparent depthWrite={false} polygonOffset polygonOffsetFactor={-2} toneMapped={false} />}</mesh>}
        </group>); })}
    </group>
  );
}

export default function KeyboardScene({ live, calm }: { live: boolean; calm: boolean }) {
  const [dpr, setDpr] = useState(Math.min(devicePixelRatio, 1.5));
  return (
    <Canvas frameloop={live ? 'always' : 'never'} dpr={dpr} camera={{ position: [0, 0, 16], fov: 32 }} gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }} style={{ touchAction: 'pan-y' }}>
      {/* Drop the resolution if the device can't keep up. */}
      <PerformanceMonitor ms={200} iterations={5} onDecline={() => setDpr((v) => Math.max(0.8, v - 0.25))} />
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
