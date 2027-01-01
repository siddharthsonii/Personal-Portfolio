import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { finishes } from './content';

/* A laptop built from code, part by part, so it can come apart. Width runs along x, depth along z. The top of the keyboard deck is at y = 0. */
export const W = 3.04, D = 2.1, SW = 2.91, SH = SW / 1.6;
const rect = (w: number, h: number, r: number) => { const s = new THREE.Shape(), x = w / 2, y = h / 2; s.moveTo(-x + r, -y).lineTo(x - r, -y).absarc(x - r, -y + r, r, -Math.PI / 2, 0).lineTo(x, y - r).absarc(x - r, y - r, r, 0, Math.PI / 2).lineTo(-x + r, y).absarc(-x + r, y - r, r, Math.PI / 2, Math.PI).lineTo(-x, -y + r).absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5); return s; };
/** A flat plate with soft edges, lying on the ground with its top at y = 0. */
const plate = (w: number, d: number, h: number, r: number, b = 0.012) => { const g = new THREE.ExtrudeGeometry(rect(w - b * 2, d - b * 2, r), { depth: h - b * 2, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 5, curveSegments: 20 }); g.rotateX(-Math.PI / 2); g.translate(0, -h + b, 0); return g; };
const sheet = (w: number, d: number, r: number) => { const g = new THREE.ShapeGeometry(rect(w, d, r), 20), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / d + 0.5); return g; };
const draw = (w: number, h: number, f: (c: CanvasRenderingContext2D) => void) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')!); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const FONT = '-apple-system, "SF Pro Display", "Host Grotesk Variable", system-ui, sans-serif';

/* The keys, row by row: what is printed, and how wide each one is. */
const rows: [string, number][][] = [
  [['esc', 1.5], ...Array.from({ length: 12 }, (_, i) => [`F${i + 1}`, 1] as [string, number]), ['', 1]],
  [...'`1234567890-='].map((k) => [k, 1] as [string, number]).concat([['delete', 1.5]]),
  [['tab', 1.5] as [string, number], ...[...'QWERTYUIOP[]\\'].map((k) => [k, 1] as [string, number])],
  [['caps', 1.8] as [string, number], ...[...'ASDFGHJKL;\''].map((k) => [k, 1] as [string, number]), ['return', 1.7]],
  [['shift', 2.3] as [string, number], ...[...'ZXCVBNM,./'].map((k) => [k, 1] as [string, number]), ['shift', 2.2]],
  [['fn', 1], ['ctrl', 1], ['alt', 1], ['cmd', 1.25], ['', 5.3], ['cmd', 1.25], ['alt', 1], ['‹', 0.9], ['›', 0.9], ['', 0.9]],
];

export class Laptop {
  root = new THREE.Group(); lid = new THREE.Group(); panel = new THREE.Group(); deck = new THREE.Group(); board = new THREE.Group(); battery = new THREE.Group(); base = new THREE.Group(); shadow: THREE.Mesh; key: THREE.Mesh; hinge: THREE.Mesh; disks: THREE.Group[] = [];
  private metal = new THREE.MeshPhysicalMaterial({ color: finishes[0][1], metalness: 0.92, roughness: 0.34, clearcoat: 0.15, clearcoatRoughness: 0.5 }); private to = new THREE.Color(finishes[0][1]); private light: THREE.MeshBasicMaterial; private chip: THREE.MeshStandardMaterial;

  constructor() {
    const { metal } = this, add = (g: THREE.BufferGeometry, m: THREE.Material, to: THREE.Object3D, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); to.add(o); return o; }, black = new THREE.MeshPhysicalMaterial({ color: '#0b0b0c', roughness: 0.28, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.08 }), matte = new THREE.MeshStandardMaterial({ color: '#17171a', roughness: 0.62 });
    this.root.add(this.base, this.battery, this.board, this.deck, this.lid);

    // The deck: a plate with a keyboard, a trackpad and two rows of speaker holes.
    add(plate(W, D, 0.055, 0.13), metal, this.deck); const flat = (w: number, d: number, r: number, m: THREE.Material, x: number, y: number, z: number, to: THREE.Object3D) => { const o = add(sheet(w, d, r), m, to, x, y, z); o.rotation.x = -Math.PI / 2; return o; };
    const kw = 2.5, kd = 0.98, kz = -0.37; flat(kw + 0.04, kd + 0.04, 0.045, new THREE.MeshStandardMaterial({ color: '#0a0a0b', roughness: 0.8 }), 0, 0.0012, kz, this.deck);
    const unit = (kw - 0.03) / 14.5, rh = (kd - 0.03) / 5.65, places: [number, number, number, number, string][] = []; let z = kz - kd / 2 + 0.015;
    rows.forEach((row, i) => { const h = i ? rh : rh * 0.65, sum = row.reduce((n, k) => n + k[1], 0), u = (unit * 14.5) / sum; let x = -kw / 2 + 0.015; for (const [t, n] of row) { places.push([x + (n * u) / 2, z + h / 2, n * u - 0.022, h - 0.022, t]); x += n * u; } z += h; });
    const cap = new RoundedBoxGeometry(1, 0.03, 1, 3, 0.012), keys = new THREE.InstancedMesh(cap, matte, places.length), m = new THREE.Matrix4(); places.forEach(([x, kz2, w, d], i) => keys.setMatrixAt(i, m.makeScale(w, 1, d).setPosition(x, 0.008, kz2))); this.deck.add(keys);
    const last = places[13]; this.key = add(new RoundedBoxGeometry(last[2], 0.032, last[3], 3, 0.01), new THREE.MeshStandardMaterial({ color: '#17171a', emissive: '#ff6a1f', emissiveIntensity: 0, roughness: 0.4 }), this.deck, last[0], 0.0085, last[1]);
    flat(kw, kd, 0.02, new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, depthWrite: false, map: draw(2048, Math.round((2048 * kd) / kw), (c) => { const s = 2048 / kw; c.fillStyle = '#e9e9ee'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const [x, kz2, , d, t] of places) { c.font = `500 ${t.length > 1 ? 19 : 36}px ${FONT}`; if (d > 0.05) c.fillText(t, (x + kw / 2) * s, (kz2 - kz + kd / 2) * s); } }) }), 0, 0.0245, kz, this.deck);
    flat(1.16, 0.74, 0.05, new THREE.MeshStandardMaterial({ color: '#000', transparent: true, opacity: 0.22 }), 0, 0.0008, 0.58, this.deck); flat(1.148, 0.728, 0.045, metal, 0, 0.0016, 0.58, this.deck);
    const hole = new THREE.CircleGeometry(0.0062, 8), holes = new THREE.InstancedMesh(hole, new THREE.MeshBasicMaterial({ color: '#1a0f0a' }), 2 * 5 * 44), rot = new THREE.Matrix4().makeRotationX(-Math.PI / 2); let n = 0; for (const s of [-1, 1]) for (let a = 0; a < 5; a++) for (let b = 0; b < 44; b++) holes.setMatrixAt(n++, m.makeTranslation(s * (1.325 + a * 0.026), 0.0012, kz - kd / 2 + 0.012 + b * 0.0222).multiply(rot)); this.deck.add(holes);

    // The lid. Closed, it lies on the deck with the display facing down.
    this.lid.position.set(0, 0.022, -D / 2 + 0.035); const shell = add(plate(W, D - 0.06, 0.036, 0.13, 0.01), metal, this.lid, 0, 0.042, (D - 0.06) / 2 + 0.01); const hinge = add(new THREE.CylinderGeometry(0.032, 0.032, W * 0.72, 24), new THREE.MeshStandardMaterial({ color: '#1b1b1d', roughness: 0.5, metalness: 0.6 }), this.root, 0, -0.004, -D / 2 + 0.03); hinge.rotation.z = Math.PI / 2; this.hinge = hinge; void shell;
    // A kite on the back, where others put a logo.
    const kite = new THREE.Shape([[0, 0.17], [0.13, 0.03], [0, -0.17], [-0.13, 0.03]].map(([x, y]) => new THREE.Vector2(x, y))), mark = add(new THREE.ShapeGeometry(kite), new THREE.MeshPhysicalMaterial({ color: '#fff', metalness: 1, roughness: 0.08, side: THREE.DoubleSide }), this.lid, 0, 0.0432, (D - 0.06) / 2); mark.rotation.x = -Math.PI / 2; mark.rotation.z = Math.PI;
    this.lid.add(this.panel); this.panel.position.set(0, 0.005, (D - 0.06) / 2 + 0.01); const glass = add(sheet(W - 0.035, D - 0.095, 0.115), black, this.panel); glass.rotation.x = Math.PI / 2; const rim = add(plate(W - 0.05, D - 0.11, 0.012, 0.11, 0.003), matte, this.panel, 0, 0.0125, 0); rim.castShadow = false;
    this.light = new THREE.MeshBasicMaterial({ toneMapped: false }); const face = add(sheet(SW, SH, 0.05), this.light, this.panel, 0, -0.0016, 0.012); face.rotation.x = Math.PI / 2; const dot = add(new THREE.CircleGeometry(0.009, 20), new THREE.MeshBasicMaterial({ color: '#2b2b30' }), this.panel, 0, -0.0018, (D - 0.06) / 2 - 0.042); dot.rotation.x = Math.PI / 2;

    // The board: a chip, its memory, two fans and copper pipes.
    const pcb = new THREE.MeshStandardMaterial({ color: '#211d1b', roughness: 0.6, metalness: 0.2 }), steel = new THREE.MeshStandardMaterial({ color: '#c9c6c2', metalness: 0.9, roughness: 0.3 }), copper = new THREE.MeshStandardMaterial({ color: '#d9824a', metalness: 1, roughness: 0.28 }), dark = new THREE.MeshStandardMaterial({ color: '#0e0e10', roughness: 0.5, metalness: 0.3 }), box = (w: number, h: number, d: number, r = 0.008) => new RoundedBoxGeometry(w, h, d, 3, r);
    add(plate(2.72, 0.78, 0.024, 0.06, 0.005), pcb, this.board, 0, -0.07, -0.56);
    for (const s of [-1, 1]) { const f = new THREE.Group(); f.position.set(s * 1.0, -0.052, -0.56); this.board.add(f); add(new THREE.CylinderGeometry(0.31, 0.31, 0.034, 60), dark, f); const ring = add(new THREE.TorusGeometry(0.31, 0.012, 12, 70), steel, f, 0, 0.017, 0); ring.rotation.x = Math.PI / 2; add(new THREE.CylinderGeometry(0.1, 0.1, 0.042, 40), steel, f, 0, 0.004, 0); const blades = new THREE.InstancedMesh(box(0.19, 0.016, 0.01, 0.004), new THREE.MeshStandardMaterial({ color: '#3a3838', roughness: 0.4, metalness: 0.5 }), 30); for (let i = 0; i < 30; i++) { const a = (i / 30) * Math.PI * 2; blades.setMatrixAt(i, new THREE.Matrix4().makeRotationY(a).multiply(new THREE.Matrix4().makeTranslation(0.2, 0.019, 0)).multiply(new THREE.Matrix4().makeRotationY(0.5))); } f.add(blades); }
    add(box(0.5, 0.03, 0.5, 0.012), steel, this.board, 0, -0.058, -0.56); this.chip = new THREE.MeshStandardMaterial({ color: '#fff', roughness: 0.35, metalness: 0.4, emissive: '#fff', emissiveIntensity: 0.35, map: null }); const face2 = draw(512, 512, (c) => { c.fillStyle = '#121214'; c.fillRect(0, 0, 512, 512); c.strokeStyle = '#ff7a33'; c.lineWidth = 7; c.strokeRect(34, 34, 444, 444); c.fillStyle = '#fff'; c.font = `600 210px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('AI', 256, 268); }); this.chip.map = this.chip.emissiveMap = face2; add(box(0.35, 0.02, 0.35, 0.006), dark, this.board, 0, -0.036, -0.56); flat(0.345, 0.345, 0.012, this.chip, 0, -0.0255, -0.56, this.board);
    for (const [x, zz] of [[-0.42, -0.72], [-0.42, -0.42], [0.42, -0.72], [0.42, -0.42]]) add(box(0.2, 0.02, 0.2, 0.005), dark, this.board, x, -0.058, zz); for (const s of [-1, 1]) { const c = new THREE.CatmullRomCurve3([[s * 0.2, -0.05, -0.66], [s * 0.5, -0.05, -0.86], [s * 0.95, -0.05, -0.9]].map((p) => new THREE.Vector3(...(p as [number, number, number])))); const pipe = add(new THREE.TubeGeometry(c, 40, 0.024, 12), copper, this.board); pipe.scale.y = 0.5; pipe.position.y = -0.022; }
    const bits = new THREE.InstancedMesh(box(0.034, 0.014, 0.02, 0.003), copper, 60); for (let i = 0; i < 60; i++) bits.setMatrixAt(i, m.makeTranslation((((i * 37) % 60) / 60 - 0.5) * 1.25, -0.062, -0.25 - ((i * 13) % 5) * 0.022)); this.board.add(bits);
    // Six cells
    const cell = new THREE.MeshStandardMaterial({ color: '#26262a', roughness: 0.45, metalness: 0.25 }), label = new THREE.MeshStandardMaterial({ color: '#ff7a33', roughness: 0.5 }); [[-1.02, 0.66], [-0.34, 0.6], [0.34, 0.6], [1.02, 0.66]].forEach(([x, w]) => { add(box(w, 0.05, 0.98, 0.02), cell, this.battery, x, -0.085, 0.42); add(box(w * 0.5, 0.002, 0.03, 0.001), label, this.battery, x, -0.0585, 0.78); });
    // The bottom
    add(plate(W, D, 0.075, 0.13, 0.016), metal, this.base, 0, -0.05); flat(W - 0.16, D - 0.16, 0.08, new THREE.MeshStandardMaterial({ color: '#1a1816', roughness: 0.7, metalness: 0.4 }), 0, -0.0485, 0, this.base); for (const x of [-1.25, 1.25]) for (const zz of [-0.8, 0.8]) add(new THREE.CylinderGeometry(0.07, 0.06, 0.014, 30), matte, this.base, x, -0.131, zz);

    // Three stores of data, which rise when the base is being talked about
    [-0.86, 0, 0.86].forEach((x) => { const g = new THREE.Group(); g.position.set(x, -0.047, 0.02); this.base.add(g); this.disks.push(g); for (let i = 0; i < 3; i++) { add(new THREE.CylinderGeometry(0.27, 0.27, 0.012, 60), dark, g, 0, 0.006 + i * 0.015, 0); add(new THREE.CylinderGeometry(0.272, 0.272, 0.003, 60), copper, g, 0, 0.0135 + i * 0.015, 0); } });

    this.shadow = add(new THREE.PlaneGeometry(W * 1.75, D * 1.9), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, map: draw(512, 512, (c) => { c.filter = 'blur(34px)'; c.fillStyle = 'rgba(30,20,14,0.62)'; c.beginPath(); c.roundRect(112, 122, 288, 268, 30); c.fill(); }) }), this.root, 0, -0.142, 0.05); this.shadow.rotation.x = -Math.PI / 2;
    this.root.traverse((o) => { o.frustumCulled = false; });
  }
  show(t: THREE.Texture) { if (this.light.map !== t) { this.light.map = t; this.light.needsUpdate = true; } }
  bright(k: number) { this.light.color.setScalar(k); }
  paint(hex: string) { this.to.set(hex); }
  /** `open` in radians, `apart` from 0 to 1, and the part that is being talked about, or -1. */
  pose(open: number, apart: number, part: number, k: number) {
    this.metal.color.lerp(this.to, k); this.lid.rotation.x = -open; const gap = 0.52 * apart, mix = (o: THREE.Object3D, y: number, x: number, z = 0) => { o.position.y += (y - o.position.y) * k; o.position.x += (x - o.position.x) * k; o.position.z += (z - o.position.z) * k; }, on = (i: number) => (part === i ? 1 : 0) * apart;
    const up = (i: number) => (part >= i ? 8 * apart : 0);
    mix(this.deck, gap * 1.5 + up(2), 0, on(1) * 0.34); mix(this.board, gap * 0.72 + on(2) * 0.3 + up(3), 0); mix(this.battery, gap * 0.1 + on(3) * 0.3 + up(4), 0); mix(this.base, -gap * 0.62 + on(4) * 0.3, 0); const tallNow = 1 + on(4) * 8; this.disks.forEach((d, i) => { d.scale.y += (tallNow * (1 - i * 0.22) - d.scale.y) * k; });
    this.hinge.position.y = this.lid.position.y - 0.026; const lidY = 0.022 + gap * 1.5 + up(2); this.lid.position.y += (lidY - this.lid.position.y) * k; this.lid.position.z = -D / 2 + 0.035; mix(this.panel, 0.005 - apart * 0.3 - on(0) * 0.28, 0, (D - 0.06) / 2 + 0.01);
    (this.key.material as THREE.MeshStandardMaterial).emissiveIntensity += (on(1) * 2.4 - (this.key.material as THREE.MeshStandardMaterial).emissiveIntensity) * k; this.key.position.y += (0.0085 + on(1) * 0.1 - this.key.position.y) * k; this.chip.emissiveIntensity += (0.3 + on(2) * 0.9 - this.chip.emissiveIntensity) * k;
    (this.shadow.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 1 - apart * 4);
  }
}
