/* 시타델: 비밀 역할을 고르고 도시 짓기 */
{
const R = [null, ['암살자', '역할 하나를 골라 이번 차례를 쉬게 해요.'], ['도둑', '역할 하나를 골라 그 사람의 금화를 모두 가져와요.'], ['마술사', '손패를 한 사람과 통째로 바꾸거나, 원하는 만큼 새 카드로 바꿔요.'], ['왕', '노란 건물마다 금화 1개. 다음에 역할을 가장 먼저 골라요.'], ['주교', '파란 건물마다 금화 1개. 장군이 내 건물을 부술 수 없어요.'], ['상인', '초록 건물마다 금화 1개, 그리고 금화 1개를 더 받아요.'], ['건축가', '카드 2장을 더 받고, 건물을 3채까지 지어요.'], ['장군', '빨간 건물마다 금화 1개. 금화를 내고 건물 하나를 부술 수 있어요.']];
const T = { y: '귀족', b: '종교', g: '상업', r: '군사', p: '특별' }, INC = { 4: 'y', 5: 'b', 6: 'g', 8: 'r' };
const B = [['저택', 'y', 3, 5], ['성', 'y', 4, 4], ['궁전', 'y', 5, 3], ['사원', 'b', 1, 3], ['교회', 'b', 2, 3], ['수도원', 'b', 3, 3], ['대성당', 'b', 5, 2], ['선술집', 'g', 1, 5], ['시장', 'g', 2, 4], ['교역소', 'g', 2, 3], ['부두', 'g', 3, 3], ['항구', 'g', 4, 3], ['시청', 'g', 5, 2], ['감시탑', 'r', 1, 3], ['감옥', 'r', 2, 3], ['훈련장', 'r', 3, 3], ['요새', 'r', 5, 2], ['아성', 'p', 3, 1, '장군이 부술 수 없어요'], ['천문대', 'p', 5, 1, '카드를 3장 보고 골라요'], ['도서관', 'p', 6, 1, '뽑은 카드를 모두 가져요'], ['만리장성', 'p', 6, 1, '내 다른 건물을 부수려면 금화가 1개 더 들어요'], ['대학', 'p', 6, 1, '점수는 8점이에요'], ['용의 문', 'p', 6, 1, '점수는 8점이에요']];
const cost = b => B[b][2], has = (d, n) => d.city.some(b => B[b][0] === n), val = b => ['대학', '용의 문'].includes(B[b][0]) ? 8 : cost(b), draw = (G, n) => { const o = []; while (n-- > 0) { if (!G.deck.length) { G.deck = shuffle(G.junk); G.junk = []; } if (!G.deck.length) break; o.push(G.deck.pop()); } return o; };
function draft(G) { const N = G.N, up = N === 4 ? 2 : N === 5 ? 1 : 0; let c; do c = shuffle(K.range(1, 8)); while (c.slice(1, 1 + up).includes(4)); G.down = c[0]; G.up = c.slice(1, 1 + up); G.pool = c.slice(1 + up).sort(); G.D.forEach(d => { d.r = 0; d.show = false; }); G.t = G.crown; G.kill = G.rob = 0; G.no = 0; G.stage = 'pick'; }
function call(G) {
  for (G.no++; G.no <= 8; G.no++) { const i = G.D.findIndex(d => d.r === G.no); if (i < 0) continue; const d = G.D[i]; if (G.kill === G.no) { K.say(G, `${R[G.no][0]}은(는) 암살당해 쉬어요.`.replace('은(는)', (R[G.no][0].at(-1).charCodeAt(0) - 44032) % 28 ? '은' : '는')); continue; }
    G.t = i; d.show = true; if (G.no === 4) G.crown = i; if (G.rob === G.no) { const j = G.D.findIndex(x => x.r === 2); G.D[j].c += d.c; K.say(G, `도둑 ${K.nm(G, j)} 님이 ${K.nm(G, i)} 님의 금화 ${d.c}개를 가져갔어요.`); d.c = 0; } G.inc = false; G.built = 0; G.used = false; G.tax = false; G.stage = 'turn'; K.say(G, `${R[G.no][0]} ${K.nm(G, i)} 님 차례!`); return; }
  const k = G.D.findIndex(d => d.r === 4); if (k >= 0 && G.kill === 4) G.crown = k; if (G.first >= 0) { G.D.forEach((d, i) => { const s = K.sum(d.city.map(val)), five = new Set(d.city.map(b => B[b][1])).size === 5 ? 3 : 0, full = i === G.first ? 4 : d.city.length >= G.cfg.size ? 2 : 0; d.pt = [s, five, full]; }); return K.finish(G, G.D.map(d => K.sum(d.pt)), { tie: G.D.map(d => d.c) }); } G.rd++; draft(G);
}
const raze = (G, i, j, k) => { const d = G.D[j], b = d?.city[k]; if (b == null || B[b][0] === '아성' || d.city.length >= G.cfg.size || d.r === 5 && G.kill !== 5) return -1; const c = cost(b) - 1 + (has(d, '만리장성') && B[b][0] !== '만리장성' ? 1 : 0); return c <= G.D[i].c ? c : -1; };
kit({
  lib: { B: B, INC, cost, raze, has, val },
  key: 'citadels', title: '시타델', min: 4, max: 7, logs: 4,
  rules: ['라운드마다 왕관을 가진 사람부터 몰래 역할을 하나씩 골라요.', '역할 번호 순서(암살자 1 → 장군 8)대로 차례를 해요. 누가 어떤 역할인지는 차례가 되어야 밝혀져요.', '차례가 되면 금화 2개를 받거나, 카드 2장을 보고 1장을 가져요. 그다음 건물을 한 채 지을 수 있어요.', '건물은 적힌 값만큼 금화를 내고 지어요. 같은 건물은 두 번 지을 수 없어요.', '역할마다 특별한 능력을 한 번 쓸 수 있어요.', '누군가 정한 수만큼 건물을 지으면 그 라운드까지만 하고 끝나요.', '점수는 건물값의 합이에요. 5가지 색을 모두 지으면 +3점, 가장 먼저 완성하면 +4점, 나중에 완성하면 +2점이에요.', ...R.slice(1).map((r, i) => `${i + 1} ${r[0]}: ${r[1]}`)],
  options: [{ key: 'size', label: '도시 크기', values: [[5, '5채 (짧게)'], [7, '7채'], [8, '8채']], def: 7 }],
  setup(G) { G.deck = shuffle(B.flatMap((b, i) => Array(b[3]).fill(i))); G.junk = []; G.D.forEach(d => { d.c = 2; d.h = G.deck.splice(0, 4); d.city = []; }); G.crown = K.R(G.N); G.first = -1; draft(G); },
  todo: G => [G.t],
  moves(G, i) {
    const d = G.D[i]; if (G.stage === 'pick') return G.pool.map(r => ({ do: 'pick', r })); if (G.stage === 'cards') return G.see.map((_, k) => ({ do: 'keep', k })); if (!G.inc) return [{ do: 'gold' }, { do: 'cards' }]; const m = [], ab = !G.used;
    if (INC[d.r] && !G.tax) return [{ do: 'tax' }]; if (d.r === 1 && ab) m.push({ do: 'kill', r: 2 + K.R(7) }); if (d.r === 2 && ab) { const r = 3 + K.R(6); if (r !== G.kill) m.push({ do: 'rob', r }); } if (d.r === 3 && ab) m.push({ do: 'swap', j: (i + 1) % G.N }, { do: 'redo', x: [0] }); if (d.r === 8 && ab) G.D.forEach((e, j) => e.city.forEach((_, k) => j !== i && raze(G, i, j, k) >= 0 && m.push({ do: 'raze', j, k })));
    const b = d.h.flatMap((x, k) => cost(x) <= d.c && !d.city.includes(x) ? [{ do: 'build', k }] : []); if (b.length && G.built < (d.r === 7 ? 3 : 1)) return [...b, ...m]; return [...m, { do: 'end' }];
  },
  act(G, i, a) {
    const d = G.D[i], nm = K.nm(G, i);
    if (G.stage === 'pick') { if (a.do !== 'pick' || !G.pool.includes(a.r)) return false; d.r = a.r; G.pool = G.pool.filter(r => r !== a.r); G.t = (i + 1) % G.N; if (G.t === G.crown) call(G); else if (G.N === 7 && (G.t + 1) % G.N === G.crown) G.pool = [...G.pool, G.down].sort(); return true; }
    if (G.stage === 'cards') { if (a.do !== 'keep' || G.see[a.k] == null) return false; d.h.push(G.see[a.k]); G.junk.push(...G.see.filter((_, k) => k !== a.k)); G.see = null; G.stage = 'turn'; return true; }
    const arch = () => { G.inc = true; if (d.r === 7) d.h.push(...draw(G, 2)); };
    if (!G.inc) { if (a.do === 'gold') { d.c += 2; K.say(G, `${nm} 님이 금화 2개를 받았어요.`); arch(); return true; } if (a.do === 'cards') { const s = draw(G, has(d, '천문대') ? 3 : 2); K.say(G, `${nm} 님이 카드를 뽑았어요.`); if (has(d, '도서관') || s.length < 2) d.h.push(...s); else { G.see = s; G.stage = 'cards'; } arch(); return true; } }
    if (a.do === 'tax' && INC[d.r] && !G.tax) { G.tax = true; const n = d.city.filter(b => B[b][1] === INC[d.r]).length + (d.r === 6 ? 1 : 0); d.c += n; K.say(G, `${nm} 님이 역할로 금화 ${n}개를 받았어요.`); return true; }
    if (a.do === 'build') { const b = d.h[a.k]; if (b == null) return false; if (!G.inc) return '먼저 금화나 카드를 받아요.'; if (G.built >= (d.r === 7 ? 3 : 1)) return '더 지을 수 없어요.'; if (cost(b) > d.c) return '금화가 모자라요.'; if (d.city.includes(b)) return '이미 지은 건물이에요.'; d.c -= cost(b); d.h.splice(a.k, 1); d.city.push(b); G.built++; K.say(G, `${nm} 님이 ${B[b][0]}을(를) 지었어요.`.replace('을(를)', (B[b][0].at(-1).charCodeAt(0) - 44032) % 28 ? '을' : '를')); if (d.city.length >= G.cfg.size && G.first < 0) { G.first = i; K.say(G, `${nm} 님이 도시를 완성했어요! 이번 라운드까지만 해요.`); } return true; }
    if (!G.used) {
      if (a.do === 'kill' && d.r === 1 && a.r > 1 && a.r <= 8) { G.kill = a.r; G.used = true; K.say(G, `암살자가 ${R[a.r][0]} 역할을 골랐어요!`); return true; }
      if (a.do === 'rob' && d.r === 2 && a.r > 2 && a.r <= 8 && a.r !== G.kill) { G.rob = a.r; G.used = true; K.say(G, `도둑이 ${R[a.r][0]} 역할을 노려요!`); return true; }
      if (a.do === 'swap' && d.r === 3 && a.j !== i && G.D[a.j]) { [d.h, G.D[a.j].h] = [G.D[a.j].h, d.h]; G.used = true; K.say(G, `마술사가 ${K.nm(G, a.j)} 님과 손패를 바꿨어요!`); return true; }
      if (a.do === 'redo' && d.r === 3) { const x = (a.x || []).filter(k => d.h[k] != null); if (!x.length) return false; G.junk.push(...x.map(k => d.h[k])); d.h = [...d.h.filter((_, k) => !x.includes(k)), ...draw(G, x.length)]; G.used = true; K.say(G, `마술사가 카드 ${x.length}장을 새로 바꿨어요.`); return true; }
      if (a.do === 'raze' && d.r === 8) { const c = raze(G, i, a.j, a.k); if (c < 0) return '부술 수 없어요.'; d.c -= c; const b = G.D[a.j].city.splice(a.k, 1)[0]; G.junk.push(b); G.used = true; K.say(G, `장군이 ${K.nm(G, a.j)} 님의 ${B[b][0]}을(를) 부쉈어요!`.replace('을(를)', (B[b][0].at(-1).charCodeAt(0) - 44032) % 28 ? '을' : '를')); return true; }
    }
    if (a.do === 'end' && G.inc) { call(G); return true; }
  },
  score: G => ({ label: `도시 ${G.cfg.size}채`, each: G.players.map((p, i) => [p.name, G.D[i].city.length + '채']) }),
  view: (G, i) => ({ r: G.D[i].r, h: G.D[i].h, D: G.D.map(d => [d.c, d.h.length, d.city, d.show || G.stage === 'over' ? d.r : 0, d.pt]), crown: G.crown, up: G.up, pool: G.stage === 'pick' && G.t === i ? G.pool : null, see: G.stage === 'cards' && G.t === i ? G.see : null, no: G.no, kill: G.kill, rob: G.rob, inc: G.inc, built: G.built, used: G.used, tax: G.tax, rz: G.stage === 'turn' && G.t === i && G.D[i].r === 8 && !G.used ? G.D.flatMap((d, j) => j === i ? [] : d.city.flatMap((_, k) => { const c = raze(G, i, j, k); return c < 0 ? [] : [[j, k, c]]; })) : [] }),
  html(V, u) {
    const m = u.m, bd = (b, o = {}) => u.c(B[b][0], { c: B[b][1], u: B[b][2] + '원', ...o, k: 'w ' + (o.k || '') }), me = V.D[V.me];
    const ppl = u.ppl(i => { const [c, h, city, r, pt] = V.D[i]; return `<span class="mini">${i === V.crown ? '왕관 · ' : ''}금화 ${c} · 손 ${h}장${r ? ` · ${R[r][0]}` : ''}${pt ? ` · 건물 ${pt[0]} + 보너스 ${pt[1] + pt[2]}` : ''}</span>${u.row(city.map((b, k) => { const z = V.rz.find(x => x[0] === i && x[1] === k); return bd(b, { k: 'sm', u: B[b][2], s: z ? { j: i, k, c: z[2] } : null, on: m.j === i && m.k === k }); }))}`; }, V.over ? [] : [V.t]);
    if (V.over) return ppl; const hand = u.box('내 손패', V.h.length ? u.row(V.h.map((b, k) => bd(b, { s: V.mine && V.stage === 'turn' ? m.redo ? null : { b: k } : null, t: V.mine && m.redo ? ['x', k] : null, on: m.redo ? (m.x || []).includes(k) : m.b === k }))) + (m.b != null && B[V.h[m.b]]?.[4] ? `<p class="mini">${B[V.h[m.b]][0]}: ${B[V.h[m.b]][4]}</p>` : '') : '<p>카드가 없어요.</p>');
    const my = V.r ? `<p>내 역할: <b>${V.r} ${R[V.r][0]}</b> <span class="mini">${R[V.r][1]}</span></p>` : '';
    if (V.stage === 'pick') return `<h2>${V.pool ? '역할을 몰래 골라요' : `${u.nm(V.t)} 님이 역할을 고르고 있어요`}</h2>${V.up.length ? `<p>이번에 빠진 역할: ${V.up.map(r => R[r][0]).join(', ')}</p>` : ''}${V.pool ? `<div class="rolelist">${V.pool.map(r => `<button class="pill" data-a="${K.J({ do: 'pick', r })}"><b>${r} ${R[r][0]}</b><br><small>${R[r][1]}</small></button>`).join('')}</div>` : my}${hand}${ppl}`;
    if (V.see) return `<h2>한 장을 가져요</h2>${u.row(V.see.map((b, k) => bd(b, { a: { do: 'keep', k }, k: 'big' })), 'mid')}${hand}`;
    let x = `<h2>${V.mine ? `${R[V.r][0]} 차례, 나예요` : `${R[V.no][0]}: ${u.nm(V.t)} 님 차례예요`}</h2>`;
    if (V.mine) {
      x += `<p>금화 <b>${me[0]}개</b> <span class="mini">${R[V.r][1]}</span></p>`; if (!V.inc) x += `<div class="act">${u.btn('금화 2개 받기', { do: 'gold' })}${u.btn('카드 뽑기', { do: 'cards' }, { k: '' })}</div>`;
      const roles = (a, from) => `<p>${a === 'kill' ? '쉬게 할' : '금화를 가져올'} 역할을 골라요.</p>${u.row(K.range(from, 8).filter(r => r !== V.kill && !V.up.includes(r)).map(r => u.sel(`${r} ${R[r][0]}`, 0, false, { a: { do: a, r } })))}`;
      if (INC[V.r] && !V.tax) x += u.btn(`${T[INC[V.r]]} 건물 금화 받기`, { do: 'tax' }, { k: 'sub' }); if (!V.used) { if (V.r === 1) x += roles('kill', 2); if (V.r === 2) x += roles('rob', 3); if (V.r === 3) x += `<p>손패를 바꿀 사람을 고르거나, 내 카드를 새로 바꿔요.</p>${u.row([...V.P.map((_, j) => j === V.me ? '' : u.sel(`${u.nm(j)} (${V.D[j][1]}장)`, 0, false, { a: { do: 'swap', j } })), u.sel('카드 골라 바꾸기', { redo: !m.redo, b: null }, m.redo)])}${m.redo ? u.btn('고른 카드 바꾸기', { do: 'redo', x: m.x || [] }, { k: 'sub', dis: !(m.x || []).length }) : ''}`; if (V.r === 8) x += V.rz.length ? `<p>부술 건물을 아래에서 눌러요.</p>${m.j != null ? u.btn(`금화 ${m.c}개로 부수기`, { do: 'raze', j: m.j, k: m.k }, { k: 'sub' }) : ''}` : ''; }
      const lim = V.r === 7 ? 3 : 1; x += hand + `<div class="act">${u.btn(`건물 짓기 (${V.built}/${lim})`, { do: 'build', k: m.b }, { dis: m.b == null || !V.inc || V.built >= lim || B[V.h[m.b]]?.[2] > me[0] })}${u.btn('차례 끝내기', { do: 'end' }, { k: 'sub', dis: !V.inc })}</div>`;
    } else x += my + hand;
    return x + ppl;
  },
});
}
