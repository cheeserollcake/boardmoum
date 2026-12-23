/* 징크스오: 다른 사람과 통할 답을 써서 빙고판 채우기 */
{
const COL = [1, 2, 3], ROW = [3, 2, 1];
const deal = G => { if (G.bag.length < 3) G.bag = shuffle(K.range(0, JINX_TOPICS.length - 1)); G.T = G.bag.splice(0, 3); G.q = 0; G.al = {}; G.D.forEach(d => { d.b = Array(9).fill(''); d.q = Array(9).fill(-1); d.ok = false; }); G.stage = 'write'; };
const key = (G, t) => { let k = normText(t); for (let n = 0; G.al[k] && n < 50; n++) k = G.al[k]; return k; };
const tally = G => { const c = {}; G.D.forEach(d => new Set(d.b.map(t => key(G, t))).forEach(k => c[k] = (c[k] || 0) + 1)); return c; };
function count(G) { const c = tally(G); G.D.forEach(d => { d.m = d.b.map(t => { const n = c[key(G, t)]; return !t || n < 2 ? 0 : n === 2 ? 2 : 1; }); const h = d.m.map(x => x > 0), line = (a, b, e) => h[a] && h[b] && h[e]; d.bin = K.sum([0, 1, 2].map(r => (line(r * 3, r * 3 + 1, r * 3 + 2) ? ROW[r] : 0) + (line(r, r + 3, r + 6) ? COL[r] : 0))); d.got = K.sum(d.m.map(x => x === 2 ? 3 : x)) + d.bin; d.pts += d.got; }); G.stage = 'end'; }
kit({
  key: 'jinxo', title: '징크스오', min: 3, max: 30, quiet: true,
  rules: ['주제 하나에 답을 3개씩, 세 가지 주제로 3×3 빙고판을 채워요. 어느 칸에 쓸지는 내가 정해요.', '다른 사람과 같은 답을 쓰면 1점이에요. 아무와도 통하지 않으면 0점!', '딱 한 사람하고만 통하면 징크스오! 2점을 더 받아요(모두 3점).', '점수를 얻은 답으로 가로나 세로 한 줄을 완성하면 보너스예요. 윗줄부터 3·2·1점, 왼쪽 세로줄부터 1·2·3점이에요.', '비슷한 답("치킨"과 "후라이드치킨")은 첫 번째 사람이 의논해서 같은 답으로 묶어요.', '정한 라운드가 끝나면 점수가 가장 높은 사람이 이겨요.'],
  options: [{ key: 'rounds', label: '라운드', values: [[1, '1번'], [2, '2번'], [3, '3번']], def: 3 }],
  setup(G) { G.bag = []; G.D.forEach(d => d.pts = 0); deal(G); }, next(G) { if (G.rd >= G.cfg.rounds) return K.finish(G, G.D.map(d => d.pts)); G.rd++; deal(G); },
  todo: G => G.stage === 'check' ? [0] : G.D.flatMap((d, i) => d.ok ? [] : [i]),
  moves(G, i) { if (G.stage === 'check') return [{ do: 'done' }]; const k = shuffle(G.D[i].b.flatMap((t, k) => t ? [] : [k])).slice(0, 3), w = shuffle('가나다라마바사'.split('')); return [{ do: 'put', k, t0: G.q + w[0], t1: G.q + w[1], t2: G.q + w[2] }]; },
  act(G, i, a) {
    const d = G.D[i];
    if (G.stage === 'write' && a.do === 'put') { const t = [a.t0, a.t1, a.t2].map(x => cut(x, 12)); if (a.k?.length !== 3 || new Set(a.k).size !== 3 || !a.k.every(k => d.b[k] === '')) return '빈칸 3개를 골라요.'; if (t.some(x => !normText(x))) return '답 3개를 모두 써 주세요.'; const all = [...d.b.filter(Boolean), ...t].map(normText); if (new Set(all).size !== all.length) return '같은 답을 두 번 쓸 수 없어요.'; a.k.forEach((k, j) => { d.b[k] = t[j]; d.q[k] = G.q; }); d.ok = true; if (G.D.every(x => x.ok)) { G.q++; G.D.forEach(x => x.ok = false); if (G.q === 3) G.stage = 'check'; } return true; }
    if (G.stage === 'check') { if (a.do === 'done') { count(G); return true; } if (a.do === 'join' && a.x?.length === 2) { const [p, q] = a.x.map(x => key(G, x)); if (p === q) return false; G.al[q] = p; return true; } if (a.do === 'undo') { G.al = {}; return true; } }
  },
  score: G => ({ label: `${G.rd}/${G.cfg.rounds}라운드`, each: G.N > 8 ? [['다 쓴 사람', `${G.D.filter(d => d.ok).length}/${G.N}`]] : G.players.map((p, i) => [p.name, G.D[i].pts]) }),
  view(G, i) {
    const d = G.D[i], V = { T: G.T.slice(0, G.q + 1).map(t => JINX_TOPICS[t]), q: G.q, b: d.b, w: d.q, ok: d.ok, mk: [i, G.rd, G.stage, G.q].join('|'), k: G.rd + G.stage + G.q, go: G.rd >= G.cfg.rounds ? '최종 결과 보기' : '다음 라운드' };
    if (G.stage === 'check' || G.stage === 'end') { const c = tally(G), n = {}; V.A = [0, 1, 2].map(q => { const s = {}; G.D.forEach(e => e.b.forEach((t, k) => { if (e.q[k] === q && t) (s[key(G, t)] ||= new Set()).add(t); })); return Object.entries(s).map(([k, v]) => [[...v].join('='), c[k], k]).sort((a, b) => b[1] - a[1]); }); V.und = Object.keys(G.al).length > 0; if (G.stage === 'end') { V.m = d.m; V.got = d.got; V.bin = d.bin; V.top = G.D.map((e, j) => [j, e.got, e.pts]).sort((a, b) => b[2] - a[2]).slice(0, 10); } } return V;
  },
  html(V, u) {
    if (V.over) return ''; const m = u.m, k = m.k || [], wr = V.stage === 'write' && !V.ok;
    const board = `<div class="jx">${V.b.map((t, j) => k.includes(j) && wr ? `<label class="on"><input id="b${j}" data-in="b${j}" maxlength="12" autocomplete="off" aria-label="${j + 1}번 칸"></label>` : `<button ${wr && !t ? `data-t="${K.J(['k', j, 3])}"` : 'disabled'} class="${V.m ? ['no', 'yes', 'jin'][V.m[j]] : t ? 'full' : ''}">${u.esc(t)}${V.m?.[j] === 2 ? '<small>징크스오!</small>' : ''}</button>`).join('')}</div>`;
    if (V.stage === 'write') return `<p class="mini">주제 ${V.q + 1}/3</p><h2>${u.esc(V.T[V.q])}</h2>` + (V.ok ? '<p>다 썼어요. 모두 쓰면 다음 주제가 나와요.</p>' + board : `<p>${k.length < 3 ? `빈칸을 눌러 답을 써요. (${k.length}/3)` : '친구들도 쓸 것 같은 답을 써요.'}</p>` + u.form({ do: 'put', k, t0: '$b' + (k[0] ?? ''), t1: '$b' + (k[1] ?? ''), t2: '$b' + (k[2] ?? '') }, board, '이대로 정하기'));
    const x = m.x || [], list = V.A.map((L, q) => u.box(u.esc(V.T[q]), `<div class="kr">${L.map(([t, n, key]) => u.sel(`${u.esc(t)} <small>${n}명</small>`, 0, false, { dis: true }).replace('disabled', V.mine ? `data-t="${K.J(['x', key, 2])}"` : 'disabled').replace('aria-pressed="false"', `aria-pressed="${x.includes(key)}"`)).join('')}</div>`)).join('');
    if (V.stage === 'check') return `<h2>비슷한 답이 있나요?</h2><p>${V.mine ? '같은 뜻인 답 두 개를 눌러 묶어요. 없으면 바로 점수를 계산해요.' : `${u.nm(0)} 님이 비슷한 답을 묶고 있어요. 함께 의논해요.`}</p>${V.mine ? `<div class="act">${u.btn('같은 답으로 묶기', { do: 'join', x }, { k: '', dis: x.length !== 2 })}${V.und ? u.btn('묶은 것 풀기', { do: 'undo' }, { k: 'sub' }) : ''}${u.btn('점수 계산하기', { do: 'done' })}</div>` : ''}${list}`;
    return `<h2>이번 라운드 ${V.got}점</h2>${V.bin ? `<p>빙고 보너스 ${V.bin}점 포함!</p>` : ''}${board}<table class="tbl">${V.top.map(([j, g, p]) => `<tr><td>${u.nm(j)}</td><td>+${g}</td><td>${p}점</td></tr>`).join('')}</table>${list}`;
  },
});
}
