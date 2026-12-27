/* 루미큐브: 타일을 묶고 다시 짜서 손을 비우기 */
{
const C = ['r', 'b', 'y', 'k'], CN = ['빨강', '파랑', '노랑', '검정'], jk = t => t >= 104, num = t => t % 13 + 1, col = t => (t / 13 | 0) % 4;
function worth(g) {                                       // 바른 묶음이면 합, 아니면 0
  const n = g.length, r = g.filter(t => !jk(t)); if (n < 3 || !r.length) return 0; const N = r.map(num), cs = r.map(col);
  if (N.every(x => x === N[0]) && new Set(cs).size === cs.length && n <= 4) return N[0] * n;
  if (cs.every(c => c === cs[0]) && new Set(N).size === N.length && n <= 13) { const lo = Math.min(...N), hi = Math.max(...N); if (hi - lo + 1 > n) return 0; const s = Math.min(lo, 14 - n); return s < 1 || s + n - 1 < hi ? 0 : n * (2 * s + n - 1) / 2; } return 0;
}
const tidy = g => { const r = g.filter(t => !jk(t)), j = g.filter(jk); if (!r.length) return g; if (r.every(t => num(t) === num(r[0])) && r.length > 1 || !worth(g)) return [...r.sort((a, b) => num(a) - num(b) || col(a) - col(b)), ...j]; r.sort((a, b) => num(a) - num(b)); const o = []; r.forEach(t => { while (o.length && j.length && o.last + 1 < num(t)) { o.push(j.pop()); o.last++; } o.push(t); o.last = num(t); }); while (j.length) { if (o.last < 13) { o.push(j.pop()); o.last++; } else o.unshift(j.pop()); } return [...o]; };
const order = h => [...h].sort((a, b) => jk(a) - jk(b) || col(a) - col(b) || num(a) - num(b)), left = h => K.sum(h.map(t => jk(t) ? 30 : num(t)));
function find(h) {                                        // 손에서 낼 수 있는 묶음 찾기(건너뛰기용)
  let L = h.filter(t => !jk(t)); const out = []; for (let go = true; go;) { go = false; const by = {}; L.forEach(t => (by['n' + num(t)] ||= {})[col(t)] = t); for (const k in by) { const g = Object.values(by[k]); if (g.length >= 3) { out.push(g); L = L.filter(t => !g.includes(t)); go = true; break; } } if (go) continue;
    for (let c = 0; c < 4 && !go; c++) { const m = {}; L.filter(t => col(t) === c).forEach(t => m[num(t)] = t); for (let s = 1; s <= 11; s++) { let e = s; while (m[e] != null) e++; if (e - s >= 3) { const g = K.range(s, e - 1).map(n => m[n]); out.push(g); L = L.filter(t => !g.includes(t)); go = true; break; } } } } return out;
}
const finish = (G, w) => { K.finish(G, G.D.map(d => left(d.h)), { low: true, unit: '점 남음' }); if (w >= 0) G.title = `${K.nm(G, w)} 님 승리!`; };
const TC = ['#d8344a', '#2468b8', '#d98a00', '#23262e'], SMILE = '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="none" stroke="currentColor" stroke-width="3"/><path d="M10 17q3-5 7 0M23 17q4-5 7 0M10 24q10 12 20 0" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M20 18v5" stroke="currentColor" stroke-width="2.500"/></svg>';
document.body.classList.add('b-rummikub');
kit({
  lib: { worth, jk, num, col },
  key: 'rummikub', ring: true, title: '루미큐브', min: 2, max: 4,
  rules: ['4가지 색, 1부터 13까지 타일이 두 벌씩 있고 조커가 2개 있어요. 14개씩 받아요.', '묶음은 3개 이상이에요. 같은 숫자에 색이 모두 다르거나(최대 4개), 같은 색에 숫자가 이어져야 해요.', '처음 낼 때는 내 타일만으로 합이 30 이상이어야 해요.', '처음 내고 나면, 바닥에 있는 묶음에 붙이거나 묶음을 쪼개고 다시 짤 수 있어요. 차례가 끝날 때 모든 묶음이 바르게 되어 있으면 돼요.', '낼 수 없거나 내기 싫으면 타일을 하나 가져오고 차례가 끝나요.', '조커는 아무 타일로나 쓸 수 있어요.', '먼저 손을 비운 사람이 이겨요. 남은 타일이 없는데 아무도 못 내면, 손에 남은 수가 가장 작은 사람이 이겨요.'],
  setup(G) { G.deck = shuffle(K.range(0, 105)); G.D.forEach(d => { d.h = order(G.deck.splice(0, 14)); d.in = false; }); G.T = []; G.pass = 0; G.stage = 'play'; },
  todo: G => [G.t], moves(G, i) { const d = G.D[i], f = find(d.h); if (f.length && (d.in || K.sum(f.map(worth)) >= 30)) return [{ do: 'play', T: [...G.T, ...f] }]; if (d.in) for (const t of d.h) for (let k = 0; k < G.T.length; k++) if (worth([...G.T[k], t])) return [{ do: 'play', T: G.T.map((g, j) => j === k ? [...g, t] : g) }]; return [{ do: 'draw' }]; },
  act(G, i, a) {
    const d = G.D[i], nm = K.nm(G, i);
    if (a.do === 'draw') { if (G.deck.length) { const x = G.deck.pop(); d.h = order([...d.h, x]); d.got = x; G.pass = 0; K.say(G, `${nm} 님이 타일을 하나 가져갔어요.`); } else { K.say(G, `${nm} 님이 쉬어요.`); if (++G.pass >= G.N) { finish(G, -1); return true; } } G.t = (i + 1) % G.N; return true; }
    if (a.do !== 'play' || !Array.isArray(a.T)) return false; const all = a.T.flat(), was = G.T.flat(), put = all.filter(t => !was.includes(t));
    if (new Set(all).size !== all.length || was.some(t => !all.includes(t)) || put.some(t => !d.h.includes(t))) return false; if (!put.length) return '내 타일을 하나 이상 내야 해요.'; if (a.T.some(g => !worth(g))) return '바르지 않은 묶음이 있어요.';
    if (!d.in) { const S = g => order(g).join(), old = G.T.map(S), nw = a.T.filter(g => !old.includes(S(g))); if (a.T.length - nw.length !== G.T.length) return '처음에는 바닥의 묶음을 건드릴 수 없어요.'; if (K.sum(nw.map(worth)) < 30) return `처음에는 합이 30 이상이어야 해요. (지금 ${K.sum(nw.map(worth))})`; d.in = true; }
    d.h = d.h.filter(t => !put.includes(t)); d.got = null; G.T = a.T.map(tidy); G.pass = 0; K.say(G, `${nm} 님이 타일 ${put.length}개를 냈어요.`); if (!d.h.length) finish(G, i); else G.t = (i + 1) % G.N; return true;
  },
  view: (G, i) => ({ got: G.D[i].got ?? null, T: G.T, h: G.D[i].h, in: G.D[i].in, I: G.D.map(d => d.in), L: G.D.map(d => d.h.length), deck: G.deck.length, all: G.stage === 'over' ? G.D.map(d => d.h) : null }),
  html(V, u) {
    const m = u.m, tl = (t, o = {}) => { const b = o.t, T = b ? 'button' : 'span'; return `<${T} class="rm-t ${jk(t) ? 'j' : ''} ${o.on ? 'on' : ''} ${o.k || ''}" style="--c:${jk(t) ? t % 2 ? '#d8344a' : '#23262e' : TC[col(t)]}" ${b ? `data-t="${K.J(b)}" aria-pressed="${!!o.on}"` : 'role="img"'} aria-label="${jk(t) ? '조커' : `${CN[col(t)]} ${num(t)}`}">${jk(t) ? SMILE : `<b>${num(t)}</b>`}</${T}>`; };
    if (V.all) return u.table({ k: 'rm', now: [], mid: `<div class="rm-b">${V.T.map(g => `<div class="rm-g">${tidy(g).map(t => tl(t)).join('')}</div>`).join('')}</div>`, seat: (i, me) => [`<em>남은 점수 ${left(V.all[i])}</em>`, `<div class="rm-k">${V.all[i].map(t => tl(t)).join('') || '<span style="color:#fff">다 냈어요!</span>'}</div>`] });
    const T = V.mine && m.T || V.T, on = T.flat(), was = V.T.flat(), h = V.h.filter(t => !on.includes(t)), sel = m.sel || [], mark = t => ({ t: V.mine && (V.in || !was.includes(t)) ? ['sel', t] : null, on: sel.includes(t), k: on.includes(t) && !was.includes(t) ? 'new' : V.got === t && h.includes(t) ? 'fresh' : '' });
    const bad = T.some(g => !worth(g)), put = on.length - was.length, L = (t, op, dis, k = 'sub') => `<button class="btn ${k}" data-l="${op}" ${dis ? 'disabled' : ''}>${t}</button>`, newSum = K.sum(T.filter(g => !g.some(t => was.includes(t))).map(worth));
    const seat = (i, me) => [`<em>${V.L[i]}개</em>${V.I[i] ? '' : '<small>아직 첫 등록 전</small>'}`, me ? '' : `<div class="rm-m">${K.times(V.L[i], () => '<i></i>').join('')}</div>`];
    const mid = `<div class="rm-b">${T.length ? T.map((g, k) => `<div class="rm-g ${worth(g) ? '' : 'bad'}">${tidy(g).map(t => tl(t, mark(t))).join('')}${V.mine ? `<button class="gap ${sel.length && (V.in || !g.some(t => was.includes(t))) ? '' : 'off'}" data-l="${k}" aria-label="여기에 붙이기">＋</button>` : ''}</div>`).join('') : '<p>바닥에 놓인 타일이 없어요.</p>'}</div><div class="rm-n">남은 타일 ${V.deck}개</div>` + u.msg(u.mineT(), V.mine ? V.in ? '바닥의 묶음을 쪼개고 다시 짤 수 있어요.' : `처음에는 내 타일만으로 합 30 이상을 내요.${put ? ` 지금 ${newSum}` : ''}` : '');
    const act = `<div class="rm-k">${h.map(t => tl(t, mark(t))).join('')}</div>` + (V.mine ? `<div class="act">${L('새 묶음 만들기', 'new', !sel.length, '')}${L('손으로 가져오기', 'back', !sel.some(t => on.includes(t) && !was.includes(t)))}${L('처음으로', 'reset', !m.T)}</div>${put ? u.btn(bad ? '빨간 묶음을 바르게 고쳐요' : `타일 ${put}개 내고 끝내기`, { do: 'play', T }, { k: 'go wide', dis: bad }) : u.btn(V.deck ? '타일 하나 가져오고 끝내기' : '쉬기', { do: 'draw' }, { k: 'sub wide' })}` : '');
    return u.table({ k: 'rm', seat, mid, act });
  },
  after(el, V, api) {
    const m = api.mem; el.querySelectorAll('[data-l]').forEach(b => b.onclick = () => {
      const op = b.dataset.l, was = V.T.flat(); let s = m.sel || [], T = (m.T || V.T).map(g => [...g]); if (op === 'reset') { m.T = null; m.sel = []; return api.redraw(); } if (op === 'back') s = s.filter(t => !was.includes(t));
      const tgt = /^\d+$/.test(op) ? T[+op] : null; T = T.map(g => { const k = g.filter(t => !s.includes(t)); if (g === tgt) k.push(...s); return k; }); if (op === 'new') T.push([...s]); m.T = T.filter(g => g.length); m.sel = []; if (m.T.flat().length === was.length && JSON.stringify(m.T) === JSON.stringify(V.T)) m.T = null; api.redraw();
    });
  },
});
}
