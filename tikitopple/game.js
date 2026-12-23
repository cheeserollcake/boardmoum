/* 티키토플: 내 비밀 티키를 위로 올리기 */
{
const T = [['해', 'y'], ['달', 'b'], ['별', 'p'], ['불', 'r'], ['물', 't'], ['숲', 'g'], ['돌', 'k'], ['꽃', 'o'], ['땅', 'w']];
const CARD = { u1: ['1칸 위로', 1], u2: ['2칸 위로', 2], u3: ['3칸 위로', 3], bot: ['맨 아래로', 0], out: ['맨 아래 없애기', 0] };
const deal = G => { G.S = shuffle(K.range(0, 8)); G.D.forEach(d => { d.g = shuffle(K.range(0, 8)).slice(0, 3); d.h = ['u1', 'u1', 'u2', 'u3', 'bot', 'out', 'out']; d.first = true; }); G.t = (G.rd - 1) % G.N; G.stage = 'play'; };
const val = (G, d) => { const p = d.g.map(x => G.S.indexOf(x)); return [p[0] === 0 ? 9 : 0, p[1] >= 0 && p[1] < 2 ? 5 : 0, p[2] >= 0 && p[2] < 3 ? 2 : 0]; };
kit({
  lib: { val, CARD },
  key: 'tikitopple', title: '티키토플', min: 2, max: 4,
  rules: ['티키 9개가 한 줄로 쌓여 있어요. 모두 비밀 목표 티키 3개를 받아요.', '차례가 되면 카드 한 장을 써서 티키를 움직여요. 위로 1·2·3칸, 맨 아래로 보내기, 맨 아래 티키 없애기가 있어요.', '첫 차례에는 티키를 없앨 수 없어요.', '티키가 3개만 남거나 모두 카드를 다 쓰면 라운드가 끝나요.', '첫째 목표가 맨 위에 있으면 9점, 둘째 목표가 위에서 두 번째 안이면 5점, 셋째 목표가 세 번째 안이면 2점이에요.', '사람 수만큼 라운드를 해서 점수가 가장 높은 사람이 이겨요.'],
  setup(G) { G.D.forEach(d => d.pts = 0); deal(G); }, next(G) { if (G.rd >= G.N) return K.finish(G, G.D.map(d => d.pts)); G.rd++; deal(G); },
  todo: G => [G.t], moves: (G, i) => { const d = G.D[i], h = d.first ? d.h.filter(c => c !== 'out') : d.h, c = K.one(h), n = CARD[c][1]; return [{ do: 'use', c, x: c === 'out' ? -1 : G.S[n + K.R(Math.max(1, G.S.length - n))] ?? G.S[1] }]; },
  act(G, i, a) {
    const d = G.D[i], k = G.S.indexOf(a.x); if (a.do !== 'use' || !d.h.includes(a.c)) return false;
    if (a.c === 'out') { if (d.first) return '첫 차례에는 티키를 없앨 수 없어요.'; K.say(G, `${K.nm(G, i)} 님이 맨 아래 ${T[G.S.pop()][0]} 티키를 없앴어요.`); }
    else { if (k < 0) return '움직일 티키를 골라요.'; const n = CARD[a.c][1]; if (n && k === 0) return '이미 맨 위에 있어요.'; G.S.splice(k, 1); if (n) G.S.splice(Math.max(0, k - n), 0, a.x); else G.S.push(a.x); K.say(G, `${K.nm(G, i)} 님이 ${T[a.x][0]} 티키를 ${CARD[a.c][0]}!`); }
    d.h.splice(d.h.indexOf(a.c), 1); d.first = false; const t = K.next(G, i, j => G.D[j].h.length);
    if (G.S.length <= 3 || t < 0) { G.D.forEach(d => { d.got = val(G, d); d.pts += K.sum(d.got); }); G.stage = 'end'; } else G.t = t; return true;
  },
  score: G => ({ label: `${G.rd}/${G.N}라운드`, each: G.players.map((p, i) => [p.name, G.D[i].pts]) }),
  view: (G, i) => ({ S: G.S, g: G.D[i].g, h: G.D[i].h, f: G.D[i].first, L: G.D.map(d => d.h.length), all: G.stage === 'play' ? null : G.D.map(d => [d.g, d.got]), go: G.rd >= G.N ? '최종 결과 보기' : '다음 라운드' }),
  html(V, u) {
    const m = u.m, tk = (x, o = {}) => u.c(T[x][0], { c: T[x][1], k: 'fill ' + (o.k || ''), ...o }), need = m.c && m.c !== 'out';
    const pole = `<div class="pole">${V.S.map((x, k) => `<div><small>${k + 1}</small>${u.c(T[x][0], { c: T[x][1], k: 'fill', on: m.x === x, s: V.mine && V.stage === 'play' ? { x } : null, u: V.all ? '' : { 0: '첫째 목표', 1: '둘째 목표', 2: '셋째 목표' }[V.g.indexOf(x)] || '' })}</div>`).join('')}</div>`;
    if (V.all) return `<h2>${V.over ? '마지막 순서' : '비밀 목표 공개'}</h2>` + u.two(pole, u.ppl(i => `${u.row(V.all[i][0].map((x, k) => tk(x, { k: 'sm', u: '+' + V.all[i][1][k] })))}`, []));
    return u.turn() + u.two(pole, `${u.box('내 비밀 목표 (9점 · 5점 · 2점)', u.row(V.g.map(x => tk(x, { k: V.S.includes(x) ? '' : 'dim' }))))}${u.box('내 카드', u.row(V.h.map((c, j) => u.sel(CARD[c][0], { c, at: j }, m.at === j, { dis: !V.mine || c === 'out' && V.f }))))}${V.mine ? `<p class="mini">${!m.c ? '카드를 고르고 티키를 눌러요.' : need && m.x == null ? '움직일 티키를 눌러요.' : ''}</p>${u.btn('쓰기', { do: 'use', c: m.c, x: m.x ?? -1 }, { k: 'go wide', dis: !m.c || need && m.x == null })}` : ''}${u.ppl(i => `<span class="mini">남은 카드 ${V.L[i]}장</span>`)}`);
  },
});
}
