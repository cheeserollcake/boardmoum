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
/* 카드 그림 16가지 */
const DI = {
  cu: '<circle cx="50" cy="50" r="30" fill="#c77b3a"/><circle cx="50" cy="50" r="22" fill="none" stroke="#8a4a18" stroke-width="3"/><text x="50" y="62" font-size="34" font-weight="900" text-anchor="middle" fill="#5f2f0a">1</text>',
  ag: '<circle cx="50" cy="50" r="32" fill="#cfd6de"/><circle cx="50" cy="50" r="24" fill="none" stroke="#7e8a96" stroke-width="3"/><text x="50" y="62" font-size="34" font-weight="900" text-anchor="middle" fill="#4a5560">2</text>',
  au: '<circle cx="50" cy="50" r="34" fill="#ffcb2e"/><circle cx="50" cy="50" r="26" fill="none" stroke="#b07a00" stroke-width="3"/><text x="50" y="62" font-size="34" font-weight="900" text-anchor="middle" fill="#7a5200">3</text>',
  es: '<path d="M0 78h100v22H0z" fill="#8cbf5a"/><path d="M34 78V54h32v24z" fill="#f3e2bd"/><path d="M28 56l22-18 22 18z" fill="#b5493d"/><path d="M46 78V64h9v14" fill="#7a4d2c"/><circle cx="80" cy="66" r="12" fill="#5d9a3f"/>',
  du: '<path d="M0 78h100v22H0z" fill="#7db052"/><path d="M22 78V44h16v34zM62 78V44h16v34zM36 78V52h28v26z" fill="#d9cdb8"/><path d="M19 46l11-16 11 16zM59 46l11-16 11 16z" fill="#3f6fa3"/><path d="M44 78V64q6-8 12 0v14z" fill="#5d4a35"/>',
  pr: '<path d="M0 80h100v20H0z" fill="#6aa04a"/><path d="M14 80V40h14v40zM72 80V40h14v40zM30 80V28h40v52z" fill="#efe5d2"/><path d="M10 42l11-20 11 20zM68 42l11-20 11 20zM26 30L50 4l24 26z" fill="#8a4fa8"/><path d="M42 80V58q8-12 16 0v22z" fill="#5d4a35"/><path d="M50 4V-4l12 4-12 4" fill="#e2314a"/>',
  ce: '<path d="M0 100V40Q50 0 100 40v60z" fill="#7c6a58"/><path d="M20 100V56q30-26 60 0v44z" fill="#2b211a"/><ellipse cx="38" cy="82" rx="14" ry="16" fill="#a9682f"/><ellipse cx="66" cy="84" rx="13" ry="14" fill="#8a5224"/><path d="M25 78h26M25 86h26M54 80h24M54 88h24" stroke="#4a2a10" stroke-width="3"/>',
  mo: '<path d="M0 66h100v34H0z" fill="#4a9ac9"/><path d="M0 74q12-6 25 0t25 0 25 0 25 0M0 88q12-6 25 0t25 0 25 0 25 0" stroke="#bfe3f7" stroke-width="3" fill="none"/><path d="M24 66V26h10v8h8v-8h16v8h8v-8h10v40z" fill="#b9b0a4"/><path d="M42 66V50h16v16" fill="#5d4a35"/><path d="M42 66l-4 24h24l-4-24z" fill="#a9682f"/>',
  vi: '<path d="M0 78h100v22H0z" fill="#93c25f"/><path d="M12 78V58h22v20zM40 78V52h22v26zM68 78V60h20v18z" fill="#f3e2bd"/><path d="M8 60l15-14 15 14zM36 54l15-16 15 16zM64 62l14-13 14 13z" fill="#c0693a"/><path d="M47 78V66h8v12" fill="#7a4d2c"/>',
  me: '<circle cx="50" cy="30" r="14" fill="#f3c9a3"/><path d="M34 28q2-20 16-20t16 20z" fill="#8a4fa8"/><path d="M24 96q2-48 26-48t26 48z" fill="#b5493d"/><path d="M60 58h24v22H60z" fill="#ffcb2e" stroke="#8a5a00" stroke-width="2.500"/><path d="M40 38q10 12 20 0" fill="#5a3a22"/>',
  wo: '<path d="M10 74h80v8H10zM18 82h8v16h-8zM74 82h8v16h-8z" fill="#a9682f"/><path d="M30 70l28-34 7 6-28 34z" fill="#8a5a2a"/><path d="M50 26l22 18-8 9-22-18z" fill="#8f99a3"/><path d="M66 72h18v-8H66z" fill="#d9b35a"/>',
  sm: '<path d="M22 50h44q18 0 22-12v22q-14 6-24 6l4 16H32l4-16q-14-2-14-16z" fill="#5a616b"/><path d="M24 88h48v10H24z" fill="#3c4148"/><path d="M58 8l22 12-6 10-22-12z" fill="#8f99a3"/><path d="M56 24L38 48" stroke="#8a5a2a" stroke-width="6"/><path d="M34 40l-8-8M44 38l-2-12M30 48l-12-2" stroke="#ffb03a" stroke-width="3"/>',
  re: '<path d="M26 96V48h48v48z" fill="#e6d3ab"/><path d="M20 50l30-24 30 24z" fill="#9aa0a8"/><path d="M12 96V20M88 96V20M12 40h76M12 66h76" stroke="#a9682f" stroke-width="5"/><path d="M42 96V74h16v22" fill="#7a4d2c"/>',
  mi: '<path d="M50 12l30 10v28q-4 26-30 38Q24 76 20 50V22z" fill="#c0392b" stroke="#5a1510" stroke-width="3"/><path d="M50 24v52M30 42h40" stroke="#f3e2bd" stroke-width="8"/><path d="M10 90L36 64M90 90L64 64" stroke="#8f99a3" stroke-width="6" stroke-linecap="round"/>',
  ma: '<path d="M14 40h72v8H14zM18 48h6v48h-6zM76 48h6v48h-6z" fill="#a9682f"/><path d="M10 42l10-22h60l10 22q-6 10-13 0-7 10-14 0-6 10-13 0-7 10-13 0-7 10-14 0-7 10-13 0z" fill="#e0563f"/><path d="M26 20l-3 22M43 20l-1 22M58 20l1 22M74 20l4 22" stroke="#fff" stroke-width="7"/><path d="M26 72h48v12H26z" fill="#8a5224"/><circle cx="36" cy="68" r="7" fill="#e2314a"/><circle cx="50" cy="67" r="7" fill="#f5a524"/><circle cx="64" cy="68" r="7" fill="#6aa04a"/>',
  mn: '<path d="M0 100L30 34l18 20L66 24l34 76z" fill="#7c7168"/><path d="M34 100V70q16-20 32 0v30z" fill="#241a14"/><path d="M34 70q16-20 32 0" stroke="#a9682f" stroke-width="6" fill="none"/><path d="M42 92h18l-3 8H45z" fill="#a9682f"/><circle cx="51" cy="90" r="6" fill="#ffcb2e"/>' };
const DT = { y: ['#c99a1e', '#fff2c4', '재물'], g: ['#3f8a45', '#e0f0d2', '승점'], b: ['#8a8175', '#f4efe4', '행동'] };
const dc = (c, o = {}) => { const b = o.s || o.t, T = b ? 'button' : 'span', [a, bg, ty] = DT[X[c][2]]; return `<${T} class="dm-c ${o.k || ''} ${o.on ? 'on' : ''}" style="--a:${a};--g:${bg}" ${o.s ? `data-s="${K.J(o.s)}"` : o.t ? `data-t="${K.J(o.t)}"` : 'role="img"'} ${b ? `aria-pressed="${!!o.on}"` : ''} aria-label="${X[c][0]}"><strong>${X[c][0]}</strong><svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="100" height="100" fill="${X[c][2] === 'y' ? '#6b4a2a' : '#cfe6f3'}"/>${DI[c]}</svg><i>${X[c][1]}</i><u>${ty}</u></${T}>`; };
document.body.classList.add('b-dominion');
kit({
  lib: { X, COIN, isA, can, VP },
  key: 'dominion', ring: true, title: '도미니언', min: 2, max: 4, logs: 4,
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
  view: (G, i) => ({ vp: G.stage === 'over' ? G.D.map(vp) : null, h: G.D[i].h, D: G.D.map(d => [d.deck.length, d.dis.length, d.h.length, d.dis.at(-1) || '']), sup: G.sup, a: G.act, b: G.buy, c: G.coin, play: G.D[G.t].play, q: G.stage === 'ask' ? { ...G.Q[0], L: G.Q[0].L || [] } : null, end: G.stage === 'over' ? G.D.map(d => { const n = {}; [...d.deck, ...d.dis, ...d.h, ...d.play].forEach(c => n[c] = (n[c] || 0) + 1); return n; }) : null }),
  html(V, u) {
    const m = u.m, q = V.q && V.q.i === V.me ? V.q : null, pick = q && q.k !== 'gain', p = m.x || [], gainL = q?.k === 'gain' ? q.L : null, buy = V.stage === 'buy' && V.mine, S = c => V.sup[c];
    const seat = (i, me) => { const [a, b, h, top] = V.D[i]; return [V.end ? `<em>${V.vp[i]}점</em>` : `<small>손패 ${h}장</small>`, V.end ? `<div class="dm-dk">${ORDER.filter(c => V.end[i][c]).map(c => `<span>${dc(c, { k: 'xs' })}<b>${V.end[i][c]}</b></span>`).join('')}</div>` : `<div class="dm-w"><div><span class="dm-c back sm"></span><small>덱 ${a}</small></div><div>${top ? dc(top, { k: 'xs' }) : '<span class="dm-e"></span>'}<small>버림 ${b}</small></div></div>`]; };
    if (V.end) return u.table({ k: 'dm', seat, mid: '', now: [] });
    const col = (L, k) => `<div class="dm-s ${k}">${L.map(c => { const ok = S(c) && (gainL ? gainL.includes(c) : buy && V.b && X[c][1] <= V.c), on = m.see === c; return `<button class="dm-p ${ok ? 'ok' : S(c) ? '' : 'none'} ${on ? 'on' : ''}" data-s="${K.J({ see: on ? null : c })}" aria-pressed="${on}" aria-label="${X[c][0]} ${X[c][1]}원, ${S(c)}장 남음">${dc(c)}<b>${S(c)}</b></button>`; }).join('')}</div>`;
    const info = m.see ? `<div class="dm-i">${dc(m.see, { k: 'big' })}<div><b>${X[m.see][0]}</b> · ${X[m.see][1]}원<p>${X[m.see][3]}</p>${gainL ? u.btn('이 카드 얻기', { do: 'gain', c: m.see }, { dis: !gainL.includes(m.see) }) : buy ? u.btn(X[m.see][1] > V.c ? '돈이 모자라요' : '이 카드 사기', { do: 'buy', c: m.see }, { dis: !S(m.see) || X[m.see][1] > V.c }) : ''}</div></div>` : '';
    const mid = `<div class="dm-m">${col(['pr', 'du', 'es', 'au', 'ag', 'cu'], 'b')}${col(KD, 'k')}</div>` + (V.play.length ? `<div class="dm-y"><small>이번에 쓴 카드</small><div>${V.play.map(c => dc(c, { k: 'xs' })).join('')}</div></div>` : '') + u.msg(V.q ? q ? '골라 주세요' : `${u.nm(V.q.i)} 님이 고르고 있어요` : u.mineT(), q ? q.t : `<span class="dm-n">행동 <b>${V.a}</b></span><span class="dm-n">구매 <b>${V.b}</b></span><span class="dm-n gold">돈 <b>${V.c}</b></span>`);
    const hand = `<div class="dm-h">${V.h.map((c, k) => { const o = pick ? { t: q.only && !COIN[c] ? null : ['x', k, q.max], on: p.includes(k) } : V.stage === 'act' && V.mine && isA(c) ? { s: { use: m.at === k ? null : c, at: m.at === k ? null : k }, on: m.at === k } : {}; return dc(c, o); }).join('') || '<p>손패가 없어요. 돈은 모두 냈어요.</p>'}</div>`;
    const doing = pick ? u.btn(q.min ? '정하기' : `${p.length}장 버리고 뽑기`, { do: 'pick', x: p }, { k: 'go wide', dis: p.length < q.min }) : V.mine && V.stage === 'act' ? (m.use ? `<p><b>${X[m.use][0]}</b>: ${X[m.use][3]}</p>` : '<p>쓸 행동 카드를 골라요.</p>') + `<div class="act">${u.btn('행동 카드 쓰기', { do: 'play', c: m.use }, { dis: !m.use })}${u.btn('행동 끝내고 사기', { do: 'skip' }, { k: 'sub' })}</div>` : buy ? '<p>탁자의 반짝이는 카드를 누르면 살 수 있어요.</p>' + u.btn('사지 않고 차례 끝내기', { do: 'end' }, { k: 'sub wide' }) : '';
    return u.table({ k: 'dm', seat, mid, act: `<div class="dm-x">${info || hand}</div>` + doing, now: V.q ? [V.q.i] : [V.t] });
  },
});
}
