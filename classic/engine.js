/* 고전게임의 입체 판. 말을 손으로 집어 들고, 끌고, 내려놓는 느낌을 맡음
   좌표: 게임마다 정한 단위로 x 오른쪽, y 위쪽(0번 사람에게서 먼 쪽), h 판에서의 높이
   TABLE(칸, 게임, 알림) → { sync(상태, 보는 사람), … }
   게임이 주는 것
     size [폭, 높이]          판 크기
     tray 숫자                판 밖 양쪽 자리(잡은 말, 돌 통, 주사위)의 폭. 가로 화면은 좌우, 세로 화면은 위아래
     build(x, S)              판 만들기
     scene(s, v) → [{ id, k, o, d, x, y, h, r, f, via, late, roll, vis }]
     moves(s, i) → [{ p 집을 것, to 놓을 곳 }]   p가 'new'면 통이나 판을 눌러 새 돌을 집음
     at(to, s, v, m) → [x, y, h, r]             놓을 곳의 자리
     held(s, i) → [종류, 색, 더]                 새로 집는 돌
     marks(s, v), snap, lift, tilt, grp(s, id), tap(s, i, id, [x, y]) */
const TABLE = (() => {
  const bnc = t => t < .62 ? (t / .62) ** 2 : t < .85 ? 1 - .09 * (1 - ((t - .735) / .115) ** 2) : 1 - .025 * (1 - ((t - .925) / .075) ** 2);
  const T = THREE, PI = Math.PI, ez = t => 1 - (1 - t) ** 3, eio = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2, hash = n => { const s = Math.sin(n * 127.1 + 31.7) * 43758.5453; return s - Math.floor(s); };
  const QF = { 1: [0, 0, 0], 6: [PI, 0, 0], 2: [-PI / 2, 0, 0], 5: [PI / 2, 0, 0], 3: [0, 0, PI / 2], 4: [0, 0, -PI / 2] };   // 주사위의 그 눈이 위로 오게 하는 회전
  const LOW = BG.load('ck.low', 0);   // 시험용: 거칠게 그림
  let R = null, ENV = null;
  function renderer() {
    if (R) return R; const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); r.outputColorSpace = T.SRGBColorSpace; r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.02; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.shadowMap.autoUpdate = false;
    const pm = new T.PMREMGenerator(r); ENV = pm.fromScene(new T.RoomEnvironment(), .04).texture; pm.dispose(); return R = r;
  }
  return function (C, hook) {
    const r = renderer(), cv = r.domElement, sc = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .1, 200), root = new T.Group(), fxg = new T.Group(), bd = new T.Group(); let bdk = null; sc.environment = ENV; sc.environmentIntensity = .55; sc.add(root); root.add(fxg, bd); cv.className = 'ck-cv';
    const sun = new T.DirectionalLight('#fff1dc', 2.05); sun.position.set(-5, 13, -4.5); sun.castShadow = true; const q = LOW ? 128 : innerWidth < 700 ? 1536 : 2048; sun.shadow.mapSize.set(q, q); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; sun.shadow.radius = 3.5; const sh = sun.shadow.camera; sh.left = sh.bottom = -11; sh.right = sh.top = 11; sh.near = 1; sh.far = 34; sc.add(sun, new T.HemisphereLight('#fff8ec', '#7a6248', .62));
    /* 탁자 */
    const tbl = new T.Mesh(new T.PlaneGeometry(90, 90), new T.MeshStandardMaterial({ roughness: .75, envMapIntensity: .4 })); tbl.rotation.x = -PI / 2; tbl.receiveShadow = true; sc.add(tbl); { const c = C.table || '#5f7f78', t = KIND.tex(KIND.canvas(512, 512, (x, w, h) => { if (C.wood) KIND.wood(x, 0, 0, w, h, c, { t: 512, a: .6, q: 1 }); else { x.fillStyle = c; x.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(${i % 2 ? '255,255,255' : '0,0,0'},${.03 + hash(i) * .035})`; x.fillRect(hash(i * 3) * w, hash(i * 7) * h, 1 + hash(i) * 3, 1.3); } } })); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(C.wood ? 7 : 14, C.wood ? 7 : 14); tbl.material.map = t; }
    let W = 0, H = 0, s = null, v = null, K = 1, pcs = new Map(), held = null, sel = null, pend = null, raf = 0, dead = false, spin = 0, cont = [1, 1], ptr = null, quake = 0, sizeKey = '';
    const put = (m, x, y, h, rr) => { m.position.set(x, h, -y); if (rr !== undefined) m.rotation.y = rr; };
    /* ---------- 판 만들기 ---------- */
    const S = {
      T, root, KIND, add: m => { bd.add(m); return m; }, unit: () => K, hash,
      /* 나무판: f(x)로 윗면을 그림. x의 원점은 가운데, 한 칸이 1, 아래쪽이 + */
      slab(w, h, th, f, o = {}) {
        const px = Math.min(o.px || 1536, 2048), k = px / Math.max(w, h), c = KIND.canvas(Math.round(w * k), Math.round(h * k), x => { x.scale(k, k); x.translate(w / 2, h / 2); f(x); }), g = new T.Group(), t = KIND.tex(c), b = KIND.mesh(new T.RoundedBoxGeometry(w + (o.rim || 0) * 2, th, h + (o.rim || 0) * 2, 4, Math.min(th * .35, o.rr || .16)), KIND.mat(o.side || '#a8743c', { wood: 1, r: .5 }), -th / 2 - .012 + (o.up || 0)), p = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, roughness: o.r ?? .5, envMapIntensity: .7, transparent: !!o.alpha })); p.rotation.x = -PI / 2; p.receiveShadow = true; p.position.y = .001 + (o.up || 0); g.add(b, p); put(g, o.x || 0, o.y || 0, o.h || 0); if (o.up) p.position.y = .001; bd.add(g); return g;
      },
      /* 테두리: 판을 두른 나무 틀 */
      frame(w, h, t, up, col, dn = .3) { const g = new T.Group(), m = KIND.mat(col, { wood: 1, r: .4 }), hh = up + dn; for (const k of [-1, 1]) { const a = KIND.mesh(new T.RoundedBoxGeometry(w + t * 2, hh, t, 3, Math.min(t, hh) * .22), m, up - hh / 2), b = KIND.mesh(new T.RoundedBoxGeometry(t, hh, h + t * .5, 3, Math.min(t, hh) * .22), m, up - hh / 2); a.position.z = k * (h + t) / 2; b.position.x = k * (w + t) / 2; g.add(a, b); } bd.add(g); return g; },
      line(x, a, b, w = .035, c = '#2b1c10') { x.strokeStyle = c; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.moveTo(a[0], -a[1]); x.lineTo(b[0], -b[1]); x.stroke(); },
      dot(x, a, rr = .09, c = '#2b1c10') { x.fillStyle = c; x.beginPath(); x.arc(a[0], -a[1], rr, 0, 7); x.fill(); },
      txt(x, t, a, z = .4, c = '#2b1c10', o = {}) { x.save(); x.translate(a[0], -a[1]); if (o.r) x.rotate(o.r); x.scale(z / 40, z / 40); x.fillStyle = c; x.font = `${o.w || 800} 40px Pretendard,sans-serif`; x.textAlign = o.al || 'center'; x.textBaseline = 'middle'; x.fillText(t, 0, 2); x.restore(); },
    };
    const make = () => { const k = String(C.rebuild?.(s, land()) ?? 0); if (k === bdk) return; bdk = k; bd.clear(); C.build(S, s, land()); sizeKey = ''; };
    /* ---------- 화면에 맞추기 ---------- */
    const land = () => W > H * 1.05;
    function view(sv) {                             // 게임에게 주는 '보는 사람' 정보
      const n = sv.n, me = sv.still ? 0 : sv.me, L = land(), tw = C.tray || 0, [bw, bh] = typeof C.size === 'function' ? C.size(sv.s, L) : C.size, th = sv.still ? 0 : C.spin ? C.spin(me, n, L) : n === 2 && me === 1 ? PI : 0, vw = C.box?.(th, L)?.[0] ?? bw, vh = C.box?.(th, L)?.[1] ?? bh, cs = Math.cos(th), sn = Math.sin(th), back = (x, y) => [x * cs - y * sn, x * sn + y * cs];
      /* 판 밖 자리: o번 사람 쪽에서 긴 쪽으로 a(-1~1), 판에서 멀어지는 쪽으로 b(0~1) */
      const side = (o, a, b = .5) => { const k = (o - me + n) % n, m = !k; if (L) { const x = vw / 2 + tw * b, seg = m ? [0, 1] : [(k - 1) / (n - 1), 1 / (n - 1)], y = m ? a * vh / 2 : (1 - 2 * (seg[0] + (a * .5 + .5) * seg[1])) * vh / 2; return back(m ? x : -x, m ? -y : y); } const y = vh / 2 + tw * b, seg = m ? [0, 1] : [(k - 1) / (n - 1), 1 / (n - 1)], x = m ? a * vw / 2 : (-1 + 2 * (seg[0] + (a * .5 + .5) * seg[1])) * vw / 2; return back(x, m ? -y : y); };
      /* 잡은 말을 줄 세울 자리. z 간격, per 한 줄에 놓을 수 */
      const len = o => (L ? vh : vw) / (o === me ? 1 : Math.max(1, n - 1)), tray = (o, i, z = .7, o2 = {}) => { const l = len(o) - (o2.gap || 0) - .3, per = Math.max(1, Math.floor(l / z)), rows = Math.max(1, Math.floor(tw / z)), row = Math.floor(i / per) % rows, lay = Math.floor(i / per / rows), c = i % per; const a = ((c + .5) * z + (o2.gap || 0) + .15) / len(o) * 2 - 1, [x, y] = side(o, a, (row + .5) / rows); return [x, y, lay * (o2.t || .2)]; };
      return { ...sv, base: me, L, side, tray, th, back, vw, vh, tw, N: n };
    }
    function fit() {
      if (!W || !H || !v) return; const L = land(), cw = v.vw + (L ? 2 * v.tw : 0) + (C.pad ?? .5), ch = v.vh + (L ? 0 : 2 * v.tw) + (C.pad ?? .5); K = 10 / Math.max(v.vw, v.vh); root.scale.setScalar(K); root.rotation.y = -v.th; spin = v.th; cont = [cw * K, ch * K]; const hy = (C.tall ?? .5) * K;
      const t = (C.up ? 0 : (typeof C.tilt === 'number' ? C.tilt : C.tilt?.[L ? 0 : 1]) ?? (L ? 27 : 17)) * PI / 180, X = cont[0] / 2, Z = cont[1] / 2, P = []; for (const a of [-1, 1]) for (const b of [-1, 1]) for (const y of [0, hy]) P.push(new T.Vector3(a * X, y, b * Z)); cam.aspect = W / H; cam.updateProjectionMatrix(); let d = 26, cx = 0, cz = 0; const p = new T.Vector3();
      for (let q = 0; q < 26; q++) { cam.position.set(cx, Math.cos(t) * d, cz + Math.sin(t) * d); cam.up.set(0, t < .02 ? 0 : 1, t < .02 ? -1 : 0); cam.lookAt(cx, 0, cz); cam.updateMatrixWorld(); let a = 9, b = -9, e = 9, f = -9; for (const o of P) { p.copy(o).project(cam); a = Math.min(a, p.x); b = Math.max(b, p.x); e = Math.min(e, p.y); f = Math.max(f, p.y); } const m = Math.max((b - a) / 2, (f - e) / 2); d *= Math.max(.7, Math.min(1.4, m / .985)); cz -= (e + f) / 2 * d * .22; cx += (a + b) / 2 * d * .22 * cam.aspect; }
      tbl.position.y = -(C.th ?? .5) * K - .02; dirty(1);
    }
    function resize() { const p = cv.parentElement; if (!p) return; const w = p.clientWidth, h = p.clientHeight; if (!w || !h) return; const L0 = land(), had = W; if (w === W && h === H) return; W = w; H = h; r.setPixelRatio(LOW ? .3 : Math.min(devicePixelRatio || 1, 2)); r.setSize(w, h, false); cv.style.width = w + 'px'; cv.style.height = h + 'px'; if (s) { make(); v = view(v); fit(); if (had && L0 !== land() || !had) { drop0(); layout(true); } } }
    const ro = new ResizeObserver(resize);
    /* ---------- 그리기 ---------- */
    let need = 0; function dirty(k = 1) { need = Math.max(need, k + 1); if (!raf && !dead) raf = requestAnimationFrame(tick); }
    let lt = 0; function tick(now) { raf = 0; if (!cv.isConnected) { need = 1; return; } const dt = Math.min(.05, (now - lt) / 1000); lt = now; let on = false; for (const p of pcs.values()) if (p.tw) { step(p, now); on = true; } if (held) { carry(dt, now); on = true; } if (C.frame?.(api, now)) on = true; if (on) need = 2; if (need > 0) { need--; r.shadowMap.needsUpdate = true; r.render(sc, cam); raf = requestAnimationFrame(tick); } }
    /* ---------- 말 놓기 ---------- */
    const mk = e => { const [m, h, rr] = KIND.make(e.k, e.o ?? 0, e.d || {}), g = new T.Group(), f = new T.Group(); m.position.y -= h / 2; f.add(m); f.position.y = h / 2; g.add(f); if (e.sc) g.scale.setScalar(e.sc); g.userData = { f, H: h, R: rr * (e.sc || 1), m }; root.add(g); return g; };
    const keyOf = e => e.k + '|' + (e.o ?? 0) + '|' + JSON.stringify(e.d || 0) + (e.sc || '');
    const pose = (p, c) => { put(p.g, c.x, c.y, c.h, c.r); const f = p.g.userData.f; if (!p.free) { f.rotation.set(c.f * PI, 0, 0); } p.c = c; };
    const face = (p, e) => { const f = p.g.userData.f; if (e.k === 'die') f.rotation.set(...QF[e.v || 1]); else if (e.k === 'tet') { f.rotation.set(0, 0, 0); f.traverse(m => { if (m.name === 'tip') m.visible = !!e.v; if (m.name === 'dark') m.visible = !e.v; }); } else if (e.k === 'yut' || e.k === 'sst') f.rotation.set(0, 0, e.v ? 0 : PI); };
    const roller = e => e.roll !== undefined, SN = C.snd || 'tok', play = (n, a, g = 45) => { if (!quiet) SND.play(n, a, g); }; let quiet = false;
    function step(p, now) {
      const w = p.tw, t = (now - w.t0) / w.dur; if (t < 0) return; if (w.on && !w.went) { w.went = 1; w.on(); }
      if (w.roll) { const u = Math.min(1, t), [a, b] = [w.a, w.b], e = ez(u), hop = Math.abs(Math.cos(u * PI * (2.2 + w.z))) * (1 - u) ** 1.35 * w.up; put(p.g, a.x + (b.x - a.x) * e, a.y + (b.y - a.y) * e, b.h + hop + (a.h - b.h) * Math.max(0, 1 - u * 5), a.r + (b.r + w.tr - a.r) * e); const f = p.g.userData.f, k = (1 - ez(Math.min(1, u * 1.12))) * w.spin; f.quaternion.setFromEuler(new T.Euler(k * w.ax[0], k * w.ax[1], k * w.ax[2])).multiply(w.q); if (u >= 1) { p.tw = null; p.c = { ...b }; put(p.g, b.x, b.y, b.h, b.r); face(p, p.e); w.end?.(); } return; }
      const n = w.pts.length - 1, u = Math.min(1, t), i = Math.min(n - 1, Math.floor(u * n)), l = Math.min(1, u * n - i), a = w.pts[i], b = w.pts[i + 1], e = w.fall && i === n - 1 ? bnc(l) : w.ease ? w.ease(l) : eio(l), h = a.h + (b.h - a.h) * e + Math.sin(l * PI) * w.arc; if (i > (w.seen ?? -1)) { if (i > 0 && w.hop) play(SN, 0, 60); w.seen = i; }
      pose(p, { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e, h, r: a.r + (b.r - a.r) * e, f: a.f + (b.f - a.f) * e }); if (w.sc) p.g.scale.setScalar(Math.max(.001, (w.sc[0] + (w.sc[1] - w.sc[0]) * e) * (p.e?.sc || 1)));
      if (u >= 1) { p.tw = null; if (w.snd) play(w.snd); w.end?.(); }
    }
    const val = e => ({ x: e.x, y: e.y, h: e.h || 0, r: e.r || 0, f: e.f || 0 }), near = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y) + Math.abs(a.h - b.h) + Math.abs(a.f - b.f) < .004 && Math.abs(a.r - b.r) < .01;
    /* 새 상태의 조각들을 지금 것과 견줘, 달라진 것만 움직임. 걸리는 시간(ms)을 돌려줌 */
    function layout(now0) {
      const L = C.scene(s, v), now = performance.now(), live = new Set(); let end = 0, dly = 0; quiet = !!now0;
      if (pend && !now0) { const h = pend; if (h.id === 'new') { let b = null, bd = 1e9; for (const e of L) if (!pcs.has(e.id) && e.k === h.p.e.k) { const q = Math.hypot(e.x - h.p.c.x, e.y - h.p.c.y); if (q < bd) { bd = q; b = e; } } if (b) { pcs.delete('hand'); h.p.e = { ...b }; h.p.key = keyOf(b); pcs.set(b.id, h.p); } else kill('hand'); } clearTimeout(h.tm); pend = null; }
      for (const e of L) {
        live.add(e.id); const b = val(e); let p = pcs.get(e.id), fresh = false; const kk = keyOf(e);
        if (!p) { fresh = true; p = { g: mk(e), e, key: kk, tw: null, c: null, free: roller(e) }; pcs.set(e.id, p); const a = e.from ? { ...b, x: e.from[0], y: e.from[1], h: e.from[2] ?? b.h, f: e.from[3] ?? b.f } : b; p.c = a; if (roller(e)) { put(p.g, b.x, b.y, b.h, b.r); p.c = b; face(p, e); } else pose(p, a); }
        else if (p.key !== kk && !(held && held.ids?.includes(e.id))) { const old = p.g; root.remove(old); p.g = mk(e); p.key = kk; if (roller(e)) { put(p.g, p.c.x, p.c.y, p.c.h, p.c.r); face(p, p.e); } else pose(p, p.c); }
        const was = p.e; p.e = e; if (held?.ids?.includes(e.id)) continue; if (e.hide) { p.g.visible = false; } else p.g.visible = true;
        if (roller(e)) {
          if (now0 || was.roll === e.roll && near(p.c, b)) { if (!p.tw) { put(p.g, b.x, b.y, b.h, b.r); p.c = b; face(p, e); } continue; }
          if (was.roll !== e.roll) { const z = hash(e.roll * 7 + String(e.id).length * 3 + String(e.id).charCodeAt(String(e.id).length - 1)), q0 = p.g.userData.f.quaternion.clone(); face(p, e); const q = p.g.userData.f.quaternion.clone(), a = { ...p.c }, long = e.k === 'yut' || e.k === 'sst', dur = (long ? 1050 : 950) + z * 260; let ta = z * 6.28; const thr = p.thrown; if (!thr) { a.x += (b.x > a.x ? -1 : 1) * .01; a.h = Math.max(a.h, long ? 3.2 : 2); } p.g.userData.f.quaternion.copy(q0);
            p.tw = { roll: 1, t0: now + (thr ? 0 : z * 60), dur, a, b, q, z, up: (C.rollUp ?? (long ? 3 : 1.7)) * (.8 + z * .4), spin: (3 + Math.floor(z * 3)) * PI * 2, ax: long ? [0, 0, z > .5 ? 1 : -1] : [Math.cos(ta), Math.sin(ta) * .4, Math.sin(ta)], tr: long ? 0 : (z - .5) * 5 }; p.thrown = 0; end = Math.max(end, dur + 120); dly = Math.max(dly, dur + 80); if (!quiet && !layout.r) { layout.r = 1; play(long ? 'sticks' : 'dice', { n: Math.min(3, L.filter(x => roller(x)).length) }, 200); setTimeout(() => layout.r = 0, 300); } continue; }
        }
        if (near(p.c, b) && !p.tw) { p.c = b; continue; } if (now0) { p.tw = null; pose(p, b); continue; }
        const via = e.via && !p.mine ? e.via.map(q => ({ ...b, x: q[0], y: q[1], h: q[2] ?? b.h, r: p.c.r })) : [], pts = [{ ...p.c }, ...via, b], dist = Math.hypot(b.x - p.c.x, b.y - p.c.y), size = v.vw + v.vh, mine = p.mine; p.mine = 0;
        const big = p.g.userData.H, arc = e.arc ?? (e.slide || mine && dist < 1.2 ? 0 : fresh && !e.from ? 0 : Math.max(big * .7, .25) + Math.min(dist * .12, big + .8)), dur = via.length ? pts.length * (e.hop ?? 210) : mine && dist < 1.2 ? 110 + p.c.h * 60 : Math.abs(b.f - p.c.f) > .3 ? 420 : 260 + 520 * Math.min(1, dist / size * 2.4), t0 = now + (e.late ? dly + (e.late === true ? 260 : e.late) : e.wait || 0);
        p.tw = { t0, dur, pts, arc: via.length ? e.arc ?? Math.max(.3, big * .55) : arc, hop: via.length && !e.fall, fall: e.fall, ease: mine ? t => t * t : null, snd: e.snd !== undefined ? e.snd : e.late && !roller(e) ? 'take' : via.length || dist > .02 || e.from || Math.abs(b.f - p.c.f) > .3 ? SN : 0, on: e.on }; end = Math.max(end, t0 - now + dur);
      }
      for (const [id, p] of [...pcs]) if (!live.has(id) && !p.die && id !== 'hand' && !(held?.ids?.includes(id))) { if (now0) kill(id); else { const c = p.c; p.die = 1; p.tw = { t0: now + 180, dur: 240, pts: [c, { ...c, h: c.h + .3 }], arc: 0, sc: [1, 0], end: () => kill(id) }; pcs.delete(id); pcs.set('x' + id + now, p); p.tw.end = () => { root.remove(p.g); for (const [k, q] of pcs) if (q === p) pcs.delete(k); }; } }
      marks(); quiet = false; dirty(2); return end;
    }
    function kill(id) { const p = pcs.get(id); if (p) { root.remove(p.g); pcs.delete(id); } }
    /* ---------- 바닥 표시: 갈 수 있는 곳, 마지막 수 ---------- */
    const MK = [], mg = { dot: new T.CircleGeometry(.15, 28), ring: new T.RingGeometry(.4, .47, 44), sq: new T.RingGeometry(.4, .47, 4), snap: new T.RingGeometry(.4, .5, 44), disc: new T.CircleGeometry(.47, 40) }, mm = {}; for (const k in mg) { if (k === 'sq') mg[k].rotateZ(PI / 4); mg[k].rotateX(-PI / 2); } const mmat = (c, op) => mm[c + op] ||= new T.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4 }); const LB = {}, lbl = t => LB[t] ||= new T.MeshBasicMaterial({ map: KIND.tex(KIND.canvas(128, 128, x => { x.fillStyle = 'rgba(20,28,46,.88)'; x.beginPath(); x.arc(64, 64, 60, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = `800 ${t.length > 1 ? 50 : 72}px Pretendard,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, 64, 68); })), transparent: true, depthWrite: false, toneMapped: false });
    let tg = [], EX = []; function marks() {
      MK.forEach(m => fxg.remove(m)); MK.length = 0; if (!s) return; const add = (x, y, k, c, op, z = 1, h = .012, mt, rr) => { const m = new T.Mesh(mg[k], mt || mmat(c, op)); m.renderOrder = 3; put(m, x, y, h, rr); m.scale.setScalar(z * (C.cell || 1)); fxg.add(m); MK.push(m); return m; };
      if (!held && !EX.length) for (const [x, y, k, z, h] of C.marks?.(s, v) || []) add(x, y, k.startsWith('n:') ? 'disc' : k.startsWith('terr') ? 'sq' : k === 'last' ? 'ring' : k === 'from' ? 'dot' : k === 'bad' ? 'ring' : k === 'win' ? 'ring' : k, k === 'terr1' ? '#111318' : k === 'terr2' ? '#ffffff' : k === 'bad' ? '#ff3b30' : k === 'win' ? '#ffe14d' : k === 'from' ? '#ffd23f' : '#ffd23f', k === 'from' ? .75 : .95, z || 1, h || .014, k.startsWith('n:') ? lbl(k.slice(2)) : 0, k.startsWith('n:') ? v.th : 0);
      if (v.hp && !held && !sel && !hook.off) { const m = v.hp, p = pcs.get(m.p), t = m.to !== undefined && C.at?.(m.to, s, v, m); if (p && !roller(p.e)) add(p.e.x, p.e.y, 'snap', '#2b8cff', .95, 1.05, (p.e.h || 0) + .02); if (t) { add(t[0], t[1], 'disc', '#2b8cff', .4, .9, (t[2] || 0) + .03); add(t[0], t[1], 'ring', '#2b8cff', 1, 1, (t[2] || 0) + .035); } }
      const G0 = held || sel; if (G0 && tg.length && !C.noDots) { const many = tg.length > 70; for (const t of tg) { const on = held && held.t === t; if (many && !on) continue; const h = (t.h || 0) + .02; if (t.m.l && !C.plain && !on) add(t.x, t.y, 'disc', '', 1, .8, h + .01, lbl(t.m.l), v.th); else if (on) { add(t.x, t.y, 'snap', '#2ee88a', .98, 1.04, h); add(t.x, t.y, 'disc', '#2ee88a', .28, 1, h - .004); } else if (t.hit) add(t.x, t.y, 'ring', '#ff5a4d', .9, 1, h); else add(t.x, t.y, 'dot', '#26c281', .85, 1, h); } }
      for (const t of EX) { add(t[0], t[1], 'disc', '#ffd23f', .5, .75, (t[2] || 0) + .03); add(t[0], t[1], 'ring', '#ffb300', 1, .95, (t[2] || 0) + .035); }
      dirty(1);
    }
    /* ---------- 손 ---------- */
    const ray = new T.Raycaster(), pl = new T.Plane(), n2 = new T.Vector2(), hit = new T.Vector3(), up = new T.Vector3(0, 1, 0);
    function ground(px, py, h) { const b = cv.getBoundingClientRect(); n2.set((px - b.left) / b.width * 2 - 1, -(py - b.top) / b.height * 2 + 1); ray.setFromCamera(n2, cam); pl.set(up, -h * K); if (!ray.ray.intersectPlane(pl, hit)) return null; root.updateMatrixWorld(); const p = root.worldToLocal(hit.clone()); return [p.x, -p.z]; }
    const scr = (x, y, h) => { const b = cv.getBoundingClientRect(), p = new T.Vector3(x, h, -y); root.updateMatrixWorld(); root.localToWorld(p).project(cam); return [b.left + (p.x + 1) / 2 * b.width, b.top + (1 - p.y) / 2 * b.height]; };
    const mv = () => s && v.can && !v.over ? C.moves(s, v.me) : [];
    const own = () => { const M = mv(), ids = new Set(M.map(m => m.p)); return { M, ids }; };
    function pick(px, py, ids) { let b = null, bd = 1e9; for (const [id, p] of pcs) { if (!ids(id, p) || id[0] === 'x' && !p.e) continue; const c = p.c, h = p.g.userData.H; let d = 1e9; for (const f of [.25, .8]) { const [a, e] = scr(c.x, c.y, c.h + h * f); d = Math.min(d, Math.hypot(px - a, py - e)); } const [a, e] = scr(c.x, c.y, c.h), [a2, e2] = scr(c.x + p.g.userData.R, c.y, c.h), rad = Math.hypot(a - a2, e - e2), lim = Math.max(rad * 1.25, C.grab || 26), z = d - c.h * 3; if (d < lim && z < bd) { bd = z; b = id; } } return b; }
    const targets = (M, id) => { const L = [], seen = new Map(); for (const m of M) if (m.p === id) { const q = C.at(m.to, s, v, m); if (!q) continue; const k = q[0].toFixed(2) + ',' + q[1].toFixed(2), o = seen.get(k); if (o) { o.all.push(m); continue; } const t = { m, all: [m], x: q[0], y: q[1], h: q[2] || 0, r: q[3], hit: C.hits?.(s, m) }; seen.set(k, t); L.push(t); } return L; };
    const liftH = () => C.lift ?? Math.max(.8, (C.cell || 1) * .9);
    function grab(id, e, xy) {
      const M = mv(), ids = id === 'new' ? ['hand'] : C.grp ? C.grp(s, id, v) : [id]; tg = targets(M, id); if (id === 'new') { const [k, o, d] = C.held(s, v.me), p = { e: { id: 'hand', k, o, d, roll: undefined }, tw: null }; kill('hand'); p.g = mk(p.e); p.key = keyOf(p.e); const b = C.bowl?.(s, v), a = b && xy.bowl ? [b[0], b[1], .7] : [xy[0], xy[1], .3]; p.c = { x: a[0], y: a[1], h: a[2], r: C.heldR?.(s, v) || 0, f: C.heldF?.(s, v) || 0 }; pose(p, p.c); pcs.set('hand', p); }
      const P0 = pcs.get(ids[0]), L = ids.map(i => { const p = pcs.get(i); p.tw = null; return { i, p, dx: p.c.x - P0.c.x, dy: p.c.y - P0.c.y, h0: p.c.h, r0: p.c.r, x0: p.c.x, y0: p.c.y }; }); const lh = Math.min(...L.map(q => q.h0));
      const off = e.pointerType === 'touch' ? C.touch ?? (P0.g.userData.H < .5 ? 34 : 14) : 0; held = { id, ids, L, x: P0.c.x, y: P0.c.y, gx: 0, gy: 0, vx: 0, vy: 0, px: e.clientX, py: e.clientY, sx: e.clientX, sy: e.clientY, t0: performance.now(), off, o: 0, lh, h: P0.c.h, t: null, roll: C.isRoll?.(id, s), mv: 0, wild: !tg.length && !C.isRoll?.(id, s) }; const g = ground(e.clientX, e.clientY, liftH() * .6); held.gx = id === 'new' ? 0 : P0.c.x - g[0]; held.gy = id === 'new' ? 0 : P0.c.y - g[1]; if (Math.hypot(held.gx, held.gy) > 1.4) held.gx = held.gy = 0; play('lift', 0, 60); C.onGrab?.(api, held); marks(); dirty(2);
    }
    function aim() { const h = held; if (!h || h.roll) return; let b = null, bd = (C.snap || .78) * (C.cell || 1); if (C.near) b = C.near(tg, h.x, h.y, h); else for (const t of tg) { const d = Math.hypot(t.x - h.x, t.y - h.y); if (d < bd) { bd = d; b = t; } } if (h.id !== 'new' && !h.mv) b = null; if (b !== h.t) { h.t = b; if (b) play('tick', 0, 40); marks(); } }
    function carry(dt, now) {
      const h = held, lift = liftH(); h.o += ((h.mv || h.id === 'new' ? h.off : 0) - h.o) * Math.min(1, dt * 9); const g = ground(h.px, h.py - h.o, lift * .8); if (g) { const k = 1 - Math.exp(-dt * 30), ease = Math.exp(-dt * 4); if (h.mv) { h.gx *= ease; h.gy *= ease; } const nx = h.x + (g[0] + h.gx - h.x) * k, ny = h.y + (g[1] + h.gy - h.y) * k; h.vx += ((nx - h.x) / Math.max(dt, .004) - h.vx) * .25; h.vy += ((ny - h.y) / Math.max(dt, .004) - h.vy) * .25; h.x = nx; h.y = ny; } h.h += (lift + h.lh - h.h) * (1 - Math.exp(-dt * 18)); aim();
      const sh = h.roll ? .09 : 0, U = v.vw / 10; h.L.forEach((q, i) => { const jx = sh ? Math.sin(now * .031 + i * 2.1) * sh * (1 + Math.hypot(h.vx, h.vy) * .12) : 0, jy = sh ? Math.cos(now * .027 + i * 1.7) * sh * 1.4 : 0, [ox, oy] = h.roll ? C.fist(i, h.L.length) : [q.dx, q.dy]; const c = { x: h.x + ox + jx, y: h.y + oy + jy, h: h.h + (h.roll ? 0 : q.h0 - h.lh), r: h.t?.r ?? h.L[0].p.e.r ?? q.r0, f: q.p.c.f }; put(q.p.g, c.x, c.y, c.h, q.p.c.r + (c.r - q.p.c.r) * Math.min(1, dt * 14)); q.p.c = { ...c, r: q.p.g.rotation.y }; const a = Math.max(-.3, Math.min(.3, h.vx / U * .022)), b = Math.max(-.3, Math.min(.3, h.vy / U * .022)); if (!h.roll) q.p.g.userData.f.rotation.set(q.p.c.f * PI - b * Math.cos(q.p.c.r), 0, -a * Math.cos(q.p.c.r)); else if (q.p.e.k === 'die' || q.p.e.k === 'tet') { q.p.g.userData.f.rotation.x += dt * (3 + i) * 1.5; q.p.g.userData.f.rotation.z += dt * 4; } }); C.hover?.(api, h, now); if (h.roll && Math.hypot(h.vx, h.vy) > 3 * U) play('rattle', 0, 130);
    }
    function drop0() { if (!held) return; const h = held; held = null; tg = []; if (h.id === 'new') kill('hand'); C.onDrop?.(api, h); }
    function back(h, why) { if (h.id === 'new') { const p = pcs.get('hand'); p.die = 1; const b = C.bowl?.(s, v) || [p.c.x, p.c.y]; p.tw = { t0: performance.now(), dur: 230, pts: [p.c, { ...p.c, x: b[0], y: b[1], h: .5 }], arc: .3, end: () => kill('hand') }; pcs.delete('hand'); pcs.set('xhand' + performance.now(), p); const q = p.tw; q.end = () => { root.remove(p.g); for (const [k, e] of pcs) if (e === p) pcs.delete(k); }; } else for (const q of h.L) { const b = val(q.p.e); q.p.g.userData.f.rotation.set(q.p.c.f * PI, 0, 0); if (h.roll) { q.p.tw = { t0: performance.now(), dur: 200, pts: [q.p.c, b], arc: 0 }; q.p.tw.end = () => face(q.p, q.p.e); } else q.p.tw = { t0: performance.now(), dur: 190 + 40 * Math.min(8, Math.hypot(b.x - q.p.c.x, b.y - q.p.c.y)), pts: [q.p.c, b], arc: .15, snd: SN }; } if (why) hook.say(why); marks(); dirty(2); }
    function go(t, h) {
      const send = m => { const L = h.L.map(q => q.p); if (h.id === 'new') { const p = pcs.get('hand'); p.c.r = t.r ?? p.c.r; p.tw = { t0: performance.now(), dur: 95, pts: [p.c, { ...p.c, x: t.x, y: t.y, h: t.h, f: Math.round(p.c.f) }], arc: 0, ease: u => u * u, snd: SN }; if (C.fall) { p.tw = null; } pend = { id: 'new', p }; } else { L.forEach((p, i) => { p.mine = 1; if (!C.noPre?.(m)) p.tw = { t0: performance.now(), dur: 95, pts: [p.c, { ...p.c, x: t.x + h.L[i].dx, y: t.y + h.L[i].dy, h: t.h + h.L[i].h0 - h.lh, r: t.r ?? p.c.r }], arc: 0, ease: u => u * u, snd: SN }; }); pend = { id: h.id, p: L[0] }; } const me = pend; me.tm = setTimeout(() => { if (pend === me) { pend = null; if (me.id === 'new') kill('hand'); pcs.forEach(p => p.mine = 0); layout(true); } }, 4000); hook.send(m); marks(); dirty(2); };
      if (t.all.length > 1 && t.all.some(m => m.l)) hook.choose(t.all, m => m ? send(m) : back(h)); else send(t.m);
    }
    const busyT = () => [...pcs.values()].some(p => p.tw && p.tw.roll);
    function down(e) {
      if (e.button || ptr !== null || hook.off || !s) return; const now = performance.now(); if (C.input) { ptr = e.pointerId; try { cv.setPointerCapture(ptr); } catch { } const g = ground(e.clientX, e.clientY, 0); if (!C.input.down(api, g, e)) ptr = null; e.preventDefault(); return; } if (busyT()) return; e.preventDefault();
      const { M, ids } = own(), px = e.clientX, py = e.clientY, g = ground(px, py, 0); let id = null;
      if (sel) { const S0 = sel; const t = tg.filter(t => { const [a, b] = scr(t.x, t.y, t.h); return Math.hypot(a - px, b - py) < Math.max(24, Math.hypot(...[0, 1].map(k => scr(t.x + (C.cell || 1) * .55, t.y, t.h)[k] - [a, b][k]))); }).sort((a, b) => Math.hypot(a.x - g[0], a.y - g[1]) - Math.hypot(b.x - g[0], b.y - g[1]))[0], other = pick(px, py, i => ids.has(i)); const od = other && other !== S0.id ? Math.hypot(...[0, 1].map(k => scr(pcs.get(other).c.x, pcs.get(other).c.y, pcs.get(other).c.h)[k] - [px, py][k])) : 1e9; sel = null; if (t && Math.hypot(...[0, 1].map(k => scr(t.x, t.y, t.h)[k] - [px, py][k])) < od) { const h = S0; h.L.forEach(q => q.p.tw = null); go(t, h); tg = []; return; } if (other !== S0.id) back(S0); else { S0.L.forEach(q => q.p.tw = null); back(S0); marks(); return; } }
      const roll = M.find(m => C.isRoll?.(m.p, s)); if (roll) { const k = pick(px, py, (i, p) => roller(p.e)); if (k !== null || M.length === 1) id = roll.p; }
      if (id === null) id = pick(px, py, i => ids.has(i)); let xy = g;
      if (id === null && ids.has('new') && g) { const b = C.bowl?.(s, v), nb = b && Math.hypot(g[0] - b[0], g[1] - b[1]) < 1.5 * (C.cell || 1), [bw, bh] = [v.vw / 2 + .4, v.vh / 2 + .4], [ux, uy] = [g[0] * Math.cos(-v.th) - g[1] * Math.sin(-v.th), g[0] * Math.sin(-v.th) + g[1] * Math.cos(-v.th)]; if (nb || Math.abs(ux) < bw && Math.abs(uy) < bh || C.any) { id = 'new'; xy = [...g]; xy.bowl = nb; } }
      if (id === null) { const a = C.tap && v.can !== undefined && C.tap(s, v.me, pick(px, py, () => true), g, v); if (a) return hook.act(a); const o = pick(px, py, (i, p) => p.e.own === v.me); if (o && v.can && !v.over) { ptr = e.pointerId; try { cv.setPointerCapture(ptr); } catch { } grab(o, e, g); } else if (!v.can && !v.over && pick(px, py, (i, p) => p.e.own === v.me)) hook.say('아직 내 차례가 아니에요.'); return; }
      ptr = e.pointerId; try { cv.setPointerCapture(ptr); } catch { } grab(id, e, xy);
    }
    function move(e) { if (e.pointerId !== ptr) return; if (C.input) { C.input.move(api, ground(e.clientX, e.clientY, 0), e); dirty(2); return; } if (!held) return; held.px = e.clientX; held.py = e.clientY; if (!held.mv && Math.hypot(e.clientX - held.sx, e.clientY - held.sy) > 7) held.mv = 1; dirty(2); }
    function upp(e) {
      if (e.pointerId !== ptr) return; ptr = null; if (C.input) { C.input.up(api, ground(e.clientX, e.clientY, 0), e); dirty(2); return; } const h = held; if (!h) return; if (e.type === 'pointercancel') { held = null; tg = []; C.onDrop?.(api, h); return back(h); }
      const quick = !h.mv && performance.now() - h.t0 < 600;
      if (h.roll) { held = null; tg = []; h.L.forEach(q => { q.p.thrown = 1; q.p.c.x += h.vx * .02; q.p.c.y += h.vy * .02; }); const m = C.moves(s, v.me).find(m => m.p === h.id); pend = { id: h.id, tm: setTimeout(() => { if (pend?.id === h.id) { pend = null; layout(true); } }, 4000) }; hook.send(m); marks(); return; }
      if (quick && C.quick) { const a = C.quick(s, v.me, h.id); if (a) { held = null; tg = []; back(h); return hook.act(a); } }
      if (quick && h.id !== 'new' && tg.length) { sel = h; held = null; h.L.forEach(q => { q.p.g.userData.f.rotation.set(q.p.c.f * PI, 0, 0); q.p.tw = { t0: performance.now(), dur: 160, pts: [q.p.c, { ...val(q.p.e), h: (q.p.e.h || 0) + liftH() * .45 }], arc: 0 }; }); marks(); dirty(2); return; }
      if (h.mv) carry(.4, performance.now()); aim(); held = null; const t = h.t; C.onDrop?.(api, h, t); if (t) { go(t, h); tg = []; } else { tg = []; back(h, h.wild ? C.why?.(s, v.me, h.id) || '이 말은 지금 움직일 수 없어요.' : h.mv && h.id !== 'new' && Math.hypot(h.x - h.L[0].x0, h.y - h.L[0].y0) > (C.cell || 1) * .6 ? '거기에는 놓을 수 없어요.' : ''); }
    }
    cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', upp); cv.addEventListener('pointercancel', upp); const vis = () => { if (!document.hidden) dirty(2); }; document.addEventListener('visibilitychange', vis);
    /* ---------- 바깥에서 쓰는 것 ---------- */
    const api = {
      hook, cv, S, root, pcs, T, put, ground, scr, dirty, play, get s() { return s; }, get v() { return v; }, get K() { return K; }, send: m => hook.send(m), marks, extra(L) { EX = L; marks(); }, mg, mmat, fxg, lbl,
      mount(el) { el.append(cv); ro.disconnect(); ro.observe(el); W = H = 0; resize(); dirty(3); },
      sync(ns, sv, now) { const first = !s, oth = v; s = ns; make(); v = view({ ...sv, s: ns }); const k = [v.base, v.N, v.vw, v.vh, v.still].join(); if (k !== sizeKey) { sizeKey = k; fit(); now = true; } if (sel) { const h = sel; sel = null; tg = []; h.L.forEach(q => q.p.tw = null); } if (held && !held.wild && !v.can) { const h = held; held = null; tg = []; ptr = null; C.onDrop?.(api, h); if (h.id === 'new') kill('hand'); } let d = W ? C.anim?.(api, s, oth, layout, now || first) ?? layout(now || first) : 0; if (held) tg = targets(mv(), held.id); return d; },
      cancel() { if (held) { const h = held; held = null; tg = []; ptr = null; back(h); } },
      point(m) { const id = m.p, p = pcs.get(id), t = C.at(m.to, s, v, m); return [p ? scr(p.c.x, p.c.y, p.c.h + p.g.userData.H * .5) : null, t && scr(t[0], t[1], t[2] || 0)]; },
      destroy() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); cv.removeEventListener('pointerdown', down); cv.removeEventListener('pointermove', move); cv.removeEventListener('pointerup', upp); cv.removeEventListener('pointercancel', upp); document.removeEventListener('visibilitychange', vis); cv.remove(); }, held: () => held, dbg: () => [raf, need, ptr, !!sel, tg.length, !!pend, cv.isConnected, Math.round(performance.now() - lt)], busy: () => [...pcs.values()].some(p => p.tw),
    };
    return api;
  };
})();
