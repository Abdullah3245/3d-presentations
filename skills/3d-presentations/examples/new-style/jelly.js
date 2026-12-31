/* Jelly: a worked example of a style of your own, kept short on purpose. Read it next to references/new-style.md.
   Everything is soft and shiny. On next the old things crouch and jump away, the new ones drop in and wobble to rest. */
STYLE('jelly', {
  name: 'Jelly', line: 'Soft shiny shapes that crouch, jump and wobble.',
  font: { display: 'Fredoka', weight: 600, text: 'Fredoka', textWeight: 400, strong: 600 },
  look: { deep: .62, thick: 1.5, grounds: [ // slides take these in turn
    { bg: '#ffe066', ink: '#40210a', main: '#e8305a', accent: '#6a3df0', soft: '#ff9a3d', dark: '#40210a', light: '#fff6d8', word: '#c41f49' },
    { bg: '#8fe3c8', ink: '#0b3b35', main: '#ff6a3d', accent: '#2f55e0', soft: '#ffd23d', dark: '#0b3b35', light: '#f3fff9', word: '#b83410' },
    { bg: '#c9b6ff', ink: '#2a1763', main: '#12a37f', accent: '#f0356b', soft: '#ffc93d', dark: '#2a1763', light: '#f7f2ff', word: '#5a22c9' }] },
  time: { open: 2.6, big: 2.8, small: 1.1 },                                    // seconds: opening, slide to slide, one step
  plan: { out: [0, .18], in: [.50, .92], first: [.5, 1], fx: 'snap' },          // when the words leave and arrive, as parts of the move, and how

  make(K) {
    const T = THREE, { stage, states, lens, viewOf, between } = K, { R } = stage, { ease, cl, mix, seg } = KIT, { sin, cos, exp, sqrt, min, max, PI } = Math;
    const scene = new T.Scene(), cam = K.cam, C = CAST(K), col = h => new T.Color(h);

    // light: a room to reflect, one sun with a soft shadow, and a floor at y = 0 that only shows the shadow
    const env = stage.room([.8, .8, .9], [.45, .42, .45], [[-5, 8, 6, 7, 4, '#fff', 8], [8, 3, 5, 1.6, 9, '#fff', 5]]); scene.environment = env.texture; scene.environmentIntensity = .62;
    const sun = new T.DirectionalLight('#fff', 1.7); sun.position.set(-5, 11, 7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.normalBias = .03; Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 9, bottom: -7, near: 1, far: 40 }); R.shadowMap.enabled = true; scene.add(sun);
    const floorM = new T.ShadowMaterial({ opacity: .22 }), floor = new T.Mesh(new T.PlaneGeometry(90, 60), floorM); floor.rotation.x = -PI / 2; floor.receiveShadow = true; scene.add(floor);

    // one mesh for every part. p.shape is its outline, p.d its depth, p.c its colour role (or a colour of its own)
    const mats = new Map(), mat = (c, s) => { const h = s.ground[c] || c; if (!mats.has(h)) mats.set(h, new T.MeshPhysicalMaterial({ color: col(h), roughness: .32, clearcoat: 1, clearcoatRoughness: .06, emissive: col(h), emissiveIntensity: .10 })); return mats.get(h); };
    const mesh = (p, s) => { const m = new T.Mesh(SHAPE.slab(p.shape, p.d, { bevel: min(.16, p.d / 2.2, min(p.w, p.h) * .3), seg: 7 }).geo(), mat(p.c, s)); m.castShadow = m.receiveShadow = true; return m; };
    const cast = s => { const fresh = !C.get(s.i), c = C.make(s, mesh); if (fresh) scene.add(c.g); return c; };   // the actors of a slide, built once

    // squash an actor to q of its height, feet on their place
    const squash = (a, q) => { a.o.scale.set(1 / sqrt(q), q, 1 / sqrt(q)); a.o.position.y += a.h * (q - 1); };
    const wobble = t => 1 - .34 * exp(-4.2 * t) * cos(17 * t);
    function arrive(a, t) { const o = C.home(a, t > 0), fall = .34; if (t <= 0) return; if (t < fall) { o.position.y += 9 * (1 - (t / fall) ** 2); squash(a, 1.18); } else squash(a, wobble(t - fall)); }
    function jump(a, t) { const o = C.home(a, t < .95); if (t < .28) squash(a, mix(1, .58, ease.out(cl(t / .28)))); else { const u = (t - .28) / .6; squash(a, mix(.58, 1.3, cl(u * 5))); o.position.y += 13 * u * u + 4 * u; } }

    function draw(f) { // f.a, f.b: the two stops; f.p: 0 to 1; f.sec: seconds so far; f.t: time; f.big: to another slide; f.open: the first look; f.moving
      const { a: A, b: B, p, t, sec } = f, go = f.big && A, now = cast(B.s), lo = A && f.moving && !go ? min(A.step, B.step) : B.step; for (const c of C.list.values()) c.g.visible = c === now || !!(go && c.s === A.s);
      if (go) cast(A.s).A.forEach(a => a.step <= A.step ? jump(a, sec - a.u * .22) : C.home(a, false));
      now.A.forEach(a => {
        if (go || f.open) { if (a.step <= B.step) arrive(a, sec - (go ? .72 : .2) - a.u * .5); else C.home(a, false); }
        else if (a.step <= lo) { C.home(a); squash(a, 1 + .012 * sin(t * 2.1 + a.n)); }                       // at rest, still a little alive
        else if (f.moving && a.step <= max(A.step, B.step)) { if (B.step > A.step) arrive(a, sec); else jump(a, sec); }   // a step forward, or back
        else C.home(a, false);
      });
      const m = go ? ease.io(seg(p, .15, .6)) : 1, from = go ? A.s : B.s, v = between(viewOf(from), viewOf(B.s), m); lens(cam, { ...v, aim: [0, mix(C.lift(from), C.lift(B.s), m), 0], fov: 28 });
      scene.background = col(from.ground.bg).lerp(col(B.s.ground.bg), m);
      R.setRenderTarget(stage.rt); R.clear(); R.render(scene, cam); stage.finish(stage.rt.texture, { tone: 0, grain: .015, time: t }); return cam;
    }
    return { cam, draw,
      warp: s => v => [v[0], v[1] + C.lift(s), v[2]],                                                          // labels move up with the things, because the floor is at y = 0
      async ready() { for (const q of states) { cast(q.s); await new Promise(r => setTimeout(r)); } },          // build everything before the start
      dispose() { C.dispose(); env.dispose(); floorM.dispose(); mats.forEach(m => m.dispose()); } };
  }
});
