import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Character } from './character';

/* His studio: one blue room, a desk, a screen that types, a lamp, a plant and a kite. */
const BLUE = '#1f45e0', box = (w: number, h: number, d: number, r = 0.01) => new RoundedBoxGeometry(w, h, d, 4, r), flat = (color: string, roughness = 0.75) => new THREE.MeshStandardMaterial({ color, roughness });
const code = [['const', ' me = {'], ['  name:', ' "Siddharth",'], ['  city:', ' "Bengaluru",'], ['  team:', ' "Aquera Labs",'], ['  builds:', ' ["Planora",'], ['', '    "Visora", "Offerly"],'], ['};', ''], ['while', ' (curious) {'], ['  build', '(me);'], ['  ship', '(me);'], ['}', '']];

export class Stage {
  me = new Character(); private r: THREE.WebGLRenderer; private scene = new THREE.Scene(); private cam = new THREE.PerspectiveCamera(24, 1, 0.1, 40); private clock = new THREE.Timer(); private t = 0; private id = 0; private live = true; private lost = false;
  private screen = document.createElement('canvas'); private tex = new THREE.CanvasTexture(this.screen); private typed = 0; private kite = new THREE.Group(); private head = new THREE.Vector3(); private ray = new THREE.Raycaster();
  tick: (t: number) => void = () => {};

  constructor(private canvas: HTMLCanvasElement, private still: boolean) {
    const r = (this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.02;
    const env = new THREE.PMREMGenerator(r), s = this.scene; s.environment = env.fromScene(new RoomEnvironment(), 0.05).texture; s.environmentIntensity = 0.34; s.background = new THREE.Color(BLUE); env.dispose();
    const key = new THREE.DirectionalLight('#fff1dd', 2.15); key.position.set(-2.2, 3.6, 3.4); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 7; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.012; Object.assign(key.shadow.camera, { left: -2.2, right: 2.2, top: 2.4, bottom: -1.4, near: 1, far: 10 }); key.target.position.set(0.3, 0.7, -0.3);
    const rim = new THREE.DirectionalLight('#8fb0ff', 2.6); rim.position.set(2.8, 2.6, -1.3); const fill = new THREE.HemisphereLight('#c9d8ff', '#1d3cc0', 0.95); s.add(key, key.target, rim, fill, this.me.root);
    this.room(); this.draw(99); canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.lost = true; }); canvas.addEventListener('webglcontextrestored', () => { this.lost = false; this.size(); });
  }
  private put(g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, to: THREE.Object3D = this.scene) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; to.add(o); return o; }
  private room() {
    // The floor bends up into the wall, so the room has no corner.
    const pts: [number, number][] = [[6, 0]], R = 0.9, back = -1.75; for (let i = 0; i <= 20; i++) { const a = (i / 20) * (Math.PI / 2); pts.push([back + R - Math.sin(a) * R, R - Math.cos(a) * R]); } pts.push([back, 9]);
    const pos: number[] = [], idx: number[] = []; pts.forEach(([z, y], i) => { pos.push(-14, y, z, 14, y, z); if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k, k - 1, k + 1); } }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const wall = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#1a3fd6', roughness: 0.92, side: THREE.DoubleSide, envMapIntensity: 0.5 })); wall.receiveShadow = true; this.scene.add(wall);

    const wood = flat('#e9b981', 0.6), ink = flat('#121b46', 0.55), butter = flat('#ffe9c2'), amber = flat('#ffb03a', 0.5), desk = new THREE.Group(); desk.position.set(0.5, 0, -0.78); this.scene.add(desk);
    this.put(box(1.56, 0.042, 0.66, 0.018), wood, 0, 0.79, 0, desk); for (const x of [-0.68, 0.68]) { this.put(box(0.055, 0.76, 0.055, 0.014), ink, x, 0.39, 0, desk); this.put(box(0.06, 0.03, 0.56, 0.012), ink, x, 0.018, 0, desk); } this.put(box(0.34, 0.17, 0.5, 0.016), butter, 0.48, 0.68, 0, desk); this.put(box(0.1, 0.014, 0.014, 0.006), ink, 0.48, 0.69, 0.257, desk);
    // The screen
    const mon = new THREE.Group(); mon.position.set(0.13, 0.811, -0.08); mon.rotation.y = -0.16; desk.add(mon); this.put(box(0.26, 0.014, 0.18, 0.006), ink, 0, 0.007, 0, mon); this.put(box(0.05, 0.2, 0.03, 0.01), ink, 0, 0.1, -0.03, mon); this.put(box(0.76, 0.45, 0.03, 0.014), ink, 0, 0.37, 0, mon);
    this.screen.width = 1024; this.screen.height = 592; this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8; const face = this.put(new THREE.PlaneGeometry(0.73, 0.422), new THREE.MeshBasicMaterial({ map: this.tex, toneMapped: false }), 0, 0.37, 0.0158, mon); face.castShadow = false;
    const glow = new THREE.PointLight('#ffb35a', 1.5, 2.4, 1.7); glow.position.set(0.13, 1.2, -0.42); desk.add(glow);
    // Keyboard, mouse, mug, books
    this.put(box(0.42, 0.02, 0.14, 0.009), butter, 0.06, 0.822, 0.19, desk); const cap = box(0.024, 0.012, 0.024, 0.004), keys = new THREE.InstancedMesh(cap, flat('#ffffff', 0.6), 56), m = new THREE.Matrix4(), c = new THREE.Color(); let n = 0; for (let y = 0; y < 4; y++) for (let x = 0; x < 14; x++) { keys.setMatrixAt(n, m.makeTranslation(0.06 - 0.188 + x * 0.029, 0.836, 0.146 + y * 0.029)); keys.setColorAt(n++, c.set((x === 13 && y === 2) || (x === 0 && y === 0) ? '#ffb03a' : '#fffaf0')); } desk.add(keys);
    const mouse = this.put(new THREE.SphereGeometry(1, 24, 16), butter, 0.36, 0.82, 0.2, desk); mouse.scale.set(0.029, 0.02, 0.046); const mug = new THREE.Group(); mug.position.set(-0.4, 0.811, 0.14); desk.add(mug); this.put(new THREE.CylinderGeometry(0.04, 0.036, 0.09, 30), amber, 0, 0.045, 0, mug); this.put(new THREE.CylinderGeometry(0.034, 0.034, 0.002, 24), flat('#3b1d10', 0.3), 0, 0.0905, 0, mug); this.put(new THREE.TorusGeometry(0.026, 0.0065, 10, 24), amber, -0.044, 0.046, 0, mug);
    ['#ff6b4a', '#ffe9c2', '#6f93ff'].forEach((col, i) => { const b = this.put(box(0.24 - i * 0.02, 0.032, 0.17, 0.005), flat(col), 0.6, 0.828 + i * 0.033, -0.04, desk); b.rotation.y = 0.16 - i * 0.2; });
    // The lamp leans over from the right
    const lamp = new THREE.Group(); lamp.position.set(0.64, 0.91, -0.05); desk.add(lamp); this.put(new THREE.CylinderGeometry(0.058, 0.062, 0.018, 30), amber, 0, 0.01, 0, lamp); const rod = (a: THREE.Vector3, b: THREE.Vector3) => { const d = b.clone().sub(a), o = this.put(new THREE.CylinderGeometry(0.0075, 0.0075, d.length(), 12), amber, 0, 0, 0, lamp); o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); }, j = new THREE.Vector3(0.1, 0.3, 0), k = new THREE.Vector3(-0.06, 0.53, 0.05); rod(new THREE.Vector3(0, 0.02, 0), j); rod(j, k);
    const hat = new THREE.Group(); hat.position.copy(k); hat.rotation.z = -0.55; lamp.add(hat); const cone = this.put(new THREE.CylinderGeometry(0.03, 0.084, 0.105, 34, 1, true), new THREE.MeshStandardMaterial({ color: '#ffb03a', roughness: 0.5, side: THREE.DoubleSide }), 0, -0.03, 0, hat); cone.castShadow = false; this.put(new THREE.SphereGeometry(0.03, 20, 16), new THREE.MeshBasicMaterial({ color: '#fff3d4' }), 0, -0.05, 0, hat).castShadow = false;
    // A plant on the floor
    const plant = new THREE.Group(); plant.position.set(-0.68, 0, -0.95); this.scene.add(plant); this.put(new THREE.CylinderGeometry(0.145, 0.11, 0.25, 36), flat('#ff6b4a'), 0, 0.125, 0, plant); this.put(new THREE.CylinderGeometry(0.13, 0.13, 0.01, 30), flat('#2a1712', 1), 0, 0.247, 0, plant); const green = new THREE.MeshStandardMaterial({ color: '#1f8f6b', roughness: 0.6, side: THREE.DoubleSide });
    for (let i = 0; i < 13; i++) { const a = i * 2.4, h = 0.5 + ((i * 7) % 5) * 0.085, out = 0.14 + ((i * 3) % 4) * 0.05, lg = new THREE.PlaneGeometry(1, 1, 6, 16), p = lg.attributes.position; for (let q = 0; q < p.count; q++) { const u = p.getY(q) + 0.5, w = p.getX(q), wd = 0.1 * Math.sin(Math.PI * u ** 0.75) + 0.008; p.setXYZ(q, w * wd, 0.22 + h * (u - 0.22 * u * u), out * u * u * 1.7 + Math.abs(w) * 0.05 * Math.sin(Math.PI * u)); } lg.computeVertexNormals(); this.put(lg, green, 0, 0, 0, plant).rotation.y = a; }
    // The kite from Planora, pinned to the wall
    const K = this.kite; K.position.set(0.72, 1.95, -1.66); K.rotation.z = -0.24; this.scene.add(K); const tri = (a: number[], b: number[], d: number[], col: string) => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute([...a, 0, ...b, 0, ...d, 0], 3)); q.computeVertexNormals(); const o = this.put(q, new THREE.MeshStandardMaterial({ color: col, roughness: 0.8, side: THREE.DoubleSide }), 0, 0, 0, K); o.receiveShadow = false; }; tri([0, 0.24], [-0.2, 0.03], [0, 0.03], '#ffb03a'); tri([0, 0.24], [0, 0.03], [0.2, 0.03], '#ff6b4a'); tri([-0.2, 0.03], [0, -0.26], [0, 0.03], '#ff6b4a'); tri([0, 0.03], [0, -0.26], [0.2, 0.03], '#ffe9c2');
    const tail = new THREE.CatmullRomCurve3([[0, -0.26], [0.05, -0.36], [-0.03, -0.46], [0.05, -0.58], [0.0, -0.68]].map(([x, y]) => new THREE.Vector3(x, y, 0))); this.put(new THREE.TubeGeometry(tail, 40, 0.0035, 6), flat('#ffe9c2'), 0, 0, 0, K); [0.3, 0.6, 0.92].forEach((u, i) => { const q = tail.getPoint(u), b = this.put(new THREE.ConeGeometry(0.018, 0.05, 4), i % 2 ? amber : flat('#ff6b4a'), q.x - 0.022, q.y, 0, K), d = this.put(new THREE.ConeGeometry(0.018, 0.05, 4), b.material as THREE.Material, q.x + 0.022, q.y, 0, K); b.rotation.z = -Math.PI / 2; d.rotation.z = Math.PI / 2; });
  }
  /** The first `n` letters of the file on his screen. */
  private draw(n: number) {
    const c = this.screen.getContext('2d')!; c.fillStyle = '#0c1438'; c.fillRect(0, 0, 1024, 592); c.font = '500 37px "JetBrains Mono Variable", ui-monospace, Menlo, monospace'; c.textBaseline = 'top'; let left = n;
    for (let i = 0; i < code.length && left >= 0; i++) { const y = 30 + i * 49, [a, b] = code[i], one = a.slice(0, left), two = b.slice(0, Math.max(0, left - a.length)); c.fillStyle = '#ffb03a'; c.fillText(one, 48, y); c.fillStyle = '#e8eeff'; c.fillText(two, 48 + c.measureText(a).width, y); const len = a.length + b.length; if (left <= len) { c.fillStyle = '#ff6b4a'; c.fillRect(50 + c.measureText(one + two).width, y - 1, 19, 40); } left -= len + 1; } this.tex.needsUpdate = true;
  }
  /** Fits him into the space the text leaves free: on the right of a wide screen, under the text on a tall one. */
  size() {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight; if (!w || !h) return; const wide = w / h > 1.05, text = document.querySelector<HTMLElement>('.hero .actions'), under = text ? text.getBoundingClientRect().bottom + scrollY : h * 0.4, tall = wide ? Math.min(h < 520 ? 0.74 : 0.8, (w * 0.5) / h) : THREE.MathUtils.clamp((h * 0.965 - under - 14) / h, 0.34, 0.58), per = 1.78 / tall, d = per / 2 / Math.tan((this.cam.fov * Math.PI) / 360);
    this.r.setPixelRatio(Math.min(devicePixelRatio, w * h > 2.2e6 ? 1.5 : 2)); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.position.set(0.12, 1.16, d); this.cam.lookAt(0.12, 0.88, 0);
    this.kite.visible = h > 520; if (wide) { this.kite.position.set(0.72, 1.95, -1.66); this.kite.scale.setScalar(1); } else { this.kite.position.set(0.66, 1.73, -1.66); this.kite.scale.setScalar(0.68); }
    // Shift the picture, not the camera, so the lines stay upright.
    const x = wide ? 0.685 : 0.4, feet = wide ? 0.93 : 0.965; this.cam.setViewOffset(w, h, (0.5 - x) * w + 0.12 * -h / per, (0.5 - feet + tall / 2) * h, w, h); this.cam.updateProjectionMatrix(); this.once();
  }
  /** Where the pointer is, seen from his face. */
  aim(px: number, py: number) { if (this.me.speaking) return; const b = this.canvas.getBoundingClientRect(); this.me.faceAt(this.head).project(this.cam); const x = ((this.head.x + 1) / 2) * b.width + b.left, y = ((1 - this.head.y) / 2) * b.height + b.top, k = Math.max(360, b.width * 0.34); this.me.gaze.set(THREE.MathUtils.clamp((px - x) / k, -1, 1), THREE.MathUtils.clamp((y - py) / k, -1, 1)); }
  hit(px: number, py: number) { const b = this.canvas.getBoundingClientRect(); this.ray.setFromCamera(new THREE.Vector2(((px - b.left) / b.width) * 2 - 1, 1 - ((py - b.top) / b.height) * 2), this.cam); const q = this.ray.ray; for (let y = 0.1; y < 1.75; y += 0.1) if (q.distanceToPoint(this.head.set(0, y, 0)) < 0.2) return true; return false; }
  show(on: boolean) { if (on === this.live) return; this.live = on; if (on) { this.clock.reset(); this.loop(); } else cancelAnimationFrame(this.id); }
  start() { this.size(); this.clock.reset(); this.loop(); }
  private loop = () => { cancelAnimationFrame(this.id); if (!this.live) return; this.id = requestAnimationFrame(this.loop); this.clock.update(); this.frame(Math.min(0.05, this.clock.getDelta())); };
  private once() { if (!this.live) return; this.frame(0); }
  private frame(dt: number) {
    if (this.lost) return; this.t += dt; this.tick(this.t); this.me.update(this.still && !this.me.speaking ? 0 : this.t, dt);
    if (!this.still) { const n = Math.floor((this.t * 16 + 60) % 420); if (n !== this.typed) this.draw((this.typed = n)); this.kite.rotation.z = -0.24 + Math.sin(this.t * 0.9) * 0.018; } this.r.render(this.scene, this.cam);
  }
  dispose() { cancelAnimationFrame(this.id); this.live = false; this.scene.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.geometry.dispose(); (Array.isArray(m.material) ? m.material : [m.material]).forEach((x) => x.dispose()); } }); this.tex.dispose(); this.scene.environment?.dispose(); this.r.dispose(); }
}
