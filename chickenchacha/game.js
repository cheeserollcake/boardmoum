/* 치킨차차: 그림을 기억해 앞으로 달리고 꽁지깃 모으기 */
{
const Z = ['🥚', '🐣', '🌼', '🍄', '🐌', '🐛', '🐞', '🍓', '🌽', '🍀', '🐟', '🦋'], C = ['r', 'b', 'g', 'o'], LEN = 24;
const at = (G, p) => G.D.findIndex(d => d.p === p);
function goal(G, i) { let p = (G.D[i].p + 1) % LEN; const jump = []; while (at(G, p) >= 0) { if (at(G, p) === i) return null; jump.push(at(G, p)); p = (p + 1) % LEN; } return { p, jump }; }
kit({
  lib: { goal },
  key: 'chickenchacha', title: '치킨차차', min: 2, max: 4, open: true,
  rules: ['가운데에 그림 12장이 엎어져 있고, 둘레에는 같은 그림이 그려진 길 24칸이 있어요.', '차례가 되면 내 닭 바로 앞 칸의 그림이 무엇인지 보고, 같은 그림을 가운데에서 찾아 뒤집어요.', '맞으면 한 칸 나아가고 계속해요. 틀리면 다시 엎고 다음 사람 차례예요.', '바로 앞에 다른 닭이 있으면, 그 닭들을 넘어 처음 나오는 빈칸의 그림을 찾아야 해요. 찾으면 뛰어넘으면서 그 닭들의 꽁지깃을 모두 가져와요.', '모든 꽁지깃을 모은 사람이 이겨요.'],
  setup(G) { G.F = shuffle(K.range(0, 11)); G.W = [...shuffle(K.range(0, 11)), ...shuffle(K.range(0, 11))]; G.D.forEach((d, i) => { d.p = Math.floor(LEN / G.N) * i; d.f = [i]; }); G.up = null; G.stage = 'play'; },
  todo: G => [G.t], moves: (G, i) => G.up ? [{ do: 'ok' }] : [{ do: 'flip', x: K.R(3) ? G.F.indexOf(G.W[goal(G, i).p]) : K.R(12) }],
  act(G, i, a) {
    if (G.up) { if (a.do !== 'ok') return false; const hit = G.up.hit; G.up = null; if (!hit) G.t = (i + 1) % G.N; return true; }
    if (a.do !== 'flip' || !(a.x >= 0 && a.x < 12)) return false; const g = goal(G, i), hit = G.F[a.x] === G.W[g.p]; G.up = { x: a.x, hit };
    if (hit) { G.D[i].p = g.p; const w = g.jump.flatMap(j => G.D[j].f.splice(0)); G.D[i].f.push(...w); K.say(G, `${K.nm(G, i)} 님이 맞혔어요!${w.length ? ` 꽁지깃 ${w.length}개를 빼앗았어요!` : ''}`); if (G.D[i].f.length === G.N) K.win(G, `${K.nm(G, i)} 님 승리!`); } else K.say(G, `${K.nm(G, i)} 님, 아쉬워요.`); return true;
  },
  score: G => ({ label: '꽁지깃', each: G.players.map((p, i) => [p.name, G.D[i].f.length]) }),
  view: G => ({ W: G.W, D: G.D.map(d => [d.p, d.f]), up: G.up ? { ...G.up, z: G.F[G.up.x] } : null, go2: G.stage === 'play' ? goal(G, G.t)?.p : -1 }),
  html(V, u) {
    const pos = p => p < 7 ? [1, p + 1] : p < 12 ? [p - 5, 7] : p < 19 ? [7, 19 - p] : [25 - p, 1];
    const track = V.W.map((z, p) => { const [r, c] = pos(p), i = V.D.findIndex(d => d[0] === p); return `<div class="cw${p === V.go2 && !V.up ? ' aim' : ''}" style="grid-area:${r}/${c}">${Z[z]}${i >= 0 ? `<b style="background:${K.col[C[i]]}">${u.nm(i).slice(0, 2)}</b>` : ''}</div>`; }).join('');
    const mid = K.times(12, x => { const o = V.up?.x === x; return `<button class="cf${o ? ' up' : ''}" ${V.mine && !V.up ? `data-a="${K.J({ do: 'flip', x })}"` : 'disabled'} aria-label="${x + 1}번 그림">${o ? Z[V.up.z] : ''}</button>`; }).join('');
    return (V.over ? '' : u.turn(V.up ? (V.up.hit ? '맞았어요! 한 번 더 뒤집어요.' : '다른 그림이에요.') : '표시된 칸과 같은 그림을 찾아요.')) + `<div class="chick">${track}<div class="cm">${mid}</div></div>` + (V.up && V.mine ? u.btn(V.up.hit ? '계속하기' : '엎고 차례 넘기기', { do: 'ok' }, { k: 'go wide' }) : '');
  },
});
}
