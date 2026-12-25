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

/** The planet the keys become: single keys wrap a glowing core, wide keys and the space bar make its ring. */
const R = 2.75, RING = 5.7;
const up = new THREE.Vector3(0, 1, 0), tilt = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.34, 0, -0.36));
const orb: { ring: boolean; n: THREE.Vector3; at: number; q: THREE.Quaternion }[] = (() => {
  const total = keys.filter((k) => k.w > 1).reduce((t, k) => t + k.w, 0), count = keys.filter((k) => k.w === 1).length;
  let i = 0, along = 0;
  return keys.map((k) => {
    if (k.w > 1) { const at = ((along + k.w / 2) / total) * Math.PI * 2; along += k.w; return { ring: true, n: new THREE.Vector3(), at, q: new THREE.Quaternion() }; }
    const y = 1 - (2 * (i + 0.5)) / count, r = Math.sqrt(1 - y * y), th = i++ * 2.39996, n = new THREE.Vector3(Math.cos(th) * r, y, Math.sin(th) * r);
    // Stand each key on the sphere with its letter upright.
    const z = new THREE.Vector3(0, -1, 0).addScaledVector(n, n.y).normalize(), x = new THREE.Vector3().crossVectors(n, z);
    return { ring: false, n, at: 0, q: new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, n, z)) };
  });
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
const bone = new THREE.Color('#f2f2ee'), glowing = new THREE.Color('#d6ff62');
const noise = `float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
/** The burning core. Its light shows between the keys. */
const coreMat = new THREE.ShaderMaterial({
  uniforms: { t: { value: 0 }, hot: { value: 0 } },
  vertexShader: 'varying vec3 p,n;void main(){p=position;n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 p,n;uniform float t,hot;${noise}void main(){float a=n3(p*1.7+vec3(0,t*.5,t*.2)),b=n3(p*4.+a*3.-t*.7);float v=smoothstep(.2,.95,a*.65+b*.5+hot*.4);
vec3 c=mix(vec3(.4,.58,.05),vec3(.85,1.,.34),v);c=mix(c,vec3(1.,1.,.92),smoothstep(.5,.85,v));gl_FragColor=vec4(c*(.75+.35*max(0.,n.z)+hot*.5),1.);}`,
});
/** Soft light around the planet. */
const haloMat = new THREE.ShaderMaterial({
  uniforms: { a: { value: 0 } }, transparent: true, depthWrite: false,
  vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'varying vec2 u;uniform float a;void main(){float d=length(u),r=max(0.,1.-d);float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)-.5;gl_FragColor=vec4(.66,.95,.16,max(0.,(r*r*.4+n*.02*r)*a));}',
});
/** Sparks thrown off the core. They drift outwards and curl round it. */
const sparkMat = new THREE.ShaderMaterial({
  uniforms: { t: { value: 0 }, a: { value: 0 }, s: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: `attribute vec4 seed;uniform float t,s;varying float v;void main(){float l=fract(seed.x+t*(.05+seed.y*.07));float r=2.4+l*l*7.;float th=seed.z*6.283+l*2.6+t*.1,ph=(seed.w-.5)*2.6;
vec3 q=vec3(cos(th)*cos(ph),sin(ph),sin(th)*cos(ph))*r;v=sin(l*3.1416)*(.4+.6*seed.y);vec4 m=modelViewMatrix*vec4(q,1.);gl_PointSize=s*(1.+seed.y*2.6)*16./-m.z;gl_Position=projectionMatrix*m;}`,
  fragmentShader: 'varying float v;uniform float a;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(.8,1.,.35,smoothstep(1.,.1,d)*v*a);}',
});
const sparks = new THREE.BufferGeometry();
{ const n = 260, seed = new Float32Array(n * 4).map((_, i) => rand(i + 500)); sparks.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); sparks.setAttribute('seed', new THREE.BufferAttribute(seed, 4)); }
const e1 = new THREE.Euler(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), aim = new THREE.Vector3();

function Keyboard({ calm }: { calm: boolean }) {
  const all = useRef<THREE.Group>(null), base = useRef<THREE.Group>(null), halo = useRef<THREE.Mesh>(null), core = useRef<THREE.Mesh>(null), dust = useRef<THREE.Points>(null), caps = useRef<(THREE.Group | null)[]>([]);
  const { viewport, gl } = useThree();
  const s = useRef({ t: 0, spin: 0, wave: 0, kick: 0, from: new THREE.Vector3(0, 0, 1), p: calm ? 0 : board.scroll, mx: 0, my: 0, down: keys.map(() => 0) });
  const legends = useLegends();
  const geo = useMemo(() => new Map([...new Set(keys.map((k) => k.w))].map((w) => [w, capGeometry(w)])), []);
  const frame = useMemo(() => new RoundedBoxGeometry(15.9, 0.72, 5.9, 6, 0.3), []);
  const mats = useMemo(() => ({
    dark: new THREE.MeshStandardMaterial({ color: '#1d1d20', roughness: 0.48, metalness: 0.12 }),
    deep: new THREE.MeshStandardMaterial({ color: '#111113', roughness: 0.5, metalness: 0.12 }),
    word: new THREE.MeshStandardMaterial({ color: '#1d1d20', roughness: 0.45, metalness: 0.12 }),
    wordText: new THREE.MeshBasicMaterial({ map: legends.map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, toneMapped: false }),
    lime: new THREE.MeshStandardMaterial({ color: '#b9f020', roughness: 0.42, emissive: '#6f9a08', emissiveIntensity: 0.35 }),
  }), [legends]);

  useFrame((_, dt) => {
    const g = all.current, v = s.current; if (!g) return;
    const d = Math.min(dt, 0.25), narrow = viewport.width / viewport.height < 0.95; v.t += d;
    // Follow the scroll with a little lag, so fast flicks still look smooth.
    v.p = damp(v.p, calm ? 0 : board.scroll, 16, d);
    const p = v.p, form = smoothstep(p, 0.3, 0.62), burst = smoothstep(p, 0.03, 0.4);
    const small = narrow ? viewport.width * 0.102 : Math.min(viewport.width * 0.0545, viewport.height * 0.094);
    const large = narrow ? viewport.width * 0.098 : Math.min(viewport.width * 0.072, viewport.height * 0.112), size = lerp(small, large, form);
    g.scale.setScalar(size);
    g.position.y = lerp(-viewport.height * (narrow ? 0.17 : 0.262), 0, smoothstep(p, 0.05, 0.6));
    const mx = calm ? 0 : board.x, my = calm ? 0 : board.y;
    v.mx = damp(v.mx, mx, 5, d); v.my = damp(v.my, my, 5, d);
    g.rotation.x = lerp(0.82 - v.my * 0.07 + burst * 0.3, 0.12 - v.my * 0.3, form);
    g.rotation.y = lerp((narrow ? -0.42 : -0.1) + v.mx * 0.13 + (calm ? 0 : Math.sin(v.t * 0.4) * 0.03) - burst * 0.25, v.mx * 0.45, form);
    g.rotation.z = lerp(narrow ? 0.1 : 0.02, 0, form);
    // The planet turns by itself, and faster while scrolling.
    v.spin += d * (0.28 + Math.abs(board.scroll - p) * 14);
    q2.setFromAxisAngle(up, v.spin);
    // A wave crosses the shell now and then, and wherever it is tapped.
    v.wave += d; if (v.wave > 5.5) { v.wave = 0; v.from.set(rand(v.t) - 0.5, rand(v.t + 1) - 0.5, 1).normalize(); }
    if (board.tap) { v.wave = 0; v.from.copy(board.tap); v.kick = 1; board.tap = null; }
    v.kick = damp(v.kick, 0, 1.3, d);
    aim.set(v.mx * viewport.width * 0.5, v.my * viewport.height * 0.5, 0).divideScalar(size * R);
    const reach = aim.length(), over = clamp(1.5 - reach, 0, 1); aim.z = Math.sqrt(Math.max(0.05, 1 - reach * reach)); aim.normalize();
    keys.forEach((k, i) => {
      const c = caps.current[i]; if (!c) return;
      v.down[i] = damp(v.down[i], p < 0.12 && isDown(k.id) ? 1 : 0, isDown(k.id) ? 34 : 15, d);
      const [a, b, e, f] = k.seed, o = orb[i];
      // Opening: every key drops into place, left to right.
      const land = calm ? 1 : clamp((v.t - 0.05 - (k.x + 7.5) * 0.03 - a * 0.15) / 0.5, 0, 1), rise = (1 - land) ** 3;
      // Scroll: lift off, then get pulled into orbit.
      const go = smoothstep(p, 0.03 + a * 0.1, 0.4 + a * 0.05) ** 2, join = smoothstep(p, 0.27 + b * 0.13, 0.52 + b * 0.13), loose = go * (1 - join * 0.6);
      c.position.set(k.x + (k.x * 0.15 + (b - 0.5) * 6) * go, 0.42 - v.down[i] * 0.2 + go * (2 + e * 7) + rise * (9 + e * 8), k.z + (f - 0.5) * 9 * go);
      c.quaternion.setFromEuler(e1.set((b - 0.5) * 6 * loose + (e - 0.5) * 3 * rise, (e - 0.5) * 4 * loose, (f - 0.5) * 6 * loose + (b - 0.5) * 3 * rise));
      if (join <= 0) { c.scale.setScalar(1); return; }
      if (o.ring) {
        const at = o.at - v.spin * 0.55, r = RING + v.kick * 0.9;
        v1.set(Math.cos(at) * r, Math.sin(v.t * 1.1 + o.at * 3) * 0.13, Math.sin(at) * r).applyQuaternion(tilt);
        q1.setFromAxisAngle(up, Math.PI / 2 - at).premultiply(tilt);
      } else {
        v2.copy(o.n).applyQuaternion(q2);
        const far = 1 - v2.dot(v.from), ripple = Math.exp(-(((v.wave * 1.5 - far) * 3.2) ** 2)) * (0.42 + v.kick * 1.5);
        const near = Math.exp(-(1 - v2.dot(aim)) * 7) * over * 0.95;
        v1.copy(v2).multiplyScalar(R + Math.sin(v.t * 1.3 + a * 6.3) * 0.07 + ripple + near);
        q1.copy(o.q).premultiply(q2);
      }
      c.scale.setScalar(o.ring ? 1 : 1 + 0.4 * join); c.position.lerp(v1, join); c.quaternion.slerp(q1, join);
    });
    mats.wordText.color.lerpColors(bone, glowing, form); mats.lime.emissiveIntensity = 0.35 + form * 0.4;
    if (core.current) { core.current.visible = form > 0.01; core.current.scale.setScalar(form * (1 + Math.sin(v.t * 1.3) * 0.02 + v.kick * 0.08)); }
    coreMat.uniforms.t.value = sparkMat.uniforms.t.value = v.t; coreMat.uniforms.hot.value = v.kick; sparkMat.uniforms.a.value = form; sparkMat.uniforms.s.value = gl.getPixelRatio() * 2.4;
    if (dust.current) dust.current.visible = form > 0.01;
    if (base.current) { const drop = smoothstep(p, 0.12, 0.5) ** 2; base.current.position.set(0, -drop * 10, drop * 26); base.current.visible = drop < 0.98; }
    if (halo.current) { halo.current.visible = form > 0.01; haloMat.uniforms.a.value = form * (0.8 + Math.sin(v.t * 1.3) * 0.1 + v.kick * 0.5); }
    glow.uniforms.t.value = v.t; glow.uniforms.fade.value = (calm ? 1 : smoothstep(v.t, 0.3, 1)) * (1 - smoothstep(p, 0.15, 0.4));
    const now = performance.now();
    glow.uniforms.hits.value.forEach((h, i) => { const hit = board.hits[i], k = hit && place.get(hit.id); if (k) h.set(k.x, -k.z, (now - hit.at) / 1000); else h.z = 99; });
  });
  return (
    <group ref={all} rotation={[0.82, -0.1, 0]}>
      <mesh ref={halo} visible={false} material={haloMat} position={[0, 0, -3]} raycast={() => null}><planeGeometry args={[21, 21]} /></mesh>
      <mesh ref={core} visible={false} material={coreMat} onPointerDown={(e) => { if (board.scroll > 0.5) { e.stopPropagation(); board.tap = e.point.clone().normalize(); } }}><icosahedronGeometry args={[2.3, 12]} /></mesh>
      <points ref={dust} visible={false} geometry={sparks} material={sparkMat} frustumCulled={false} raycast={() => null} />
      <group ref={base}>
        <mesh geometry={frame} position={[0, -0.24, 0]}><meshStandardMaterial color="#17171a" metalness={0.75} roughness={0.36} /></mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.125, 0]}><planeGeometry args={[15.15, 5.15]} /><shaderMaterial args={[glow]} /></mesh>
      </group>
      {keys.map((k, i) => { const isEnter = k.id === 'enter', wide = k.label.length > 1 || k.id === ' ', inWord = !orb[i].ring; return (
        <group key={k.id} ref={(e) => { caps.current[i] = e; }} position={[k.x, 0.42, k.z]}>
          <mesh geometry={geo.get(k.w)} material={isEnter ? mats.lime : inWord ? mats.word : wide ? mats.deep : mats.dark}
            onPointerDown={(e) => { e.stopPropagation(); if (board.scroll > 0.5) { board.tap = e.point.clone().normalize(); return; } if (board.scroll > 0.12) return; press(k.id, 150); board.typed?.(k.id); }}
            onPointerOver={(e) => { e.stopPropagation(); if (board.scroll > 0.12) return; document.body.style.cursor = 'pointer'; if (e.pointerType === 'mouse') board.held.set(k.id, performance.now() + 90); }} onPointerOut={() => { document.body.style.cursor = ''; }} />
          {k.label && <mesh geometry={legends.geos[i]} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.266, -0.03]}>{inWord ? <primitive object={mats.wordText} attach="material" /> : <meshBasicMaterial map={legends.map} color={isEnter ? '#0a0a0b' : '#a5a5a0'} transparent depthWrite={false} polygonOffset polygonOffsetFactor={-2} toneMapped={false} />}</mesh>}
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
