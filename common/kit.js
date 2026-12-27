/* 차례대로 하는 카드·주사위 게임이 함께 쓰는 도구. room.js 위에서 움직임
   kit({ key, title, min, max, rules, options,
     setup(G)             G.players, G.N, G.cfg, G.D(사람마다의 자료)가 채워진 채로 불림
     todo(G) → [번호]      지금 할 일이 있는 사람
     act(G, i, a)          i번 사람이 a를 함. true / 안내 글 / false
     moves(G, i) → [a]     할 수 있는 일 몇 가지. 건너뛰기와 시험에 씀
     free(G, i, a)         차례가 아니어도 할 수 있는 일이면 true. act가 2를 돌려주면 고르던 것이 지워지지 않음
     pass(G, i)            건너뛸 때 moves 대신 할 일이 있으면 하고 true
     next(G)               G.stage가 'end'일 때 '다음 라운드'
     view(G, i) → V, html(V, u), score(G, i)
   })
   화면의 버튼: data-a 보내기, data-s 고르기, data-t 여러 개 고르기, data-in 글 쓰는 칸 */
const K = {
  R: n => Math.floor(Math.random() * n), one: a => a[Math.floor(Math.random() * a.length)],
  range: (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i), sum: a => a.reduce((x, y) => x + y, 0),
  times: (n, f) => Array.from({ length: n }, (_, i) => f(i)),
  col: { r: '#c43a56', b: '#3063b8', g: '#27804d', y: '#a86f00', p: '#7b4fc0', k: '#3a3d48', w: '#75664a', o: '#c2541a', t: '#0f7f8c' },
  nm: (G, i) => G.players[i]?.name ?? '', say(G, t) { G.log.push(K.j(t)); if (G.log.length > 30) G.log.shift(); },
  // 조사 맞추기: '공작{을}' → '공작을', '3{을}' → '3을', '대사{으로}' → '대사로'
  j: t => t.replace(/([가-힣]|\d|[JQKA])(['"]?)\{(을|이|은|이었|으로|과)\}/g, (_, c, q, p) => { const n = /[JQKA]/.test(c) ? 0 : /\d/.test(c) ? { 0: 21, 1: 8, 3: 16, 6: 1, 7: 8, 8: 8 }[c] || 0 : (c.charCodeAt(0) - 44032) % 28; return c + q + (p === '으로' ? n && n !== 8 ? '으로' : '로' : n ? p : { 을: '를', 이: '가', 은: '는', 이었: '였', 과: '와' }[p]); }),
  next: (G, i, ok = () => true) => { for (let k = 1; k <= G.N; k++) { const j = (i + k) % G.N; if (ok(j)) return j; } return -1; },
  finish(G, pts, o = {}) {                         // 점수로 끝내기. o.low 낮은 점수가 이김, o.tie 같은 점수일 때 견줄 값
    const s = o.low ? 1 : -1, t = o.tie || pts.map(() => 0), L = pts.map((p, i) => [i, p]).sort((a, b) => s * (a[1] - b[1]) || t[b[0]] - t[a[0]]), w = L.filter(x => x[1] === L[0][1] && t[x[0]] === t[L[0][0]]);
    G.rank = L.map(([i, p]) => [i, p + (o.unit ?? '점')]); G.title = w.map(x => K.nm(G, x[0])).join(', ') + ' 님 승리!'; G.was = G.stage; G.stage = 'over';
  },
  win(G, title, rank = null) { G.title = title; G.rank = rank; G.was = G.stage; G.stage = 'over'; },
  // 카드를 가져가는 사람. 바로 다음 그림에서 카드가 그 사람 자리로 날아감
  give(G, i) { G.to = [i, G.n + 1]; },
  /* 카드를 다 내고 나간 사람이 생기면 맨 위 띠와 그 사람 자리로 알림. f(등수, 사람) → 이름 뒤에 붙일 말 */
  dn: { k: '', n: 0 }, done(el, V, f) {
    const L = V.out || [], k = V.rd + '|' + V.me, was = K.dn.k === k ? K.dn.n : L.length; K.dn = { k, n: L.length }; if (L.length <= was || V.over || document.body.classList.contains('how')) return; const i = L[was], s = el.querySelector(`.tb-s[data-p="${i}"]`);
    FLASH(`<b>${BG.esc(V.P[i])} 님, ${f(was + 1, i)}으로 마쳤어요!</b>`, was ? 'cb' : 'gold', 2400); SND.play(was ? 'good' : 'tada', 0, 200);
    if (s) { const d = document.createElement('div'); d.className = 'dn-fx'; d.innerHTML = `<b>${was + 1}등!</b>${K.times(14, q => `<i style="--a:${q * 25.7}deg;--c:${['#ff4f7b', '#ffd23f', '#3ec9ff', '#7be05a', '#b77bff'][q % 5]}"></i>`).join('')}`; s.append(d); setTimeout(() => d.remove(), 2600); }
  },
  J: x => BG.esc(JSON.stringify(x)), rk: () => K.R(1e9) + 1,
  // 걷는 말: w 말 이름, at 지금 칸, x 덧붙일 표시(MOTION이 읽음)
  wk: (svg, w, at, x = '') => svg.replace('<svg', `<svg data-w="${w}" data-at="${at}" ${x}`),
  /* 나무 말: 동그란 머리와 아래로 퍼지는 몸 */
  pawn: (c, t = '') => `<svg class="pawn" viewBox="0 0 60 104" ${t ? `role="img" aria-label="${BG.esc(t)}"` : 'aria-hidden="true"'}><path d="M23 38C22 58 6 72 3 91Q2 101 30 101Q58 101 57 91C54 72 38 58 37 38Z" fill="${c}"/><circle cx="30" cy="22" r="20" fill="${c}"/><path d="M37 38C38 58 54 72 57 91Q58 101 30 101Q46 92 40 72Q36 56 34 40Z" fill="#000" opacity=".13"/><path d="M16 24Q15 12 25 8" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".65"/></svg>`,
};
function kit(g) {
  const idx = (G, id) => G.players.findIndex(p => p.id === id), stop = G => G.stage === 'end' || G.stage === 'over';
  const todo = G => stop(G) ? [] : g.todo(G);
  const act = (G, i, a) => {
    if (a.do === 'next') { if (G.stage !== 'end' || a.n !== G.n) return false; G.n++; g.next(G); return true; }
    if (stop(G) || !todo(G).includes(i) && !g.free?.(G, i, a)) return false; const r = g.act(G, i, a); if (typeof r === 'string') return r; if (r && r !== 2) G.n++; return !!r;
  };
  const ui = (V, api) => {
    const { esc, mem } = api, key = V.mk ?? [api.me, V.rd, V.stage, V.sim ? '' : V.n].join('|'); if (mem.key !== key) { for (const k in mem) delete mem[k]; mem.key = key; }
    const at = o => o.a ? ` data-a="${K.J(o.a)}"` : o.s ? ` data-s="${K.J(o.s)}"` : o.t ? ` data-t="${K.J(o.t)}"` : '';
    const u = {
      esc, m: mem, local: api.local, api, me: V.me, nm: i => esc(V.P[i] ?? ''), who: i => i === V.me && !PRACTICE ? '나' : esc(V.P[i] ?? ''),
      btn: (t, a, o = {}) => `<button class="btn ${o.k ?? 'go'}"${at(o.s ? { s: o.s } : { a })} ${o.dis ? 'disabled' : ''}>${t}</button>`,
      sel: (t, s, on, o = {}) => `<button class="pill" aria-pressed="${!!on}"${at(o.a ? { a: o.a } : { s })} ${o.dis ? 'disabled' : ''}>${t}</button>`,
      c: (t, o = {}) => { const b = o.a || o.s || o.t, T = b ? 'button' : 'span'; return `<${T} class="kc ${o.on ? 'on ' : ''}${o.k || ''}" style="--c:${K.col[o.c] || o.c || 'var(--ink)'}"${at(o)} ${b && o.dis ? 'disabled' : ''}${b ? ` aria-pressed="${!!o.on}"` : ''}><b>${t}</b>${o.u ? `<small>${o.u}</small>` : ''}</${T}>`; },
      back: (t = '', o = {}) => u.c(t || '?', { ...o, k: 'back ' + (o.k || '') }),
      row: (a, k = '') => `<div class="kr ${k}">${a.join('')}</div>`,
      box: (h, x) => `<div class="card surf">${h ? `<h3>${h}</h3>` : ''}${x}</div>`,
      die: (n, o = {}) => { const P = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]][n], T = o.a || o.s ? 'button' : 'span'; return `<${T} class="die ${o.on ? 'on' : ''}" style="${o.c ? `--c:${K.col[o.c]}` : ''}"${at(o)} aria-label="주사위 ${n ?? 'X'}">${P && !o.x ? K.times(9, i => `<i${P.includes(i) ? ' class="p"' : ''}></i>`).join('') : '<b>✕</b>'}</${T}>`; },
      ppl: (f, now) => `<ul class="pl">${V.P.map((p, i) => `<li class="${(now ?? [V.t]).includes(i) ? 'now' : ''}"><b>${esc(p)}${i === V.me && !api.local ? ME : ''}</b>${f(i) || ''}</li>`).join('')}</ul>`,
      turn: (t = '') => `<h2>${V.mine && !api.local ? '내 차례예요' : `${u.nm(V.t)} 님 차례예요`}</h2>${t ? `<p>${t}</p>` : ''}`,
      input: (k, label, o = {}) => `<label class="f">${label}<input class="in" id="${k}" data-in="${k}" maxlength="${o.max || 14}" autocomplete="off" value="${esc(mem[k] ?? '')}"></label>`,
      form: (a, x, t = '내기') => `<form data-f="${K.J(a)}">${x}<button class="btn go wide">${t}</button></form>`,
      /* 둘러앉은 탁자: 내가(한 대로 할 때는 첫 사람이) 늘 아래, 다음 사람부터 왼쪽에서 시계 방향.
         o.k 꾸밈 이름, o.seat(i, me) → [이름 옆 글, 자리 내용], o.mid 가운데, o.ord 앉은 순서(없으면 이름 순서), o.now 표시할 사람들, o.act 내 자리 아래의 할 일 */
      table: o => {
        const se = /^(sm|pz|tn|sl|co)\b/.test(o.k || ''); if (se) o.side = () => 't';   // 셈셈: 상대는 모두 위 한 줄, 판은 왼쪽 크게, 할 일은 오른쪽(세로 화면은 아래)
        const N = V.P.length, S = o.ord || K.range(0, N - 1), b = api.local ? 0 : Math.max(0, S.indexOf(V.me)), now = o.now ?? (V.over ? [] : [V.t]), SEAT = ['', 't', 'lr', 'ltr', 'lttr', 'ltttr', 'llttrr', 'lltttrr', 'llttttrr', g.ring ? 'llltttrrr' : 'lltttttrr'][N - 1] ?? 'll' + 't'.repeat(Math.max(1, N - 5)) + 'rr';
        const one = (i, me) => { const [h, x, k = ''] = o.seat(i, me); return `<section class="tb-s ${me ? 'me' : ''} ${now.includes(i) ? 'now' : ''} ${k}" data-p="${i}"><h3><span>${esc(V.P[i])}${me && !api.local && !V.over ? ME : ''}</span>${h || ''}</h3>${x || ''}</section>`; };
        const G = { l: '', t: '', r: '' }; if (o.side) { S.forEach((_, k) => { const i = S[(b + k) % N]; if (i !== S[b]) G[o.side(i)] += one(i); }); if (o.names) { G.l = `<p class="tb-tm">${o.names[0]}</p>` + G.l; G.r = `<p class="tb-tm">${o.names[1]}</p>` + G.r; } } else [...SEAT].forEach((c, k) => G[c] += one(S[(b + k + 1) % N]));
        return `<div class="tb ${o.k || ''} ${se ? 'se' : o.side ? 'team' : ''} ${g.ring && !o.side ? 'ring' : ''} o${N - 1}"><div class="tb-l">${G.l}</div><div class="tb-t">${G.t}</div><div class="tb-r">${G.r}</div><div class="tb-c">${o.mid || ''}</div><div class="tb-m">${one(S[b], true)}${o.act ? `<div class="tb-a">${o.act}</div>` : ''}</div></div>`;
      },
      // 덮인 더미: 남은 장수만큼 두꺼움
      pile: (n, back = '', o = {}) => `<div class="pk" role="img" aria-label="${o.t || '더미'} ${n}장" style="--n:${Math.min(12, Math.ceil(n / (o.per || 5)))}"><span>${n ? back : ''}</span><b>${o.t || ''} ${n}장</b></div>`,
      msg: (h, p = '') => `<div class="tb-h"><h2>${h}</h2>${p ? `<p>${p}</p>` : ''}</div>`,
      mineT: () => V.mine && !api.local ? '내 차례예요' : `${u.nm(V.t)} 님 차례예요`,
      two: (a, b) => `<div class="two"><div class="col">${a}</div><div class="col">${b}</div></div>`,
    }; return u;
  };
  const log = V => V.log.length ? `<ul class="lg">${V.log.map(x => `<li>${BG.esc(x)}</li>`).join('')}</ul>` : '';
  playGame({
    ...g, demo: window.DEMO, panel: window.PANEL,
    start(players, cfg, old) { const G = { players: players.map(p => ({ id: p.id, name: p.name })), N: players.length, cfg, n: 0, t: 0, rd: 1, stage: '', log: [], D: players.map(() => ({})) }; g.setup(G, old); return G; },
    pending: G => todo(G).map(i => G.players[i].id),
    act: (G, id, a) => act(G, idx(G, id), a),
    skip(G, id) { const i = idx(G, id); if (g.pass?.(G, i)) { G.n++; return; } const M = g.moves(G, i); if (M.length) act(G, i, K.one(M)); },
    view(G, id) {
      const i = idx(G, id), V = { ...g.view(G, i), me: i, t: G.t, P: G.players.map(p => p.name), rd: G.rd, stage: G.stage, n: G.n, over: G.stage === 'over', log: G.log.slice(-(g.logs ?? 3)), quiet: g.quiet }; if (G.to?.[1] === G.n) V.to = G.to[0];
      if (V.over && G.was && !g.final && !g.ownEnd) try { V.endV = { ...V, over: false, stage: G.was, mine: false, wait: [], ...g.view({ ...G, stage: G.was }, i) }; } catch (e) { V.endV = null; }   // 끝난 순간의 판을 그대로 둠
      V.k ??= G.rd + G.stage; V.score = g.score?.(G, i); if (V.over) { V.title = G.title; V.rank = G.rank; let r = 0; V.fin = { title: G.title, bad: /끝났어요|터졌어요|아무도 못|중 0번/.test(G.title), rank: G.rank?.map(([j, s], k, A) => [K.nm(G, j), s, r = k && A[k - 1][1] === s ? r : k + 1]), ...g.fin?.(G, i) }; } return V;
    },
    html(V, api) {
      const u = ui(V, api), last = V.endV && (() => { try { return g.html(V.endV, ui({ ...V.endV, over: false }, api)); } catch (e) { console.error('last', g.key, e); return ''; } })(), body = last || (V.over && g.final ? g.final(V, u) : g.html(V, u));
      return K.j((V.over && !body ? `<h2 class="big">${api.esc(V.title)}</h2>${V.rank ? `<table class="tbl">${V.rank.map(([i, s], k) => `<tr><td>${k + 1}</td><td>${u.nm(i)}</td><td>${api.esc(s)}</td></tr>`).join('')}</table>` : ''}` : body) + (V.stage === 'end' ? u.btn(V.go || '다음 라운드', { do: 'next', n: V.n }, { k: 'go wide' }) : '')) + log(V);
    },
    wire(el, V, api) {
      const m = api.mem, each = (q, f) => el.querySelectorAll(q).forEach(f);
      const fill = a => { const o = { ...a }; for (const k in o) if (typeof o[k] === 'string' && o[k][0] === '$') o[k] = m[o[k].slice(1)] ?? ''; return o; };
      each('[data-a]', b => b.onclick = () => api.send(fill(JSON.parse(b.dataset.a))));
      each('[data-s]', b => b.onclick = () => { Object.assign(m, JSON.parse(b.dataset.s)); api.redraw(); });
      each('[data-t]', b => b.onclick = () => { const [k, v, max] = JSON.parse(b.dataset.t), L = m[k] ||= [], j = L.indexOf(v); if (j >= 0) L.splice(j, 1); else { if (max && L.length >= max) L.shift(); L.push(v); } api.redraw(); });
      each('[data-in]', i => { i.oninput = () => m[i.dataset.in] = i.value; if (m[i.dataset.in] !== undefined) i.value = m[i.dataset.in]; });
      each('[data-f]', f => f.onsubmit = e => { e.preventDefault(); f.querySelectorAll('[data-in]').forEach(i => m[i.dataset.in] = i.value); api.send(fill(JSON.parse(f.dataset.f))); });
      g.after?.(el, V, api);
    },
  });
}
