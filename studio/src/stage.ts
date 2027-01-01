import * as THREE from 'three';
import { Laptop, W } from './laptop';

/** Where the laptop is. x and y are parts of the screen from its middle, `size` is its width as a part of the screen. */
export type Pose = { x: number; y: number; size: number; yaw: number; pitch: number; open: number; apart: number; part: number; dark: number };
export const blend = (a: Pose, b: Pose, t: number): Pose => { const o = {} as Pose; for (const k of Object.keys(a) as (keyof Pose)[]) o[k] = k === 'part' ? b.part : a[k] + (b[k] - a[k]) * t; return o; };

export class Stage {
  laptop = new Laptop(); frame: (t: number, dt: number) => Pose | null = () => null; private r: THREE.WebGLRenderer; private scene = new THREE.Scene(); private cam = new THREE.PerspectiveCamera(22, 1, 0.1, 60); private timer = new THREE.Timer(); private now?: Pose; private id = 0; private t = 0; private live = true; private lost = false; private h = 1; private w = 1;
  hello = document.createElement('canvas'); tex = new THREE.CanvasTexture(this.hello);

  constructor(private canvas: HTMLCanvasElement, private still: boolean) {
    const r = (this.r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })); r.toneMapping = THREE.NeutralToneMapping; r.setClearColor(0, 0);
    // A photo studio around it: a few large white lights in a grey room. Metal only looks like metal when it has something to mirror.
    const room = new THREE.Scene(); room.background = new THREE.Color('#6a686c'); const lamp = (w: number, h: number, p: [number, number, number], k: number, c = '#fff') => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); room.add(m); };
    lamp(8, 4, [0, 8, 0], 2.1); lamp(3, 7, [-8, 2, 3], 4); lamp(3, 7, [8, 3, 1], 3.4, '#fff3e8'); lamp(10, 2, [0, 3, -9], 1.15, '#ffe9dc'); lamp(12, 6, [0, -7, 2], 0.25); lamp(5, 1.2, [2, 1, 9], 2.2);
    const pm = new THREE.PMREMGenerator(r); this.scene.environment = pm.fromScene(room, 0.025).texture; pm.dispose(); const key = new THREE.DirectionalLight('#fff', 0.7); key.position.set(-2, 5, 4); this.scene.add(key, this.laptop.root);
    this.hello.width = 1600; this.hello.height = 1000; this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8; this.tex.generateMipmaps = true;
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.lost = true; }); canvas.addEventListener('webglcontextrestored', () => { this.lost = false; this.size(); });
  }
  size() { const w = this.canvas.clientWidth, h = this.canvas.clientHeight; if (!w || !h) return; this.r.setPixelRatio(Math.min(devicePixelRatio, w * h > 2.2e6 ? 1.5 : 2)); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.position.z = 14; this.cam.updateProjectionMatrix(); this.h = 2 * 14 * Math.tan((this.cam.fov * Math.PI) / 360); this.w = (this.h * w) / h; }
  show(on: boolean) { if (on === this.live) return; this.live = on; if (on) { this.timer.reset(); this.loop(); } else cancelAnimationFrame(this.id); }
  start() { this.size(); this.timer.reset(); this.loop(); }
  load(url: string) { const t = new THREE.TextureLoader().load(url); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; void new Promise((ok) => setTimeout(ok, 0)); return t; }
  /** Sends a picture to the graphics card early, so the first turn does not stutter. */
  warm(t: THREE.Texture) { if (t.image) this.r.initTexture(t); }
  private loop = () => { cancelAnimationFrame(this.id); if (!this.live) return; this.id = requestAnimationFrame(this.loop); this.timer.update(); this.step(Math.min(0.05, this.timer.getDelta())); };
  private step(dt: number) {
    if (this.lost) return; this.t += dt; const want = this.frame(this.t, dt); if (!want) return; const k = this.still || !this.now ? 1 : 1 - Math.exp(-dt * 9); this.now = this.now ? blend(this.now, want, k) : want; const p = this.now, o = this.laptop.root, s = (p.size * this.w) / W;
    o.scale.setScalar(s); o.position.set(p.x * this.w, p.y * this.h, 0); o.rotation.set(p.pitch, p.yaw, 0); this.laptop.pose(p.open, p.apart, p.part, this.still ? 1 : 1 - Math.exp(-dt * 7)); this.r.render(this.scene, this.cam);
  }
  dispose() { cancelAnimationFrame(this.id); this.live = false; this.scene.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.geometry.dispose(); (Array.isArray(m.material) ? m.material : [m.material]).forEach((x) => x.dispose()); } }); this.tex.dispose(); this.scene.environment?.dispose(); this.r.dispose(); }
}
