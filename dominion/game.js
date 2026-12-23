/* 도미니언: 카드를 사서 나만의 덱 키우기 */
{
const X = { cu: ['동화', 0, 'y', '+1원'], ag: ['은화', 3, 'y', '+2원'], au: ['금화', 6, 'y', '+3원'], es: ['사유지', 2, 'g', '1점'], du: ['공작령', 5, 'g', '3점'], pr: ['속주', 8, 'g', '6점'], ce: ['지하 저장고', 2, 'b', '+1 행동. 카드를 버린 만큼 새로 뽑기'], mo: ['해자', 2, 'b', '카드 2장 뽑기. 손에 있으면 민병대를 막음'], vi: ['마을', 3, 'b', '카드 1장, +2 행동'], me: ['상인', 3, 'b', '카드 1장, +1 행동. 처음 내는 은화 +1원'], wo: ['작업장', 3, 'b', '4원 이하 카드 얻기'], sm: ['대장간', 4, 'b', '카드 3장 뽑기'], re: ['개조', 4, 'b', '한 장을 없애고 2원까지 더 비싼 카드 얻기'], mi: ['민병대', 4, 'b', '+2원. 다른 사람은 3장만 남기고 버림'], ma: ['시장', 5, 'b', '카드 1장, +1 행동, +1 구매, +1원'], mn: ['광산', 5, 'b', '돈 카드를 3원까지 더 비싼 돈 카드로 바꿔 손에'] };
const KD = ['ce', 'mo', 'vi', 'me', 'wo', 'sm', 're', 'mi', 'ma', 'mn'], ORDER = ['cu', 'ag', 'au', 'es', 'du', 'pr', ...KD], COIN = { cu: 1, ag: 2, au: 3 }, VP = { es: 1, du: 3, pr: 6 }, isA = c => KD.includes(c);
const draw = (d, n) => { while (n-- > 0) { if (!d.deck.length) { d.deck = shuffle(d.dis); d.dis = []; } if (!d.deck.length) return; d.h.push(d.deck.pop()); } }, sort = h => h.sort((a, b) => ORDER.indexOf(b) - ORDER.indexOf(a));
const gain = (G, i, c, to = 'dis') => { if (!G.sup[c]) return false; G.sup[c]--; G.D[i][to].push(c); K.say(G, `${K.nm(G, i)} 님이 ${X[c][0]}을(를) 얻었어요.`.replace('을(를)', /[가-힣]/.test(X[c][0].at(-1)) && (X[c][0].at(-1).charCodeAt(0) - 44032) % 28 ? '을' : '를')); return true; };
const vp = d => K.sum([...d.deck, ...d.dis, ...d.h, ...d.play].map(c => VP[c] || 0));
const toBuy = G => { const d = G.D[G.t]; G.stage = 'buy'; const t = d.h.filter(c => COIN[c]); G.coin += K.sum(t.map(c => COIN[c])) + (t.includes('ag') ? G.mer : 0); d.play.push(...t); d.h = d.h.filter(c => !COIN[c]); };
const begin = G => { const d = G.D[G.t]; G.act = 1; G.buy = 1; G.coin = 0; G.mer = 0; G.Q = []; G.stage = 'act'; if (!d.h.some(isA)) toBuy(G); };
const settle = G => { if (G.Q.length) { G.stage = 'ask'; return; } G.stage = 'act'; sort(G.D[G.t].h); if (!G.act || !G.D[G.t].h.some(isA)) toBuy(G); };
const can = (G, f) => ORDER.filter(c => G.sup[c] && f(c));
function play(G, i, c) {
  const d = G.D[i], ask = q => G.Q.push({ i, ...q });
  if (c === 'ce') { G.act++; if (d.h.length) ask({ k: 'ce', min: 0, max: d.h.length, t: '버릴 카드를 골라요. 버린 만큼 새로 뽑아요.' }); } if (c === 'mo') draw(d, 2); if (c === 'vi') { draw(d, 1); G.act += 2; } if (c === 'me') { draw(d, 1); G.act++; G.mer++; } if (c === 'sm') draw(d, 3); if (c === 'ma') { draw(d, 1); G.act++; G.buy++; G.coin++; }
  if (c === 'wo') ask({ k: 'gain', L: can(G, x => X[x][1] <= 4), t: '4원 이하 카드를 하나 얻어요.' }); if (c === 're' && d.h.length) ask({ k: 're', min: 1, max: 1, t: '없앨 카드를 골라요.' }); if (c === 'mn' && d.h.some(x => COIN[x])) ask({ k: 'mn', min: 1, max: 1, only: 1, t: '바꿀 돈 카드를 골라요.' });
  if (c === 'mi') { G.coin += 2; for (let k = 1; k < G.N; k++) { const j = (i + k) % G.N, h = G.D[j].h; if (h.includes('mo')) K.say(G, `${K.nm(G, j)} 님은 해자로 막았어요.`); else if (h.length > 3) G.Q.push({ i: j, k: 'mi', min: h.length - 3, max: h.length - 3, t: `민병대! 카드 ${h.length - 3}장을 버려요.` }); } }
  G.Q = G.Q.filter(q => q.k !== 'gain' || q.L.length);
}
kit({
  lib: { X, COIN, isA, can, VP },
  key: 'dominion', title: '도미니언', min: 2, max: 4, logs: 4,
  rules: ['모두 동화 7장과 사유지 3장으로 된 똑같은 덱으로 시작해요. 다섯 장씩 들고 해요.', '차례가 되면 ① 행동 카드를 한 장 쓰고 ② 돈으로 카드를 한 장 사요. +행동, +구매가 있으면 더 할 수 있어요.', '산 카드는 버린 카드 더미로 가요. 차례가 끝나면 쓴 카드와 남은 손패를 모두 버리고 새로 5장을 뽑아요.', '덱이 떨어지면 버린 카드를 섞어 새 덱을 만들어요. 그래서 산 카드를 다시 쓰게 돼요!', '속주가 다 팔리거나 카드 더미 3개가 없어지면 끝나요.', '덱 전체에 있는 점수(사유지 1, 공작령 3, 속주 6)가 가장 높은 사람이 이겨요.'],
  options: [{ key: 'len', label: '길이', values: [[1, '짧게 (속주 5장)'], [0, '기본']], def: 0 }],
  setup(G) { const v = G.N === 2 ? 8 : 12; G.sup = { cu: 60 - 7 * G.N, ag: 40, au: 30, es: v, du: v, pr: G.cfg.len ? 5 : v }; KD.forEach(c => G.sup[c] = c === 'mo' ? v : 10); G.D.forEach(d => { d.deck = shuffle([...Array(7).fill('cu'), ...Array(3).fill('es')]); d.dis = []; d.h = []; d.play = []; d.turn = 0; draw(d, 5); sort(d.h); }); G.last = {}; begin(G); },
  todo: G => [G.stage === 'ask' ? G.Q[0].i : G.t],
  moves(G, i) {
    const d = G.D[i]; if (G.stage === 'act') return d.h.filter(isA).map(c => ({ do: 'play', c })); if (G.stage === 'buy') { const L = can(G, c => X[c][1] <= G.coin && X[c][1] >= Math.min(3, G.coin)); return G.buy && L.length ? L.map(c => ({ do: 'buy', c })) : [{ do: 'end' }]; }
    const q = G.Q[0]; if (q.k === 'gain') return q.L.map(c => ({ do: 'gain', c })); const ix = d.h.flatMap((c, k) => q.only && !COIN[c] ? [] : [k]); return [{ do: 'pick', x: shuffle(ix).slice(0, q.min) }];
  },
  act(G, i, a) {
    const d = G.D[i], nm = K.nm(G, i);
    if (G.stage === 'act') { if (a.do === 'skip') { toBuy(G); return true; } if (a.do !== 'play' || !isA(a.c) || !d.h.includes(a.c) || !G.act) return false; d.h.splice(d.h.indexOf(a.c), 1); d.play.push(a.c); G.act--; K.say(G, `${nm} 님이 '${X[a.c][0]}'{을} 썼어요.`); play(G, i, a.c); settle(G); return true; }
    if (G.stage === 'buy') {
      if (a.do === 'buy') { if (!G.buy || !X[a.c] || X[a.c][1] > G.coin) return false; if (!gain(G, i, a.c)) return false; G.coin -= X[a.c][1]; G.buy--; if (G.buy) return true; } else if (a.do !== 'end') return false;
      d.dis.push(...d.play, ...d.h); d.play = []; d.h = []; draw(d, 5); sort(d.h); d.turn++; if (!G.sup.pr || Object.values(G.sup).filter(n => !n).length >= 3) { K.finish(G, G.D.map(vp), { tie: G.D.map(x => -x.turn) }); return true; } G.t = (i + 1) % G.N; begin(G); return true;
    }
    const q = G.Q[0];
    if (q.k === 'gain') { if (a.do !== 'gain' || !q.L.includes(a.c)) return false; gain(G, i, a.c, q.to || 'dis'); G.Q.shift(); settle(G); return true; }
    const x = [...new Set(a.x || [])]; if (a.do !== 'pick' || x.length < q.min || x.length > q.max || x.some(k => d.h[k] == null || q.only && !COIN[d.h[k]])) return false; const cs = x.map(k => d.h[k]); d.h = d.h.filter((_, k) => !x.includes(k)); G.Q.shift();
    if (q.k === 'ce') { d.dis.push(...cs); draw(d, cs.length); } if (q.k === 'mi') { d.dis.push(...cs); K.say(G, `${nm} 님이 ${cs.length}장을 버렸어요.`); }
    if (q.k === 're' || q.k === 'mn') { const m = X[cs[0]][1] + (q.k === 're' ? 2 : 3), L = can(G, c => X[c][1] <= m && (q.k === 're' || COIN[c])); K.say(G, `${nm} 님이 ${X[cs[0]][0]}{을} 없앴어요.`); if (L.length) G.Q.unshift({ i, k: 'gain', L, to: q.k === 'mn' ? 'h' : 'dis', t: `${m}원 이하 ${q.k === 'mn' ? '돈 ' : ''}카드를 하나 얻어요.` }); }
    settle(G); return true;
  },
  view: (G, i) => ({ h: G.D[i].h, D: G.D.map(d => [d.deck.length, d.dis.length, d.h.length, d.dis.at(-1) || '']), sup: G.sup, a: G.act, b: G.buy, c: G.coin, play: G.D[G.t].play, q: G.stage === 'ask' ? { ...G.Q[0], L: G.Q[0].L || [] } : null, end: G.stage === 'over' ? G.D.map(d => { const n = {}; [...d.deck, ...d.dis, ...d.h, ...d.play].forEach(c => n[c] = (n[c] || 0) + 1); return n; }) : null }),
  html(V, u) {
    const m = u.m, cd = (c, o = {}) => u.c(X[c][0], { c: X[c][2], k: 'w ' + (o.k || ''), u: o.u ?? X[c][1] + '원', ...o, k: 'w ' + (o.k || '') });
    if (V.end) return V.end.map((n, i) => u.box(u.nm(i) + ' 님의 덱', u.row(ORDER.filter(c => n[c]).map(c => cd(c, { k: 'sm', u: n[c] + '장' }))))).join('');
    const q = V.q && V.q.i === V.me ? V.q : null, pick = q && q.k !== 'gain', p = m.x || [], gainL = q?.k === 'gain' ? q.L : null, buy = V.stage === 'buy' && V.mine;
    const head = V.q ? `<h2>${q ? '골라 주세요' : `${u.nm(V.q.i)} 님이 고르고 있어요`}</h2>${q ? `<p>${q.t}</p>` : ''}` : u.turn() + `<p>행동 <b>${V.a}</b> · 구매 <b>${V.b}</b> · 돈 <b>${V.c}원</b></p>`;
    const sup = u.box('시장', `<div class="kr">${ORDER.map(c => { const ok = V.sup[c] && (gainL ? gainL.includes(c) : buy && V.b && X[c][1] <= V.c); return cd(c, { u: `${X[c][1]}원 · ${V.sup[c]}장`, k: V.sup[c] && (ok || !buy && !gainL) ? '' : 'dim', s: { see: c }, on: m.see === c }); }).join('')}</div>${m.see ? `<p><b>${X[m.see][0]}</b> (${X[m.see][1]}원): ${X[m.see][3]}</p>${gainL ? u.btn('이 카드 얻기', { do: 'gain', c: m.see }, { k: 'go wide', dis: !gainL.includes(m.see) }) : buy ? u.btn('이 카드 사기', { do: 'buy', c: m.see }, { k: 'go wide', dis: !V.sup[m.see] || X[m.see][1] > V.c }) : ''}` : '<p class="mini">카드를 누르면 설명이 나와요.</p>'}`);
    const hand = u.box('내 손패', u.row(V.h.map((c, k) => cd(c, { u: X[c][3].length < 6 ? X[c][3] : '행동', ...(pick ? { t: q.only && !COIN[c] ? null : ['x', k, q.max], on: p.includes(k) } : V.stage === 'act' && V.mine && isA(c) ? { s: { use: c, at: k }, on: m.at === k } : {}) }))) + (m.use && V.stage === 'act' ? `<p><b>${X[m.use][0]}</b>: ${X[m.use][3]}</p>` : ''));
    const doing = pick ? u.btn(q.min ? '정하기' : `${p.length}장 버리고 뽑기`, { do: 'pick', x: p }, { k: 'go wide', dis: p.length < q.min }) : V.mine && V.stage === 'act' ? `<div class="act">${u.btn('행동 카드 쓰기', { do: 'play', c: m.use }, { dis: !m.use })}${u.btn('행동 끝내고 사기', { do: 'skip' }, { k: 'sub' })}</div>` : buy ? u.btn('사지 않고 끝내기', { do: 'end' }, { k: 'sub' }) : '';
    return head + (V.play.length ? u.row(V.play.map(c => cd(c, { k: 'sm', u: '' }))) : '') + (buy || gainL ? sup + doing + hand : hand + doing + sup) + u.ppl(i => `<span class="mini">덱 ${V.D[i][0]} · 버림 ${V.D[i][1]} · 손 ${V.D[i][2]}</span>`, V.q ? [V.q.i] : [V.t]);
  },
});
}
