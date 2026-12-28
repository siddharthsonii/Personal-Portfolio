/**
 * Doors: sixteen freestanding doors on a rounded plinth. The pointer is
 * projected onto the ground, and each door swings by its distance to it, on its
 * own spring. At rest a few stand ajar and one is wide open, in the bright
 * stroke. The slider is the radius, in cells.
 */
const {
  Cam, clamp, facing, fit, prism, proj, rings, unproj, spring, stepS, open, poly,
  mk, place, pointer, put, register, disposer, solid, rad,
} = HL;

const N = 4, CELL = 38, W = 21, H = 45, J = 3, T = 3.4, EXT = N * CELL, PB = 6, WIDE = 112;
// Degrees at rest, by column and row. The wide one is where the eye should start.
const REST = [[0, 16, 0, 0], [34, 0, 0, 58], [0, 0, 112, 0], [0, 24, 0, 0]];

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 1.3);
  fit(C, [[-5, -5, -PB], [EXT + 5, EXT + 5, -PB], [EXT + 5, -5, -PB], [-5, EXT + 5, -PB], [8, 8, H + J]], 200, 166);
  const P = proj(C), front = facing(C);
  let R = value * CELL, over = null;

  const g = mk("g", {}, svg), doors = [];
  const [pr, pi] = rings(-5, -5, EXT + 5, EXT + 5, 9, 2.2);
  put(solid(g), prism(P, front, pr, pi, -PB, 0));

  // Diagonal by diagonal from the back corner, so appending is painting back to front.
  for (let s = 0; s <= 2 * (N - 1); s++) for (let i = 0; i < N; i++) {
    const j = s - i;
    if (j < 0 || j >= N) continue;
    const x0 = i * CELL + (CELL - W) / 2, x1 = x0 + W, y = j * CELL + CELL * 0.34;
    const box = mk("g", {}, g);
    const face = (a, b, z, yy) => [P(a, yy, 0), P(a, yy, z), P(b, yy, z), P(b, yy, 0)];
    const out = face(x0 - J, x1 + J, H + J, y), hole = face(x0, x1, H, y).reverse();
    // The frame has depth: its lintel and its near jamb, then the face with the opening cut out.
    mk("path", { d: poly([P(x0 - J, y - T, H + J), P(x1 + J, y - T, H + J), P(x1 + J, y, H + J), P(x0 - J, y, H + J)]), class: "lo" }, box);
    mk("path", { d: poly([P(x1 + J, y - T, 0), P(x1 + J, y - T, H + J), P(x1 + J, y, H + J), P(x1 + J, y, 0)]), class: "lo" }, box);
    const frame = mk("path", { d: poly(out) + poly(hole), class: "sil", "fill-rule": "evenodd" }, box);
    const leaf = mk("path", { class: "sil" }, box);
    const panels = mk("path", { class: "nf lo" }, box);
    const knob = mk("circle", { r: 1.3, class: "dot m" }, box);
    const a0 = REST[i][j];
    doors.push({ x0, y, cx: x0 + W / 2, cy: y + W * 0.4, a0, frame, leaf, panels, knob, sp: spring(a0, { eps: 0.1 }), drawn: NaN });
  }
  const mark = doors.reduce((a, b) => (b.a0 > a.a0 ? b : a));
  let lit = mark;

  function draw(d) {
    const a = clamp(d.sp.x, 0, WIDE);
    if (a === d.drawn) return;
    d.drawn = a;
    const c = Math.cos(rad(a)), s = Math.sin(rad(a));
    const at = (u, z) => P(d.x0 + u * c, d.y + u * s, z);
    const pane = (z0, z1) => { const q = [at(4, z0), at(4, z1), at(W - 4, z1), at(W - 4, z0)]; return open([...q, q[0]]); };
    d.leaf.setAttribute("d", poly([at(0, 0), at(0, H), at(W, H), at(W, 0)]));
    d.panels.setAttribute("d", pane(5, 19) + pane(25, H - 5));
    place(d.knob, at(W - 2.2, 22));
  }
  function light(d) {
    if (d === lit) return;
    lit = d;
    paint();
  }
  function paint() {
    for (const d of doors) {
      d.leaf.classList.toggle("hi", d === lit);
      d.frame.classList.toggle("hi", d === lit);
      d.knob.setAttribute("class", d === lit ? "dot" : "dot m");
    }
  }
  paint();

  const B = register(stage, (dt) => {
    let m = false;
    for (const d of doors) { if (stepS(d.sp, dt)) m = true; draw(d); }
    return m;
  });
  bag.add(B.unregister);

  function retarget() {
    if (!over) {
      for (const d of doors) d.sp.t = d.a0;
      light(mark);
      read.textContent = "rest";
    } else {
      let near = doors[0], best = Infinity;
      for (const d of doors) {
        const far = Math.hypot(d.cx - over[0], d.cy - over[1]);
        if (far < best) { best = far; near = d; }
        d.sp.t = WIDE * clamp(1.15 - far / R, 0, 1);
      }
      light(near);
      read.textContent = `${doors.filter((d) => d.sp.t > 20).length} open`;
    }
    B.wake();
  }

  bag.add(pointer(stage, {
    move: (p) => { over = unproj(C, p[0], p[1], 0); retarget(); },
    leave: () => { over = null; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { R = v * CELL; if (over) retarget(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "doors",
  means: "A floor of doors that swing open as the pointer comes near, and shut behind it.",
  rules: [1, 3, 5, 9],
  range: [1.3, 2, 3.2],
  tour: [[130, 170], [210, 210], [280, 160], null],
  mount,
});
