/* 컴퓨터 상대가 함께 쓰는 도구. 게임마다의 판단은 각 게임 폴더의 bot.js에 있음
   BOT[게임] = {
     act(G, i, M, x)   할 일이 있을 때 불림. 할 행동을 돌려줌. null이면 조금 더 기다림
     see(G, i, M)      판이 바뀔 때마다 불림(기억하기). M은 이 컴퓨터만의 기억
     live(G)           true면 차례와 상관없이 계속 act를 부름(실시간 게임)
     delay(G, i)       생각하는 시간(ms)
   }
   x = { id, g: 게임, ids }. G에는 모두의 정보가 있지만, 그 사람이 볼 수 있는 것만 써서 판단하도록 만듦 */
const BOT = window.BOT = {};
const B = window.B = {
  r: Math.random, R: n => Math.floor(Math.random() * n), one: a => a[Math.floor(Math.random() * a.length)], sum: a => a.reduce((x, y) => x + y, 0), avg: a => a.length ? B.sum(a) / a.length : 0,
  range: (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i), clamp: (x, a, b) => Math.max(a, Math.min(b, x)), copy: x => JSON.parse(JSON.stringify(x)),
  // 점수가 가장 높은 것. e만큼 흔들림을 주어 늘 똑같이 완벽하게 두지는 않음
  best(L, f, e = 0) { let b = null, v = -1e18; L.forEach((x, k) => { const s = f(x, k) + (Math.random() - Math.random()) * e; if (s > v) { v = s; b = x; } }); return b; },
  comb(L, n) { if (!n) return [[]]; return L.flatMap((x, i) => B.comb(L.slice(i + 1), n - 1).map(c => [x, ...c])); },
  odds: (L, w) => { let t = Math.random() * B.sum(L.map(w)); for (const x of L) if ((t -= w(x)) <= 0) return x; return L.at(-1); },
};
/* 낱말: 연상 사전(assoc.js)으로 힌트를 내고 맞힘 */
const W = window.W = {
  n: t => String(t ?? '').normalize('NFC').replace(/\(.+?\)/g, '').replace(/[^가-힣a-z0-9]/gi, '').toLowerCase(),
  key: w => W.map ||= Object.fromEntries(Object.values(ASSOC).map(v => [W.n(v.w), v])),
  get(w) { W.key(); return W.map[W.n(w)] || null; },
  near(w) { const k = W.n(w); return W.get(w) || (k.length > 1 && Object.entries(W.map).find(([a]) => a.length > 1 && (a.includes(k) || k.includes(a)))?.[1]) || null; },
  bad: (h, w) => { const a = W.n(h), b = W.n(w); return a === b || a.includes(b) || (a.length > 1 && b.includes(a)); },
  // 낱말 w의 힌트 목록(가까운 것부터). ban에 든 말이 들어가면 뺌
  hints(w, ban = [w]) { const e = W.near(w); return (e ? e.h : []).filter(h => !ban.some(b => W.bad(h, b))); },
  // 힌트 h와 낱말 w가 얼마나 가까운지 0~1
  rel(h, w) {
    const a = W.n(h), e = W.get(w); if (!a) return 0; if (W.n(w) === a) return 1; let s = 0;
    if (e) { const i = e.h.findIndex(x => W.n(x) === a); if (i >= 0) s = 1 - i * .05; else if (a.length > 1) { if (e.h.some(x => x.length > 1 && (a.includes(W.n(x)) || W.n(x).includes(a)))) s = .75; else if (e.h.some(x => x.length > 1 && x.slice(0, 2) === a.slice(0, 2))) s = .6; } }
    const o = W.get(h); if (o) { if (o.h.some(x => W.n(x) === W.n(w))) s = Math.max(s, .8); if (e) s = Math.max(s, Math.min(.5, o.h.filter(x => e.h.includes(x)).length * .2)); } return s;
  },
  rank: (hs, pool) => pool.map(w => [w, B.sum(hs.map(h => W.rel(h, w)))]).sort((a, b) => b[1] - a[1]),
  same: (a, b) => { const x = W.n(a), y = W.n(b); return !!x && !!y && (x === y || (Math.min(x.length, y.length) > 1 && (x.includes(y) || y.includes(x)))); },
  fill: ['좋아하다', '자주보다', '재미있다', '신기하다', '유명하다', '어린이', '우리집', '여행', '친구', '텔레비전', '크다', '작다'],
};
/* 그림: 기기에 있는 그림 글자의 윤곽을 따라 그려 획으로 바꿈. 1000x750 좌표 */
const INK = window.INK = {
  memo: {},
  emoji(w) { const e = W.near(w); if (e?.e) return e.e; for (const h of e?.h || []) { const o = W.get(h); if (o?.e) return o.e; } return ''; },
  of(w) { const k = W.n(w); return INK.memo[k] ||= INK.trace(INK.emoji(w)) || INK.scribble(k); },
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
