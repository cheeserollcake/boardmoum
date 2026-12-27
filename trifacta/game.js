/* 트라이팩타: 빈 삼각판에 세 수의 관계를 완성하며 보관대의 카드 털기. 카드 100장(와일드 6장 포함). 와일드는 '★' */
{
const ok = (G, [a, b, c]) => a != null && b != null && c != null && (G.cfg.mode === 'add' ? a + b === c : a * b === c), rep = (L, n) => L.flatMap(x => Array(n).fill(x)), HAND = 6, STAR = '★';
// 곱셈: 1~9와 구구단에 나오는 수. 덧셈: 1~20. 어느 쪽도 숫자 94장 + 와일드 6장
const DECK = m => { const L = m === 'add' ? [...rep(K.range(1, 10), 6), ...rep(K.range(11, 18), 4), 19, 20] : [...rep([1, 5, 7], 5), ...rep([2, 3, 4], 11), ...rep([6, 8], 9), ...rep([9], 6), ...rep([12, 24], 3), ...rep([10, 16, 18, 36], 2), 14, 15, 20, 21, 27, 28, 32, 48]; return [...L, ...Array(6).fill(STAR)]; };
/* 맞게 낼 수 있는 방법들. P = [[자리, 손패 번호, 와일드일 때의 수]] */
function plays(G, i) {
  const h = G.D[i].h, T = G.T, add = G.cfg.mode === 'add', out = [], need = T[0] == null ? 3 : 2, sol = (X, s) => { const [a, b, c] = X, v = s === 2 ? (add ? a + b : a * b) : add ? c - (s ? a : b) : c / (s ? a : b); return Number.isInteger(v) && v >= 0 && v <= 100 ? v : null; };
  const go = (slots, P) => { if (P.length === slots.length) { const X = [...T]; let st = null; for (const [s, k] of P) { if (h[k] === STAR) { if (st != null) return; st = s; } else X[s] = h[k]; } if (st != null) { const v = sol(X, st); if (v == null) return; X[st] = v; P = P.map(p => p[0] === st ? [...p, v] : p); } if (ok(G, X)) out.push(P); return; } h.forEach((_, k) => P.some(p => p[1] === k) || go(slots, [...P, [slots[P.length], k]])); };
  for (const S of need === 3 ? [[0, 1, 2]] : [[0, 1], [0, 2], [1, 2], [0, 1, 2]]) go(S, []); return out;
}
const turn = G => { G.t = (G.t + 1) % G.N; }, grab = (G, d) => { d.h.push(G.pile.pop()); sort(d.h); }, sort = h => h.sort((a, b) => (a === STAR ? 999 : a) - (b === STAR ? 999 : b));
kit({
  lib: { plays, STAR }, key: 'trifacta', title: '트라이팩타', min: 2, max: 4, logs: 3,
  rules: ['삼각판의 세 수는 언제나 짝이 맞아야 해요. 곱셈·나눗셈 판은 아래 두 수를 곱하면 위의 수, 덧셈·뺄셈 판은 아래 두 수를 더하면 위의 수예요.', '각자 카드 6장을 보관대에 세워 나만 봐요. 나머지 카드는 판 둘레에 뒤집어 흩어 놓아요.', '첫 사람은 카드 3장으로 빈 판을 채워요. 그다음부터는 카드 2장이나 3장을 이미 놓인 카드 위에 올려 새로운 식을 만들어요.', '예: 판이 3, 4, 12일 때 6과 18을 올리면 3 × 6 = 18!', '쓸 수 있는 카드가 없으면 새 카드를 1장 가져와요.', '틀린 식을 내면 카드를 보관대로 되가져오고 차례가 끝나요. 내기 전에 잘 확인해요!', '★ 와일드카드는 100까지의 어떤 수로도 쓸 수 있어요. 낼 때 어떤 수인지 정해요.', '차례가 끝나면 판을 다음 사람 쪽으로 돌려 줘요. 보관대의 카드를 가장 먼저 다 쓴 사람이 "트라이팩타!"를 외치며 이겨요.'],
  options: [{ key: 'mode', label: '어떤 판으로 할까요?', values: [['mul', '곱셈·나눗셈'], ['add', '덧셈·뺄셈']], def: 'mul' }],
  setup(G) { G.pile = shuffle(DECK(G.cfg.mode)); G.D.forEach(p => { p.h = sort(G.pile.splice(0, HAND)); }); G.T = [null, null, null]; G.w = [false, false, false]; G.new = []; G.idle = 0; G.oops = null; G.t = K.R(G.N); G.stage = 'play'; }, next() {},
  todo: G => [G.t], moves: (G, i) => [...plays(G, i).map(P => ({ do: 'put', P })), { do: 'draw' }],
  act(G, i, a) {
    const d = G.D[i], nm = K.nm(G, i), S = G.cfg.mode === 'add' ? '+' : '×';
    if (a.do === 'draw') { if (G.pile.length) { grab(G, d); G.idle = 0; K.say(G, `${nm} 님이 카드를 1장 가져왔어요.`); } else { G.idle++; K.say(G, `${nm} 님이 넘겼어요.`); } G.new = []; G.oops = null; if (G.idle >= G.N) K.finish(G, G.D.map(x => x.h.length), { low: true, unit: '장' }); else turn(G); return true; }
    const P = a.P, first = G.T[0] == null; if (a.do !== 'put' || !Array.isArray(P) || new Set(P.map(x => x[0])).size !== P.length || new Set(P.map(x => x[1])).size !== P.length || !P.every(([s, k]) => s >= 0 && s < 3 && d.h[k] != null)) return false; if (first && P.length !== 3) return '빈 판에는 카드 3장을 놓아요.'; if (P.length < 2 || P.length > 3) return '카드를 2장이나 3장 놓아요.';
    const X = [...G.T], W = [...G.w]; for (const [s, k, v] of P) { const w = d.h[k] === STAR, n = w ? parseInt(v ?? a['v' + s], 10) : d.h[k]; if (!(n >= 0 && n <= 100)) return '★ 카드를 어떤 수로 쓸지 0부터 100까지의 수로 정해요.'; X[s] = n; W[s] = w; }
    G.idle = 0; G.new = []; const eq = `${X[0]} ${S} ${X[1]}`; if (!ok(G, X)) { G.oops = { i, X, W }; K.say(G, `${nm} 님: ${eq}{은} ${X[2]}{이} 아니에요! 카드를 되가져왔어요.`); turn(G); return true; }
    G.oops = null; G.T = X; G.w = W; G.new = P.map(x => x[0]); d.h = d.h.filter((_, k) => !P.some(x => x[1] === k)); K.say(G, `${nm} 님: ${eq} = ${X[2]}`);
    if (!d.h.length) { K.finish(G, G.D.map(x => x.h.length), { low: true, unit: '장 남음' }); G.title = `트라이팩타! ${nm} 님 승리!`; return true; } turn(G); return true;
  },
  score: G => ({ label: `남은 카드 ${G.pile.length}장`, each: G.D.map((d, i) => [K.nm(G, i), d.h.length + '장']) }),
  view: (G, i) => ({ T: G.T, w: G.w, mode: G.cfg.mode, new: G.new, h: G.D[i].h, ct: G.D.map(d => d.h.length), pile: G.pile.length, oops: G.oops }),
  html(V, u) {
    const m = u.m, W = m.W || {}, add = V.mode === 'add', S = add ? '+' : '×', c = m.c, used = Object.values(W), n = used.length, first = V.T[0] == null, INKC = add ? '#1f5fa8' : '#5b2a8f', BK = add ? '#58a6e0' : '#8cc63f';
    const tri = (x, o = {}) => `<svg viewBox="0 0 100 88" aria-hidden="true"><path d="M50 4L96 84H4z" fill="${o.bg || '#fff'}" stroke="${o.st || '#fff'}" stroke-width="6" stroke-linejoin="round"/>${o.back ? `<path d="M50 26L76 72H24z" fill="none" stroke="#fff9" stroke-width="4" stroke-linejoin="round"/>` : `<path d="M50 15L86 78H14z" fill="none" stroke="${INKC}33" stroke-width="2"/><text x="50" y="${o.star ? 74 : 72}" font-size="${String(x).length > 2 ? 27 : x > 9 ? 35 : 42}" font-weight="900" text-anchor="middle" fill="${o.star ? '#d9480f' : INKC}">${x}</text>${o.star && x !== '★' ? '<text x="50" y="39" font-size="18" text-anchor="middle" fill="#f59f00">★</text>' : ''}`}</svg>`;
    const back = () => tri('', { back: 1, bg: BK }), num = s => W[s] == null ? V.T[s] : V.h[W[s]] === '★' ? (m['v' + s] ?? '') === '' ? '★' : u.esc(m['v' + s]) : V.h[W[s]], star = s => W[s] != null ? V.h[W[s]] === '★' : V.w[s], NAME = ['왼쪽 아래', '오른쪽 아래', '위'];
    const seat = (i, me) => [`<em>${V.ct[i]}장</em>`, me ? '' : `<div class="tf-n">${K.times(Math.min(14, V.ct[i]), back).join('')}</div>`];
    const slot = s => { const x = num(s), can = V.mine && (c != null || W[s] != null); return `<button class="tf-s s${s} ${W[s] != null ? 'mine' : ''} ${V.new.includes(s) && !n ? 'new' : ''} ${x == null ? 'e' : ''}" ${can ? `data-s="${K.J(c != null ? { W: { ...Object.fromEntries(Object.entries(W).filter(([q, k]) => k !== c && +q !== s)), [s]: c }, c: null } : { W: Object.fromEntries(Object.entries(W).filter(([q]) => +q !== s)) })}"` : 'disabled'} aria-label="${NAME[s]} ${x ?? '빈칸'}">${x == null ? '<svg viewBox="0 0 100 88" aria-hidden="true"><path d="M50 6L94 83H6z" fill="#ffffff2e" stroke="#ffffffc0" stroke-width="3" stroke-dasharray="7 6" stroke-linejoin="round"/></svg>' : tri(x, { star: star(s), st: W[s] != null ? '#ffd43b' : '#fff' })}</button>`; };
    const R = [...Array(18)].map((_, k) => { const a = k / 18 * 6.283 + .3, r = .47 + (k * 7 % 5) * .012; return [50 + Math.cos(a) * r * 100, 50 + Math.sin(a) * r * 92, k * 83 % 360]; }), scat = K.range(0, Math.min(18, V.pile) - 1).map(k => `<i style="left:${R[k][0].toFixed(1)}%;top:${R[k][1].toFixed(1)}%;transform:translate(-50%,-50%) rotate(${R[k][2]}deg)">${back()}</i>`).join('');
    const board = `<div class="tf-f">${scat}<div class="tf-b"><svg viewBox="0 0 200 174" aria-hidden="true"><path d="M100 5L195 169H5z" fill="${add ? '#8fd0f5' : '#a8d64f'}" stroke="${add ? '#1f5fa8' : '#5b2a8f'}" stroke-width="9" stroke-linejoin="round"/></svg>${[0, 1, 2].map(slot).join('')}<b class="op">${S}</b><b class="q l">${add ? '−' : '÷'}</b><b class="q r">${add ? '−' : '÷'}</b></div></div>`;
    if (V.over) return u.table({ k: 'tf', seat, mid: board });
    // 자리 고정: 식·안내·★의 수·단추 줄은 내용이 없어도 늘 같은 높이로 두어, 카드를 놓거나 ★를 써도 판과 단추가 밀리지 않게 함
    const o = V.oops, mine = V.mine, eq = n ? `<p class="tf-e">${[0, 1, 2].map(s => num(s) ?? '□').join(' ').replace(/^(\S+) (\S+) (\S+)$/, `$1 ${S} $2 = $3`)}</p>` : o ? `<p class="tf-e no">${u.nm(o.i)} 님: ${o.X[0]} ${S} ${o.X[1]}{은} ${o.X[2]}{이} 아니에요!</p>` : '';
    const mid = `<div class="tf-m">${board}<div class="tf-i"><div class="tf-t">${u.msg(u.mineT(), mine ? c != null ? '놓을 자리를 눌러요.' : first ? '카드 3장으로 빈 판을 채워요.' : '카드 2장이나 3장으로 새 식을 만들어요.' : '')}</div><div class="tf-q">${eq}</div></div></div>`;
    const wild = Object.entries(W).filter(([, k]) => V.h[k] === '★').map(([s]) => `<label class="f tf-v"><span>★ ${NAME[s]}</span><input class="in" id="v${s}" data-in="v${s}" data-w inputmode="numeric" maxlength="3" autocomplete="off" aria-label="★ ${NAME[s]} 카드의 수" placeholder="수" value="${u.esc(m['v' + s] ?? '')}"></label>`).join(''), ready = n >= (first ? 3 : 2), N = V.h.length;
    const act = `<div class="tf-h" style="--n1:${N};--n2:${N > 7 ? Math.ceil(N / 2) : N};--n3:${N > 14 ? Math.ceil(N / 3) : N}">${V.h.map((x, k) => `<button class="${c === k ? 'on' : ''} ${used.includes(k) ? 'dim' : ''}" ${mine && !used.includes(k) ? `data-s="${K.J({ c: c === k ? null : k })}"` : 'disabled'} aria-label="${x === '★' ? '와일드카드' : x}">${tri(x, { star: x === '★' })}</button>`).join('')}</div><div class="tf-x">${mine ? wild || (V.h.includes('★') ? '<small>★ 카드를 판에 놓으면 여기에 수를 써요.</small>' : '') : ''}</div>` + (mine ? `<div class="act tf-a">${u.btn(ready && N === n ? '트라이팩타!' : '이 식으로 내기', { do: 'put', P: Object.entries(W).map(([s, k]) => [+s, k]), v0: '$v0', v1: '$v1', v2: '$v2' }, { dis: !ready })}<button type="button" class="btn sub" ${n ? `data-s="${K.J({ W: {}, c: null })}"` : 'disabled'}>되가져오기</button>${u.btn(V.pile ? '새 카드 받기' : '넘기기', { do: 'draw' }, { k: '' })}</div>` : '');
    return u.table({ k: 'tf', seat, mid, act });
  },
  after(el, V, api) {
    el.querySelectorAll('[data-w]').forEach(x => x.addEventListener('input', () => { x.value = x.value.replace(/\D/g, ''); api.mem[x.dataset.in] = x.value; api.redraw(); }));
  },
});
}
