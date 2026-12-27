/* 컴퓨터 상대가 함께 쓰는 도구. 게임마다의 판단은 각 게임 폴더의 bot.js에 있음
   BOT[게임] = {
     act(G, i, M, x)   할 일이 있을 때 불림. 할 행동을 돌려줌. null이면 조금 더 기다림
     see(G, i, M)      판이 바뀔 때마다 불림(기억하기). M은 이 컴퓨터만의 기억
     live(G)           true면 차례와 상관없이 계속 act를 부름(실시간 게임)
     delay(G, i)       생각하는 시간(ms)
   }
   x = { id, g: 게임, ids }. G에는 모두의 정보가 있지만, 그 사람이 볼 수 있는 것만 써서 판단하도록 만듦 */
const BOT = window.BOT = {};
/* 실력: 레벨 1~5, 레벨마다 다시 20단계(sk 0~19). 모두 100단계를 0~1의 값 q로 바꿔 씀.
   지금 생각하는 컴퓨터를 B.me에 넣어 두면 아래 도구들이 그 실력과 취향(sd)에 맞춰 달라짐 */
const B = window.B = {
  r: Math.random, R: n => Math.floor(Math.random() * n), one: a => a[Math.floor(Math.random() * a.length)], sum: a => a.reduce((x, y) => x + y, 0), avg: a => a.length ? B.sum(a) / a.length : 0,
  range: (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i), clamp: (x, a, b) => Math.max(a, Math.min(b, x)), copy: x => JSON.parse(JSON.stringify(x)),
  me: null, get q() { return B.me ? B.me.q : .5; }, get sd() { return B.me ? B.me.sd : 'x'; },
  as(p, id) { const lv = B.clamp(+p?.lv || 3, 1, 5), sk = B.clamp(p?.sk ?? 10, 0, 19); B.me = { id, lv, q: ((lv - 1) * 20 + sk) / 99, sd: String(p?.sd ?? id) }; return B.me; },
  roll(lv, used = []) { const free = B.range(0, 19).filter(k => !used.some(u => u.lv === lv && u.sk === k)); return { lv, sk: B.one(free.length ? free : B.range(0, 19)), sd: Math.random().toString(36).slice(2, 8) }; },
  hash(t) { let h = 2166136261; for (const c of String(t)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 1540483477); h ^= h >>> 15; return (h >>> 0) / 4294967296; },
  my: t => B.hash(B.sd + '|' + t),                                          // 이 컴퓨터만의 취향. 같은 물음에는 늘 같은 값
  sk: (a, b) => a + (b - a) * B.q,                                          // 가장 서툴 때 a, 가장 잘할 때 b
  ok: p => Math.random() < (B.q < .5 ? p * (.35 + 1.3 * B.q) : 1 - (1 - p) * (1 - (B.q - .5) * 1.8)),   // 보통 실력이면 확률 p로 해냄
  nz: k => (Math.random() - .5) * k * (2.6 - 2.4 * B.q),                    // 서툴수록 큰 흔들림
  // 점수가 가장 높은 것. 서툴수록 크게 흔들려서 덜 좋은 것도 고름
  best(L, f, e = 0) {
    if (L.length < 2) return L.length ? L[0] : null; const S = L.map((x, k) => f(x, k)), T = [...S].sort((a, b) => b - a), a = e * (1.8 - 1.6 * B.q) + Math.min(1e3, T[0] - T[T.length >> 1]) * Math.pow(1 - B.q, 1.7) * 1.05;
    let b = null, v = -Infinity; S.forEach((x, k) => { const s = x + (Math.random() - Math.random()) * a; if (s > v) { v = s; b = L[k]; } }); return b;
  },
  slip: brain => brain.words ? 0 : .34 * Math.pow(1 - B.q, 2.2) * (brain.co ? .4 : 1),   // 아무거나 해 버릴 확률
  pace: brain => (brain.race ? B.sk(2.5, .5) : B.sk(1.3, .8)) * (.85 + B.my('pace') * .3),
  comb(L, n) { if (!n) return [[]]; return L.flatMap((x, i) => B.comb(L.slice(i + 1), n - 1).map(c => [x, ...c])); },
  odds: (L, w) => { let t = Math.random() * B.sum(L.map(w)); for (const x of L) if ((t -= w(x)) <= 0) return x; return L.at(-1); },
};
/* 낱말: 연상 사전(assoc.js)으로 힌트를 내고 맞힘 */
const W = window.W = {
  n: t => { const m = W.nm ||= new Map(); let v = m.get(t); if (v === undefined) { v = String(t ?? '').normalize('NFC').replace(/\(.+?\)/g, '').replace(/[^가-힣a-z0-9]/gi, '').toLowerCase(); if (m.size > 9000) m.clear(); m.set(t, v); } return v; },
  key: w => W.map ||= Object.fromEntries(Object.values(ASSOC).map(v => [W.n(v.w), v])),
  get(w) { W.key(); return W.map[W.n(w)] || null; },
  near(w) { const k = W.n(w); return W.get(w) || (k.length > 1 && Object.entries(W.map).find(([a]) => a.length > 1 && (a.includes(k) || k.includes(a)))?.[1]) || null; },
  bad: (h, w) => { const a = W.n(h), b = W.n(w); return a === b || a.includes(b) || (a.length > 1 && b.includes(a)); },
  // 낱말 w의 힌트 목록(가까운 것부터). ban에 든 말이 들어가면 뺌
  /* 그림을 잘못 알아본 답: 절반쯤은 관련 있는 낱말, 나머지는 엉뚱한 낱말 */
  wrong(w) { const e = W.near(w), all = Object.values(ASSOC).filter(v => v !== e && v.e && !W.same(v.w, w)), rel = e ? all.filter(v => v.h.some(h => e.h.includes(h))) : []; return B.one(rel.length && B.r() < .5 ? rel : all).w; },
  /* 사람마다 먼저 떠올리는 말이 다르고, 서툴수록 아는 말이 적음 */
  hints(w, ban = [w]) { const e = W.near(w), L = (e ? e.h : []).filter(h => !ban.some(b => W.bad(h, b))), K1 = L.filter(h => B.my('h' + w + h) < B.sk(.5, 1.05)); return (K1.length > 2 ? K1 : L).map((h, k) => [h, k + (B.my('o' + w + h) - .5) * 9]).sort((a, b) => a[1] - b[1]).map(x => x[0]); },
  // 힌트 h와 낱말 w가 얼마나 가까운지 0~1
  rel(h, w) {
    const a = W.n(h), e = W.get(w); if (!a) return 0; if (W.n(w) === a) return 1; let s = 0;
    if (e) { const i = e.h.findIndex(x => W.n(x) === a); if (i >= 0) s = 1 - i * .05; else if (a.length > 1) { if (e.h.some(x => x.length > 1 && (a.includes(W.n(x)) || W.n(x).includes(a)))) s = .75; else if (e.h.some(x => x.length > 1 && x.slice(0, 2) === a.slice(0, 2))) s = .6; } }
    if (s < 1 && B.my('r' + h + w) > B.sk(.5, 1.02)) s *= .3;   // 이 연결은 떠올리지 못함
    const o = W.get(h); if (o) { if (o.h.some(x => W.n(x) === W.n(w))) s = Math.max(s, .8); if (e) s = Math.max(s, Math.min(.5, o.h.filter(x => e.h.includes(x)).length * .2)); } return s;
  },
  /* 낱말끼리의 닮음 0~1: 떠오르는 말들을 견줌. 흔한 말은 가볍게, 드문 말은 무겁게 셈 */
  sim(h, w) {
    if (!W.sv) { const A = Object.values(ASSOC), df = {}, vec = {}, hv = {}; A.forEach(e => [e.w, ...e.h].forEach(x => df[x] = (df[x] || 0) + 1)); A.forEach(e => vec[W.n(e.w)] = new Map([[e.w, 1.2], ...e.h.map((x, i) => [x, 1 - i * .07])])); A.forEach(e => [e.w, ...e.h].forEach((x, i) => { const m = hv[x] ||= new Map([[x, 2]]); for (const [t, v] of vec[W.n(e.w)]) m.set(t, (m.get(t) || 0) + v * (i ? .8 : 1)); })); W.sv = { df, vec, hv }; }
    const { df, vec, hv } = W.sv, nh = W.n(h), nw = W.n(w), nk = W.sv.nk ||= Object.fromEntries(Object.keys(hv).map(k => [W.n(k), k])), a = hv[nk[nh]], b = vec[nw], grp = W.sv.grp ||= Object.fromEntries(Object.entries(GROUP).map(([k, L]) => [W.n(k), new Set(L.map(W.n))])), gs = grp[nh]?.has(nw) ? .4 : 0; if (!a || !b) return gs || W.get(w) ? W.rel(h, w) * .5 : 0;
    a.len ??= [...a].reduce((x, [t, v]) => x + v * v / Math.log(1.5 + (df[t] || 1)), 0); let s = 0, y = 0; for (const [t, v] of b) { const id = 1 / Math.log(1.5 + df[t]); y += v * v * id; if (a.has(t)) s += v * a.get(t) * id; } return Math.max(gs, s / Math.sqrt(a.len * y));
  },
  // 낱말들과 조금이라도 이어지는 말 모두
  hintsAll(ws) { W.sim('종', '종'); const { vec, hv } = W.sv, rev = W.sv.rev ||= (() => { const o = {}; for (const h in hv) for (const t of hv[h].keys()) (o[t] ||= []).push(h); return o; })(); return [...new Set([...Object.keys(GROUP), ...ws.flatMap(w => [...(vec[W.n(w)]?.keys() || [])].flatMap(t => rev[t] || []))])]; },
  rank: (hs, pool) => pool.map(w => [w, B.sum(hs.map(h => W.rel(h, w))) + (B.my('k' + w + hs) - .5) * B.sk(.7, .06)]).sort((a, b) => b[1] - a[1]),
  same: (a, b) => { const x = W.n(a), y = W.n(b); return !!x && !!y && (x === y || (Math.min(x.length, y.length) > 1 && (x.includes(y) || y.includes(x)))); },
  fill: ['좋아하다', '자주보다', '재미있다', '신기하다', '유명하다', '어린이', '우리집', '여행', '친구', '텔레비전', '크다', '작다'],
};
/* 그림: 기기에 있는 그림 글자의 윤곽을 따라 그려 획으로 바꿈. 1000x750 좌표 */
const INK = window.INK = {
  memo: {},
  emoji(w) { const e = W.near(w); if (e?.e) return e.e; for (const h of e?.h || []) { const o = W.get(h); if (o?.e) return o.e; } return ''; },
  of(w) { const k = W.n(w); return INK.memo[k] ||= INK.trace(INK.emoji(w)) || INK.scribble(k); },
  /* 컴퓨터마다 다른 그림: 같은 낱말이라도 고르는 모양, 방향, 기울기, 크기, 자리, 색, 굵기가 저마다 다름.
     서툴수록 큰 모양 몇 개만 비뚤게 그리고, 잘할수록 자세히 그림. L=획 목록이나 낱말, W0·H0=종이 크기 */
  mine(w, W0, H0, seed = '') { const e = W.near(w), alt = (e?.h || []).filter(h => W.get(h)?.e), z = B.hash(B.sd + seed + w), k = alt.length && z < INK.sk(.4, .06) ? alt[Math.floor(z * 997) % alt.length] : w; return INK.rough(INK.plan(k, 1), W0, H0, B.sd + seed + w); },
  /* 그림 솜씨: 아무리 잘해도 초등학교 3학년쯤(5단계), 3단계는 유치원생, 1단계는 더 어린 아이쯤 */
  sk: (a, b) => a + (b - a) * Math.max(0, Math.min(1, B.q * .85)),
  /* 여럿이 한 획씩 나눠 그릴 차례표. 큰 모양부터 통째로 한 획씩. 이미 나온 선과 겹치는 테두리는 빼고 안쪽에 새로 생기는 선만 남김 */
  plan(w, whole = 0) {
    const k = W.n(w) + whole; if ((INK.plans ||= {})[k]) return INK.plans[k]; const L = INK.of(w).filter(q => q.p.length > 7), out = [], len = p => { let s = 0; for (let i = 2; i < p.length; i += 2) s += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); return s; };
    const near = (x, y) => out.some(o => { for (let i = 0; i < o.p.length; i += 2) if (Math.hypot(o.p[i] - x, o.p[i + 1] - y) < 26) return true; return false; });
    for (const q of L) {
      const n = q.p.length / 2, f = []; for (let i = 0; i < n; i++) f.push(!near(q.p[i * 2], q.p[i * 2 + 1])); const free = f.filter(Boolean).length / n; if (free > .72) { if (len(q.p) > 60) out.push({ p: q.p, c: q.c }); continue; }
      let best = [0, 0], a = -1; for (let i = 0; i < n * 2; i++) { if (f[i % n]) { if (a < 0) a = i; if (i - a > best[1] - best[0] && i - a < n) best = [a, i]; } else a = -1; } const p = []; for (let i = best[0]; i <= best[1]; i++) p.push(q.p[i % n * 2], q.p[i % n * 2 + 1]); if (len(p) > 110) out.push({ p, c: q.c });
    }
    /* 전체 테두리 하나로 다 드러나는 그림은 굽이가 큰 곳에서 두세 토막으로 */
    const o = out[0]; if (o && !whole && out.length < 7) { const n = o.p.length / 2, at = i => [o.p[(i + n) % n * 2], o.p[(i + n) % n * 2 + 1]], T = []; for (let i = 0; i < n; i++) { const [a, b] = at(i - 5), [x, y] = at(i), [c, d] = at(i + 5); const t = Math.abs(Math.atan2(y - b, x - a) - Math.atan2(d - y, c - x)); T.push([Math.min(t, 6.283 - t), i]); } T.sort((a, b) => b[0] - a[0]); const C = []; for (const [, i] of T) if (C.every(c => Math.min(Math.abs(c - i), n - Math.abs(c - i)) > n / 5)) { C.push(i); if (C.length === (out.length < 4 ? 3 : 2)) break; } C.sort((a, b) => a - b); if (C.length > 1) out.splice(0, 1, ...C.map((a, k) => { const z = C[(k + 1) % C.length] + (k + 1 < C.length ? 0 : n), p = []; for (let i = a; i <= z; i++) p.push(...at(i)); return { p, c: o.c }; })); }
    return INK.plans[k] = out;
  },
  /* 덧그림: 그림이 다 되면 빈 데에 그리는 땅, 해, 구름, 풀, 꽃, 별. 모두 한 획 */
  extra(ink, r = Math.random) {
    const busy = (x, y, R) => ink.some(k => { for (let i = 0; i < k.p.length; i += 2) if (Math.abs(k.p[i] - x) < R && Math.abs(k.p[i + 1] - y) < R) return true; return false; }), pt = (n, f) => { const p = []; for (let i = 0; i <= n; i++) p.push(...f(i / n, i).map(Math.round)); return p; };
    const low = Math.max(...ink.flatMap(k => k.p.filter((_, i) => i % 2)), 500), O = [];
    const span = k => { const X = k.p.filter((_, i) => !(i % 2)), Y = k.p.filter((_, i) => i % 2); return Math.max(...X) - Math.min(...X) > 520 && Math.max(...Y) - Math.min(...Y) < 110; }; if (low < 700 && !ink.some(span)) O.push(pt(60, t => [60 + t * 880, Math.min(725, low + 22) + Math.sin(t * 9) * 9]), pt(56, (t, i) => [70 + t * 860, Math.min(720, low + 30) - (i % 2 ? 34 : 0)]));
    for (const [x, y] of [[130, 120], [870, 120], [130, 370], [870, 370], [140, 620], [860, 620], [500, 80]]) { if (busy(x, y, 95)) continue; if (y < 200) O.push(pt(44, (t, i) => { const a = t * 6.283, R = i % 4 === 2 ? 82 : 48; return [x + Math.cos(a) * R, y + Math.sin(a) * R]; }), pt(50, t => { const a = t * 6.283, R = 1 + .2 * Math.abs(Math.sin(a * 2.5)); return [x + Math.cos(a) * 85 * R, y + Math.sin(a) * 38 * R]; })); else O.push(pt(50, t => { const a = t * 6.283, R = 32 + 34 * Math.abs(Math.sin(a * 2.5)); return [x + Math.cos(a) * R, y + Math.sin(a) * R]; }), pt(5, (t, i) => { const a = -1.57 + i * 2 * 6.283 / 5; return [x + Math.cos(a) * 60, y + Math.sin(a) * 60]; }), pt(18, (t, i) => [x - 70 + t * 140, y + 30 - (i % 2) * 55])); }
    return O.length ? O[Math.floor(r() * O.length)] : (() => { const k = ink[Math.floor(r() * ink.length)] || { p: [500, 375] }, m = Math.floor(k.p.length / 4) * 2, [x, y] = [k.p[m], k.p[m + 1]]; return pt(26, t => { const a = t * 12.5, R = 8 + t * 34; return [x + Math.cos(a) * R, y + Math.sin(a) * R]; }); })();   // 빈 데가 없으면 그림 위에 빙글빙글 무늬
  },
  rough(L, W0, H0, seed, keep = Math.round(INK.sk(2, 11) + B.hash(seed + 'n') * 2), calm = false) {
    let s = Math.floor(B.hash(seed) * 233279); const r = () => (s = (s * 9301 + 49297) % 233280) / 233280, j = v => (r() - .5) * 2 * v; for (let i = 0; i < 5; i++) r();
    const size = k => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (let i = 0; i < k.p.length; i += 2) { a = Math.min(a, k.p[i]); b = Math.max(b, k.p[i]); c = Math.min(c, k.p[i + 1]); d = Math.max(d, k.p[i + 1]); } return b - a + d - c; };
    const z = calm ? 1 + j(INK.sk(.26, .07)) : .62 + r() * .5, sx = z * (.88 + r() * .24) * (!calm && r() < .5 ? -1 : 1), sy = z * (.88 + r() * .24), sk = j(calm ? INK.sk(.2, .05) : .24), ox = j(W0 * (calm ? INK.sk(.07, .015) : .11)), oy = j(H0 * (calm ? INK.sk(.06, .015) : .08)), bad = INK.sk(1.7, .35) * (.8 + r() * .4), pen = r(), one = ['#16233d', '#c43a56', '#3063b8', '#27804d', '#7b4fc0', '#75664a'][Math.floor(r() * 6)], wide = .75 + r() * .9, skip = r() * INK.sk(.35, .05);
    return [...L].filter(k => !k.e && k.p.length > 3).sort((a, b) => size(b) - size(a)).filter((k, i, A) => !i || Math.abs(size(k) - size(A[i - 1])) > W0 * .02).filter((k, i) => !i || r() > skip).slice(0, keep).map(k => {
      const n = k.p.length / 2, big = size(k) / W0, m = Math.max(3, Math.min(n, Math.round((5 + big * 7) * INK.sk(.9, 2.4)))), q = [], amp = W0 * (.006 + .014 * Math.min(1, big)) * bad, end = m > 6 ? m - r() * .7 * bad : m;
      for (let i = 0; i <= m; i++) { const t = Math.min(n - 1, Math.round(Math.min(i, end) / m * (n - 1))), x = k.p[t * 2] - W0 / 2, y = k.p[t * 2 + 1] - H0 / 2; q.push([Math.max(10, Math.min(W0 - 10, x * sx + y * sk + W0 / 2 + ox + j(amp))), Math.max(10, Math.min(H0 - 10, y * sy + H0 / 2 + oy + j(amp)))]); }
      const p = [Math.round(q[0][0]), Math.round(q[0][1])]; for (let i = 0; i < q.length - 1; i++) { const a = q[Math.max(0, i - 1)], b = q[i], c = q[i + 1], d = q[Math.min(q.length - 1, i + 2)]; for (const t of [.25, .5, .75, 1]) p.push(...[0, 1].map(v => Math.round(.5 * (2 * b[v] + (c[v] - a[v]) * t + (2 * a[v] - 5 * b[v] + 4 * c[v] - d[v]) * t * t + (3 * b[v] - a[v] - 3 * c[v] + d[v]) * t * t * t)))); }
      return { ...k, c: pen < .45 ? k.c : pen < .75 ? '#16233d' : one, w: Math.round((k.w || 9) * wide), p };
    });
  },
  scribble(k) { let s = 7; for (const c of k) s = (s * 31 + c.charCodeAt(0)) % 9973; const r = n => (s = (s * 137 + 71) % 9973) % n; return B.range(0, 3).map(() => { const x = 300 + r(400), y = 220 + r(300), a = 60 + r(130), b = 60 + r(110), p = []; for (let t = 0; t <= 24; t++) p.push(Math.round(x + Math.cos(t / 3.8) * a), Math.round(y + Math.sin(t / 3.8) * b)); return { c: '#16233d', w: 9, p }; }); },
  trace(e) {
    if (!e) return null; const N = 128, cv = document.createElement('canvas'); cv.width = cv.height = N; const x = cv.getContext('2d', { willReadFrequently: true }); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '100px "Apple Color Emoji","Samsung Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.fillText(e, N / 2, N / 2 + 6);
    const d = x.getImageData(0, 0, N, N).data, q = new Int32Array(N * N).fill(-1); for (let i = 0; i < N * N; i++) if (d[i * 4 + 3] > 130) q[i] = (d[i * 4] >> 6) * 16 + (d[i * 4 + 1] >> 6) * 4 + (d[i * 4 + 2] >> 6);
    const at = (a, b) => a < 0 || b < 0 || a >= N || b >= N ? -1 : q[b * N + a], seen = new Uint8Array(N * N), out = [], D = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
    const loop = (sx, sy, inn) => { const p = [[sx, sy]]; let cx = sx, cy = sy, dir = 6; for (let k = 0; k < 1500; k++) { let hit = false; for (let t = 0; t < 8; t++) { const g = (dir + 6 + t) % 8, a = cx + D[g][0], b = cy + D[g][1]; if (inn(a, b)) { cx = a; cy = b; dir = g; hit = true; break; } } if (!hit || cx === sx && cy === sy) break; p.push([cx, cy]); } return p; };
    const push = (p, col, area) => { const L = []; p.forEach((a, i) => { if (i % 3 === 0 || i === p.length - 1) L.push(Math.round((a[0] - N / 2) * 5.6 + 500), Math.round((a[1] - N / 2) * 5.6 + 375)); }); L.push(L[0], L[1]); out.push({ c: col, w: 10, p: L, area }); };
    let s = -1; for (let i = 0; i < N * N && s < 0; i++) if (q[i] >= 0) s = i; if (s < 0) return null; push(loop(s % N, s / N | 0, (a, b) => at(a, b) >= 0), '#16233d', 1e9);
    for (let i = 0; i < N * N; i++) { if (q[i] < 0 || seen[i]) continue; const c = q[i], st = [i], cells = []; seen[i] = 1; let R = 0, G = 0, Bl = 0; while (st.length) { const j = st.pop(); cells.push(j); R += d[j * 4]; G += d[j * 4 + 1]; Bl += d[j * 4 + 2]; const a = j % N, b = j / N | 0; for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (at(a + u, b + v) === c && !seen[(b + v) * N + a + u]) { seen[(b + v) * N + a + u] = 1; st.push((b + v) * N + a + u); } }
      const n = cells.length; if (n < 40) continue; const S = new Set(cells), k = i, h = v => Math.round(Math.min(200, v / n * .85)).toString(16).padStart(2, '0'); push(loop(k % N, k / N | 0, (a, b) => a >= 0 && b >= 0 && a < N && b < N && S.has(b * N + a)), `#${h(R)}${h(G)}${h(Bl)}`, n); }
    return out.sort((a, b) => b.area - a.area).slice(0, 26).map(({ area, ...k }) => k);
  },
};
