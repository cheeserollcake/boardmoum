/* 움직임: 화면을 새로 그리기 전과 뒤를 견주어, 카드와 타일이 옮겨지고, 말이 한 칸씩 걷고, 주사위가 굴러가게 함
   MOTION.before(root)            그리기 직전. 지금 화면의 조각 자리를 기억
   MOTION.after(root, { key, me, ev, snd, turn })  그린 직후. 움직임을 붙이고 걸리는 시간(ms)을 돌려줌
     ev = { n, i, a } 방금 한 일(누가). 없으면 내가 화면에서 고른 것만 옮겨 보여 줌
   화면 쪽의 표시
     data-p="사람"  자리      data-w="말" data-at="칸" [data-via="w12,s40"]  말과 지금 칸(w 걷기, s 미끄러지기)     data-cell="칸"
     data-dice="번호"  주사위 묶음. 번호가 바뀌면 굴림. 안의 .die .ld [data-v]. data-late 다른 움직임이 끝난 뒤 굴림
     data-fl="이름"  줄에서 자리를 바꾸는 것(한 칸씩)     data-turn="앞뒤"  제자리에서 뒤집는 것 */
const MOTION = (() => {
  const RM = matchMedia('(prefers-reduced-motion:reduce)').matches, PC = '.bz-c:not(.back),.ck-c,.ct-b,.cr-g,.dl-c,.dm-c,.ds-c,.f7-c,.fs-h,.fs-k,.hb-c,.kk-c,.ll-c,.pr-c,.pt-c,.ra-cw,.rl-v,.rm-t,.sb-c,.sb-d,.sb-t,.sc-c,.sf-t,.tn-b,.sk-d,.ss-k,.sx-c,.sx-j,.tc-c,.tm-c,.sc-card,.st-t,.lv-m,.ld,.sp-b .sp-c:not(.deck)>svg,.sp-own>svg,.sp-nb>svg,.sp-n>svg,.sp-bks svg,.sp-res svg,.pz-t,.pz-c,.cc-f svg,.tf-s,.st-c b,.fv-c,.co-t b,.tt-c';
  const OWN = { starletter: 1, skull: 1, citadels: 1, saboteur: 1 }, REFILL = { splendor: 1, streamsmetro: 1, semcoaster: 1, sempizza: 1, raonline: 1, dominion: 1 };
  const PILE = '.bz-d:not(.won):not(.no)>span,.sp-c.deck>svg,.st-bag>svg,.pk>span>*,.pk,.ll-deck>:last-child,.nt-dk', SKIP = { mahe: 1, nothanks: 1 };
  const COIN = '<svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="16" fill="#ffcf3f" stroke="#c98a00" stroke-width="3"/><circle cx="18" cy="18" r="10" fill="none" stroke="#fff3c0" stroke-width="2.500"/></svg>';
  let old = null; const all = (r, q) => [...r.querySelectorAll(q)], box = e => e.getBoundingClientRect(), seen = b => b.width > 2 && b.height > 2;
  const sig = e => e.dataset.k ? 'k|' + e.dataset.k : (e.classList[0] || e.tagName) + '|' + e.innerHTML.replace(/ (class|style|data-[a-z]+|aria-[a-z]+|role|disabled)="[^"]*"/g, '');
  const zone = (e, me) => { const s = e.closest('[data-p]'); if (e.closest('[data-dice]')) return 'dice'; if (e.closest('.tb-a,.ll-me>.ll-hand,.sp-act')) return 'hand'; if (s) return +s.dataset.p === me ? 'me' : 'p' + s.dataset.p; return e.closest('.tb-m,.ll-me') ? 'me' : 'c'; }, mineZ = z => z === 'me' || z === 'hand';
  const snapP = (r, me) => all(r, PC).filter(e => !e.parentElement.closest(PC)).map(e => ({ e, b: box(e), s: sig(e), z: zone(e, me) })).filter(x => seen(x.b));
  function before(root, me) {
    if (RM || !root) return; const w = {}, f = {}, t = {}, d = {};
    all(root, '[data-w]').forEach(e => w[e.dataset.w] = { at: e.dataset.at, b: box(e) }); all(root, '[data-fl]').forEach(e => f[e.dataset.fl] = { b: box(e), e }); all(root, '[data-turn]').forEach((e, i) => t[i] = e.dataset.turn); all(root, '[data-dice]').forEach((e, i) => d[i] = e.dataset.dice);
    const r = {}; all(root, '.sc-card[data-k]').forEach(e => (r[e.dataset.k] ||= []).push(+e.dataset.r));
    old = { r, cnt: root.querySelector('.sp-seat') && CNT.splendor(root), P: snapP(root, me), w, f, t, d, me, key: root.dataset.mk, any: !!root.firstElementChild };
  }
  const layerOf = root => { const h = root.querySelector('.tb,.ll,.sp-b,.nt-t') || root.firstElementChild || root; let l = h.querySelector(':scope>.mv-l'); if (!l) { l = document.createElement('div'); l.className = 'mv-l'; l.setAttribute('aria-hidden', 'true'); h.append(l); } const b = box(l), k = l.offsetWidth ? b.width / l.offsetWidth : 1; return { l, at: (x, y) => [(x - b.left) / k, (y - b.top) / k], k }; };
  const put = (L, html, w, h) => { const d = document.createElement('div'); d.className = 'mv-g'; if (typeof html === 'string') d.innerHTML = html; else d.append(html); d.style.width = w + 'px'; d.style.height = h + 'px'; L.l.append(d); return d; };
  const gone = (e, an) => { an.onfinish = an.oncancel = () => e.remove(); };
  /* 조각 하나 옮기기. src: 보일 모습, a·b: 떠나고 닿는 네모, to: 도착해서 보일 진짜 조각 */
  function fly(L, src, a, b, to, delay, dur, o = {}) {
    const g = src.cloneNode(true), cs = src.isConnected ? getComputedStyle(src) : null, w = b.width / L.k, h = b.height / L.k; ['data-a', 'data-s', 'data-t', 'id'].forEach(k => g.removeAttribute(k)); g.classList.remove('on', 'new', 'fresh', 'hot', 'dim');
    g.style.cssText += `;--w:${w}px;width:${w}px;height:${h}px;margin:0;position:static;opacity:1;animation:none;transform:none;outline:0;transition:none;left:auto;top:auto`; if (cs) { g.style.color = cs.color; g.style.fontSize = cs.fontSize; for (const v of ['--c', '--n']) { const q = cs.getPropertyValue(v); if (q) g.style.setProperty(v, q); } }
    const d = put(L, g, w, h), [x0, y0] = L.at(a.left + a.width / 2, a.top + a.height / 2), [x1, y1] = L.at(b.left + w * L.k / 2, b.top + h * L.k / 2), s = Math.max(.25, Math.min(3, a.width / b.width)), t = (x, y, k, r = 0, f = 0) => `translate(${x - w / 2}px,${y - h / 2}px) rotate(${r}deg) scale(${k}) rotateY(${f}deg)`, tilt = Math.max(-14, Math.min(14, (x1 - x0) / 22));
    if (to) { to.style.opacity = 0; setTimeout(() => { to.style.opacity = ''; }, delay + dur); }
    gone(d, d.animate([{ transform: t(x0, y0, s, 0, o.flip ? 180 : 0) }, { transform: t((x0 + x1) / 2, (y0 + y1) / 2 - 16, Math.max(s, 1) * 1.1, tilt, o.flip ? 70 : 0), offset: .52, easing: 'ease-in-out' }, { transform: t(x1, y1, 1.05, tilt / 3), offset: .92, easing: 'ease-out' }, { transform: t(x1, y1, 1) }], { duration: dur, delay, fill: 'both', easing: 'ease-in' })); if (o.fade) d.animate([{ opacity: 1 }, { opacity: 1, offset: .75 }, { opacity: 0 }], { duration: dur, delay, fill: 'both' });
  }
  /* 말 걷기: 거쳐 가는 칸마다 폴짝 */
  function walk(root, e, was, delay) {
    const L = layerOf(root), a = +was.at, b = +e.dataset.at, host = e.closest('[data-loop]'), loop = host ? +host.dataset.loop : 0, me = box(e), cen = q => [q.left + q.width / 2, q.top + q.height / 2], [mx, my] = cen(me), cell = n => { const c = root.querySelector(`[data-cell="${n}"]`); if (!c) return null; const [x, y] = cen(box(c)); return [x, y]; };
    const via = e.dataset.via ? e.dataset.via.split(',').map(x => [x[0], +x.slice(1)]) : [['w', b]], P = [[...cen(was.b), 0]]; let n = a; const last = cell(b), ox = last ? mx - last[0] : 0, oy = last ? my - last[1] : 0;
    walk.at = null; for (const [k, t] of via) { if (k === 'd') { const q = P.at(-1); P.push([q[0], q[1], 3]); continue; } if (k === 's') { const c = cell(t); if (c) P.push([c[0] + ox, c[1] + oy, 2]); n = t; continue; } if (e.dataset.grid) { const W = +e.dataset.grid; while (n !== t) { const r0 = Math.floor(n / W), r1 = Math.floor(t / W); n += r0 !== r1 ? Math.sign(r1 - r0) * W : Math.sign(t - n); const c = cell(n); if (c) P.push([c[0] + ox, c[1] + oy, 1]); if (P.length > 90) break; } continue; } const d = loop ? 1 : Math.sign(t - n); for (let q = 0; n !== t && q < 120; q++) { n += d; if (loop && n >= loop) n = 0; const c = cell(n); if (c && !(e.dataset.skip || '').split(',').includes(String(n))) P.push([c[0] + ox, c[1] + oy, 1]); } }
    P[P.length - 1] = [mx, my, P.at(-1)[2] || 1]; const st = Math.max(70, Math.min(260, 2800 / P.length)), T = []; let tot = 0; P.forEach((p, i) => { if (i) { if (p[2] === 3) walk.at ??= tot; tot += p[2] === 3 ? 1300 : p[2] === 2 ? 520 : st; } T.push(tot); }); if (!tot) return 0;
    const KF = [], k = L.k, tr = (x, y) => `translate(${(x - mx) / k}px,${(y - my) / k}px)`; P.forEach(([x, y, m], i) => { if (i && m === 1) { const [px, py] = P[i - 1]; KF.push({ transform: tr((x + px) / 2, (y + py) / 2 - Math.min(20, 9 + me.height * .16)), offset: (T[i - 1] + T[i]) / 2 / tot, easing: 'ease-in' }); } KF.push({ transform: tr(x, y), offset: T[i] / tot, easing: P[i + 1]?.[2] === 2 ? 'ease-in-out' : 'ease-out' }); });
    e.style.position ||= getComputedStyle(e).position === 'static' ? 'relative' : ''; e.style.zIndex = 40; e.animate(KF, { duration: tot, delay, fill: 'backwards', composite: 'add' }).onfinish = () => { e.style.zIndex = ''; };
    P.forEach((p, i) => { if (i && p[2] !== 3 && (P.length < 16 || i % 2)) setTimeout(() => e.isConnected && SND.play(p[2] === 2 ? 'whoosh' : 'step', 0, 50), delay + T[i] - 20); }); return tot;
  }
  /* ---------- 주사위 ---------- 자리에서 던져 넣어 몇 번 튀고 나온 눈으로 멈춤 */
  const PIP = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]], FACE = { 1: [0, 0], 6: [0, 180], 2: [0, -90], 5: [0, 90], 3: [-90, 0], 4: [90, 0] };
  const cube = (c, cols, z, top = 6) => `<div class="dz" style="--z:${z}px;--dc:${c || '#fff'};--dp:${c && c !== '#fff' ? '#fff' : '#2b2f3d'}">${[1, 2, 3, 4, 5, 6].map(v => `<div style="transform:rotateY(${-FACE[v][1]}deg) rotateX(${-FACE[v][0]}deg) translateZ(${z / 2}px);${cols ? `background:${cols[(v - 1) % cols.length]}` : ''}">${cols ? '' : Array.from({ length: 9 }, (_, k) => `<i class="${PIP[(v - 1) % top + 1].includes(k) ? 'p' : ''}"></i>`).join('')}</div>`).join('')}</div>`;
  function dice(root, h, from, delay) {
    const L = layerOf(root), D = all(h, '.die,.ld,[data-v]').filter(e => seen(box(e))); if (!D.length) return 0; const cols = h.dataset.cols?.split(','), hits = []; let T = 0;
    D.forEach((e, i) => {
      const b = box(e), z = b.width / L.k, v = +(e.dataset.v ?? (e.querySelectorAll('.p').length || 1)), cs = getComputedStyle(e), c = cs.getPropertyValue('--c').trim() || '#fff', g = put(L, `<i class="dz-s"></i><div class="dz-w">${cube(c.startsWith('var') ? '#fff' : c, cols, z, +h.dataset.top || 6)}</div>`, z, z), [x1, y1] = L.at(b.left, b.top), [x0, y0] = L.at(...from), dx = x0 - x1 + (i - D.length / 2) * 14, dy = y0 - y1, dl = delay + i * 38, dur = 900 + Math.random() * 260, B = [0, .4, .66, .84, 1], H = [70, 40, 17, 5], P = [0, .52, .78, .93, 1];
      const KF = []; for (let q = 0; q < 4; q++) { const at = p => `translate(${x1 + dx * (1 - p)}px,${y1 + dy * (1 - p)}px)`; KF.push({ transform: at(P[q]), offset: B[q], easing: 'linear' }); if (q) hits.push((dl - delay + dur * B[q]) / 1000); } KF.push({ transform: `translate(${x1}px,${y1}px)`, offset: 1 });
      const w = g.lastChild, UP = []; for (let q = 0; q < 4; q++) { UP.push({ transform: 'translateY(0)', offset: B[q], easing: 'ease-out' }, { transform: `translateY(${-H[q]}px)`, offset: (B[q] + B[q + 1]) / 2, easing: 'ease-in' }); } UP.push({ transform: 'translateY(0)', offset: 1 });
      const [fx, fy] = cols ? FACE[v + 1] || [0, 0] : FACE[v] || [0, 0], sx = (Math.random() < .5 ? -1 : 1) * 360 * 2, sy = (dx > 0 ? -1 : 1) * 360 * 2, rot = (p, z) => `rotateX(${fx + sx * (1 - p)}deg) rotateY(${fy + sy * (1 - p)}deg) rotateZ(${z}deg)`;
      e.style.opacity = 0; setTimeout(() => { e.style.opacity = ''; }, dl + dur + 60); const o = { duration: dur, delay: dl, fill: 'both' }; g.animate(KF, o); w.animate(UP, o); w.firstChild.animate(B.map((t, q) => ({ transform: rot(P[q], q === 4 ? 0 : [40, -25, 14, -6][q]), offset: t })), o); setTimeout(() => g.remove(), dl + dur + 70); T = Math.max(T, i * 38 + dur);
    });
    setTimeout(() => SND.play('dice', hits.sort((a, b) => a - b), 100), delay); return T + 90;
  }
  function after(root, o) {
    if (RM || !root) return 0; const O = old; old = null; root.dataset.mk = o.key; if (!O?.any || O.key !== o.key || O.me !== o.me) return 0; const ev = o.ev, seat = i => root.querySelector(`[data-p="${i}"]`), mid = e => { const b = box(e); return [b.left + b.width / 2, b.top + b.height / 2]; }, home = i => { if (i === o.me) { const e = root.querySelector('.tb-m') || seat(i); if (e) { const b = box(e); return [b.left + b.width / 2, Math.min(b.bottom - 20, innerHeight - 40)]; } } const e = seat(i); return e ? mid(e) : [innerWidth / 2, i === o.me ? innerHeight - 60 : 90]; };
    let t = 0, lateD = [];
    // 1. 주사위
    if (ev) all(root, '[data-dice]').forEach((h, k) => { const id = h.dataset.dice; if (!id || id === O.d[k]) return; if (h.dataset.late != null) return lateD.push(h); t = Math.max(t, dice(root, h, home(+(h.dataset.by ?? ev.i)), 0)); });
    // 2. 말, 줄에서 옮기는 것, 뒤집기
    let t2 = t; const tw = t; walk.at = null; all(root, '[data-w]').forEach(e => { const w = O.w[e.dataset.w]; if (w && w.at !== e.dataset.at) { const q = walk.at; t2 = Math.max(t2, t + walk(root, e, w, t)); walk.at ??= q; } });
    const F = all(root, '[data-fl]').map(e => ({ e, a: O.f[e.dataset.fl]?.b, b: box(e) })).filter(x => x.a && Math.hypot(x.a.top - x.b.top, x.a.left - x.b.left) > 6), k0 = F.length ? layerOf(root).k : 1, far = Math.max(0, ...F.map(x => Math.abs(x.a.top - x.b.top)));
    if (F.length < 12) F.forEach(({ e, a, b }) => { const d = Math.abs(a.top - b.top), n = Math.max(1, Math.round(d / (b.height + 2))), big = d === far && d > 0, P = [], dx = (a.left - b.left) / k0, dy = (a.top - b.top) / k0; if (big) { P.push({ transform: `translate(${dx}px,${dy}px)` }, { transform: `translate(${dx + 34}px,${dy}px) scale(1.05)`, offset: .12 }); for (let q = 1; q <= n; q++) P.push({ transform: `translate(34px,${dy * (1 - q / n)}px) scale(1.05)`, offset: .12 + .76 * q / n, easing: 'ease-in-out' }); P.push({ transform: 'none' }); e.style.position = 'relative'; e.style.zIndex = 20; } else P.push({ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }); const dur = big ? 360 + n * 230 : 260; e.animate(P, { duration: dur, delay: t + (big ? 0 : 260), fill: 'backwards', easing: 'ease-in-out' }).onfinish = () => { e.style.zIndex = ''; }; if (big) for (let q = 1; q <= n; q++) setTimeout(() => SND.play('step', 0, 60), t + dur * (.12 + .76 * q / n)); t2 = Math.max(t2, t + dur); });
    for (const k in O.f) if (ev && !root.querySelector(`[data-fl="${k}"]`) && all(root, '[data-fl]').length && seen(O.f[k].b)) { const L = layerOf(root), a = O.f[k].b, b = { left: a.left + 60, top: a.top + 120, width: a.width, height: a.height }; fly(L, O.f[k].e, a, b, null, t, 700, { fade: 1 }); t2 = Math.max(t2, t + 700); }
    all(root, '[data-turn]').forEach((e, i) => { if (O.t[i] !== undefined && O.t[i] !== e.dataset.turn) { e.animate([{ transform: 'rotateY(180deg) scale(1.12)' }, { transform: 'rotateY(90deg) scale(1.18)', offset: .5 }, { transform: 'none' }], { duration: 380, delay: t, fill: 'backwards' }); t2 = Math.max(t2, t + 380); } });
    // 쏘클로버 카드: 살짝 떠서 빙글 돌고 다시 내려앉음
    { const c = {}; all(root, '.sc-card[data-k]').forEach(e => { const k = e.dataset.k, n = c[k] = (c[k] ?? -1) + 1, was = O.r[k]?.[n], q = was == null ? 0 : (+e.dataset.r - was + 4) % 4; if (!q) return; const z = -90 * q, h = e.closest('button') || e, d = 700; h.style.zIndex = 30; if (getComputedStyle(h).position === 'static') h.style.position = 'relative'; const S = 'drop-shadow(0 1px 1px #0000)', T = 'drop-shadow(0 16px 12px #0006)';
      e.animate([{ transform: `rotate(${z}deg)`, filter: S }, { transform: `translateY(-12%) scale(1.22) rotate(${z}deg)`, filter: T, offset: .28, easing: 'ease-in-out' }, { transform: 'translateY(-12%) scale(1.22) rotate(0deg)', filter: T, offset: .74, easing: 'ease-in' }, { transform: 'none', filter: S }], { duration: d, easing: 'ease-out' }).onfinish = () => { h.style.zIndex = ''; }; t2 = Math.max(t2, d); }); }
    t = t2;
    // 3. 카드와 조각
    if (!SKIP[o.game]) {
      const MV = [], N = snapP(root, o.me).filter(x => x.z !== 'dice'), R = [], used = new Set(); for (const x of O.P) { const y = N.find((q, k) => !used.has(k) && q.z === x.z && q.s === x.s); if (y) { used.add(N.indexOf(y)); if (x.e.matches('.sc-card') && Math.hypot(x.b.left - y.b.left, x.b.top - y.b.top) > 40) MV.push([x, y]); } else R.push(x); } const A = N.filter((_, k) => !used.has(k)), M = [], pile = root.querySelector(PILE), centre = root.querySelector('.tb-c') || root;
      for (const y of A) { const k = R.findIndex(x => x.s === y.s && x.z !== y.z); if (k >= 0) M.push([R.splice(k, 1)[0], y]); else y.lone = 1; }
      const lone = A.filter(y => y.lone), who = ev && ev.i >= 0 ? ev.i : -1, L = layerOf(root), fast = ev ? 1 : .55, small = b => ({ left: b.left + b.width / 2 - 18, top: b.top + b.height / 2 - 25, width: 36, height: 50 }), pt = p => ({ left: p[0] - 18, top: p[1] - 25, width: 36, height: 50 }), J = [];
      M.push(...MV); M.forEach(([x, y]) => J.push({ src: y.e, a: x.b, b: y.b, to: y.e, own: x.z[0] === 'p' ? +x.z.slice(1) : y.z[0] === 'p' ? +y.z.slice(1) : mineZ(x.z) || mineZ(y.z) ? o.me : who }));
      if (ev && lone.length <= 16) {
        lone.forEach(y => { const hid = R.find(x => x.z !== y.z && x.s.split('|')[0] === y.s.split('|')[0] && x.z === 'p' + who); if (y.z === 'c') { if (who >= 0 && !REFILL[o.game]) { const b = seat(who)?.querySelector(PC); J.push({ src: y.e, a: hid ? hid.b : b && who !== o.me ? small(box(b)) : pt(home(who)), b: y.b, to: y.e, own: who, flip: who !== o.me }); } else if (pile) J.push({ src: y.e, a: small(box(pile)), b: y.b, to: y.e, own: -1, flip: 1 }); } else { const i = mineZ(y.z) ? o.me : +y.z.slice(1), tw = N.find(q => q.z === 'c' && q.s === y.s); J.push({ src: y.e, a: OWN[o.game] && i === who && y.z !== 'hand' ? pt(home(i)) : tw ? tw.b : small(box(pile || centre)), b: y.b, to: y.e, own: i, flip: 1 }); } });
        const win = /^(skullking|spacecrew|tichu|dalmuti)$/.test(o.game) ? o.turn : o.to ?? who, got = o.to != null && o.to !== null, out = R.filter(x => got ? x.z !== 'dice' : x.z === 'c'), spot = i => { const e = got && seat(i)?.querySelector('[data-won]'); return e && seen(box(e)) ? pt(mid(e)) : pt(home(i)); }; if (who >= 0 && out.length && out.length <= 14 && lone.length < 8) out.forEach(x => J.push({ src: x.e, a: x.b, b: { ...spot(x.e.dataset.own ? +x.e.dataset.own : o.own?.[x.e.getAttribute('aria-label')] ?? (win >= 0 ? win : who)), width: x.b.width * .5, height: x.b.height * .5 }, own: win >= 0 ? win : who, fade: 1 }));
        if (!J.length && who >= 0 && /coin|chip/.test(o.snd || '')) { const c = document.createElement('div'); c.innerHTML = COIN; const A = small(box(centre)), B = pt(home(who)), sq = b => ({ left: b.left, top: b.top + 7, width: 36, height: 36 }), out = /^(bid|build|buy)$/.test(ev.a); J.push({ src: c, a: sq(out ? B : A), b: sq(out ? A : B), own: who, fade: 1 }); }
        // 덮어서 내는 카드처럼 겉으로 달라진 것이 없을 때: 뒷면 한 장이 자리에서 가운데로
        if (!J.length && who >= 0 && /^(play|put|give)$/.test(ev.a) && !/^(grabmic|telestration|soclover|streamsmetro|jinxo)$/.test(o.game)) { const c = N.filter(x => x.z === 'c').at(-1) || (pile && { e: pile, b: box(pile) }); if (c && c.b.width < 200) J.push({ src: c.e, a: pt(home(who)), b: c.b, own: who, fade: 1 }); }
        if (!J.length && who >= 0 && (/draw|deal/.test(o.snd || '') || ev.a === 'draw') && pile && !(pile.matches('.pk') && !pile.firstElementChild)) J.push({ src: pile, a: box(pile), b: { ...pt(home(who)), width: box(pile).width * .7, height: box(pile).height * .7 }, own: who, fade: 1 });
      }
      const G = window.MOVES?.[o.game]; if (ev && G) try { G(root, O, ev, J, { box, home, pt }); } catch (e) { console.error('motion', e); }
      const step = J.length > 8 ? 34 : 60; J.slice(0, 18).forEach((j, k) => { const d = Math.hypot(j.a.left - j.b.left, j.a.top - j.b.top); if (d < 10) return; const dur = (430 + Math.min(330, d * .4)) * fast, dl = t + k * step * fast; fly(L, j.src, j.a, j.b, j.to, dl, dur, j); t2 = Math.max(t2, dl + dur); });
    }
    t = t2; lateD.forEach(h => { const at = walk.at != null ? tw + walk.at : t; t2 = Math.max(t2, at + dice(root, h, home(+(h.dataset.by ?? ev.i)), at)); }); if (t2 > 0 && ev) BG.holdT = Math.max(BG.holdT || 0, Date.now() + t2 + 120); last = { t: t2, ev: ev?.a, n: root.querySelectorAll('.mv-g').length }; return t2;
  }
  /* 탁자 고정: 안내 글이나 단추가 생겼다 없어져도 자리가 밀리지 않게, 지금까지 가장 컸던 높이를 지킴 */
  const SQ = '.tb-t,.tb-c,.tb-m,.tb-s[data-p],.dc-z,.dc-top,.dc-act'; let ST = { k: '', h: {} };
  function steady(root, key) {
    const tb = root.querySelector('.tb'); if (!key) ST = { k: '', h: {}, o: 0 }; if (!tb || !key) return; const k = [key, innerWidth, innerHeight].join(); if (ST.k !== k) ST = { k, h: {}, o: 0 }; const cnt = {}, L = all(tb, SQ).map(e => { const c = e.classList[0], id = c + (e.dataset.p ?? (cnt[c] = (cnt[c] || 0) + 1)); return { e, id, h: c === 'tb-c' ? [...e.children].reduce((z, q) => getComputedStyle(q).position === 'absolute' ? z : z + q.offsetHeight + 9, 12) : e.offsetHeight }; }).filter(x => x.h > 0 || x.e.classList[0] !== 'tb-t');
    const over = () => root.scrollHeight - root.clientHeight, base = ST.o = Math.max(ST.o, over());
    for (const x of L) { const m = ST.h[x.id] = Math.max(ST.h[x.id] || 0, x.h); if (m > x.e.offsetHeight) x.e.style.minHeight = m + 'px'; }
    let z = over() - base; if (z > 2) for (const c of ['tb-c', 'dc-act', 'tb-m', 'tb-s', 'dc-z', 'tb-t']) for (const x of L) if (z > 2 && x.id.startsWith(c) && x.e.style.minHeight) { x.e.style.minHeight = Math.max(x.h, ST.h[x.id] - z) + 'px'; z = over() - base; }
  }
  let last = null; return { before, after, layerOf, steady, get last() { return last; } };
})();
window.MOTION = MOTION;
/* 게임마다 따로 필요한 움직임: 스플렌더의 코인은 무더기라서 개수의 차이로 오간 만큼 옮김 */
const CNT = { splendor: r => [...r.querySelectorAll('.sp-seat')].map(s => [+s.dataset.p, [...s.querySelectorAll('.sp-pile')].map(p => [+p.textContent || 0, p.getBoundingClientRect()])]) };
window.MOVES = { splendor(root, O, ev, J, { box }) {
  if (!O.cnt || !window.SP) return; for (const [i, L] of CNT.splendor(root)) { const was = O.cnt.find(x => x[0] === i)?.[1]; if (!was) continue; L.forEach(([n, b], c) => { const d = n - was[c][0], k = root.querySelector(`[data-g="${c}"]:not([data-off])`); if (!d || !k) return; const q = box(k), S = Math.min(40, q.height * .7), at = (r, s) => ({ left: r.left + r.width / 2 - s / 2, top: r.top + r.height / 2 - s / 2, width: s, height: s }), A = at(q, S), B = at(b, Math.min(34, S)); for (let m = 0; m < Math.min(4, Math.abs(d)); m++) { const e = document.createElement('div'); e.innerHTML = SP.token(c); J.push({ src: e, a: d > 0 ? A : B, b: d > 0 ? B : A, own: i, fade: 1 }); } }); }
} };
