/* 부엉이의 3가지 비밀: 세 힌트로 술래에게 비밀 단어를 알려 주기. 색 주사위와 부엉이 말판 */
{
const team = (G, i) => i % G.T, mem = (G, k) => G.players.map((_, i) => i).filter(i => team(G, i) === k), tn = (G, k) => mem(G, k).map(i => K.nm(G, i)).join('·');
const COL = [['노랑', '#f5df1e'], ['분홍', '#f78fc4'], ['청록', '#3fd6c0']], TC = [['주황', '#f0762b'], ['보라', '#9a4fc0'], ['빨강', '#e23a45'], ['하늘', '#58b4ea']];
const bagOf = (G, k) => { if (!G.bag[k]?.length) G.bag[k] = shuffle(WORDS[G.cfg.die ? k + 1 : 1] || WORDS[1]); return G.bag[k].pop(); };
function deal(G) {
  const k = (G.rd - 1) % G.T, L = mem(G, k), r = Math.floor((G.rd - 1) / G.T); G.k = k; G.wr = L[r % L.length]; G.gs = L[(r + 1) % L.length]; G.sc = K.times(G.T, x => { const M = mem(G, x); return x === k ? G.wr : M[r % M.length]; });
  G.card = [0, 1, 2].map(c => bagOf(G, c)); G.H = K.times(G.T, () => null); G.yn = null; G.g = ''; G.w = ''; G.die = -1; G.stage = 'roll'; if (!G.cfg.die) pick(G, 0);
}
const pick = (G, c) => { G.die = c; G.w = G.card[c]; G.stage = 'write'; };
function end(G, ok) {
  const c = G.H[G.k].map(normText); G.hit = G.H.map((h, x) => x === G.k ? 0 : new Set(h.map(normText).filter(t => c.includes(t))).size); const stolen = c.filter(t => G.H.some((h, x) => x !== G.k && h.some(y => normText(y) === t))).length;
  G.was = [...G.S]; G.got = G.H.map((_, x) => x === G.k ? ok ? 2 + 3 - stolen : 0 : G.hit[x] + (ok ? 0 : 2)); G.got.forEach((n, x) => G.S[x] = Math.min(G.cfg.goal, G.S[x] + n)); G.ok = ok; if (ok) G.W[G.k]++; G.stage = 'end';
}
const jury = G => G.players.map((_, i) => i).filter(i => i !== G.gs), tally = G => { if (!VOTE.left(G.yn, jury(G)).length) end(G, VOTE.won(G.yn, jury(G))); };

/* 그림: 부엉이. m: open 뜬 눈, shut 감은 눈, side 곁눈 */
const owl = (c, m = 'open', t = '') => { const ln = 'fill="none" stroke="#20251f" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"', eye = x => m === 'shut' ? `<path d="M${x - 11} 50q11 11 22 0" ${ln}/>` : `<circle cx="${x}" cy="50" r="13" fill="#fff" stroke="#20251f" stroke-width="4"/><circle cx="${x + (m === 'side' ? 5 : 0)}" cy="51" r="7.500" fill="#20251f"/><circle cx="${x + (m === 'side' ? 7 : 2.500)}" cy="48" r="2.300" fill="#fff"/>`;
  return `<svg class="ow-b" viewBox="0 0 110 124" ${t ? `role="img" aria-label="${t}"` : 'aria-hidden="true"'}><path d="M17 12Q34 27 55 26Q76 27 93 12Q97 34 97 66Q99 119 55 119Q11 119 13 66Q13 34 17 12Z" fill="${c}" stroke="#20251f" stroke-width="4.500" stroke-linejoin="round"/><path d="M34 82q5 6 10 0M50 82q5 6 10 0M66 82q5 6 10 0M42 96q5 6 10 0M58 96q5 6 10 0" ${ln}/><path d="M15 66q-6 27 11 40M95 66q6 27-11 40" ${ln}/>${eye(37)}${eye(73)}<path d="M55 55l-7 9 7 10 7-10z" fill="#ffc83a" stroke="#20251f" stroke-width="3.500" stroke-linejoin="round"/></svg>`; };
const token = c => `<svg class="ow-k" viewBox="0 0 40 46" aria-hidden="true"><path d="M4 3Q13 10 20 9Q27 10 36 3Q35 16 34 24Q33 34 36 43H4Q7 34 6 24Q5 16 4 3Z" fill="${c}"/><path d="M36 3Q35 16 34 24Q33 34 36 43H27Q29 24 27 8Q32 6 36 3Z" fill="#000" opacity=".18"/><circle cx="14" cy="19" r="4.200" fill="#fff"/><circle cx="26" cy="19" r="4.200" fill="#fff"/><circle cx="14" cy="19" r="2" fill="#222"/><circle cx="26" cy="19" r="2" fill="#222"/></svg>`;
document.body.classList.add('owl');
kit({
  lib: { team },
  key: 'owlsecret', title: '부엉이의 3가지 비밀', min: 4, max: 8,
  rules: ['둘씩 팀이 돼요. (홀수면 한 팀은 세 명이에요.) 팀마다 부엉이 말을 하나씩 출발 칸에 놓아요.', '술래 팀에서 한 명은 술래, 한 명은 도우미예요. 술래가 눈을 감은 동안 도우미가 카드를 펼치고 색 주사위를 굴려요. 주사위와 같은 색 칸의 단어가 비밀 단어예요. 술래만 볼 수 없어요.', '도우미는 술래가 비밀 단어를 떠올릴 힌트 단어 3개를 써요. 너무 뻔하면 들켜요!', '다른 팀은 도우미가 쓸 만한 힌트 3개를 짐작해서 써요.', '술래가 힌트를 보고 비밀 단어를 말해요.', '맞히면 술래 팀은 2점, 다른 팀이 짐작하지 못한 힌트마다 1점을 더 얻고 카드를 가져와요. 다른 팀은 짐작이 맞은 힌트마다 1점이에요.', '못 맞히면 술래 팀은 점수가 없고, 다른 팀은 2점과 짐작이 맞은 힌트마다 1점을 얻어요.', '얻은 점수만큼 부엉이 말이 앞으로 가요. 마지막 칸에 먼저 도착한 팀이 이겨요.', VOTE.RULE + ' 술래를 뺀 모두가 투표해요.'],
  options: [{ key: 'die', label: '비밀 단어', values: [[1, '색 주사위로'], [0, '늘 노란 칸 (쉬움)']], def: 1 }, { key: 'goal', label: '마지막 칸', values: [[10, '10칸'], [15, '15칸'], [20, '20칸']], def: 15 }],
  setup(G) { G.T = Math.min(4, G.N >> 1); G.S = Array(G.T).fill(0); G.W = Array(G.T).fill(0); G.bag = []; deal(G); },
  next(G) { const m = Math.max(...G.S); if (m >= G.cfg.goal) { const w = G.S.map((s, k) => k).filter(k => G.S[k] === m), b = Math.max(...w.map(k => G.W[k])); K.win(G, w.filter(k => G.W[k] === b).map(k => tn(G, k)).join(', ') + ' 팀 승리!'); return; } G.rd++; deal(G); },
  todo: G => G.stage === 'roll' ? [G.wr] : G.stage === 'write' ? G.sc.filter((_, x) => !G.H[x]) : G.stage === 'guess' ? [G.gs] : VOTE.left(G.yn, jury(G)),
  moves: G => G.stage === 'roll' ? [{ do: 'roll' }] : G.stage === 'write' ? [{ do: 'write', t0: '가' + K.R(4), t1: '나' + K.R(4), t2: '다' + K.R(4) }] : G.stage === 'guess' ? [{ do: 'guess', t: K.R(2) ? answersOf(G.w)[0] : '엉뚱' }] : [{ do: 'judge', y: !!K.R(2) }],
  pass(G, i) { if (G.stage !== 'judge') return false; G.yn[i] = null; tally(G); return true; },
  act(G, i, a) {
    if (G.stage === 'roll' && a.do === 'roll') { pick(G, K.R(3)); return true; }
    if (G.stage === 'write' && a.do === 'write') { const h = [a.t0, a.t1, a.t2].map(t => cut(t, 12)), A = answersOf(G.w).map(normText); if (h.some(t => !normText(t))) return '힌트 단어 3개를 모두 써 주세요.'; if (new Set(h.map(normText)).size < 3) return '서로 다른 단어를 써 주세요.'; if (h.some(t => A.some(w => normText(t).includes(w)))) return '비밀 단어는 쓸 수 없어요.'; G.H[team(G, i)] = h; if (G.H.every(Boolean)) G.stage = 'guess'; return true; }
    if (G.stage === 'guess' && a.do === 'guess') { const t = cut(a.t, 14); if (!normText(t)) return '답을 써 주세요.'; G.g = t; if (answersOf(G.w).map(normText).includes(normText(t))) end(G, true); else { G.stage = 'judge'; G.yn = {}; } return true; }
    if (G.stage === 'judge' && a.do === 'judge') { G.yn[i] = !!a.y; tally(G); return true; }
  },
  score: G => ({ label: `${G.cfg.goal}칸 먼저`, each: G.S.map((s, k) => [tn(G, k), s]) }),
  view(G, i) {
    const blind = i === G.gs && G.stage !== 'end' && G.stage !== 'over';
    return { w: blind ? '' : G.w && answersOf(G.w)[0], card: blind ? null : G.card.map(x => answersOf(x)[0]), die: G.die, wr: G.wr, gs: G.gs, k2: G.k, tm: team(G, i), T: K.times(G.T, k => mem(G, k)), did: G.H.map(Boolean), sc: G.sc, H: G.stage === 'end' ? G.H : G.stage === 'guess' || G.stage === 'judge' ? G.H.map((h, x) => x === G.k ? h : null) : null, g: G.g, ok: G.ok, got: G.got, S: G.S, was: G.stage === 'end' ? G.was : G.S, W: G.W, goal: G.cfg.goal, yv: G.stage === 'judge' ? [i in G.yn, `${Object.keys(G.yn).length}/${jury(G).length}명`] : null, vt: G.stage === 'end' && G.yn ? VOTE.text(G.yn) : '', sim: G.stage === 'write' || G.stage === 'judge', go: Math.max(...G.S) >= G.cfg.goal ? '최종 결과 보기' : '다음 라운드' };
  },
  html(V, u) {
    const tc = k => TC[k][1], tm = i => V.T.findIndex(L => L.includes(i)), st = V.stage, mine = st === 'write' && V.sc[V.tm] === V.me && !V.did[V.tm];
    // 부엉이 말판: 어두운 숲길. 한 줄에 여섯 칸씩 구불구불
    const per = 7, cell = n => { const r = Math.floor(n / per), c = n % per; return [36 + (r % 2 ? per - 1 - c : c) * 64, 40 + r * 62]; }, rows = Math.ceil((V.goal + 1) / per), path = 'M' + K.range(0, V.goal).map(n => cell(n).join(' ')).join('L');
    const deco = K.times(rows * 5, k => { const x = 14 + (k * 97) % 420, y = 12 + (k * 53) % (rows * 62), t = k % 4; return t === 0 ? `<path d="M${x} ${y + 16}l9-17 9 17z" fill="#8fb33a"/>` : t === 1 ? `<circle cx="${x}" cy="${y}" r="2.500" fill="#fff"/><circle cx="${x + 9}" cy="${y + 5}" r="1.600" fill="#fff"/>` : t === 2 ? `<path d="M${x} ${y}q5-7 10 0z" fill="#ffd23a"/><path d="M${x + 5} ${y}v6" stroke="#fff" stroke-width="2"/>` : `<path d="M${x} ${y}q9-8 20 0q-9 7-20 0" fill="#4fb8ae"/>`; }).join('');
    const board = `<div class="ow-map"><svg viewBox="0 0 456 ${rows * 62 + 20}" role="img" aria-label="점수 말판. ${V.T.map((L, k) => `${TC[k][0]} ${V.S[k]}칸`).join(', ')}"><rect width="456" height="${rows * 62 + 20}" rx="16" fill="#4b4f49"/>${deco}<path d="${path}" fill="none" stroke="#33372f" stroke-width="40" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>${K.range(0, V.goal).map(n => { const [x, y] = cell(n); return n && n < V.goal ? `<circle cx="${x}" cy="${y}" r="23" fill="#272b26"/><text x="${x}" y="${y + 6}" fill="#c9dc2e">${n}</text>` : `<circle cx="${x}" cy="${y}" r="27" fill="${n ? '#f78fc4' : '#f5df1e'}"/><text x="${x}" y="${y + 5}" fill="#272b26" class="s">${n ? '도착' : '출발'}</text>`; }).join('')}</svg>${V.T.map((_, k) => { const [x, y] = cell(V.S[k]), [a, b] = cell(V.was[k]), same = V.S.map((s, j) => j).filter(j => V.S[j] === V.S[k]), q = same.indexOf(k) - (same.length - 1) / 2, H = rows * 62 + 20; return `<span class="ow-at" style="left:${((x + q * 15) / 4.56).toFixed(2)}%;top:${((y - 10) / H * 100).toFixed(2)}%;--dx:${((a - x) / 4.56).toFixed(2)};--dy:${((b - y) / 4.56).toFixed(2)}">${token(tc(k))}</span>`; }).join('')}</div>`;
    const teams = `<ul class="ow-tm">${V.T.map((L, k) => `<li class="${k === V.k2 && !V.over ? 'now' : ''}" style="--t:${tc(k)}">${token(tc(k))}<b>${L.map(u.nm).join('·')}</b><span>${V.S[k]}칸${V.W[k] ? ` · 카드 ${V.W[k]}` : ''}</span></li>`).join('')}</ul>`;
    if (V.over) return `<div class="ow">${board}${teams}</div>`;
    const card = V.card ? `<div class="ow-card" role="group" aria-label="비밀 단어 카드">${V.card.map((w, c) => `<b style="--c:${COL[c][1]}" class="${V.die === c ? 'on' : V.die >= 0 ? 'off' : ''}">${u.esc(w)}</b>`).join('')}</div>` : '<div class="ow-card back"><i>?</i></div>', die = `<span class="ow-die ${V.die >= 0 ? 'on' : ''}" style="--c:${V.die >= 0 ? COL[V.die][1] : '#777'}" role="img" aria-label="${V.die >= 0 ? `주사위 ${COL[V.die][0]}` : '아직 굴리지 않은 주사위'}"><i></i></span>`;
    const paper = (k, L, x = '') => `<div class="ow-pp" style="--t:${tc(k)}"><h4>${token(tc(k))}${V.T[k].map(u.nm).join('·')}${x}</h4><ol>${L.map(([t, on]) => `<li class="${on ? 'hit' : ''}"><span>${t}</span></li>`).join('')}</ol></div>`;
    const form = `<form data-f="${K.J({ do: 'write', t0: '$t0', t1: '$t1', t2: '$t2' })}"><div class="ow-pp" style="--t:${tc(V.tm)}"><h4>${token(tc(V.tm))}${V.me === V.wr ? '술래에게 줄 힌트' : '우리 팀의 짐작'}</h4><ol>${[0, 1, 2].map(k => `<li><input id="t${k}" data-in="t${k}" maxlength="12" autocomplete="off" aria-label="${k + 1}번 단어" value="${u.esc(u.m['t' + k] ?? '')}"></li>`).join('')}</ol></div><button class="btn go wide">다 썼어요</button></form>`;
    // 자리: 부엉이의 모습으로 지금 무엇을 하는지 보여 줌
    const role = i => i === V.gs ? '술래' : i === V.wr ? '도우미' : '', face = i => i === V.gs && (st === 'roll' || st === 'write') ? 'shut' : V.sc.includes(i) && st === 'write' && !V.did[tm(i)] ? 'side' : 'open', doing = i => st === 'roll' ? i === V.wr ? '주사위 굴리기' : '' : st === 'write' && V.sc[tm(i)] === i ? V.did[tm(i)] ? '다 썼어요' : '쓰는 중' : st === 'guess' && i === V.gs ? '생각 중' : '';
    const seats = `<div class="ow-st">${V.P.map((_, k) => { const i = ((u.local ? 0 : V.me) + k) % V.P.length; return `<div class="${role(i) ? 'r' : ''}" style="--t:${tc(tm(i))}">${owl(tc(tm(i)), face(i))}<b>${u.nm(i)}</b><small>${[role(i), doing(i)].filter(Boolean).join(' · ') || '&nbsp;'}</small></div>`; }).join('')}</div>`;
    let h = '', x = '';
    if (st === 'roll') { h = V.me === V.gs ? '술래는 눈을 감고 있어요' : V.mine ? '색 주사위를 굴려요' : `${u.nm(V.wr)} 님이 주사위를 굴려요`; x = `<div class="ow-r">${card}${die}</div>` + (V.mine ? u.btn('주사위 굴리기', { do: 'roll' }, { k: 'go wide' }) : `<p>${V.me === V.gs ? '도우미가 비밀 단어를 정하고 있어요.' : '주사위와 같은 색 칸의 단어가 비밀 단어가 돼요.'}</p>`); }
    else if (st === 'write') { h = V.me === V.gs ? '내가 술래예요' : mine ? V.me === V.wr ? '술래에게 힌트 3개를 써요' : `${u.nm(V.wr)} 님이 쓸 힌트를 짐작해요` : V.did[V.tm] ? '우리 팀은 다 썼어요' : `${u.nm(V.sc[V.tm])} 님과 작은 소리로 의논해요`; x = `<div class="ow-r">${card}${die}</div>${mine ? form : V.me === V.gs ? '<p>도우미가 힌트를 쓰고, 다른 팀은 그 힌트를 짐작하고 있어요.</p>' : '<p>모두 다 쓰면 술래가 힌트를 보고 답해요.</p>'}`; }
    else if (st === 'guess') { h = V.mine ? '비밀 단어는 무엇일까요?' : `${u.nm(V.gs)} 님이 맞히고 있어요`; x = `<div class="ow-r">${paper(V.k2, V.H[V.k2].map(t => [u.esc(t)]))}${V.mine ? '' : card}</div>${V.mine ? u.form({ do: 'guess', t: '$t' }, u.input('t', '한 번만 답할 수 있어요'), '정답!') : ''}`; }
    else if (st === 'judge') { h = `"${u.esc(V.g)}"`; x = `<div class="ow-r">${paper(V.k2, V.H[V.k2].map(t => [u.esc(t)]))}${card}</div>${V.mine ? `<p>비밀 단어와 똑같지 않아요. 정답으로 인정할까요? 모두 골라야 하고, 절반이 넘어야 인정돼요.</p><div class="act">${u.btn('인정', { do: 'judge', y: true }, { k: '' })}${u.btn('오답', { do: 'judge', y: false })}</div>` : `<p>${V.yv[0] ? '투표했어요.' : '친구들이 투표하고 있어요.'} (${V.yv[1]}) 모두 고르면 결과가 나와요.</p>`}`; }
    else { const c = V.H[V.k2].map(normText), stolen = t => V.H.some((L, k) => k !== V.k2 && L.some(y => normText(y) === normText(t))); h = V.ok ? '술래가 맞혔어요!' : `"${u.esc(V.g)}", 아쉬워요!`; x = `${V.vt ? `<p>${V.vt}</p>` : ''}<div class="ow-r all">${card}${V.T.map((_, j) => (V.k2 + j) % V.T.length).map(k => paper(k, V.H[k].map(t => [u.esc(t), k === V.k2 ? stolen(t) : c.includes(normText(t))]), ` <em>+${V.got[k]}</em>`)).join('')}</div><p class="mini">동그라미 친 단어는 다른 팀이 똑같이 짐작한 힌트예요.</p>`; }
    return `<div class="ow">${board}${teams}${seats}<section class="ow-do"><h2>${h}</h2>${x}</section></div>`;
  },
});
}
