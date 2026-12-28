/* 고전게임을 방(room.js)에 잇는 곳: 차례, 컴퓨터의 수 읽기, 화면의 글자와 단추
   CL.def(이름, 게임)  게임 = 규칙(순수한 함수)과 모양(engine.js가 읽음)
     S(n, cfg) → s        시작 상태. s.t 차례, 끝나면 s.over = { w: [이긴 사람], t: 까닭 }
     moves(s, i), play(s, i, m), msg(s, v), btns(s, i) → [{ t 글, a 행동 }], act(s, i, a), chip(s, i)
     ev(s, i) 형세, ord(s, m) 먼저 볼 수, D 가장 깊이, bot(s, i) 따로 만든 판단 */
const CL = window.CL = {
  G: {}, def(k, g) { CL.G[k] = { key: k, min: 2, max: 2, ...g }; },
  copy(s) { const c = {}; for (const k in s) { const v = s[k]; c[k] = Array.isArray(v) ? Array.isArray(v[0]) ? v.map(x => x.slice()) : v.slice() : v && typeof v === 'object' ? { ...v } : v; } c.sim = 1; c.hist = null; return c; },
  range: (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i), R: n => Math.floor(Math.random() * n), one: a => a[Math.floor(Math.random() * a.length)],
  /* 수 읽기: 깊이를 하나씩 늘려 가며 봄. 서툴수록 얕게 보고 점수가 흔들림 */
  think(C, s, me, o = {}) {
    const q = window.B?.q ?? .6, ms = o.ms ?? (40 + 380 * q), D = o.D ?? Math.max(1, Math.round(1 + (C.D || 5) * Math.max(0, q - .12) * 1.1)), t0 = performance.now(), M = C.moves(s, me); if (M.length < 2) return M[0]; let nodes = 0; const STOP = {};
    const end = (s, d) => s.over.w.includes(me) ? 1e5 + d * 10 : s.over.w.length ? -1e5 - d * 10 : 0, order = (s, L) => C.ord ? L.map(m => [C.ord(s, m), m]).sort((a, b) => b[0] - a[0]).map(x => x[1]) : L, cp = C.copy || CL.copy;
    const go = (s, d, a, b) => { if (s.over) return end(s, d); if (!(++nodes & 63) && performance.now() - t0 > ms) throw STOP; if (d <= 0) { if (!C.hot || d < -4 || !C.hot(s)) return C.ev(s, me); const e = C.ev(s, me), L = order(s, C.moves(s, s.t).filter(m => C.ord(s, m) > 0)).slice(0, 6), mx = s.t === me; let v = e; for (const m of L) { const c = cp(s); C.play(c, s.t, m); const x = go(c, d - 1, a, b); if (mx) { v = Math.max(v, x); a = Math.max(a, v); } else { v = Math.min(v, x); b = Math.min(b, v); } if (a >= b) break; } return v; }
      let L = order(s, C.moves(s, s.t)); if (C.wide) L = L.slice(0, C.wide(d)); const mx = s.t === me; let v = mx ? -1e9 : 1e9; for (const m of L) { const c = cp(s); C.play(c, s.t, m); const x = go(c, d - 1, a, b); if (mx) { if (x > v) v = x; if (v > a) a = v; } else { if (x < v) v = x; if (v < b) b = v; } if (a >= b) break; } return L.length ? v : C.ev(s, me); };
    const amp = (C.unit || 1) * 2.6 * Math.pow(1 - q, 1.6), nz = new Map(M.map(m => [m, (Math.random() - .5) * 2 * amp])); let R = order(s, M).map(m => [0, m]), best = R[0][1];
    try { for (let d = 1; d <= D; d++) { let a = -1e9; const N = []; for (const [, m] of R) { const c = cp(s); C.play(c, me, m); const x = go(c, d - 1, a - amp * 2 - 1, 1e9) + nz.get(m); N.push([x, m]); a = Math.max(a, x); } N.sort((a, b) => b[0] - a[0]); R = N; best = N[0][1]; if (Math.abs(N[0][0]) > 9e4) break; } } catch (e) { if (e !== STOP) throw e; } return best;
  },
  /* 주사위 놀이: 이번 차례에 할 수 있는 모든 순서를 보고 끝난 모습이 가장 좋은 첫수 */
  greedy(C, s, me, lim = 1500) { const cp = C.copy || CL.copy; let n = 0; const seen = new Map(), go = s => { if (s.over || s.t !== me || s.ph === 'roll') return s.over ? s.over.w.includes(me) ? 1e6 : -1e6 : C.ev(s, me); const k = C.sig?.(s); if (k && seen.has(k)) return seen.get(k); if (++n > lim) return C.ev(s, me); let b = -1e9; for (const m of C.moves(s, me)) { const c = cp(s); C.play(c, me, m); b = Math.max(b, go(c)); } if (k) seen.set(k, b); return b; }; const M = C.moves(s, me); if (M.length < 2) return M[0]; const L = M.map(m => { const c = cp(s); C.play(c, me, m); return [m, go(c)]; }); return B.best(L, x => x[1], C.unit || 1)[0]; },
  key: m => [m.p, m.to, m.l ?? ''].join('|'),
};
/* 판이 바뀐 까닭에 맞는 소리: [이름, 움직임이 끝나기 몇 ms 전에] */
const sfx = (key, s, o) => {
  if (s.over) return null; const n = x => Array.isArray(x) ? x.length : 0, up = f => f(s) > f(o), roll = s.rn !== undefined && s.rn !== o.rn;
  if (s.ck && (!o.ck || s.t !== o.t)) return ['check']; if (key === 'janggi' && s.big && s.big !== o.big) return ['check']; if (s.rm && !o.rm) return ['get'];
  if (key === 'checkers' && s.kg.join() !== o.kg.join()) return ['get']; if (key === 'yut') return roll ? ['윷', '모'].includes(s.last) ? ['tada'] : null : s.hit && up(x => x.left) ? ['get'] : s.last === '업었어요' ? ['ok'] : s.c.filter(c => c === 99).length > o.c.filter(c => c === 99).length ? ['coin'] : null;
  if (key === 'backgammon') return !roll && (up(x => n(x.pt[24])) || up(x => n(x.pt[25]))) ? ['take'] : up(x => n(x.pt[26]) + n(x.pt[27])) ? ['coin'] : roll && s.note ? ['uh', 0] : null;
  if (key === 'ur' || key === 'senet') return /잡았|한 번 더|나갔/.test(s.note) && s.note !== o.note ? ['get'] : /물의 집|없어|0이/.test(s.note) && s.note !== o.note ? ['uh', 0] : null;
  if (key === 'dots') return up(x => x.bx.filter(Boolean).length) ? ['get', 200] : null; if (key === 'mancala') return s.note ? ['get'] : null; if (key === 'carrom') return /파울|돌아왔/.test(s.note) ? ['uh', 200] : /차지|퀸을 넣/.test(s.note) ? ['get', 200] : null;
  if (key === 'baduk' && n(s.cp[0]) + n(s.cp[1]) - n(o.cp[0]) - n(o.cp[1]) > 1) return ['chips', 300]; if (key === 'battleship') return s.ph === o.ph && /침몰/.test(s.note) && s.last !== o.last && JSON.stringify(s.last) !== JSON.stringify(o.last) ? ['get', 0] : null; return null;
};
function CLASSIC(key) {
  const C = CL.G[key], gk = 'cl_' + key, role = (G, i) => (i - G.f + G.N) % G.N, seat = (G, r) => (r + G.f) % G.N, idx = (G, id) => G.players.findIndex(p => p.id === id); let tab = null, took = 0, hudK = '', sayT = 0, lastNo = -1, lastV = null, lapi = null;
  if (typeof SOUNDS !== 'undefined') SOUNDS[gk] = 0;
  if (parent !== window && location.hash === '#how') { const v = document.createElement('script'); v.src = (window.VOXC || 'voice/') + key + '.js?v=' + BG.version; v.onload = v.onerror = () => CHOWRUN(C); document.body.append(v); return; }
  const FIRST = { key: 'first', label: C.firstL || '먼저 하는 사람', values: [['alt', '번갈아'], ['rnd', '무작위']], def: 'alt' };
  const stage = G => G.stage = G.s.over ? 'over' : G.s.ph === 'roll' ? 'roll' : 'play', todo = G => G.stage === 'over' ? [] : (C.todo ? C.todo(G.s) : [G.s.t]).map(r => G.players[seat(G, r)].id);
  const alone = G => G.cfg.local || G.players.filter(p => !/^com/.test(p.id)).length < 2;
  function act(G, id, a) {
    const i = idx(G, id), r = role(G, i), s = G.s; if (i < 0 || G.stage === 'over') return false;
    if (a.do === 'undo') { if (C.dice || !alone(G) || !G.h?.length) return false; while (G.h.length) { const q = JSON.parse(G.h.pop()); G.s = q; if (G.cfg.local || q.t === r) break; } G.n++; stage(G); return true; }
    if (a.do === 'quit') { if (C.max > 2 && G.N > 2) return false; s.over = { w: [1 - r], t: '기권' }; G.n++; stage(G); return true; }
    if (!(C.todo ? C.todo(s) : [s.t]).includes(r)) return false; const h = C.dice || C.secret ? 0 : JSON.stringify(s); let ok;
    if (a.do === 'mv') { const m = C.check ? C.check(s, r, a.m) : C.moves(s, r).find(m => CL.key(m) === CL.key(a.m || {})); if (!m) return '그렇게는 둘 수 없어요.'; ok = C.play(s, r, m); } else ok = C.act?.(s, r, a); if (ok === false || ok === undefined && a.do !== 'mv') return false; if (typeof ok === 'string') return ok;
    if (h && alone(G)) { G.h ||= []; G.h.push(h); if (G.h.length > 24) G.h.shift(); } G.n++; stage(G); return true;
  }
  const res = (G, r) => { const o = G.s.over, nm = o.w.map(r => G.players[seat(G, r)].name), n = G.N; return { title: o.w.length ? nm.join(', ') + ' 님 승리!' : '비겼어요!', sub: o.t || '', bad: false, rank: C.rank ? C.rank(G.s).map(([r, t, k]) => [G.players[seat(G, r)].name, t, k]) : o.w.length ? CL.range(0, n - 1).sort((a, b) => o.w.includes(b) - o.w.includes(a)).map(r => [G.players[seat(G, r)].name, o.w.includes(r) ? '이김' : '짐', o.w.includes(r) ? 1 : 2]) : CL.range(0, n - 1).map(r => [G.players[seat(G, r)].name, '비김', 1]) }; };
  function hud(el, V) {
    const v = V, s = V.g, n = V.P.length, base = V.lo ? 0 : V.me, chip = r => { const c = C.chip?.(s, r, V) ?? '', col = C.color?.(r, s); return `<div class="ck-p ${!V.over && (V.td || []).includes(r) ? 'now' : ''} ${r === base ? 'me' : ''}">${col ? `<i style="--c:${col}"></i>` : ''}<b>${BG.esc(V.P[r])}${r === base && !V.lo ? ME : ''}</b>${c ? `<span>${c}</span>` : ''}</div>`; };
    const turn = V.td?.length === 1 ? V.td[0] : null, say = V.over ? V.title : V.mine || V.lo || s.ph === 'cnt' ? C.msg?.(s, V) ?? '' : C.wmsg?.(s, V) ?? '', head = V.over ? '' : V.lo ? `${BG.esc(V.P[turn] ?? '')} 님 차례예요` : V.mine ? '내 차례예요' : V.wait.length ? `${V.wait.map(BG.esc).join(', ')} 님 차례예요` : '';
    const L = V.over ? [] : [...(V.mine ? C.btns?.(s, V.act, V) || [] : []), ...(V.un ? [{ t: '무르기', a: { do: 'undo' }, sub: 1 }] : []), ...(n === 2 && !C.noQuit ? [{ t: '기권', a: { do: 'quit' }, sub: 1, ask: 1 }] : []), ...(lapi.skip ? [{ t: '대신 두기', skip: 1, sub: 1 }] : [])], hp = !V.over && V.mine && HELP.on() ? (V.hp?.t ? V.hp.t + ' ' : '') + (window.CTIP?.[key] || '') : '';
    const h = `<div class="ck-t">${CL.range(1, n - 1).map(k => chip((base + k) % n)).join('')}</div>`, m = `<div class="ck-m">${chip(base)}<p class="ck-s"><b>${head}</b> <span>${hp ? '<em>도움</em> ' + hp : say}</span></p><div class="ck-b">${L.map((b, i) => `<button class="btn ${b.sub ? 'sub' : 'go'}" data-i="${i}" ${b.dis ? 'disabled' : ''}>${b.t}</button>`).join('')}</div></div>`;
    if (h + m === hudK && el.querySelector('.ck-t')) return; hudK = h + m; el.querySelector('.ck-hd').innerHTML = h; el.querySelector('.ck-ft').innerHTML = m;
    el.querySelectorAll('[data-i]').forEach(b => b.onclick = async () => { const x = L[b.dataset.i]; if (x.skip) return lapi.skip?.(); if (x.ask && !await BG.confirm('기권할까요?', '상대가 이긴 것으로 끝나요.', '기권')) return; if (x.fn) return x.fn(tab, V, lapi); lapi.send(x.a); });
  }
  function note(t) { const e = document.querySelector('.ck-say'); if (!e) return; e.textContent = t; e.classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => e.classList.remove('on'), 1900); }
  const choose = (L, f) => BG.dialog(`<h2>${C.pickT || '무엇으로 할까요?'}</h2><div class="ck-ch">${L.map((m, i) => `<button class="btn" data-c="${i}">${BG.esc(m.l)}</button>`).join('')}</div><button class="btn sub wide" data-x>취소</button>`, (d, close) => d.querySelectorAll('[data-c]').forEach(b => b.onclick = () => close(L[b.dataset.c]))).then(f);
  function paint(el, V, api, now) {
    lapi = api; const first = !tab; if (!tab) { try { tab = TABLE(C, { send: m => lapi.send({ do: 'mv', m: { ...m } }), act: a => lapi.send(a), say: note, choose }); } catch (e) { console.warn('3D', e); el.querySelector('.ck-v').innerHTML = '<p class="ck-no">이 기기의 브라우저는 입체 화면을 그릴 수 없어요.<br>크롬을 최신으로 업데이트하거나 다른 기기에서 열어 주세요.</p>'; } }
    if (tab && tab.cv.parentElement !== el.querySelector('.ck-v')) tab.mount(el.querySelector('.ck-v')); hud(el, V); if (!tab) return; const s = V.g, jump = now || first || lastV && (V.no < lastV.no || V.gid !== lastV.gid); lastV = V;
    const sv = { me: V.lo ? V.act : V.me, n: V.P.length, can: V.mine, over: V.over, still: V.lo, hp: V.mine && !V.over ? V.hp?.a?.m : null }; const os = tab.s; took = tab.sync(s, sv, jump) || 0; if (!jump && os && s !== os && V.no !== lastNo) { const x = sfx(key, s, os); if (x) setTimeout(() => SND.play(x[0], 0, 100), Math.max(0, took - (x[1] ?? 60))); } lastNo = V.no; BG.holdT = Math.max(BG.holdT || 0, Date.now() + took); window.CKT = tab;
  }
  window.BOT[gk] = { act(G, i) { const r = role(G, i), s = G.s; const a = C.bot ? C.bot(s, r) : C.dice ? CL.greedy(C, s, r) : CL.think(C, s, r); return !a ? undefined : a.do ? a : { do: 'mv', m: { ...a } }; }, delay: () => (C.dice ? 500 : 650) + Math.random() * 500 };
  playGame({
    key: gk, title: C.title, min: C.min, max: C.max, rules: C.rules, options: [...(C.options || []), ...(C.noFirst ? [] : [FIRST])], open: !C.secret, demo: window.DEMO, panel: window.PANEL, home: window.DEMO ? undefined : 'index.html', auto: C.dice ? { roll: null } : null, stay: () => took, hint: { mv: a => a.m.to === 'r' || key === 'carrom' ? '' : '파란 표시가 추천하는 수예요.', pass: () => '지금은 한 수 쉬어도 좋아요.', done: () => '여기까지만 가져가는 것이 좋아요.', stop: () => '여기서 멈추는 것이 좋아요.', swap: () => '자리를 바꾸는 것이 좋아요.' }, ownEnd: true, ck: C,
    start(players, cfg, old) { const n = players.length, f = C.noFirst ? 0 : cfg.first === 'rnd' ? CL.R(n) : old?.f !== undefined && old.N === n ? (old.f + 1) % n : 0, G = { players: players.map(p => ({ id: p.id, name: p.name })), N: n, cfg: { ...cfg }, f, n: 0, gid: Date.now() % 1e8, s: C.S(n, cfg) }; stage(G); return G; },
    pending: todo, act, skip(G, id) { const r = role(G, idx(G, id)), M = C.moves(G.s, r); if (C.skip) { const a = C.skip(G.s, r); if (a) return act(G, id, a); } if (M.length) act(G, id, { do: 'mv', m: CL.one(M) }); else C.act?.(G.s, r, { do: 'pass' }) && G.n++; },
    view(G, id) { const i = idx(G, id), r = role(G, i), lo = !!G.cfg.local && !C.secret, o = G.stage === 'over', V = { k: 'c', g: C.see ? C.see(G.s, r) : G.s, me: r, act: r, P: CL.range(0, G.N - 1).map(r => G.players[seat(G, r)].name), stage: G.stage, over: o, no: G.n, gid: G.gid, lo, td: o ? [] : C.todo ? C.todo(G.s) : [G.s.t], un: !C.dice && !C.secret && !o && alone(G) && !!G.h?.length }; if (V.g.hist) V.g = { ...V.g, hist: 0 }; if (o) { const f = res(G, r); V.title = f.title + (f.sub ? ` (${f.sub})` : ''); V.fin = f; } return V; },
    html: () => '<div class="ck"><div class="ck-hd"></div><div class="ck-v"><p class="ck-say" role="status"></p></div><div class="ck-ft"></div></div>',
    wire(el, V, api) { hudK = ''; document.body.classList.add('ckon'); paint(el, V, api, true); }, patch(el, V, api) { if (!el.querySelector('.ck')) return false; paint(el, V, api); return true; },
  });
}
/* 고전게임 소리: 모두 계산으로 만듦. 휴대폰 스피커에서도 또렷하게 들리도록 높은 음과 울림을 함께 넣음 */
{ const L = (k, v) => { k.vol.gain.value = v; }, hit = (k, t, f, v = 1, ring = .07) => { k.noise(t, .009, f * 3.2, v * .9, { q: 1, p: 3 }); k.noise(t, .045, f, v * 1.5, { q: 2.2, p: 4 }); k.tone(f * .9, t, ring, { w: 'triangle', v: v * .22, cut: f * 3 }); k.noise(t, .07, f * .32, v * 1.2, { w: 'lowpass', p: 4 }); };
  SND.def({
    tok: k => { L(k, 2.6); hit(k, 0, k.rnd(820, 980)); },                                   // 나무 말을 나무판에
    stone: k => { L(k, 2.8); const f = k.rnd(.95, 1.06); hit(k, 0, 1500 * f, 1, .05); k.tone(3100 * f, 0, .035, { v: .12 }); },   // 바둑돌 딱
    puck: k => { L(k, 2.6); const f = k.rnd(.95, 1.06); hit(k, 0, 1150 * f, 1, .06); k.tone(2300 * f, 0, .04, { v: .07 }); },
    glass: k => { L(k, 2.4); const f = k.rnd(.9, 1.15); k.noise(0, .01, 5200 * f, .6, { q: 2, p: 3 }); k.tone(2500 * f, 0, .09, { v: .12 }); k.tone(3900 * f, 0, .05, { v: .05 }); k.noise(0, .035, 900 * f, .7, { q: 1.2, p: 4 }); },
    plas: k => { L(k, 2.6); const f = k.rnd(.93, 1.08); k.noise(0, .012, 3400 * f, .7, { q: 1.4, p: 3 }); k.noise(0, .05, 1250 * f, 1.2, { q: 2, p: 4 }); k.tone(1250 * f, 0, .05, { w: 'triangle', v: .14 }); },
    fall: k => { L(k, 2.6); [0, .11, .17].forEach((t, i) => { const v = [1, .45, .2][i]; k.noise(t, .012, 3000, .7 * v, { q: 1.4, p: 3 }); k.noise(t, .055, 1050, 1.3 * v, { q: 2, p: 4 }); k.tone(1050, t, .06, { w: 'triangle', v: .16 * v }); }); },   // 사목 말이 떨어져 통통
    lift: k => { L(k, 2); k.noise(0, .06, 1900, .3, { to: 2900, q: .8, swell: 1 }); }, tick: k => { L(k, 2); k.noise(0, .012, 2600, .3, { q: 1.4, p: 3 }); },
    slide: k => { L(k, 2); k.noise(0, .16, 1100, .3, { to: 1700, q: .8, swell: 1 }); },
    take: k => { L(k, 1.5); hit(k, 0, 1350, .9, .05); hit(k, .075, 900, 1, .07); },          // 말을 잡을 때 딱딱
    rattle: k => { L(k, 2.4); [0, .035].forEach(t => k.noise(t, .022, 1900 * k.rnd(.7, 1.3), .55, { q: 1.5, p: 3 })); },
    sticks: k => { L(k, 1.5); [.24, .3, .37, .45, .56, .6, .72, .8, .9, 1.02].forEach((t, i) => { const v = 1 - i * .085, f = k.rnd(.8, 1.25); k.noise(t, .012, 2700 * f, .5 * v, { q: 1, p: 3 }); k.noise(t, .06, 820 * f, 1.1 * v, { q: 2, p: 4 }); k.tone(560 * f, t, .05, { v: .07 * v }); }); },
    flick: k => { L(k, 2.8); k.noise(0, .012, 3600, .9, { q: 1.2, p: 3 }); k.noise(0, .05, 1300, 1.2, { q: 1.6, p: 4 }); k.noise(.02, .22, 800, .3, { to: 1500, q: .7, swell: 1 }); },
    pocket: k => { L(k, 2.4); [0, .09, .16].forEach((t, i) => k.noise(t, .09, 420 - i * 70, 1.4 - i * .4, { w: 'lowpass', p: 3 })); k.tone(230, 0, .2, { to: 90, v: .35 }); },   // 구멍에 쏙
    splash: k => { L(k, .9); k.noise(0, .4, 900, .5, { to: 2600, q: .7, swell: 1 }); [0, .08, .15].forEach((t, i) => k.tone(300 + i * 90, .1 + t, .12, { to: 700 + i * 90, v: .08 })); },
    check: k => { L(k, 1.3); [[880, 0], [880, .13], [1175, .26]].forEach(([f, a]) => k.tone(f, a, .2, { w: 'triangle', v: .22, cut: 3600 })); },   // 체크, 장군
    get: k => { L(k, 1.2); [[784, 0], [1047, .08], [1319, .16]].forEach(([f, a]) => k.tone(f, a, .24, { v: .17 })); }, uh: k => { L(k, 1.2); [[392, 0], [311, .15]].forEach(([f, a]) => k.tone(f, a, .24, { w: 'triangle', v: .22, cut: 1500 })); },
  });
}
