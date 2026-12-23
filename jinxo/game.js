/* 징크스오: 다른 사람과 통할 답을 써서 빙고판 채우기 */
{
const EDGE = ['#ee5a2a', '#2b9d57', '#2d86d9', '#e6407f', '#7b46b8', '#d23b3b', '#8b8f9c'];                     // 사람마다 다른 판 테두리 색
const COL = [1, 2, 3], ROW = [3, 2, 1];
const deal = G => { if (G.bag.length < 3) G.bag = shuffle(K.range(0, JINX_TOPICS.length - 1)); G.T = G.bag.splice(0, 3); G.q = 0; G.al = {}; G.D.forEach(d => { d.b = Array(9).fill(''); d.q = Array(9).fill(-1); d.ok = false; }); G.stage = 'write'; };
const key = (G, t) => { let k = normText(t); for (let n = 0; G.al[k] && n < 50; n++) k = G.al[k]; return k; };
const tally = G => { const c = {}; G.D.forEach(d => new Set(d.b.map(t => key(G, t))).forEach(k => c[k] = (c[k] || 0) + 1)); return c; };
function count(G) { const c = tally(G); G.D.forEach(d => { d.m = d.b.map(t => { const n = c[key(G, t)]; return !t || n < 2 ? 0 : n === 2 ? 2 : 1; }); const h = d.m.map(x => x > 0), line = (a, b, e) => h[a] && h[b] && h[e]; d.bin = K.sum([0, 1, 2].map(r => (line(r * 3, r * 3 + 1, r * 3 + 2) ? ROW[r] : 0) + (line(r, r + 3, r + 6) ? COL[r] : 0))); d.got = K.sum(d.m.map(x => x === 2 ? 3 : x)) + d.bin; d.pts += d.got; d.his.push(d.got); }); G.stage = 'end'; }
kit({
  key: 'jinxo', title: '징크스오', min: 3, max: 30, quiet: true,
  rules: ['주제 하나에 답을 3개씩, 세 가지 주제로 3×3 빙고판을 채워요. 어느 칸에 쓸지는 내가 정해요.', '다른 사람과 같은 답을 쓰면 1점이에요. 아무와도 통하지 않으면 0점!', '딱 한 사람하고만 통하면 징크스오! 2점을 더 받아요(모두 3점).', '점수를 얻은 답으로 가로나 세로 한 줄을 완성하면 보너스예요. 윗줄부터 3·2·1점, 왼쪽 세로줄부터 1·2·3점이에요.', '비슷한 답("치킨"과 "후라이드치킨")은 첫 번째 사람이 의논해서 같은 답으로 묶어요.', '정한 라운드가 끝나면 점수가 가장 높은 사람이 이겨요.'],
  options: [{ key: 'rounds', label: '라운드', values: [[1, '1번'], [2, '2번'], [3, '3번']], def: 3 }],
  setup(G) { G.bag = []; G.D.forEach(d => { d.pts = 0; d.his = []; }); deal(G); }, next(G) { if (G.rd >= G.cfg.rounds) return K.finish(G, G.D.map(d => d.pts)); G.rd++; deal(G); },
  todo: G => G.stage === 'check' ? [0] : G.D.flatMap((d, i) => d.ok ? [] : [i]),
  moves(G, i) { if (G.stage === 'check') return [{ do: 'done' }]; const k = shuffle(G.D[i].b.flatMap((t, k) => t ? [] : [k])).slice(0, 3), w = shuffle('가나다라마바사'.split('')); return [{ do: 'put', k, t0: G.q + w[0], t1: G.q + w[1], t2: G.q + w[2] }]; },
  act(G, i, a) {
    const d = G.D[i];
    if (G.stage === 'write' && a.do === 'put') { const t = [a.t0, a.t1, a.t2].map(x => cut(x, 12)); if (a.k?.length !== 3 || new Set(a.k).size !== 3 || !a.k.every(k => d.b[k] === '')) return '빈칸 3개를 골라요.'; if (t.some(x => !normText(x))) return '답 3개를 모두 써 주세요.'; const all = [...d.b.filter(Boolean), ...t].map(normText); if (new Set(all).size !== all.length) return '같은 답을 두 번 쓸 수 없어요.'; a.k.forEach((k, j) => { d.b[k] = t[j]; d.q[k] = G.q; }); d.ok = true; if (G.D.every(x => x.ok)) { G.q++; G.D.forEach(x => x.ok = false); if (G.q === 3) G.stage = 'check'; } return true; }
    if (G.stage === 'check') { if (a.do === 'done') { count(G); return true; } if (a.do === 'join' && a.x?.length === 2) { const [p, q] = a.x.map(x => key(G, x)); if (p === q) return false; G.al[q] = p; return true; } if (a.do === 'undo') { G.al = {}; return true; } }
  },
  score: G => ({ label: `${G.rd}/${G.cfg.rounds}라운드`, each: G.N > 8 ? [['다 쓴 사람', `${G.D.filter(d => d.ok).length}/${G.N}`]] : G.players.map((p, i) => [p.name, G.D[i].pts]) }),
  view(G, i) {
    const d = G.D[i], V = { his: d.his, pts: d.pts, rs: G.cfg.rounds, T: G.T.slice(0, G.q + 1).map(t => JINX_TOPICS[t]), q: G.q, b: d.b, w: d.q, ok: d.ok, mk: [i, G.rd, G.stage, G.q].join('|'), k: G.rd + G.stage + G.q, go: G.rd >= G.cfg.rounds ? '최종 결과 보기' : '다음 라운드' };
    if (G.stage === 'check' || G.stage === 'end') { const c = tally(G), n = {}; V.A = [0, 1, 2].map(q => { const s = {}; G.D.forEach(e => e.b.forEach((t, k) => { if (e.q[k] === q && t) (s[key(G, t)] ||= new Set()).add(t); })); return Object.entries(s).map(([k, v]) => [[...v].join('='), c[k], k]).sort((a, b) => b[1] - a[1]); }); V.und = Object.keys(G.al).length > 0; if (G.stage === 'end') { V.m = d.m; V.got = d.got; V.bin = d.bin; V.top = G.D.map((e, j) => [j, e.got, e.pts]).sort((a, b) => b[2] - a[2]).slice(0, 10); } } return V;
  },
  html(V, u) {
    if (V.over) return ''; const m = u.m, k = m.k || [], wr = V.stage === 'write' && !V.ok;
    /* 게임판: 별이 달린 칸 9개, 오른쪽 가로줄 보너스와 아래 세로줄 보너스, 맨 오른쪽 점수칸 */
    const STAR = f => `<svg class="st" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500L14.900 8.700L21.600 9.500L16.600 14.100L18 20.800L12 17.400L6 20.800L7.400 14.100L2.400 9.500L9.100 8.700Z" fill="${f ? '#ffc51f' : 'none'}" stroke="#2a2438" stroke-width="1.700" stroke-linejoin="round"/></svg>`, RING = j => `<svg class="mk" viewBox="0 0 100 70" preserveAspectRatio="none" aria-hidden="true"><path d="${['M30 9C68 -1 96 12 95 36C94 60 62 68 38 64C12 60 1 44 6 28C12 12 36 3 66 8', 'M58 6C24 2 3 18 5 38C8 60 40 67 64 63C90 58 99 40 93 24C86 8 58 3 34 10', 'M72 10C40 -2 8 8 5 32C3 56 34 66 60 64C88 62 98 46 95 30C91 14 70 5 48 6'][j % 3]}"/></svg>`, X = '<svg class="mk x" viewBox="0 0 100 70" preserveAspectRatio="none" aria-hidden="true"><path d="M16 10L84 60M82 9L18 62"/></svg>';
    const done = L => V.m && L.every(j => V.m[j]), row = r => done([r * 3, r * 3 + 1, r * 3 + 2]), col = c => done([c, c + 3, c + 6]), cnt = V.m ? V.m.filter(Boolean).length : '', jin = V.m ? V.m.filter(x => x === 2).length : '';
    const cell = (t, j) => { const s = STAR(V.m?.[j] === 2), mark = V.m ? (V.m[j] ? RING(j) : X) : ''; return k.includes(j) && wr ? `<label class="on">${s}<input id="b${j}" data-in="b${j}" maxlength="12" autocomplete="off" aria-label="${j + 1}번 칸"></label>` : `<button type="button" ${wr && !t ? `data-t="${K.J(['k', j, 3])}" aria-label="${j + 1}번 빈칸"` : 'disabled'} class="${V.m ? ['no', 'yes', 'jin'][V.m[j]] : t ? 'full' : ''}">${s}<b>${u.esc(t)}</b>${mark}</button>`; };
    const board = `<div class="jx" style="--p:${EDGE[V.me % EDGE.length]}"><div class="jx-g">${V.b.map((t, j) => cell(t, j) + (j % 3 === 2 ? `<span class="bn r${row((j - 2) / 3) ? ' got' : ''}">${ROW[(j - 2) / 3]}</span>` : '')).join('')}${COL.map((n, c) => `<span class="bn c${col(c) ? ' got' : ''}">${n}</span>`).join('')}<span></span></div>
      <div class="jx-s"><p><span class="o"></span>×1<b>${cnt}</b></p><p>${STAR(1)}×2<b>${jin === '' ? '' : jin * 2}</b></p><p><i>+</i>줄<b>${V.m ? V.bin : ''}</b></p>${K.times(V.rs, i => `<p class="rd"><small>${i + 1}라운드</small><b>${V.his[i] ?? ''}</b></p>`).join('')}<p class="fin"><small>합계</small><b>${V.pts}</b></p></div></div>`;
    const topic = t => `<div class="jx-t"><b>${u.esc(t)}</b><i aria-hidden="true"></i></div>`;
    if (V.stage === 'write') return `<p class="mini">주제 ${V.q + 1}/3</p>${topic(V.T[V.q])}` + (V.ok ? '<p>다 썼어요. 모두 쓰면 다음 주제가 나와요.</p>' + board : `<p>${k.length < 3 ? `빈칸을 눌러 답을 써요. (${k.length}/3)` : '친구들도 쓸 것 같은 답을 써요.'}</p>` + u.form({ do: 'put', k, t0: '$b' + (k[0] ?? ''), t1: '$b' + (k[1] ?? ''), t2: '$b' + (k[2] ?? '') }, board, '이대로 정하기'));
    const x = m.x || [], list = V.A.map((L, q) => `<div class="jx-a">${topic(V.T[q])}<div class="kr">${L.map(([t, n, key]) => u.sel(`${n === 2 ? '★ ' : ''}${u.esc(t)} <small>${n}명</small>`, 0, false, { dis: true }).replace('disabled', V.mine ? `data-t="${K.J(['x', key, 2])}"` : 'disabled').replace('aria-pressed="false"', `aria-pressed="${x.includes(key)}"`).replace('class="pill"', `class="pill ${n === 2 ? 'jin' : n > 2 ? 'yes' : ''}"`)).join('')}</div></div>`).join('');
    if (V.stage === 'check') return `<h2>비슷한 답이 있나요?</h2><p>${V.mine ? '같은 뜻인 답 두 개를 눌러 묶어요. 없으면 바로 점수를 계산해요.' : `${u.nm(0)} 님이 비슷한 답을 묶고 있어요. 함께 의논해요.`}</p>${V.mine ? `<div class="act">${u.btn('같은 답으로 묶기', { do: 'join', x }, { k: '', dis: x.length !== 2 })}${V.und ? u.btn('묶은 것 풀기', { do: 'undo' }, { k: 'sub' }) : ''}${u.btn('점수 계산하기', { do: 'done' })}</div>` : ''}${list}`;
    return `<h2>이번 라운드 ${V.got}점${jin ? `, 징크스오 ${jin}번!` : ''}</h2>${board}<table class="tbl">${V.top.map(([j, g, p]) => `<tr><td>${u.nm(j)}</td><td>+${g}</td><td>${p}점</td></tr>`).join('')}</table>${list}`;
  },
});
}
