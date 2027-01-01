import * as THREE from 'three';
import { look } from './content';

/* A small clay person, built from code. The face sits on a formula for the head, so eyes, brows and mouth always follow its curve. */
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = THREE.MathUtils.clamp, mix = THREE.MathUtils.lerp, step = THREE.MathUtils.smoothstep;
const cloth = (color: string, rough = 0.95) => new THREE.MeshPhysicalMaterial({ color, roughness: rough, sheen: 0.6, sheenRoughness: 0.6, sheenColor: new THREE.Color(color).lerp(new THREE.Color('#fff'), 0.5) });
const skinOf = () => new THREE.MeshPhysicalMaterial({ color: '#fff', vertexColors: true, roughness: 0.56, sheen: 0.35, sheenRoughness: 0.5, sheenColor: new THREE.Color('#ff9a70') });
const shade = <T extends THREE.Object3D>(o: T) => { o.traverse((m) => { if ((m as THREE.Mesh).isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };
/** One flat colour for geometry that shares the skin's material. */
const tint = (g: THREE.BufferGeometry, c: THREE.Color) => { const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };

/* The head. `s` runs from the chin at -1 to the top at 1. */
const HW = 0.166, HH = 0.205, HD = 0.176, P = 2.3;
const ring = (s: number) => (1 - Math.min(1, Math.abs(s)) ** P) ** (1 / P), wide = (s: number) => (s < 0 ? 1 - 0.2 * (-s) ** 1.7 : 1 - 0.02 * s), deep = (s: number) => (s < 0 ? 1 - 0.07 * (-s) ** 2 : 1);
const headPoint = (s: number, a: number, grow = 0) => V(Math.sin(a) * (HW * wide(s) * ring(s) + grow * ring(s)), s * (HH + grow), Math.cos(a) * (HD * deep(s) * ring(s) + grow * ring(s)));
const faceZ = (x: number, y: number) => { const s = clamp(y / HH, -0.99, 0.99), r = ring(s), k = x / (HW * wide(s)); return HD * deep(s) * Math.sqrt(Math.max(0, r * r - k * k)); };

function headMesh(mat: THREE.Material) {
  const g = new THREE.SphereGeometry(1, 72, 56), p = g.attributes.position, col = new Float32Array(p.count * 3), skin = new THREE.Color(look.skin), blush = skin.clone().lerp(new THREE.Color('#e0563a'), 0.3), stubble = skin.clone().lerp(new THREE.Color(look.hair), look.beard * 0.34), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(x, z), q = headPoint(y, Math.hypot(x, z) < 1e-4 ? 0 : a); p.setXYZ(i, q.x, q.y, q.z);
    c.copy(skin).lerp(blush, Math.exp(-(((Math.abs(q.x) - 0.088) / 0.034) ** 2) - ((q.y + 0.05) / 0.03) ** 2) * (q.z > 0 ? 1 : 0));
    // A short beard is only a darker skin along the jaw, the lip and the sideburns.
    const jaw = step(-q.y, 0.07, 0.125) * step(Math.cos(a), -0.35, 0.1) + step(Math.abs(a), 0.95, 1.25) * step(-Math.abs(a), -1.9, -1.6) * step(-q.y, -0.02, 0.05), lip = Math.exp(-((q.x / 0.04) ** 4) - ((q.y + 0.077) / 0.008) ** 2) * (q.z > 0 ? 0.7 : 0);
    c.lerp(stubble, clamp(jaw + lip, 0, 1)); c.toArray(col, i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); return new THREE.Mesh(g, mat);
}

/** A shell around the head that dives under the skin below the hairline, with locks combed up and to one side. */
function hair(mat: THREE.Material) {
  const g = new THREE.SphereGeometry(1, 160, 110), p = g.attributes.position, pole = V();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.hypot(x, z) < 1e-4 ? 0 : Math.atan2(x, z), b = Math.abs(a);
    const line = b < 0.95 ? 0.56 - 0.07 * Math.cos(a * 2.6 + 0.5) : b < 1.45 ? mix(0.55, 0.02, step(b, 0.95, 1.2)) : mix(0.02, -0.52, step(b, 1.5, 2.1));
    const over = step(y, line - 0.02, line + 0.17), front = step(Math.cos(a), 0.1, 0.9) * step(y, 0.45, 0.8), side = 1 - step(y, 0.15, 0.6);
    const comb = Math.sin(a * 9 + y * 7 + 1.2) * 0.5 + Math.sin(a * 17 - y * 9) * 0.28, thick = (0.014 + 0.03 * step(y, 0.3, 0.85) + 0.034 * front + 0.014 * front * Math.sin(a * 2 + 0.8)) * (1 - side * 0.35);
    const q = headPoint(y, a, over * (thick + comb * 0.0062 * step(y, -0.3, 0.5)) - (1 - over) * 0.03); q.z += front * over * 0.012; p.setXYZ(i, q.x, q.y, q.z);
  }
  pole.set(0, 0, 0); g.computeVertexNormals();
  const o = new THREE.Group(); o.add(new THREE.Mesh(g, mat));
  // Thick locks that sweep off the forehead.
  for (const [a, rise, lean, r] of [[-0.62, 0.05, 0.05, 0.027], [-0.34, 0.066, 0.06, 0.032], [-0.02, 0.07, 0.07, 0.034], [0.3, 0.062, 0.066, 0.031], [0.58, 0.044, 0.05, 0.026]]) {
    const from = headPoint(0.58, a, 0.004), to = headPoint(0.93, a + 0.5, 0.022), m = from.clone().lerp(to, 0.4).add(V(lean * 0.4, rise * 0.72, 0.045));
    const curve = new THREE.CatmullRomCurve3([from, m, to.add(V(lean * 0.3, -0.004, -0.04))]), lock = new THREE.Mesh(new THREE.BufferGeometry(), mat); lock.geometry = tube(curve.getPoints(18), (t) => r * (0.32 + 0.78 * Math.sin(Math.PI * clamp(t * 0.86 + 0.12, 0, 1)) ** 0.8), 14); o.add(lock);
  }
  return o;
}

/** A round limb along points. With `into`, an existing limb is bent instead of made again. */
function tube(pts: THREE.Vector3[], radius: (t: number) => number, sides: number, into?: THREE.BufferGeometry, flat = 1) {
  const n = pts.length, g = into ?? new THREE.BufferGeometry(), pos = into ? (g.attributes.position.array as Float32Array) : new Float32Array((n * (sides + 1) + 2) * 3), nor = into ? (g.attributes.normal.array as Float32Array) : new Float32Array(pos.length), dir = V(), u = V(), w = V(0, 0, 1), d = V();
  for (let i = 0; i < n; i++) {
    dir.subVectors(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)]).normalize(); u.crossVectors(w, dir); if (u.lengthSq() < 1e-6) u.set(1, 0, 0); u.normalize(); w.crossVectors(dir, u).normalize(); const r = radius(i / (n - 1));
    for (let k = 0; k <= sides; k++) { const a = (k / sides) * Math.PI * 2, j = (i * (sides + 1) + k) * 3; d.copy(u).multiplyScalar(Math.cos(a)).addScaledVector(w, Math.sin(a) * flat); pos[j] = pts[i].x + d.x * r; pos[j + 1] = pts[i].y + d.y * r; pos[j + 2] = pts[i].z + d.z * r; d.normalize().toArray(nor, j); }
  }
  for (const [e, i] of [[0, 0], [1, n - 1]]) { const j = (n * (sides + 1) + e) * 3, q = pts[i], r = radius(e) * 0.5; dir.subVectors(pts[i], pts[i ? i - 1 : 1]).normalize(); q.clone().addScaledVector(dir, r).toArray(pos, j); dir.toArray(nor, j); }
  if (!into) {
    const idx: number[] = []; for (let i = 0; i < n - 1; i++) for (let k = 0; k < sides; k++) { const a = i * (sides + 1) + k, b = a + sides + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const c0 = n * (sides + 1); for (let k = 0; k < sides; k++) { idx.push(c0, k + 1, k); const b = (n - 1) * (sides + 1); idx.push(c0 + 1, b + k, b + k + 1); }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setIndex(idx);
  } else { g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true; }
  return g;
}

/* The hoodie: height, half width and half depth from the hem up. */
const body = [[-0.045, 0.128, 0.096], [-0.03, 0.15, 0.113], [0.0, 0.158, 0.12], [0.1, 0.163, 0.122], [0.22, 0.17, 0.122], [0.31, 0.172, 0.116], [0.37, 0.156, 0.103], [0.405, 0.118, 0.086], [0.43, 0.078, 0.068], [0.45, 0.06, 0.058]];
const bodyAt = (u: number, a: number, off = 0) => { const k = clamp(u, 0, 1) * (body.length - 1), i = Math.min(body.length - 2, Math.floor(k)), t = k - i, at = (j: number) => { const g = (n: number) => body[clamp(n, 0, body.length - 1)][j], [p0, p1, p2, p3] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; return 0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3); }, e = 0.9, s = Math.sin(a), c = Math.cos(a); return V(Math.sign(s) * Math.abs(s) ** e * (at(1) + off), at(0), Math.sign(c) * Math.abs(c) ** e * (at(2) + off)); };
function patch(u0: number, u1: number, a0: (t: number) => number, a1: (t: number) => number, off: number, mat: THREE.Material) {
  const n = 24, pos: number[] = [], idx: number[] = []; for (let i = 0; i <= n; i++) for (let k = 0; k <= n; k++) { const t = i / n, s = k / n, edge = Math.min(t, 1 - t, s, 1 - s), q = bodyAt(mix(u0, u1, t), mix(a0(t), a1(t), s), off * step(edge, -0.02, 0.07) - 0.003); pos.push(q.x, q.y, q.z); if (i < n && k < n) { const a = i * (n + 1) + k; idx.push(a, a + 1, a + n + 1, a + n + 1, a + 1, a + n + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return new THREE.Mesh(g, mat);
}
function torso(mat: THREE.Material) {
  const rows = 60, cols = 56, pos: number[] = [], idx: number[] = [];
  for (let i = 0; i <= rows; i++) for (let k = 0; k <= cols; k++) { const u = i / rows, a = (k / cols) * Math.PI * 2, fold = Math.sin(a * 5 + u * 9) * 0.0022 * (1 - step(u, 0.3, 0.6)), q = bodyAt(u, a, fold); pos.push(q.x, q.y, q.z); if (i < rows && k < cols) { const n = i * (cols + 1) + k; idx.push(n, n + 1, n + cols + 1, n + cols + 1, n + 1, n + cols + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  // The seam at the back has two rows of points, so their normals are joined.
  const nrm = g.attributes.normal; for (let i = 0; i <= rows; i++) { const a = i * (cols + 1), b = a + cols, m = V(nrm.getX(a) + nrm.getX(b), nrm.getY(a) + nrm.getY(b), nrm.getZ(a) + nrm.getZ(b)).normalize(); nrm.setXYZ(a, m.x, m.y, m.z); nrm.setXYZ(b, m.x, m.y, m.z); }
  return new THREE.Mesh(g, mat);
}

/** A hand with its fingers along +y and its palm towards +z. `side` is 1 when the thumb points to +x. */
function makeHand(mat: THREE.Material, skin: THREE.Color, side: number) {
  const o = new THREE.Group(), ball = (r: number) => tint(new THREE.SphereGeometry(r, 20, 16), skin), palm = new THREE.Mesh(ball(1), mat); palm.scale.set(0.032, 0.039, 0.0175); palm.position.y = 0.034; o.add(palm);
  const fingers: [THREE.Group, THREE.Group][] = [], bone = (r: number, l: number) => { const m = new THREE.Mesh(tint(new THREE.CapsuleGeometry(r, l, 6, 14), skin), mat); m.position.y = l / 2; return m; };
  [[0.0215, 0.064, 0.022], [0.0075, 0.068, 0.025], [-0.0075, 0.066, 0.023], [-0.0215, 0.06, 0.018]].forEach(([x, y, l]) => { const a = new THREE.Group(), b = new THREE.Group(); a.position.set(x * side, y, 0); a.rotation.z = -x * side * 5; a.add(bone(0.0098, l), b); b.position.y = l; b.add(bone(0.0092, l * 0.85)); o.add(a); fingers.push([a, b]); });
  const t = new THREE.Group(), t2 = new THREE.Group(); t.position.set(0.024 * side, 0.02, 0.005); t.rotation.z = -0.85 * side; t.add(bone(0.0115, 0.028), t2); t2.position.y = 0.028; t2.rotation.z = 0.35 * side; t2.add(bone(0.0102, 0.02)); o.add(t);
  o.scale.setScalar(1.18);
  return { o, curl: (c: number, point: number) => { fingers.forEach(([a, b], i) => { const k = mix(c, i ? 1.35 : 0.04, point); a.rotation.x = k * 0.95; b.rotation.x = k * 1.1; }); t.rotation.x = mix(c * 0.5, 0.9, point); } };
}

/* A pose of one hand, for the hand at +x. The other side is mirrored. f: where the fingers go. n: where the palm looks. */
type Pose = { p: THREE.Vector3; f: THREE.Vector3; n: THREE.Vector3; curl: number; point: number };
const pose = (p: number[], f: number[], n: number[], curl = 0.3, point = 0): Pose => ({ p: V(...p), f: V(...f), n: V(...n), curl, point });
const poses = {
  rest: pose([0.226, 0.035, 0.05], [0.02, -1, 0.14], [-1, -0.05, 0.25], 0.42),
  wave: pose([0.352, 0.575, 0.13], [0.1, 1, 0.03], [0, -0.02, 1], 0.06),
  show: pose([0.395, 0.3, 0.13], [0.88, 0.34, 0.16], [-0.25, 0.62, 0.75], 0.12),
  open: pose([0.265, 0.2, 0.2], [0.45, 0.3, 0.84], [-0.25, 0.9, -0.15], 0.2),
  heart: pose([0.062, 0.265, 0.168], [-0.93, 0.28, 0.0], [0, 0.05, -1], 0.16),
  down: pose([0.25, 0.1, 0.24], [0.02, -1, 0.3], [-0.5, 0, -1], 0.2, 1),
  point: pose([0.4, 0.31, 0.12], [0.96, 0.22, 0.1], [0.05, -0.4, 0.9], 0.2, 1),
};
export type Gesture = 'idle' | 'wave' | 'show' | 'talk' | 'me' | 'down' | 'hello';
const plan: Record<Gesture, [left: keyof typeof poses, right: keyof typeof poses]> = { idle: ['rest', 'rest'], wave: ['wave', 'rest'], hello: ['wave', 'open'], show: ['rest', 'show'], talk: ['open', 'open'], me: ['heart', 'rest'], down: ['rest', 'down'] };

export class Character {
  root = new THREE.Group(); gesture: Gesture = 'idle'; gaze = new THREE.Vector2(); speaking = false; mouthOpen = 0; mouthWide = 0.5; glad = 0.25;
  private hips = new THREE.Group(); private upper = new THREE.Group(); private neck = new THREE.Group(); private head = new THREE.Group();
  private eyes: { ball: THREE.Group; lid: THREE.Mesh; low: THREE.Mesh }[] = []; private brows: THREE.Mesh[] = []; private lips: THREE.BufferGeometry; private teeth: THREE.BufferGeometry; private tongue: THREE.BufferGeometry;
  private arms: { side: number; shoulder: THREE.Vector3; g: THREE.BufferGeometry; cuff: THREE.Mesh; hand: ReturnType<typeof makeHand>; now: Pose }[] = []; private legs: { side: number; g: THREE.BufferGeometry; foot: THREE.Vector3 }[] = [];
  private open = 0; private width = 0.5; private smile = 0.25; private blink = 0; private nextBlink = 1.5; private look = new THREE.Vector2(); private face = new THREE.Vector2(); private energy = 0; private hop = 0;

  constructor() {
    const skin = new THREE.Color(look.skin), skinMat = skinOf(), hairMat = new THREE.MeshPhysicalMaterial({ color: look.hair, roughness: 0.5, sheen: 0.5, sheenRoughness: 0.35, sheenColor: new THREE.Color('#8a7468') }), top = cloth(look.top), dark = cloth(look.trousers, 0.9), accent = cloth(look.accent, 0.7);
    this.root.add(this.hips); this.hips.position.y = 0.74; this.hips.add(this.upper); this.upper.position.y = 0.03;
    this.upper.add(torso(top), patch(0.2, 0.42, (t) => -0.72 + t * 0.26, (t) => 0.72 - t * 0.26, 0.008, top));
    const band = new THREE.Mesh(new THREE.TorusGeometry(1, 0.11, 14, 60), top); band.rotation.x = Math.PI / 2; band.scale.set(0.148, 0.112, 0.15); band.position.y = -0.03; this.upper.add(band);
    // The hood lies around the neck and hangs at the back.
    const hood = new THREE.Mesh(tube(Array.from({ length: 49 }, (_, i) => { const a = (i / 48) * Math.PI * 2; return V(Math.sin(a) * 0.088, 0.428 - 0.03 * Math.cos(a) + 0.016 * Math.cos(a * 2), Math.cos(a) * 0.082 - 0.008); }), () => 0.029, 16), top), sack = new THREE.Mesh(new THREE.SphereGeometry(1, 30, 22), top); sack.scale.set(0.108, 0.085, 0.055); sack.position.set(0, 0.36, -0.112); this.upper.add(hood, sack);
    for (const s of [-1, 1]) { const from = V(s * 0.03, 0.392, 0.092), c = new THREE.CatmullRomCurve3([from, V(s * 0.036, 0.345, 0.124), V(s * 0.038, 0.27 + s * 0.012, 0.13)]); this.upper.add(new THREE.Mesh(tube(c.getPoints(14), () => 0.0042, 8), accent)); const tip = new THREE.Mesh(new THREE.CapsuleGeometry(0.006, 0.014, 6, 10), accent); tip.position.set(s * 0.038, 0.262 + s * 0.012, 0.131); this.upper.add(tip); }
    this.neck.position.set(0, 0.42, 0.004); this.upper.add(this.neck); const nk = new THREE.Mesh(tint(new THREE.CylinderGeometry(0.052, 0.058, 0.16, 28), skin.clone().multiplyScalar(0.94)), skinMat); nk.position.y = 0.03; this.neck.add(nk);
    this.neck.add(this.head); this.head.position.set(0, 0.262, 0.016);
    this.head.add(headMesh(skinMat), hair(hairMat));
    for (const s of [-1, 1]) {
      const ear = new THREE.Group(), outer = new THREE.Mesh(tint(new THREE.SphereGeometry(1, 20, 16), skin), skinMat), inner = new THREE.Mesh(tint(new THREE.SphereGeometry(1, 16, 12), skin.clone().lerp(new THREE.Color('#b8442e'), 0.3)), skinMat); outer.scale.set(0.014, 0.036, 0.024); inner.scale.set(0.008, 0.022, 0.014); inner.position.set(s * 0.01, 0.001, 0.005); ear.add(outer, inner); ear.position.set(s * (HW * 0.99), -0.012, -0.008); ear.rotation.set(0, s * 0.42, s * -0.12); this.head.add(ear);
      const r = 0.039, ex = s * 0.063, ey = 0.006, eye = new THREE.Group(), ball = new THREE.Group(), cap = (q: number, a: number, m: THREE.Material) => { const k = new THREE.Mesh(new THREE.SphereGeometry(r * q, 36, 18, 0, Math.PI * 2, 0, a), m); k.rotation.x = Math.PI / 2; return k; };
      ball.add(new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24), new THREE.MeshPhysicalMaterial({ color: '#fbf7f2', roughness: 0.22, clearcoat: 0.5 })), cap(1.008, 0.56, new THREE.MeshStandardMaterial({ color: look.eyes, roughness: 0.3 })), cap(1.016, 0.33, new THREE.MeshStandardMaterial({ color: '#0d0807', roughness: 0.25 })));
      const glint = new THREE.Mesh(new THREE.SphereGeometry(0.0052, 12, 10), new THREE.MeshBasicMaterial({ color: '#fff' })), small = new THREE.Mesh(new THREE.SphereGeometry(0.0026, 10, 8), glint.material); glint.position.set(0.0105, 0.0135, r * 0.93); small.position.set(-0.009, -0.0085, r * 0.97); ball.add(glint, small);
      const lidMat = skinMat, half = tint(new THREE.SphereGeometry(r * 1.05, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), skin.clone().multiplyScalar(0.95)), lid = new THREE.Mesh(half, lidMat), low = new THREE.Mesh(half.clone(), lidMat); low.scale.y = -1; (low.material as THREE.Material).side = THREE.DoubleSide;
      // A dark edge on the upper lid stands for the lashes.
      const lash = new THREE.Mesh(new THREE.TorusGeometry(r * 1.08, 0.0026, 8, 40, Math.PI), new THREE.MeshStandardMaterial({ color: '#1a100d', roughness: 0.7 })); lash.rotation.x = Math.PI / 2; lid.add(lash);
      eye.add(ball, lid, low); eye.position.set(ex, ey, faceZ(ex, ey) - r * 0.66); eye.scale.set(1, 1.13, 1); eye.rotation.y = s * 0.16; this.head.add(eye); this.eyes.push({ ball, lid, low });
      const pts = Array.from({ length: 14 }, (_, i) => { const t = i / 13, x = s * mix(0.03, 0.096, t), y = 0.066 + 0.011 * Math.sin(t * 2.5) - 0.006 * t; return V(x, y, faceZ(x, y) + 0.003); }), brow = new THREE.Mesh(tube(pts, (t) => 0.0082 * (1 - 0.55 * t ** 1.6), 12, undefined, 0.75), hairMat); this.head.add(brow); this.brows.push(brow);
    }
    const nose = (x: number, y: number, z: number, a: number, b: number, c: number) => { const m = new THREE.Mesh(tint(new THREE.SphereGeometry(1, 24, 18), skin.clone().lerp(new THREE.Color('#d9553a'), 0.1)), skinMat); m.scale.set(a, b, c); m.position.set(x, y, faceZ(x, y) + z); this.head.add(m); return m; };
    nose(0, -0.042, 0.007, 0.0185, 0.0165, 0.0205); nose(0, -0.014, -0.006, 0.0115, 0.034, 0.014).rotation.x = -0.16; nose(0.0145, -0.046, 0.001, 0.0095, 0.0095, 0.011); nose(-0.0145, -0.046, 0.001, 0.0095, 0.0095, 0.011);
    const strip = (color: string, mat?: THREE.Material) => { const g = new THREE.BufferGeometry(), n = 25, idx: number[] = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 2 * 3), 3)); for (let i = 0; i < n - 1; i++) idx.push(i, i + n, i + 1, i + 1, i + n, i + n + 1); g.setIndex(idx); const m = new THREE.Mesh(g, mat ?? new THREE.MeshBasicMaterial({ color })); m.frustumCulled = false; this.head.add(m); return g; };
    this.lips = strip('#5b2320'); this.tongue = strip('#c4625a'); this.teeth = strip('#f4ece4');
    for (const s of [-1, 1]) {
      const pts = Array.from({ length: 26 }, () => V()), g = tube(pts.map((_, i) => V(0, i * 0.01, 0)), () => 0.05, 20), cuff = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.0105, 12, 28), top), hand = makeHand(skinMat, skin, -s); const arm = new THREE.Mesh(g, top); arm.frustumCulled = false; this.upper.add(arm, cuff, hand.o);
      this.arms.push({ side: s, shoulder: V(s * 0.148, 0.352, -0.004), g, cuff, hand, now: { ...poses.rest, p: poses.rest.p.clone(), f: poses.rest.f.clone(), n: poses.rest.n.clone() } });
      const lg = tube(Array.from({ length: 24 }, (_, i) => V(0, i * 0.02, 0)), () => 0.06, 22), leg = new THREE.Mesh(lg, dark); leg.frustumCulled = false; this.root.add(leg); this.legs.push({ side: s, g: lg, foot: V(s * 0.1, 0, s > 0 ? 0.05 : -0.01) }); this.root.add(shoe(s, this.legs.at(-1)!.foot));
    }
    const seat = new THREE.Mesh(new THREE.SphereGeometry(1, 30, 22), dark); seat.scale.set(0.138, 0.062, 0.1); seat.position.y = 0.012; this.hips.add(seat);
    shade(this.root); this.update(0, 0, true);
  }
  /** A small jump, when somebody taps them. */
  jump() { if (this.hop <= 0) this.hop = 1; }
  /** Where the face is, for placing things next to it. */
  faceAt(v: THREE.Vector3) { return this.head.getWorldPosition(v); }

  update(t: number, dt: number, still = false) {
    const ease = (k: number) => (still ? 1 : 1 - Math.exp(-dt * k)), e = ease(6.5);
    this.energy = mix(this.energy, this.speaking ? 1 : 0, ease(4)); this.hop = Math.max(0, this.hop - dt * 1.7); const air = Math.sin(Math.PI * clamp(1 - this.hop, 0, 1)) * (this.hop > 0 ? 1 : 0), E = this.energy, breath = Math.sin(t * 1.7);
    const sway = Math.sin(t * 0.52) * 0.012 + Math.sin(t * 1.9) * 0.006 * E;
    this.root.position.y = air * 0.085; this.hips.position.set(sway, 0.74 - Math.abs(sway) * 0.15 - (this.hop > 0.85 ? (this.hop - 0.85) * 0.2 : 0), 0); this.hips.rotation.z = -sway * 1.6;
    this.upper.rotation.set(breath * 0.006 + 0.015 * E, this.face.x * 0.12 + Math.sin(t * 0.8) * 0.03 * E, sway * 2.1 + Math.sin(t * 1.3) * 0.012 * E); this.upper.scale.set(1 + breath * 0.004, 1, 1 + breath * 0.008);

    // The eyes get there first, and the head follows.
    this.look.lerp(this.gaze, ease(11)); this.face.lerp(this.gaze, ease(3.6));
    const tilt = this.gesture === 'wave' || this.gesture === 'hello' ? -0.09 : Math.sin(t * 0.7) * 0.03;
    this.neck.rotation.set(-this.face.y * 0.16, this.face.x * 0.3, 0); this.head.rotation.set(-this.face.y * 0.16 + Math.sin(t * 3.1) * 0.022 * E + Math.sin(t * 5.3) * 0.012 * E, this.face.x * 0.3 + Math.sin(t * 1.1) * 0.05 * E, tilt + Math.sin(t * 1.6) * 0.025 * E);
    if (!still && t > this.nextBlink) { this.blink = 1; this.nextBlink = t + 1.8 + Math.random() * 3.2; } this.blink = Math.max(0, this.blink - dt * 6.5);
    const shut = Math.sin(Math.PI * clamp(this.blink, 0, 1)), joy = clamp((this.smile - 0.35) * 1.4, 0, 0.5);
    this.eyes.forEach(({ ball, lid, low }) => { ball.rotation.set(-clamp(this.look.y * 0.3, -0.3, 0.3), clamp(this.look.x * 0.42, -0.42, 0.42), 0); lid.rotation.x = mix(-0.62 - this.look.y * 0.12, 0.55, shut); low.rotation.x = mix(1.12 - joy * 0.5, 0.42, shut); });
    this.brows.forEach((b) => { b.position.y = mix(b.position.y, 0.004 * joy * 2 + E * Math.max(0, Math.sin(t * 1.45)) * 0.008 + (this.gesture === 'wave' ? 0.007 : 0), ease(8)); });

    this.open = mix(this.open, this.mouthOpen, ease(24)); this.width = mix(this.width, this.mouthWide, ease(18)); this.smile = mix(this.smile, this.glad, ease(5)); this.mouth();

    const [l, r] = plan[this.gesture];
    for (const a of this.arms) {
      const want = poses[a.side < 0 ? l : r], live = (a.side < 0 ? l : r) as string, n = a.now, k = live === 'rest' ? ease(4.6) : e, beat = t * 2.6 + (a.side > 0 ? 1.4 : 0);
      const p = want.p.clone(), f = want.f.clone();
      if (live === 'wave' && !still) { const w = Math.sin(t * 8.5); p.x += w * 0.03; f.x += w * 0.42; } else if (live !== 'rest' && !still) { p.y += Math.sin(beat) * 0.02 + Math.sin(beat * 1.7) * 0.012; p.x += Math.cos(beat * 0.8) * 0.016; f.y += Math.sin(beat + 0.6) * 0.2; } else p.z += Math.sin(t * 0.52) * 0.006;
      p.y += air * (live === 'rest' ? 0.06 : 0.02); p.x += air * (live === 'rest' ? 0.05 : 0);
      n.p.lerp(p, k); n.f.lerp(f, k * 1.1 > 1 ? 1 : k * 1.1); n.n.lerp(want.n, k); n.curl = mix(n.curl, want.curl, k); n.point = mix(n.point, want.point, k); this.bend(a);
    }
    for (const g of this.legs) {
      const hip = V(g.side * 0.074 + this.hips.position.x, this.hips.position.y - 0.02, 0), foot = V(g.foot.x, 0.075, g.foot.z - 0.022), knee = hip.clone().lerp(foot, 0.5).add(V(g.side * 0.008, 0, 0.018 + (0.74 - this.hips.position.y) * 0.9)), c = new THREE.CatmullRomCurve3([hip, hip.clone().lerp(knee, 0.5).add(V(g.side * 0.006, 0, 0.008)), knee, knee.clone().lerp(foot, 0.5).add(V(0, 0, -0.006)), foot]);
      tube(c.getPoints(23), (q) => mix(0.084, 0.052, step(q, 0, 0.62)) + Math.sin(q * 60) * 0.0016 * step(q, 0.78, 1) + 0.005 * step(q, 0.94, 1), 22, g.g);
    }
  }
  /** Two bones from the shoulder to the hand, with the elbow low and a little out. */
  private bend(a: (typeof this.arms)[number]) {
    const at = a.now.p.clone(); at.x *= a.side; const f = a.now.f.clone(), n = a.now.n.clone(); f.x *= a.side; n.x *= a.side; f.normalize(); n.addScaledVector(f, -n.dot(f)).normalize();
    const A = 0.19, B = 0.185, d = at.clone().sub(a.shoulder), len = clamp(d.length(), 0.08, A + B - 0.004); d.normalize(); at.copy(a.shoulder).addScaledVector(d, len);
    const pole = V(a.side * 0.5, -0.85, -0.55); pole.addScaledVector(d, -pole.dot(d)).normalize(); const x = (A * A - B * B + len * len) / (2 * len), h = Math.sqrt(Math.max(0, A * A - x * x)), elbow = a.shoulder.clone().addScaledVector(d, x).addScaledVector(pole, h), inside = V(a.side * 0.1, 0.345, -0.004);
    const near = a.shoulder.clone().lerp(elbow, 0.55), far = elbow.clone().lerp(at, 0.45), c = new THREE.CatmullRomCurve3([inside, a.shoulder, near, elbow, far, at], false, 'centripetal');
    tube(c.getPoints(25), (q) => mix(0.064, 0.041, step(q, 0.1, 0.95)) + Math.sin(q * 46) * 0.0016 * step(q, 0.35, 0.6), 20, a.g);
    const wrist = at.clone().sub(elbow).normalize(); a.cuff.position.copy(at).addScaledVector(wrist, 0.001); a.cuff.quaternion.setFromUnitVectors(V(0, 0, 1), wrist);
    a.hand.o.position.copy(at).addScaledVector(wrist, 0.006); a.hand.o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V().crossVectors(f, n), f, n)); a.hand.curl(a.now.curl, a.now.point);
  }
  private mouth() {
    const n = 25, w = 0.035 + this.width * 0.012 + this.smile * 0.01 - this.open * 0.006, y0 = -0.098, h = this.open * 0.034, set = (g: THREE.BufferGeometry, f: (t: number) => [number, number, boolean], off: number, shrink = 1) => {
      const p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < n; i++) { const t = (i / (n - 1)) * 2 - 1, x = t * w * shrink, [a, b] = f(t * shrink); p.setXYZ(i, x, a, faceZ(x, a) + off); p.setXYZ(i + n, x, b, faceZ(x, b) + off); } p.needsUpdate = true;
    };
    const mid = (t: number) => y0 + this.smile * 0.025 * (t * t - 0.3), gap = (t: number) => (1 - t * t) ** 0.55, hi = (t: number) => mid(t) + h * 0.3 * gap(t) + 0.0019 * (1 - t ** 6), lo = (t: number) => mid(t) - h * 0.8 * gap(t) - 0.0019 * (1 - t ** 6);
    set(this.lips, (t) => [hi(t), lo(t), true], 0.0022);
    const show = step(this.open, 0.12, 0.3); set(this.teeth, (t) => { const a = hi(t) - 0.0014; return [a, a - Math.min(0.0085, (a - lo(t)) * 0.42) * show, true]; }, 0.0034, 0.84);
    set(this.tongue, (t) => { const b = lo(t) + 0.0012; return [b + (hi(t) - b) * 0.36 * show * (1 - (t / 0.62) ** 2), b, true]; }, 0.003, 0.6);
  }
}

function shoe(s: number, at: THREE.Vector3) {
  const o = new THREE.Group(), white = new THREE.MeshPhysicalMaterial({ color: '#fdfaf4', roughness: 0.55, clearcoat: 0.15 }), sole = new THREE.MeshStandardMaterial({ color: '#f1ece2', roughness: 0.7 }), mark = new THREE.MeshStandardMaterial({ color: look.accent, roughness: 0.6 });
  const outline = (k: number) => { const sh = new THREE.Shape(), pts: THREE.Vector2[] = []; for (let i = 0; i < 48; i++) { const a = (i / 48) * Math.PI * 2, y = Math.sin(a), x = Math.cos(a) * (0.046 + 0.008 * step(y, -0.2, 0.7)) * k; pts.push(new THREE.Vector2(x + 0.005 * s * step(y, 0, 1), y * 0.108 * k + 0.034)); } sh.setFromPoints(pts); return sh; };
  const base = new THREE.Mesh(new THREE.ExtrudeGeometry(outline(0.97), { depth: 0.016, bevelEnabled: true, bevelSize: 0.005, bevelThickness: 0.005, bevelSegments: 4 }), sole); base.rotation.x = Math.PI / 2; base.position.y = 0.022; o.add(base);
  const g = new THREE.SphereGeometry(1, 40, 28), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = step(z, -0.4, 0.75), up = Math.max(0, y); p.setXYZ(i, x * (0.044 + 0.008 * f), 0.022 + up * mix(0.088, 0.044, f) + Math.min(0, y) * 0.01, z * 0.104 + 0.034); } g.computeVertexNormals(); o.add(new THREE.Mesh(g, white));
  for (let i = 0; i < 3; i++) { const l = new THREE.Mesh(new THREE.CapsuleGeometry(0.0038, 0.03, 4, 8), white); l.rotation.z = Math.PI / 2; l.position.set(0, 0.085 - i * 0.0095, 0.05 + i * 0.018); o.add(l); }
  const tab = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), mark); tab.scale.set(0.02, 0.024, 0.01); tab.position.set(0, 0.062, -0.062); o.add(tab);
  o.position.copy(at); o.rotation.y = s * 0.26; return o;
}
