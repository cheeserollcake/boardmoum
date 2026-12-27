/* 더마인드: 말없이 눈치로 작은 숫자부터 내기 */
{
const GIFT = { 2: 'star', 3: 'life', 5: 'star', 6: 'life', 8: 'star', 9: 'life' };
const deal = G => { const c = shuffle(K.range(1, 100)); G.D.forEach((d, i) => { d.h = c.slice(i * G.rd, (i + 1) * G.rd).sort((a, b) => a - b); d.ok = false; d.star = false; }); G.top = 0; G.out = []; G.ev = null; G.stage = 'ready'; };
/* 카드를 낸 뒤: 모두가 결과를 보고 확인을 눌러야 이어짐 */
const look = (G, ev) => { G.ev = ev; G.D.forEach(d => d.ok = false); G.stage = 'look'; };
function check(G) {
  if (G.life <= 0) return K.win(G, `${G.rd}단계에서 끝났어요`);
  if (G.D.every(d => !d.h.length)) { const g = GIFT[G.rd]; if (g) G[g]++; G.gift = g || ''; if (G.rd >= G.max) return K.win(G, `${G.max}단계까지 모두 성공!`); G.stage = 'end'; }
}
const RAB = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M14 18Q8 2 13 2t5 14zM26 18Q32 2 27 2t-5 14z" fill="#fff"/><ellipse cx="20" cy="25" rx="12" ry="11" fill="#fff"/><circle cx="16" cy="24" r="1.800" fill="#222"/><circle cx="24" cy="24" r="1.800" fill="#222"/><path d="M20 28l-2 2h4z" fill="#ff7f9c"/></svg>';
const STAR = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 1l5 14 14 5-14 5-5 14-5-14-14-5 14-5z" fill="#dff3ff" stroke="#6fb8dc" stroke-width="1.500"/><circle cx="20" cy="20" r="4" fill="#1b4a70"/></svg>';
const mc = (n, in_) => { const x = n ? `<i>${n}</i><i>${n}</i><b>${n}</b>` : '<b>◎</b>'; return in_ ? x : `<span class="tm-c ${n ? '' : 'back'}" ${n ? `role="img" aria-label="${n}"` : ''}>${x}</span>`; };
document.body.classList.add('b-themind');
kit({
  key: 'themind', ring: true, title: '더마인드', min: 2, max: 6, noLocal: true, quiet: true,
  rules: ['1부터 100까지의 카드를 모두 함께 작은 숫자부터 순서대로 내는 협력 게임이에요.', '1단계에는 1장씩, 2단계에는 2장씩 카드를 받아요.', '차례가 없어요. 지금이다 싶을 때 내 카드 중 가장 작은 카드를 내요. 말이나 신호로 숫자를 알려 주면 안 돼요!', '더 작은 카드를 가진 사람이 있었다면 생명이 하나 줄고, 그 작은 카드들은 버려져요.', "모두가 '표창 쓰기'를 누르면 각자 가장 작은 카드를 한 장씩 보여 주고 버려요.", '2·5·8단계를 깨면 표창, 3·6·9단계를 깨면 생명을 얻어요. 생명이 모두 없어지면 끝나요.'],
  options: [{ key: 'last', label: '마지막 단계', values: [[0, '기본'], [5, '5단계'], [8, '8단계']], def: 0 }],
  setup(G) { G.max = G.cfg.last || { 2: 12, 3: 10 }[G.N] || 8; G.life = Math.max(2, G.N); G.star = 1; deal(G); },
  next(G) { G.rd++; deal(G); },
  todo: G => G.stage === 'ready' || G.stage === 'look' ? G.D.flatMap((d, i) => d.ok ? [] : [i]) : G.D.flatMap((d, i) => d.h.length ? [i] : []),
  moves(G, i) { if (G.stage !== 'play') return [{ do: 'ok' }]; const low = Math.min(...G.D.flatMap(d => d.h)); return G.D[i].h[0] === low || K.R(20) === 0 ? [{ do: 'play', c: G.D[i].h[0] }] : [{ do: 'star' }]; },
  act(G, i, a) {
    const d = G.D[i];
    if (G.stage !== 'play') { if (a.do !== 'ok' || d.ok) return false; d.ok = true; if (G.D.every(x => x.ok)) { const was = G.stage; G.stage = 'play'; if (was === 'look') check(G); } return true; }
    if (a.do === 'play' && d.h[0] === a.c) {
      d.h.shift(); G.out.push([a.c, 1]); G.top = a.c; G.D.forEach(x => x.star = false); const low = G.D.flatMap((x, j) => x.h.filter(c => c < a.c).map(c => [c, j]));
      if (low.length) { G.life--; low.forEach(([c]) => G.out.push([c, 0])); G.D.forEach(x => x.h = x.h.filter(c => c > a.c)); K.say(G, `앗! ${K.nm(G, i)} 님이 ${a.c}{을} 냈는데 ${low.map(([c, j]) => `${K.nm(G, j)} 님의 ${c}`).join(', ')}{이} 더 작았어요. 생명 -1`); } else K.say(G, `${K.nm(G, i)} 님이 ${a.c}{을} 냈어요.`);
      look(G, { i, c: a.c, ok: !low.length, low }); return true;
    }
    if (a.do === 'star' && G.star) {
      d.star = !d.star; if (G.D.every(x => x.star || !x.h.length)) { G.star--; const t = G.D.flatMap((x, j) => x.h.length ? [[x.h.shift(), j]] : []); t.forEach(([c]) => G.out.push([c, 2])); G.D.forEach(x => x.star = false); K.say(G, `표창을 썼어요! 버린 카드: ${t.map(([c, j]) => `${K.nm(G, j)} ${c}`).join(', ')}`); look(G, { star: t, ok: true }); } return true;
    }
  },
  score: G => ({ label: `${G.rd}단계`, each: [['생명', G.life], ['표창', G.star]] }),
  view: (G, i) => ({ h: G.D[i].h, top: G.top, out: [...G.out].sort((a, b) => a[0] - b[0]), ev: G.stage === 'look' ? G.ev : null, L: G.D.map(d => d.h.length), S: G.D.map(d => d.star), O: G.D.map(d => d.ok), star: G.star, life: G.life, max: G.max, gift: G.gift, sim: true }),
  html(V, u) {
    const st = V.stage, lives = `<div class="tm-r"><span role="img" aria-label="생명 ${V.life}">${K.times(Math.max(V.life, 0), () => RAB).join('')}</span><span role="img" aria-label="표창 ${V.star}">${K.times(V.star, () => STAR).join('') || `<i class="no">${STAR}</i>`}</span></div>`;
    const seat = (i, me) => [me ? '' : `<small>${V.L[i]}장</small>`, `${me ? '' : `<div class="tm-n">${K.times(Math.min(8, V.L[i]), () => mc(0)).join('')}</div>`}${st === 'look' ? `<small>${V.O[i] ? '확인했어요' : '확인하는 중'}</small>` : st === 'ready' ? `<small>${V.O[i] ? '준비했어요' : '마음을 모으는 중'}</small>` : V.S[i] ? '<small><b>표창을 쓰고 싶어요</b></small>' : ''}`, st === 'ready' || st === 'look' ? V.O[i] ? 'now' : '' : V.S[i] ? 'now' : ''];
    // 낸 카드를 작은 수부터 겹쳐 펼침. 모든 카드의 왼쪽 위 숫자가 보임
    const pile = `<div class="tm-fan">${V.out.length ? V.out.map(([n, k]) => `<span class="tm-c k${k} ${V.ev && (V.ev.c === n || V.ev.star?.some(x => x[0] === n) || V.ev.low?.some(x => x[0] === n)) ? 'hot' : ''}" role="img" aria-label="${n}${k === 0 ? ', 놓친 카드' : ''}">${mc(n, 1)}</span>`).join('') : `<span class="tm-c back"><b>◎</b></span>`}</div>`;
    let mid = lives, act = '';
    if (V.over) mid = lives + pile;
    else if (st === 'look') { const e = V.ev; mid = lives + pile + `<div class="tm-ev ${e.ok ? 'ok' : 'no'}"><h2>${e.star ? '표창을 썼어요!' : e.ok ? `${e.c}, 성공!` : `앗! ${e.c}보다 작은 카드가 있었어요`}</h2><p>${e.star ? e.star.map(([c, j]) => `${u.nm(j)} ${c}`).join(', ') : e.ok ? `${u.nm(e.i)} 님이 ${e.c}{을} 냈어요.` : `${e.low.map(([c, j]) => `${u.nm(j)} 님의 ${c}`).join(', ')} · 생명이 하나 줄었어요.`}</p></div>`; act = V.O[V.me] ? '<p><b>확인했어요.</b> 모두 확인하면 이어져요.</p>' : u.btn('확인', { do: 'ok' }, { k: 'go wide' }); act = (V.h.length ? `<div class="tm-h">${V.h.map(c => mc(c)).join('')}</div>` : '') + act; }
    else if (st === 'end') mid = lives + pile + u.msg(`${V.rd}단계 성공!`, V.gift ? `${V.gift === 'star' ? '표창' : '생명'}을 하나 얻었어요.` : '');
    else if (st === 'ready') { mid = lives + u.msg(`${V.rd}단계`, `모두 ${V.max}단계예요. 한 사람이 ${V.rd}장씩 받았어요. 손을 탁자에 올리고 마음을 모아요.`); act = `<div class="tm-h">${V.h.map(c => mc(c)).join('')}</div>` + (V.O[V.me] ? '<p><b>준비했어요.</b> 다른 친구를 기다려요.</p>' : u.btn('준비됐어요', { do: 'ok' }, { k: 'go wide' })); }
    else { mid = lives + pile + `<p>${V.top ? '' : '1부터 100까지, 가장 작은 숫자부터 내요.'}</p>`; act = V.h.length ? `<div class="tm-h">${V.h.map(c => mc(c)).join('')}</div><div class="act">${u.btn(`${V.h[0]} 내기`, { do: 'play', c: V.h[0] })}${V.star ? u.btn(V.S[V.me] ? '표창 취소' : '표창 쓰기', { do: 'star' }, { k: 'sub' }) : ''}</div>` : '<p>카드를 모두 냈어요. 마음속으로 응원해요!</p>'; }
    return u.table({ k: 'tm', seat, mid, act, now: [] });
  },
  fin: G => ({ sub: G.life > 0 ? '말없이 마음이 통했어요!' : `생명을 모두 썼지만 ${G.rd}단계까지 왔어요.` }),
  // 게임이 이어지는 동안 잔잔한 음악이 흐름
  after(el, V) { SND.music(!V.over); },
});
}
