/* 갱스터: 말없이 칩으로 서로의 카드 세기 순서 맞히기 (협력) */
{
const S = ['♠', '♥', '♦', '♣'], SC = ['k', 'r', 'r', 'k'], N = n => ({ 11: 'J', 12: 'Q', 13: 'K', 14: 'A' }[n] || n), CH = [['하얀', 'w'], ['노란', 'y'], ['주황', 'o'], ['빨간', 'r']];
const HN = ['높은 카드', '한 쌍', '두 쌍', '같은 수 3장', '이어진 5장', '같은 무늬 5장', '3장 + 한 쌍', '같은 수 4장', '같은 무늬로 이어진 5장'];
const run = L => { const s = [...new Set(L)].sort((a, b) => b - a); if (s[0] === 14) s.push(1); for (let i = 0; i + 4 < s.length; i++) if (s[i] - s[i + 4] === 4) return s[i]; return 0; };
function rank(cs) {                                        // 7장 중 가장 센 5장. [종류, 숫자들]
  const by = {}; cs.forEach(([n]) => by[n] = (by[n] || 0) + 1); const g = Object.entries(by).map(([n, c]) => [c, +n]).sort((a, b) => b[0] - a[0] || b[1] - a[1]), rest = (ex, k) => cs.map(c => c[0]).filter(n => !ex.includes(n)).sort((a, b) => b - a).slice(0, k);
  const f = K.range(0, 3).map(s => cs.filter(c => c[1] === s).map(c => c[0]).sort((a, b) => b - a)).find(L => L.length >= 5);
  if (f && run(f)) return [8, run(f)]; if (g[0][0] === 4) return [7, g[0][1], ...rest([g[0][1]], 1)]; if (g[0][0] === 3 && g[1]?.[0] >= 2) return [6, g[0][1], g[1][1]]; if (f) return [5, ...f.slice(0, 5)]; const r = run(cs.map(c => c[0])); if (r) return [4, r];
  if (g[0][0] === 3) return [3, g[0][1], ...rest([g[0][1]], 2)]; if (g[0][0] === 2 && g[1][0] === 2) return [2, g[0][1], g[1][1], ...rest([g[0][1], g[1][1]], 1)]; if (g[0][0] === 2) return [1, g[0][1], ...rest([g[0][1]], 3)]; return [0, ...rest([], 5)];
}
const cmp = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) - (b[i] || 0); return 0; };
const deal = G => { const d = shuffle(K.times(52, i => [2 + i % 13, i / 13 | 0])); G.D.forEach(x => { x.h = d.splice(0, 2); x.ch = [0, 0, 0, 0]; x.ok = false; }); G.pub = d.splice(0, 5); G.r = 0; G.stage = 'take'; };
kit({
  lib: { rank, cmp },
  key: 'gangster', title: '갱스터', min: 3, max: 6, quiet: true,
  rules: ['모두 한 팀이에요. 내 카드 2장과 가운데 카드로 만든 조합이 우리 중 몇 번째로 센지 맞혀요.', '카드 이야기는 할 수 없어요! 오직 숫자 칩을 가져가는 것으로만 알려 줘요. 큰 숫자일수록 세다는 뜻이에요.', '네 번에 걸쳐 하얀·노란·주황·빨간 칩을 하나씩 가져가요. 가운데 카드는 0장 → 3장 → 4장 → 5장으로 늘어나요.', '가운데 칩을 가져가도 되고, 다른 사람의 칩을 빼앗아도 돼요. 모두 칩을 하나씩 갖고 "좋아요"를 누르면 다음으로 넘어가요.', '마지막 빨간 칩의 순서가 실제 카드 세기 순서와 같으면 작전 성공! 세기가 같으면 순서가 바뀌어도 괜찮아요.', '세 번 성공하면 이기고, 세 번 실패하면 져요.', '약한 것부터: ' + HN.join(' < ')],
  setup(G) { G.win = G.lose = 0; deal(G); }, next(G) { if (G.win === 3) return K.win(G, '작전 대성공! 모두 이겼어요'); if (G.lose === 3) return K.win(G, '세 번 실패했어요. 다시 도전해요!'); G.rd++; deal(G); },
  todo(G) { const no = G.D.flatMap((d, i) => d.ch[G.r] ? [] : [i]), wait = G.D.flatMap((d, i) => d.ok ? [] : [i]); return G.cfg.local && no.length ? no : wait; },
  moves(G, i) { const used = G.D.map(d => d.ch[G.r]); return G.D[i].ch[G.r] ? used.every(Boolean) ? [{ do: 'ok' }] : [{ do: 'back' }] : K.range(1, G.N).filter(n => !used.includes(n)).map(n => ({ do: 'take', n })); },
  act(G, i, a) {
    const d = G.D[i], r = G.r;
    if (a.do === 'take' && a.n >= 1 && a.n <= G.N) { const o = G.D.find(x => x.ch[r] === a.n); if (o === d) return false; const mine = d.ch[r]; if (o) { o.ch[r] = 0; } d.ch[r] = a.n; if (o && mine) o.ch[r] = 0; G.D.forEach(x => x.ok = false); return true; }
    if (a.do === 'back' && d.ch[r]) { d.ch[r] = 0; G.D.forEach(x => x.ok = false); return true; }
    if (a.do === 'ok' && G.D.every(x => x.ch[r])) {
      d.ok = true; if (G.D.every(x => x.ok)) { G.D.forEach(x => x.ok = false); if (r < 3) G.r++; else { G.D.forEach(x => x.rk = rank([...x.h, ...G.pub])); const L = [...G.D].sort((x, y) => x.ch[3] - y.ch[3]); G.good = L.every((x, k) => !k || cmp(L[k - 1].rk, x.rk) <= 0); G.good ? G.win++ : G.lose++; G.stage = 'end'; } } return true;
    }
  },
  score: G => ({ label: '작전', each: [['성공', `${G.win}/3`], ['실패', `${G.lose}/3`]] }),
  view: (G, i) => ({ h: G.D[i].h, pub: G.pub.slice(0, [0, 3, 4, 5][G.r]), r: G.r, C: G.D.map(d => d.ch), O: G.D.map(d => d.ok), sim: true, good: G.good, now: G.r ? HN[rank([...G.D[i].h, ...G.pub.slice(0, [0, 3, 4, 5][G.r])])[0]] : '', all: G.stage === 'end' ? G.D.map((d, j) => [j, d.h, HN[d.rk[0]], d.ch[3]]).sort((a, b) => a[3] - b[3]) : null, go: G.win === 3 || G.lose === 3 ? '최종 결과 보기' : '다음 작전' }),
  html(V, u) {
    if (V.over) return ''; const cd = ([n, s], o = {}) => u.c(N(n), { c: SC[s], u: S[s], ...o }), chip = (n, r, o = {}) => u.c(n, { c: CH[r][1], k: 'fill chip ' + (o.k || ''), ...o });
    const pub = u.box('가운데 카드', u.row([...V.pub.map(c => cd(c)), ...K.times(5 - V.pub.length, () => u.back(''))]));
    if (V.all) return `<h2>${V.good ? '작전 성공!' : '순서가 틀렸어요'}</h2>${pub}<p class="mini">약한 쪽부터 센 쪽 순서로, 빨간 칩 번호대로 보여 줘요.</p>${V.all.map(([j, h, t, n]) => `<div class="kr">${chip(n, 3)}<b style="min-width:64px">${u.nm(j)}</b>${h.map(c => cd(c, { k: 'sm' })).join('')}<span>${t}</span></div>`).join('')}`;
    const free = K.range(1, V.P.length).filter(n => !V.C.some(c => c[V.r] === n)), full = !free.length, my = V.C[V.me][V.r];
    return `<h2>${V.r + 1}단계: ${CH[V.r][0]} 칩</h2>` + u.two(u.box('내 카드', u.row(V.h.map(c => cd(c, { k: 'big' }))) + (V.now ? `<p>지금 내 조합: <b>${V.now}</b></p>` : '')) + pub, u.box('가져갈 수 있는 칩 (클수록 세요)', free.length ? u.row(free.map(n => chip(n, V.r, { a: { do: 'take', n } }))) : '<p>모두 가져갔어요.</p>') + u.ppl(i => `${u.row(V.C[i].slice(0, V.r + 1).map((n, r) => n ? chip(n, r, { k: 'sm', a: r === V.r && i !== V.me && !u.local ? { do: 'take', n } : null }) : u.back('', { k: 'sm' })))}<span class="mini">${V.O[i] ? '좋아요!' : ''}</span>`, []) + (full ? V.O[V.me] ? '<p>다른 친구를 기다려요.</p>' : u.btn('이 순서가 좋아요', { do: 'ok' }, { k: 'go wide' }) : my ? u.btn('칩 돌려놓기', { do: 'back' }, { k: 'sub' }) : ''));
  },
});
}
