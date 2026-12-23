/* 더마인드: 말없이 눈치로 작은 숫자부터 내기 */
{
const GIFT = { 2: 'star', 3: 'life', 5: 'star', 6: 'life', 8: 'star', 9: 'life' };
const deal = G => { const c = shuffle(K.range(1, 100)); G.D.forEach((d, i) => { d.h = c.slice(i * G.rd, (i + 1) * G.rd).sort((a, b) => a - b); d.ok = false; d.star = false; }); G.top = 0; G.out = []; G.stage = 'ready'; };
function check(G) {
  if (G.life <= 0) return K.win(G, `${G.rd}단계에서 끝났어요`);
  if (G.D.every(d => !d.h.length)) { const g = GIFT[G.rd]; if (g) G[g]++; G.gift = g || ''; if (G.rd >= G.max) return K.win(G, `${G.max}단계까지 모두 성공!`); G.stage = 'end'; }
}
kit({
  key: 'themind', title: '더마인드', min: 2, max: 6, noLocal: true, quiet: true,
  rules: ['1부터 100까지의 카드를 모두 함께 작은 숫자부터 순서대로 내는 협력 게임이에요.', '1단계에는 1장씩, 2단계에는 2장씩 카드를 받아요.', '차례가 없어요. 지금이다 싶을 때 내 카드 중 가장 작은 카드를 내요. 말이나 신호로 숫자를 알려 주면 안 돼요!', '더 작은 카드를 가진 사람이 있었다면 생명이 하나 줄고, 그 작은 카드들은 버려져요.', "모두가 '별 쓰기'를 누르면 각자 가장 작은 카드를 한 장씩 보여 주고 버려요.", '2·5·8단계를 깨면 별, 3·6·9단계를 깨면 생명을 얻어요. 생명이 모두 없어지면 끝나요.'],
  options: [{ key: 'last', label: '마지막 단계', values: [[0, '기본'], [5, '5단계'], [8, '8단계']], def: 0 }],
  setup(G) { G.max = G.cfg.last || { 2: 12, 3: 10 }[G.N] || 8; G.life = Math.max(2, G.N); G.star = 1; deal(G); },
  next(G) { G.rd++; deal(G); },
  todo: G => G.stage === 'ready' ? G.D.flatMap((d, i) => d.ok ? [] : [i]) : G.D.flatMap((d, i) => d.h.length ? [i] : []),
  moves(G, i) { if (G.stage === 'ready') return [{ do: 'ok' }]; const low = Math.min(...G.D.flatMap(d => d.h)); return G.D[i].h[0] === low || K.R(20) === 0 ? [{ do: 'play', c: G.D[i].h[0] }] : [{ do: 'star' }]; },
  act(G, i, a) {
    const d = G.D[i];
    if (G.stage === 'ready') { if (a.do !== 'ok') return false; d.ok = true; if (G.D.every(x => x.ok)) G.stage = 'play'; return true; }
    if (a.do === 'play' && d.h[0] === a.c) {
      d.h.shift(); G.out.push(a.c); G.top = a.c; G.D.forEach(x => x.star = false); const low = G.D.flatMap((x, j) => x.h.filter(c => c < a.c).map(c => [c, j]));
      if (low.length) { G.life--; G.D.forEach(x => x.h = x.h.filter(c => c > a.c)); K.say(G, `앗! ${K.nm(G, i)} 님이 ${a.c}{을} 냈는데 ${low.map(([c, j]) => `${K.nm(G, j)} 님의 ${c}`).join(', ')}{이} 더 작았어요. 생명 -1`); } else K.say(G, `${K.nm(G, i)} 님이 ${a.c}{을} 냈어요.`);
      check(G); return true;
    }
    if (a.do === 'star' && G.star) {
      d.star = !d.star; if (G.D.every(x => x.star || !x.h.length)) { G.star--; const t = G.D.flatMap((x, j) => x.h.length ? [`${K.nm(G, j)} ${x.h.shift()}`] : []); G.D.forEach(x => x.star = false); K.say(G, `별을 썼어요! 버린 카드: ${t.join(', ')}`); check(G); } return true;
    }
  },
  score: G => ({ label: `${G.rd}단계`, each: [['생명', G.life], ['별', G.star]] }),
  view: (G, i) => ({ h: G.D[i].h, top: G.top, out: G.out.slice(-6), L: G.D.map(d => d.h.length), S: G.D.map(d => d.star), O: G.D.map(d => d.ok), star: G.star, life: G.life, max: G.max, gift: G.gift, sim: true }),
  html(V, u) {
    if (V.over) return '';
    if (V.stage === 'end') return `<h2>${V.rd}단계 성공!</h2>${V.gift ? `<p>${V.gift === 'star' ? '별' : '생명'}을 하나 얻었어요.</p>` : ''}`;
    if (V.stage === 'ready') return `<h2>${V.rd}단계 (모두 ${V.max}단계)</h2>${u.row(V.h.map(c => u.c(c, { k: 'big', c: 'b' })), 'mid')}<p>숨을 고르고 마음을 모아요. 모두 준비되면 시작해요.</p>${V.O[V.me] ? '<p><b>준비했어요. 다른 친구를 기다려요.</b></p>' : u.btn('준비됐어요', { do: 'ok' }, { k: 'go wide' })}`;
    return `<div style="text-align:center">${V.top ? u.c(V.top, { k: 'big', c: 'r' }) : u.back('시작', { k: 'big w' })}</div>${V.h.length ? `${u.row(V.h.map((c, j) => u.c(c, { c: 'b', k: j ? '' : 'big' })), 'mid')}<div class="act">${u.btn(`${V.h[0]} 내기`, { do: 'play', c: V.h[0] })}</div>` : '<p style="text-align:center">카드를 모두 냈어요. 마음속으로 응원해요!</p>'}${u.ppl(i => `<span>남은 카드 ${V.L[i]}장${V.S[i] ? ' · 별 쓰고 싶어요' : ''}</span>`, [])}${V.star && V.h.length ? u.btn(V.S[V.me] ? '별 쓰기 취소' : '별 쓰기 (모두 눌러야 해요)', { do: 'star' }, { k: 'sub' }) : ''}`;
  },
});
}
