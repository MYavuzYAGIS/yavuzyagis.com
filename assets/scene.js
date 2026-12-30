/*
  The model.

  A crown of slabs. The white outline of each slab is auctoritas, the recognised
  right to rule. The solid block inside it is potestas, the capacity to carry
  decisions out. The bright line is the gap between the two.

  Colours come from the theme lists at the top of site.css.

  set(s) moves the model along STATES; s may be fractional, so scrolling blends
  one state into the next. Nothing here needs editing when the text changes.
*/
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.181.0/build/three.module.min.js';

// a  height of the outline          p      height of the solid
// gap  gap lines                    sub    stand-ins fill the gap
// surge  solids push past outline   fall   slabs topple, footprints stay
// twin   the copy next door         az el dist y   camera
// x      how far right the model sits on wide screens (share of the width)
// up     how far up it sits (share of the height): wide screens, then phones
export const STATES = {
  hero:         { a: 1,   p: .46, gap: 1, sub: 0, surge: 0, fall: 0, twin: 0, az: -.32, el: .25, dist: 16.4, y: 1.05, x: 0,   up: .185, upS: .2 },
  terms:        { a: 1,   p: 1,   gap: 0, sub: 0, surge: 0, fall: 0, twin: 0, az: .10,  el: .40, dist: 15.6, y: 1.0,  x: .18, up: 0,   upS: .235 },
  gap:          { a: 1,   p: .34, gap: 1, sub: 0, surge: 0, fall: 0, twin: 0, az: .42,  el: .20, dist: 15.0, y: 1.2,  x: .18, up: 0,   upS: .2 },
  substitution: { a: 1,   p: .34, gap: 1, sub: 1, surge: 0, fall: 0, twin: 0, az: .85,  el: .34, dist: 15.6, y: 1.1,  x: .18, up: 0,   upS: .2 },
  mimicry:      { a: 1,   p: .92, gap: 1, sub: 0, surge: 0, fall: 0, twin: 1, az: .28,  el: .44, dist: 19.5, y: .7,   x: .18, up: 0,   upS: .2 },
  choreography: { a: .56, p: .74, gap: 1, sub: 0, surge: 1, fall: 0, twin: 0, az: -.45, el: .36, dist: 15.4, y: 1.1,  x: .18, up: 0,   upS: .2 },
  zero:         { a: 0,   p: .8,  gap: 0, sub: 0, surge: 0, fall: 1, twin: 0, az: -.15, el: .74, dist: 18.5, y: 0,    x: .19, up: 0,   upS: .2 },
  seal:         { a: 1,   p: .8,  gap: 1, sub: 0, surge: 0, fall: 0, twin: 0, az: .6,   el: 1.5, dist: 18.6, y: 0,    x: .2,  up: -.02, upS: .2 },
};
const ORDER = Object.values(STATES);

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
// progress of item i of a group that starts one after another
const stagger = (t, i, spread = .6) => ease(clamp((t * (1 + spread) - i * spread)));
// repeatable random numbers, so the model looks the same on every visit
const rand = (seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647)(1648);

/* one ring of slabs, with its outlines, gap lines, stand-ins and overshoot */
class Ring {
  constructor(parent, { count, radius, scale, w, d }) {
    Object.assign(this, { count, w, d });
    const box = new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0);
    const beam = new THREE.BoxGeometry(1, 1, 1);
    const plaster = () => new THREE.MeshStandardMaterial({ roughness: .92 });
    const make = (geo, mat, n, shadow) => {
      const m = new THREE.InstancedMesh(geo, mat, n);
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      m.frustumCulled = false; m.castShadow = m.receiveShadow = !!shadow;
      parent.add(m); return m;
    };
    this.solid = make(box, plaster(), count, true);
    this.over = make(box, plaster(), count, true);
    this.fill = make(box, plaster(), count * 3, true);
    this.line = make(beam, new THREE.MeshBasicMaterial({ transparent: true }), count * 12);
    this.gap = make(beam, new THREE.MeshBasicMaterial({ transparent: true }), count);

    this.slabs = Array.from({ length: count }, (_, i) => {
      const th = i / count * Math.PI * 2, back = (1 - Math.cos(th)) / 2;
      const fa = th + (rand() - .5) * 1.3, fr = radius * (.3 + rand() * 1.15);
      const slab = {
        th, c: Math.cos(th), s: Math.sin(th),
        x: Math.sin(th) * radius, z: Math.cos(th) * radius,
        h: scale * (.8 + 1.85 * Math.pow(back, 1.35) + .17 * Math.cos(th * 9)),
        order: Math.abs(th - Math.PI) / Math.PI, lot: rand(), lift: 0,
        cuts: [.36 + rand() * .1, .68 + rand() * .1],
        jit: [rand() - .5, rand() - .5, rand() - .5],
        up: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), th),
        down: new THREE.Quaternion()
          .setFromAxisAngle(new THREE.Vector3(0, 1, 0), rand() * Math.PI * 2)
          .multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 2)),
        fx: Math.sin(fa) * fr, fz: Math.cos(fa) * fr, fy: w / 2 + rand() * .12,
      };
      return slab;
    });
    this.m = new THREE.Matrix4(); this.v = new THREE.Vector3(); this.q = new THREE.Quaternion(); this.k = new THREE.Vector3();
  }

  paint(color) {
    this.solid.material.color.set(color('--slab')); this.line.material.color.set(color('--chalk'));
    this.over.material.color.set(color('--gap')); this.gap.material.color.set(color('--gap'));
    // three kinds of stand-in: NGOs, religious authorities, markets
    const kinds = [1, 2, 3].map(k => new THREE.Color(color('--stand-in-' + k)));
    for (let n = 0; n < this.count * 3; n++) this.fill.setColorAt(n, kinds[(Math.floor(n / 3) + n % 3 * 2) % 3]);
    this.fill.instanceColor.needsUpdate = true;
  }

  // write a box that only turns around the vertical axis; far cheaper than composing a matrix
  put(mesh, n, b, lx, ly, lz, sx, sy, sz, turn = 0) {
    const a = mesh.instanceMatrix.array, o = n * 16;
    const c = turn ? Math.cos(b.th + turn) : b.c, s = turn ? Math.sin(b.th + turn) : b.s;
    a[o] = c * sx; a[o + 1] = 0; a[o + 2] = -s * sx; a[o + 3] = 0;
    a[o + 4] = 0; a[o + 5] = sy; a[o + 6] = 0; a[o + 7] = 0;
    a[o + 8] = s * sz; a[o + 9] = 0; a[o + 10] = c * sz; a[o + 11] = 0;
    a[o + 12] = b.x + b.c * lx + b.s * lz; a[o + 13] = ly; a[o + 14] = b.z - b.s * lx + b.c * lz; a[o + 15] = 1;
  }

  // f: blended state. drawn: 0..1 outlines appear. built: 0..1 solids appear. px: size of one pixel
  update(f, t, drawn, built, px) {
    const { w, d } = this, line = px * 1.25, pad = .035;
    this.slabs.forEach((b, i) => {
      const A = b.h * f.a * stagger(drawn, b.order);
      const breath = .07 * Math.sin(b.th * 3 - t * .5) * f.gap * (1 - f.surge);
      const surge = f.surge * .4 * Math.sin(b.th * 2 - t * .85);
      const level = mix(f.p + breath + surge, f.a, b.lift * (1 - f.fall) * (1 - f.surge));
      const P = Math.max(.02, b.h * level * stagger(built, b.order));

      // solid, and the part of it that stands above what is recognised
      const over = Math.max(0, P - A) * f.surge * (1 - clamp(f.fall * 2.5)), S = P - over;
      const fall = stagger(f.fall, b.lot, .8);
      if (fall > 0) {
        this.q.slerpQuaternions(b.up, b.down, ease(fall));
        this.v.set(mix(b.x, b.fx, fall), b.fy * fall + Math.sin(fall * Math.PI) * .35, mix(b.z, b.fz, fall));
        this.m.compose(this.v, this.q, this.k.set(w, S, d)).toArray(this.solid.instanceMatrix.array, i * 16);
      } else this.put(this.solid, i, b, 0, 0, 0, w, S, d);
      this.put(this.over, i, b, 0, S, 0, over > .01 ? w : 0, over, d);

      // stand-ins: three pieces, dropped into the gap, never quite square
      const g = Math.max(0, A - S), edge = [0, b.cuts[0], b.cuts[1], 1];
      for (let j = 0; j < 3; j++) {
        const k = stagger(f.sub, (b.lot + j * .55) / 2.1, 1.1), y = S + g * edge[j] + .025;
        const h = Math.max(0, g * (edge[j + 1] - edge[j]) - .035);
        this.put(this.fill, i * 3 + j, b, b.jit[j] * .07, y + (1 - k) * 1.6, b.jit[(j + 1) % 3] * .16,
          k > .01 && h > .01 ? w * .96 * k : 0, h * k, d * .8 * k, b.jit[j] * .3);
      }

      // gap line, from the top of the solid to the top of the outline
      const open = g * (1 - f.sub);
      this.put(this.gap, i, b, 0, S + open / 2, 0, open > .03 ? line * 1.5 : 0, open, line * 1.5);

      // outline: four posts, four top edges, four that stay on the ground
      const W = w / 2 + pad, D = d / 2 + pad, n = i * 12, seen = clamp(drawn * 4) * line;
      let e = 0;
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) this.put(this.line, n + e++, b, sx * W, A / 2, sz * D, seen, A, seen);
      for (const y of [0.01, A]) for (const q of [-1, 1]) {
        this.put(this.line, n + e++, b, 0, y, q * D, W * 2 + line, seen, seen);
        this.put(this.line, n + e++, b, q * W, y, 0, seen, seen, D * 2 + line);
      }
    });
    this.gap.material.opacity = f.gap;
    for (const m of [this.solid, this.over, this.fill, this.line, this.gap]) m.instanceMatrix.needsUpdate = true;
  }
}

export function createScene(canvas, { reduced = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, .1, 120);
  const air = new THREE.HemisphereLight('#fff', '#fff', 1.7); scene.add(air);
  const sun = new THREE.DirectionalLight('#FFF8EE', 2.75);
  sun.position.set(-5.6, 6.4, 4.2); sun.castShadow = true;
  sun.shadow.mapSize.setScalar(innerWidth < 821 ? 1024 : 2048); sun.shadow.radius = 3; sun.shadow.bias = -.0004; sun.shadow.normalBias = .02;
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: .5, far: 26 });
  scene.add(sun);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: .5 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

  const main = new Ring(scene, { count: 54, radius: 3, scale: 1, w: .15, d: .62 });
  const copy = new THREE.Group(); copy.position.set(5.2, 0, 1.7); scene.add(copy);
  const twin = new Ring(copy, { count: 30, radius: 1.45, scale: .52, w: .13, d: .34 });

  let W = 1, H = 1, s = 0, built = reduced ? 1 : 0, drawn = built, running = false, frame = 0, last = 0, t = 0;
  const pointer = { x: 0, y: 0, th: 0, near: 0, sx: 0, sy: 0 };
  const f = {}, ray = new THREE.Raycaster(), floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), -.7), hit = new THREE.Vector3();

  function resize() {
    W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    if (!running) draw();
  }

  function paint() {
    const css = getComputedStyle(document.documentElement), color = name => css.getPropertyValue(name).trim();
    main.paint(color); twin.paint(color);
    ground.material.color.set(color('--shade')); air.color.set(color('--sky')); air.groundColor.set(color('--bounce'));
  }

  function draw(dt = 0) {
    const i = clamp(Math.floor(s), 0, ORDER.length - 1), a = ORDER[i], b = ORDER[Math.min(i + 1, ORDER.length - 1)];
    for (const k in a) f[k] = mix(a[k], b[k], s - i);

    const wide = W / H > 1.05, k = Math.min(1, dt * 4);
    pointer.sx += (pointer.x - pointer.sx) * k; pointer.sy += (pointer.y - pointer.sy) * k;
    // tall screens stand further back so the whole ring fits the width
    const fit = Math.max(1, (wide ? 1.55 : .98) / camera.aspect);
    const dist = f.dist * fit, drift = reduced ? 0 : Math.sin(t * .13) * .12;
    const az = f.az + drift + pointer.sx * .07, el = clamp(f.el + pointer.sy * .04, .05, 1.52);
    const tx = f.twin * 2.1, tz = f.twin * .8;
    camera.position.set(tx + Math.sin(az) * Math.cos(el) * dist, f.y + Math.sin(el) * dist, tz + Math.cos(az) * Math.cos(el) * dist);
    camera.lookAt(tx, f.y, tz);
    camera.setViewOffset(W, H, wide ? -f.x * W : 0, (wide ? f.up : f.upS) * H, W, H);
    camera.updateMatrixWorld();

    // the slabs near the pointer rise to meet their outline
    ray.setFromCamera(pointer, camera);
    const on = pointer.near && ray.ray.intersectPlane(floor, hit), r = on ? Math.hypot(hit.x, hit.z) : 0;
    const th = Math.atan2(hit.x, hit.z);
    for (const b of main.slabs) {
      const gapTh = Math.atan2(Math.sin(b.th - th), Math.cos(b.th - th));
      const want = on ? Math.exp(-gapTh * gapTh / .09) * Math.exp(-Math.pow((r - 3) / 1.7, 2)) : 0;
      b.lift += (want - b.lift) * Math.min(1, dt * (want > b.lift ? 7 : 1.6));
    }

    const px = 2 * Math.tan(THREE.MathUtils.degToRad(15)) * dist / H;
    main.update(f, t, drawn, built, px);
    copy.visible = f.twin > .01;
    if (copy.visible) twin.update({ ...f, a: 1, sub: 0, surge: 0, p: .16 + .3 * f.twin, gap: 1 }, t, clamp(f.twin * 1.5), clamp(f.twin * 2 - 1), px);
    renderer.render(scene, camera);
  }

  function loop(now) {
    if (!running) return;
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; t += dt;
    draw(dt); frame = requestAnimationFrame(loop);
  }

  paint();
  new ResizeObserver(resize).observe(canvas);
  resize();

  return {
    set(v) { s = clamp(v, 0, ORDER.length - 1); if (!running) draw(); },
    recolour() { paint(); draw(); },
    // 0..1: first the outlines are drawn, then the blocks rise inside them
    build(v) { drawn = clamp(v * 1.8); built = clamp(v * 1.8 - .8); },
    point(e) {
      pointer.x = e.clientX / W * 2 - 1; pointer.y = 1 - e.clientY / H * 2; pointer.near = 1;
    },
    // the free band above the words, as shares of the height; the opening ring is sized to stand in it
    stage(top, bottom) {
      const wide = W / H > 1.05, fit = Math.max(1, (wide ? 1.55 : .98) * H / W), room = Math.max(.2, bottom - top);
      STATES.hero.dist = Math.max(wide ? 12.4 : 14.6, 8.5 / room / fit);
      STATES.hero.up = STATES.hero.upS = .5 - (top + bottom) / 2 + .015;
    },
    leave() { pointer.near = 0; pointer.x = pointer.y = 0; },
    play() { if (running || reduced) return; running = true; last = performance.now(); frame = requestAnimationFrame(loop); },
    pause() { running = false; cancelAnimationFrame(frame); },
  };
}
