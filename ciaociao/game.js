/* 챠오챠오: 주사위를 몰래 굴리고 말한 만큼 다리 건너기 */
{
const LEN = 9, WIN = 3, on = d => d.left + (d.pos > 0 ? 1 : 0);
const roll = G => { G.die = K.one([1, 2, 3, 4, 0, 0]); G.stage = 'say'; G.ans = {}; };
const fall = (G, i) => { const d = G.D[i]; if (d.pos > 0) d.pos = 0; else d.left--; };
const go = (G, i, n) => { const d = G.D[i]; if (!on(d)) return; if (!d.pos) d.left--; d.pos += n; if (d.pos > LEN) { d.pos = 0; d.done++; K.say(G, `${K.nm(G, i)} 님의 말이 다리를 건넜어요!`); } };
function turn(G) {
  const w = G.D.findIndex(d => d.done >= WIN), L = G.D.flatMap((d, i) => on(d) ? [i] : []);
  if (w >= 0 || L.length <= 1) return K.finish(G, G.D.map(d => d.done), { unit: '개 건넘', tie: G.D.map(on) }); G.t = K.next(G, G.t, j => on(G.D[j])); roll(G);
}
function settle(G) {
  const no = Object.entries(G.ans).find(([, v]) => v === false), s = G.claim, truth = G.die === s, i = G.t, nm = K.nm(G, i);
  if (!no) { go(G, i, s); K.say(G, `아무도 의심하지 않았어요. ${nm} 님이 ${s}칸 갔어요.`); }
  else { const j = +no[0], d = K.nm(G, j); if (truth) { fall(G, j); go(G, i, s); K.say(G, `정말 ${s}{이었}어요! ${d} 님의 말이 떨어지고 ${nm} 님이 ${s}칸 가요.`); } else { fall(G, i); go(G, j, s); K.say(G, `거짓말! 진짜는 ${G.die || 'X'}. ${nm} 님의 말이 떨어지고 ${d} 님이 ${s}칸 가요.`); } }
  turn(G);
}
kit({
  lib: { LEN },
  key: 'ciaociao', title: '챠오챠오', min: 2, max: 6,
  rules: ['주사위에는 1, 2, 3, 4와 X 두 개가 있어요. 차례인 사람만 몰래 봐요.', '1부터 4까지 중 하나를 말해요. X가 나오면 반드시 거짓말을 해야 해요!', '다른 사람들은 믿거나 의심해요. 가장 먼저 의심한 사람만 인정돼요.', '아무도 의심하지 않으면 말한 만큼 다리를 건너요.', '거짓말을 들키면 내 말이 떨어지고, 의심한 사람이 그만큼 가요. 참말이었다면 의심한 사람의 말이 떨어지고 나는 그대로 가요.', '말은 7개씩이에요. 먼저 3개를 건너게 하면 이겨요. 말이 남은 사람이 한 명뿐이면 많이 건넨 사람이 이겨요.'],
  setup(G) { G.D.forEach(d => Object.assign(d, { left: 7, pos: 0, done: 0 })); roll(G); },
  todo: G => G.stage === 'say' ? [G.t] : G.D.flatMap((d, i) => i !== G.t && on(d) && !(i in G.ans) ? [i] : []),
  moves: G => G.stage === 'say' ? [G.die ? { do: 'say', n: G.die } : { do: 'say', n: 1 + K.R(4) }] : [{ do: 'ans', y: true }, { do: 'ans', y: true }, { do: 'ans', y: false }],
  act(G, i, a) {
    if (G.stage === 'say' && a.do === 'say' && a.n >= 1 && a.n <= 4) { G.claim = a.n; G.stage = 'ask'; return true; }
    if (G.stage === 'ask' && a.do === 'ans') { G.ans[i] = !!a.y; if (!a.y || !this.todo(G).length) settle(G); return true; }
  },
  score: G => ({ label: '3개 먼저', each: G.players.map((p, i) => [p.name, G.D[i].done]) }),
  view: (G, i) => ({ die: i === G.t && G.stage === 'say' ? G.die : -1, claim: G.claim, D: G.D.map(d => [d.left, d.pos, d.done]), a: i in (G.ans || {}), sim: G.stage === 'ask' }),
  html(V, u) {
    const br = `<div class="bridge">${V.D.map(([l, p, d], i) => `<div class="${i === V.t ? 'now' : ''}"><b>${u.nm(i)}</b><span>${K.range(1, LEN).map(x => `<i class="${x === p ? 'p' : ''}" style="--c:${Object.values(K.col)[i]}"></i>`).join('')}</span><small>남은 말 ${l} · 건넌 말 ${d}</small></div>`).join('')}</div>`;
    if (V.over) return br; let x;
    if (V.stage === 'say') x = V.mine ? `<h2>몰래 보세요</h2>${u.row([V.die ? u.die(V.die) : u.die(0, { x: true })])}<p>${V.die ? '참말을 해도, 거짓말을 해도 돼요.' : 'X예요! 1부터 4까지 중 하나로 거짓말을 해요.'}</p>${u.row([1, 2, 3, 4].map(n => u.sel(`"${n}!"`, 0, false, { a: { do: 'say', n } })))}` : `<h2>${u.nm(V.t)} 님이 주사위를 보고 있어요</h2>`;
    else x = `<h2>${u.nm(V.t)} 님: "${V.claim}!"</h2>${V.mine ? `<div class="act">${u.btn('믿어요', { do: 'ans', y: true }, { k: '' })}${u.btn('거짓말이죠!', { do: 'ans', y: false })}</div>` : V.a ? '<p>믿는다고 했어요.</p>' : ''}`;
    return x + br;
  },
});
}
