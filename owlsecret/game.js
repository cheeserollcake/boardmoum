/* 부엉이의 3가지 비밀: 세 낱말 힌트로 짝에게 비밀 낱말 알려 주기 */
{
const team = (G, i) => i % G.T, mem = (G, k) => G.players.map((_, i) => i).filter(i => team(G, i) === k), tn = (G, k) => mem(G, k).map(i => K.nm(G, i)).join('·');
function deal(G) { if (!G.bag.length) G.bag = shuffle(WORDS[G.cfg.level]); G.w = G.bag.pop(); const k = (G.rd - 1) % G.T, L = mem(G, k), r = Math.floor((G.rd - 1) / G.T); G.k = k; G.wr = L[r % L.length]; G.gs = L[(r + 1) % L.length]; G.sc = K.times(G.T, x => { const M = mem(G, x); return x === k ? G.wr : M[r % M.length]; }); G.H = K.times(G.T, () => null); G.yn = null; G.stage = 'write'; }
function end(G, ok) { const c = G.H[G.k].map(normText); G.hit = G.H.map((h, x) => x === G.k ? 0 : new Set(h.map(normText).filter(t => c.includes(t))).size); const stolen = c.filter(t => G.H.some((h, x) => x !== G.k && h.some(y => normText(y) === t))).length; G.got = G.H.map((_, x) => x === G.k ? ok ? 2 + 3 - stolen : 0 : G.hit[x] + (ok ? 0 : 2)); G.got.forEach((n, x) => G.S[x] += n); G.ok = ok; if (ok) G.W[G.k]++; G.stage = 'end'; }
const jury = G => G.players.map((_, i) => i).filter(i => i !== G.gs), tally = G => { if (!VOTE.left(G.yn, jury(G)).length) end(G, VOTE.won(G.yn, jury(G))); };
kit({
  lib: { team },
  key: 'owlsecret', title: '부엉이의 3가지 비밀', min: 4, max: 10,
  rules: ['둘씩 짝을 지어 팀이 돼요. (홀수면 한 팀은 세 명이에요.) 앉은 순서로 번갈아 팀이 정해져요.', '술래 팀에서 한 명은 힌트를 쓰고, 한 명(술래)은 비밀 낱말을 맞혀요. 술래만 비밀 낱말을 못 봐요.', '힌트를 쓰는 사람은 비밀 낱말을 떠올릴 세 낱말을 써요.', '다른 팀은 그 세 낱말이 무엇일지 짐작해서 똑같이 써 봐요.', '술래가 맞히면 술래 팀은 2점과, 다른 팀이 짐작하지 못한 힌트마다 1점을 얻어요. 틀리면 0점이고 다른 팀이 2점씩 얻어요.', VOTE.RULE + ' 술래를 뺀 모두가 투표해요.', '다른 팀은 짐작한 힌트마다 1점을 얻어요. 너무 뻔한 힌트는 들켜요!', '목표 점수에 먼저 도착한 팀이 이겨요.'],
  options: [LEVEL_OPT, { key: 'goal', label: '목표 점수', values: [[10, '10점'], [15, '15점'], [20, '20점']], def: 15 }],
  setup(G) { G.T = G.N >> 1; G.S = Array(G.T).fill(0); G.W = Array(G.T).fill(0); G.bag = []; deal(G); },
  next(G) { const m = Math.max(...G.S); if (m >= G.cfg.goal) { const w = G.S.map((s, k) => k).filter(k => G.S[k] === m), b = Math.max(...w.map(k => G.W[k])); K.win(G, w.filter(k => G.W[k] === b).map(k => tn(G, k)).join(', ') + ' 팀 승리!'); return; } G.rd++; deal(G); },
  todo: G => G.stage === 'write' ? G.sc.filter((_, x) => !G.H[x]) : G.stage === 'guess' ? [G.gs] : VOTE.left(G.yn, jury(G)),
  moves: G => G.stage === 'write' ? [{ do: 'write', t0: '가' + K.R(4), t1: '나' + K.R(4), t2: '다' + K.R(4) }] : G.stage === 'guess' ? [{ do: 'guess', t: K.R(2) ? G.w : '엉뚱' }] : [{ do: 'judge', y: !!K.R(2) }],
  pass(G, i) { if (G.stage !== 'judge') return false; G.yn[i] = null; tally(G); return true; },
  act(G, i, a) {
    if (G.stage === 'write' && a.do === 'write') { const h = [a.t0, a.t1, a.t2].map(t => cut(t, 12)), A = answersOf(G.w).map(normText); if (h.some(t => !normText(t))) return '세 낱말을 모두 써 주세요.'; if (new Set(h.map(normText)).size < 3) return '서로 다른 낱말을 써 주세요.'; if (h.some(t => A.some(w => normText(t).includes(w)))) return '비밀 낱말은 쓸 수 없어요.'; G.H[team(G, i)] = h; if (G.H.every(Boolean)) G.stage = 'guess'; return true; }
    if (G.stage === 'guess' && a.do === 'guess') { const t = cut(a.t, 14); if (!normText(t)) return '답을 써 주세요.'; G.g = t; if (answersOf(G.w).map(normText).includes(normText(t))) end(G, true); else { G.stage = 'judge'; G.yn = {}; } return true; }
    if (G.stage === 'judge' && a.do === 'judge') { G.yn[i] = !!a.y; tally(G); return true; }
  },
  score: G => ({ label: `${G.cfg.goal}점 먼저`, each: G.S.map((s, k) => [tn(G, k), s]) }),
  view: (G, i) => ({ w: i === G.gs && G.stage !== 'end' && G.stage !== 'over' ? '' : G.w, wr: G.wr, gs: G.gs, k2: G.k, tm: team(G, i), T: K.times(G.T, k => mem(G, k)), did: !!G.H[team(G, i)], sc: G.sc, H: G.stage === 'write' ? null : G.stage === 'end' ? G.H : [G.H[G.k]], g: G.g, ok: G.ok, got: G.got, yv: G.stage === 'judge' ? [i in G.yn, `${Object.keys(G.yn).length}/${jury(G).length}명`] : null, vt: G.stage === 'end' && G.yn ? VOTE.text(G.yn) : '', sim: G.stage === 'write' || G.stage === 'judge', go: Math.max(...G.S) >= G.cfg.goal ? '최종 결과 보기' : '다음 차례' }),
  html(V, u) {
    if (V.over) return ''; const word = V.w ? u.box('비밀 낱말', `<p class="big">${u.esc(V.w)}</p>`) : '', tl = V.T.map((L, k) => `<li class="${k === V.k2 ? 'now' : ''}">${L.map(u.nm).join('·')}</li>`).join('');
    const teams = `<ul class="chips">${tl}</ul>`, cl = h => u.row(h.map(t => u.c(u.esc(t), { k: 'w', c: 'b' })));
    if (V.stage === 'write') { if (V.me === V.gs) return `<h2>내가 술래예요</h2><p>${u.nm(V.wr)} 님이 힌트 세 개를 쓰고 있어요.</p>` + teams; if (V.mine) return `<h2>${V.me === V.wr ? '짝에게 줄 힌트 세 개' : `${u.nm(V.wr)} 님이 쓸 힌트를 짐작해요`}</h2>${word}${u.form({ do: 'write', t0: '$t0', t1: '$t1', t2: '$t2' }, [0, 1, 2].map(k => u.input('t' + k, `${k + 1}번 낱말`, { max: 12 })).join(''), '다 썼어요')}${teams}`; return `<h2>${V.did ? '우리 팀은 다 썼어요' : `${u.nm(V.sc[V.tm])} 님이 쓰고 있어요. 작은 소리로 의논해요`}</h2>${word}${teams}`; }
    if (V.stage === 'guess') return `<h2>${V.mine ? '비밀 낱말은 무엇일까요?' : `${u.nm(V.gs)} 님이 맞히고 있어요`}</h2>${cl(V.H[0])}${V.mine ? u.form({ do: 'guess', t: '$t' }, u.input('t', '한 번만 답할 수 있어요'), '정답!') : word}`;
    if (V.stage === 'judge') return `<h2>"${u.esc(V.g)}"</h2>${V.mine ? `${word}<p>비밀 낱말과 똑같지 않아요. 정답으로 인정할까요? 모두 골라야 하고, 절반이 넘어야 인정돼요.</p><div class="act">${u.btn('인정', { do: 'judge', y: true }, { k: '' })}${u.btn('오답', { do: 'judge', y: false })}</div>` : `<p>${V.yv[0] ? '투표했어요.' : '친구들이 투표하고 있어요.'} (${V.yv[1]}) 모두 고르면 결과가 나와요.</p>`}`;
    const c = V.H[V.k2].map(normText); return `<h2>${V.ok ? '맞혔어요!' : `"${u.esc(V.g)}" 아니에요`}</h2>${V.vt ? `<p>술래의 답: <b>${u.esc(V.g)}</b><br>${V.vt}</p>` : ''}${word}${V.T.map((L, k) => u.box(`${L.map(u.nm).join('·')} 팀 +${V.got[k]}점`, u.row(V.H[k].map(t => u.c(u.esc(t), { k: 'w', c: k !== V.k2 && c.includes(normText(t)) ? 'r' : 'b', u: k === V.k2 ? '힌트' : c.includes(normText(t)) ? '맞힘' : '' }))))).join('')}`;
  },
});
}
