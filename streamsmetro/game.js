/* 스트림스와 스트림스 메트로: 뽑힌 숫자를 빈칸에 적어 작은 수부터 길게 이어지게 하기 */
{
const PT = [0, 0, 1, 3, 5, 7, 9, 11, 15, 20, 25, 30, 35, 40, 50, 60, 70, 85, 100, 150, 300], PM = [0, 0, 3, 8, 15, 25, 35, 50, 65, 80, 100, 120, 140, 165, 190, 220, 250, 280, 310, 350, 400];
const runs = a => { const r = []; let last = -1, n = 0; a.forEach(v => { if (v === '★') { n++; return; } if (v >= last) n++; else { r.push(n); n = 1; } last = v; }); r.push(n); return r; };
/* 노선도. xy: 칸의 자리(100x50), lines: 노선마다 지나는 칸, col: 노선 색, steps: 라운드마다 적을 수 있는 칸 */
const seq = (a, b) => K.range(a, b);
const MAP = {
  base: { name: '스트림스', lines: [seq(0, 19)], steps: [seq(0, 19)] },
  A: { name: 'A 오리지널', col: ['#2f9bd8'], xy: [[6, 9], [15, 7], [22, 13], [20, 22], [12, 28], [7, 36], [15, 42], [25, 41], [32, 34], [33, 24], [35, 14], [43, 8], [51, 13], [53, 23], [57, 33], [65, 40], [74, 36], [77, 26], [82, 16], [91, 11]], lines: [seq(0, 19)], steps: [seq(0, 19)] },
  B: { name: 'B 환승열차', col: ['#ee7d22', '#2f9bd8'], xy: [[5, 22], [13, 29], [22, 25], [32, 21], [42, 25], [52, 29], [62, 25], [72, 21], [82, 26], [92, 31], [6, 8], [15, 6], [23, 13], [20, 37], [30, 43], [40, 41], [48, 43], [57, 41], [64, 35], [60, 14], [66, 6], [75, 6], [83, 11], [84, 40], [75, 44], [92, 44], [92, 12], [42, 9]], lines: [seq(0, 9), [10, 11, 12, 2, 13, 14, 15, 16, 17, 18, 6, 19, 20, 21, 22, 26]], steps: [seq(0, 9), []] },
  C: { name: 'C 순환노선', col: ['#33a464'], loop: 1, xy: K.times(20, k => { const a = -Math.PI / 2 + k * Math.PI / 10, c = Math.cos(a), s = Math.sin(a); return [50 + 43 * Math.sign(c) * Math.abs(c) ** .75, 25 + 18.5 * Math.sign(s) * Math.abs(s) ** .75]; }), lines: [seq(0, 19)], steps: [seq(0, 19)] },
  D: { name: 'D 지옥철', col: ['#ee6a2c', '#8cc13c', '#2f9d78'], xy: [[5, 6], [14, 7], [23, 11], [32, 10], [41, 14], [50, 19], [59, 26], [69, 26], [80, 32], [92, 33], [5, 30], [14, 30], [23, 25], [32, 22], [41, 20], [60, 12], [70, 12], [80, 7], [92, 7], [19, 15], [23, 36], [32, 37], [40, 43], [50, 40], [59, 43], [69, 39], [79, 44], [92, 44]], lines: [seq(0, 9), [10, 11, 12, 13, 14, 5, 15, 16, 17, 18], [19, 12, 20, 21, 22, 23, 24, 25, 26, 27]], steps: [seq(0, 27)] },
};
MAP.B.lines[1] = [10, 11, 12, 2, 13, 14, 15, 16, 17, 18, 6, 27, 19, 20, 21, 22, 26, 23, 25, 24]; MAP.B.xy[2] = [22, 25]; MAP.B.xy[6] = [62, 25];
// 파랑 노선은 길이 꼬이지 않게 환승 칸을 지나 오른쪽으로 이어 감
Object.assign(MAP.B.xy, { 27: [56, 15], 19: [59, 6], 20: [68, 6], 21: [76, 10], 22: [84, 6], 26: [93, 10], 23: [94, 20], 25: [93, 42], 24: [83, 42] });
MAP.B.steps[1] = MAP.B.lines[1].filter(k => k !== 2 && k !== 6);
const mkey = G => G.cfg.mode === 'metro' ? G.cfg.map : 'base', size = M => MAP[M].xy ? MAP[M].xy.length : 20;
const lineScore = (M, L, s) => { const P = M === 'base' ? PT : PM, w = a => K.sum(runs(a).map(n => P[n])), v = L.map(k => s[k] || 0), f = v.includes(0) ? 0 : 1; if (!f) return 0; return MAP[M].loop ? Math.max(...K.times(v.length, k => w([...v.slice(k), ...v.slice(0, k)]))) : w(v); };
const score = (M, s) => K.sum(MAP[M].lines.map(L => lineScore(M, L, s)));
const bag = G => shuffle([...K.range(1, 30), ...K.range(11, 19), '★', ...(G.cfg.mode === 'metro' ? ['del', 'two'] : [])]);
const open_ = (G, d) => MAP[mkey(G)].steps[G.step].filter(k => !d.s[k]);
function draw(G) {                                        // 다음 타일. 특수 타일은 바로 처리
  G.D.forEach(d => d.ok = false); G.ev = ''; const num = () => { let x; do { if (!G.bag.length) G.bag = bag(G); x = G.bag.pop(); } while (x === 'del' || x === 'two'); return x; };
  if (!G.bag.length) G.bag = bag(G); const x = G.bag.pop();
  if (x === 'del') { const L = [num(), num()]; G.gone.push(...L); G.ev = `타일 2개 제거! ${L.join(', ')}{이} 나와서 버렸어요.`; G.now = [num()]; } else if (x === 'two') { G.now = [num(), num()]; G.ev = '타일 2개 중 하나를 골라 적어요!'; } else G.now = [x]; G.no++;
}
kit({
  lib: { MAP, mkey, open_, score },
  key: 'streamsmetro', title: '스트림스', min: 2, max: 30, quiet: true,
  rules: ['주머니에 1부터 30까지의 숫자(11~19는 두 개씩)와 별 하나가 들어 있어요.', '타일을 하나 뽑을 때마다 모두 자기 기록지의 빈칸 하나에 그 숫자를 적어요. 한번 적으면 바꿀 수 없어요.', '칸을 모두 채우면 숫자가 작아지는 곳에서 끊어요. 이어진 칸이 길수록 점수가 커져요. 같은 숫자는 이어지고, 별은 어떤 숫자로든 칠 수 있어요.', '스트림스: 한 줄 20칸이에요. 20칸이 모두 이어지면 300점이에요.', '스트림스 메트로: 노선도 4가지 중 하나로 해요. 20칸이 모두 이어지면 400점이에요. 특수 타일이 두 개 더 있어요. 하나는 타일 2개를 뽑아 버리고, 하나는 2개를 뽑아 각자 마음에 드는 하나를 적어요.', 'A 오리지널: 20칸을 한 줄로 이어요. B 환승열차: 첫 라운드에는 주황 노선, 다음 라운드에는 파랑 노선에만 적어요. 보라색 환승 칸의 숫자는 두 노선에서 함께 써요.', 'C 순환노선: 시작하기 전에 원하는 두 칸에 별을 그려요. 어디서 시작해도 되고 가장 높은 점수로 계산해요. D 지옥철: 노선 3개에 순서 없이 적어요. 노선마다 점수를 매겨 더해요.'],
  options: [{ key: 'mode', label: '게임', values: [['base', '스트림스'], ['metro', '스트림스 메트로']], def: 'base' }, { key: 'map', label: '노선도', when: c => c.mode === 'metro', values: [['A', 'A 오리지널'], ['B', 'B 환승열차'], ['C', 'C 순환노선'], ['D', 'D 지옥철']], def: 'A' }],
  setup(G) { const M = mkey(G); G.bag = bag(G); G.D.forEach(d => { d.s = Array(size(M)).fill(0); d.ok = false; }); G.old = []; G.gone = []; G.no = 0; G.step = 0; G.now = []; if (MAP[M].loop) { G.stage = 'star'; } else { G.stage = 'put'; draw(G); } },
  todo: G => G.D.flatMap((d, i) => d.ok ? [] : [i]),
  moves(G, i) { const L = open_(G, G.D[i]); return G.stage === 'star' ? [{ do: 'star', x: shuffle(L).slice(0, 2) }] : L.map(k => ({ do: 'put', k, v: K.R(G.now.length) })); },
  act(G, i, a) {
    const d = G.D[i], M = mkey(G);
    if (G.stage === 'star') { if (a.do !== 'star' || a.x?.length !== 2 || a.x[0] === a.x[1] || !a.x.every(k => k >= 0 && k < 20)) return false; a.x.forEach(k => d.s[k] = '★'); d.ok = true; if (G.D.every(x => x.ok)) { G.stage = 'put'; draw(G); } return true; }
    const v = G.now[a.v | 0]; if (a.do !== 'put' || v === undefined || !open_(G, d).includes(a.k)) return false; d.s[a.k] = v; d.ok = true;
    if (G.D.every(x => x.ok)) { G.old.push(G.now.join('·')); if (!open_(G, d).length) { if (G.step + 1 < MAP[M].steps.length) { G.step++; G.bag = bag(G); G.old = []; G.gone = []; K.say(G, '이제 파랑 노선이에요! 타일을 모두 주머니에 넣고 다시 뽑아요.'); } else { K.finish(G, G.D.map(x => score(M, x.s))); return true; } } draw(G); } return true;
  },
  score: G => ({ label: G.stage === 'star' ? '별 두 개 그리기' : `${G.no}번째 타일`, each: [['다 적은 사람', `${G.D.filter(d => d.ok).length}/${G.N}`]] }),
  view: (G, i) => ({ s: G.D[i].s, ok: G.D[i].ok, now: G.now, no: G.no, old: G.old, gone: G.gone, ev: G.ev, step: G.step, M: mkey(G), op: open_(G, G.D[i]), O: G.D.map(d => [d.s.filter(Boolean).length, d.ok]), left: G.bag.length, mk: i + '|' + G.no + G.step + G.stage, S: G.stage === 'over' ? G.D.map(d => d.s) : null }),
  html(V, u) {
    const m = u.m, M = MAP[V.M], metro = V.M !== 'base', can = V.mine && !V.over, star = V.stage === 'star', P = m.x || [], pick = V.now.length > 1 ? m.v : 0, tr = k => M.lines.filter(L => L.includes(k)).length > 1;
    const tile = (v, o = {}) => { const T = o.s ? 'button' : 'span'; return `<${T} class="st-t ${metro ? 'm' : ''} ${o.on ? 'on' : ''}" ${o.s ? `data-s="${K.J(o.s)}" aria-pressed="${!!o.on}"` : ''}>${metro ? '<svg viewBox="0 0 40 30" aria-hidden="true"><rect width="40" height="30" rx="3" fill="#ffd800"/><rect x="9" y="4" width="22" height="18" rx="4" fill="none" stroke="#2b2f36" stroke-width="2.500"/><text x="20" y="17" font-size="11" font-weight="900" text-anchor="middle" fill="#2b2f36">M</text><path d="M12 27l4-5M28 27l-4-5" stroke="#2b2f36" stroke-width="2.500"/></svg>' : ''}<b>${v}</b></${T}>`; };
    const brk = (L, s) => { const o = {}; let last = -1, r = 0; L.forEach(k => { const v = s[k]; if (v !== '★') { if (v < last) r++; last = v; } o[k] = r; }); return o; };      // 이어진 마디마다 색을 번갈아
    const cell = (k, s, live) => { const v = s[k], on = star ? P.includes(k) : m.k === k, ok = live && can && !v && V.op.includes(k), pos = M.xy ? `left:${M.xy[k][0]}%;top:${M.xy[k][1] * 2}%` : '', sh = on && !star && pick != null ? V.now[pick] : on ? '★' : v || ''; return `<button type="button" class="st-c ${v ? 'full' : ''} ${on ? 'on' : ''} ${tr(k) ? 'tr' : ''} ${live && !v && !ok ? 'no' : ''}" style="${pos}" ${ok ? star ? `data-t="${K.J(['x', k, 2])}"` : `data-s="${K.J({ k })}"` : 'disabled'} aria-label="${k + 1}번 칸${v ? ` ${v}` : ''}">${sh || (metro ? '' : `<small>${k + 1}</small>`)}</button>`; };
    const sheet = (s, live, pt) => metro ? `<div class="st-map"><svg viewBox="0 0 100 50" aria-hidden="true"><rect width="100" height="50" fill="#fdebd3"/><path d="M34 0q-8 16 2 26t-4 24h15q10-14 1-26t3-24z" fill="#dff1ee"/>${M.lines.map((L, j) => `<polyline points="${[...L, ...(M.loop ? [L[0]] : [])].map(k => M.xy[k].join(',')).join(' ')}" fill="none" stroke="${M.col[j]}" stroke-width="2.400" stroke-linejoin="round" stroke-linecap="round" opacity="${live && V.M === 'B' && j !== V.step ? .3 : 1}"/>`).join('')}</svg>${s.map((_, k) => cell(k, s, live)).join('')}</div>` : (() => { const o = !live && brk(M.lines[0], s); return `<div class="st-line">${s.map((_, k) => `<div class="${o && o[k] % 2 ? 'b' : ''}">${cell(k, s, live)}</div>`).join('')}</div>`; })();
    const PTS = metro ? PM : PT, max = V.M === 'D' ? 10 : 20, bar = `<div class="st-pt ${metro ? 'm' : ''}" role="img" aria-label="이어진 칸 수에 따른 점수">${K.range(1, max).map(n => `<span><b>${n}</b>${PTS[n]}</span>`).join('')}</div>`;
    const head = `<header class="st-hd ${metro ? 'm' + V.M : ''}"><b>${metro ? '스트림스 메트로' : '스트림스'}</b><span>${metro ? M.name : ''}</span></header>`;
    if (V.over) return `<div class="st">${V.S.map((s, i) => [i, s]).sort((a, b) => (b[0] === V.me) - (a[0] === V.me)).slice(0, 8).map(([i, s]) => `<section class="st-sh">${head}<h3>${u.nm(i)} <em>${score(V.M, s)}점</em>${M.lines.length > 1 ? `<small>${M.lines.map(L => lineScore(V.M, L, s)).join(' + ')}</small>` : ''}</h3>${sheet(s, false)}</section>`).join('')}</div>`;
    const ppl = `<ul class="st-pp">${V.O.map(([n, ok], i) => `<li class="${ok ? 'ok' : ''}"><b>${u.nm(i)}</b><span>${ok ? '적었어요' : `${n}칸`}</span></li>`).join('')}</ul>`;
    const bagv = star ? u.msg('별을 두 칸에 그려요', '순환노선은 별 두 개를 먼저 그리고 시작해요.') : `<div class="st-bag"><svg viewBox="0 0 90 92" aria-hidden="true"><path d="M28 26Q6 48 10 72q3 17 35 17t35-17Q84 48 62 26z" fill="${metro ? '#8fb9e3' : '#c9a06a'}"/><path d="M24 24q21 10 42 0l5-14q-8 5-13 0q-6 6-13 0q-7 6-13 0q-5 5-13 0z" fill="${metro ? '#a9cdf0' : '#dcb683'}"/><path d="M23 26q22 10 44 0" stroke="#fff" stroke-width="4" fill="none"/></svg><small>남은 타일 ${V.left}개</small></div>${V.now.map((v, k) => tile(v, V.now.length > 1 ? { s: { v: k }, on: m.v === k } : {})).join('')}`;
    return `<div class="st"><div class="st-top">${bagv}</div>${V.ev ? `<p class="st-ev">${u.esc(V.ev)}</p>` : ''}<section class="st-sh">${head}${sheet(V.s, true)}${bar}</section>` + (V.ok ? '<p class="st-say">적었어요. 모두 적으면 다음 타일을 뽑아요.</p>' : star ? u.btn('여기에 별 그리기', { do: 'star', x: P }, { k: 'go wide', dis: P.length !== 2 }) : u.btn(pick == null ? '타일을 먼저 골라요' : m.k == null ? '적을 칸을 골라요' : `${V.now[pick]} 여기에 적기`, { do: 'put', k: m.k, v: pick ?? 0 }, { k: 'go wide', dis: m.k == null || pick == null })) + ppl + (V.old.length ? `<p class="mini">지금까지 나온 타일: ${V.old.join(', ')}${V.gone.length ? ` / 버린 타일: ${V.gone.join(', ')}` : ''}</p>` : '') + '</div>';
  },
});
}
