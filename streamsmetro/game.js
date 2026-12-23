/* 스트림스 메트로: 뽑힌 숫자를 노선에 적어 길게 이어지게 하기 */
{
const PT = [0, 0, 1, 3, 5, 7, 9, 11, 15, 20, 25, 30, 35, 40, 50, 60, 70, 85, 100, 150, 300];
const runs = a => { const r = []; let last = -1, n = 0; a.forEach(v => { if (v === '★') { n++; return; } if (v >= last) n++; else { r.push(n); n = 1; } last = v; }); r.push(n); return r; };
const worth = a => K.sum(runs(a).map(n => PT[n]));
const row = (r, a, b) => K.range(a, b).map(c => [r, c]);
const MAP = {
  line: { name: '일자 노선', xy: null, lines: [K.range(0, 19)] },
  loop: { name: '순환 노선', w: 6, h: 6, xy: [...row(1, 1, 6), ...K.range(2, 6).map(r => [r, 6]), ...K.range(1, 5).reverse().map(c => [6, c]), ...K.range(2, 5).reverse().map(r => [r, 1])], lines: [K.range(0, 19)] },
  cross: { name: '환승 노선', w: 8, h: 5, xy: [...row(2, 1, 7), ...row(4, 2, 8), [1, 3], [3, 3], [3, 4], [3, 5], [3, 6], [5, 6]], lines: [K.range(0, 6), K.range(7, 13), [14, 2, 15, 16, 17, 18, 11, 19]] },
};
const score = (M, s) => M === 'loop' ? Math.max(...K.times(20, k => worth([...s.slice(k), ...s.slice(0, k)]))) : K.sum(MAP[M].lines.map(L => worth(L.map(k => s[k]))));
kit({
  lib: { MAP, score },
  key: 'streamsmetro', title: '스트림스 메트로', min: 2, max: 30, quiet: true,
  rules: ['1부터 30까지 숫자(11~19는 두 장씩)와 ★ 한 장이 들어 있어요. 20번 뽑아요.', '숫자가 뽑힐 때마다 모두 자기 노선의 빈칸 하나에 적어요. 한번 적으면 바꿀 수 없어요.', '모두 적으면 다음 숫자가 나와요.', '20칸이 다 차면 숫자가 작아지지 않고 이어진 칸의 길이로 점수를 받아요. 같은 숫자는 이어져요. ★은 어디서나 이어져요.', '점수: 2칸 1점, 3칸 3점, 5칸 7점, 8칸 15점, 10칸 25점, 15칸 60점, 20칸 300점처럼 길수록 커져요.', '순환 노선은 어디서 시작해도 돼요. 가장 높은 점수로 자동 계산해요. 환승 노선은 세 노선의 점수를 더해요. 환승역 숫자는 두 노선에서 함께 쓰여요.'],
  options: [{ key: 'map', label: '노선', values: [['line', '일자'], ['loop', '순환'], ['cross', '환승']], def: 'line' }],
  setup(G) { G.deck = shuffle([...K.range(1, 30), ...K.range(11, 19), '★']); G.D.forEach(d => { d.s = Array(20).fill(0); d.ok = false; }); G.now = G.deck.pop(); G.no = 1; G.old = []; G.stage = 'put'; },
  todo: G => G.D.flatMap((d, i) => d.ok ? [] : [i]), moves: (G, i) => G.D[i].s.flatMap((v, k) => v ? [] : [{ do: 'put', k }]),
  act(G, i, a) { const d = G.D[i]; if (a.do !== 'put' || d.s[a.k] !== 0) return false; d.s[a.k] = G.now; d.ok = true; if (G.D.every(x => x.ok)) { if (G.no === 20) return K.finish(G, G.D.map(x => score(G.cfg.map, x.s))), true; G.old.push(G.now); G.now = G.deck.pop(); G.no++; G.D.forEach(x => x.ok = false); } return true; },
  score: G => ({ label: `${G.no}/20번째`, each: [['다 적은 사람', `${G.D.filter(d => d.ok).length}/${G.N}`]] }),
  view: (G, i) => ({ s: G.D[i].s, ok: G.D[i].ok, now: G.now, no: G.no, old: G.old, M: G.cfg.map, mk: i + '|' + G.no, pt: G.stage === 'over' ? score(G.cfg.map, G.D[i].s) : 0 }),
  html(V, u) {
    const m = u.m, M = MAP[V.M], can = V.mine && !V.over, cell = k => { const v = V.s[k], st = M.xy ? `style="grid-area:${M.xy[k][0]}/${M.xy[k][1]}"` : '', tr = V.M === 'cross' && (k === 2 || k === 11); return `<button class="stn${v ? ' full' : ''}${m.k === k ? ' on' : ''}${tr ? ' tr' : ''}" ${st} ${can && !v ? `data-s="${K.J({ k })}"` : 'disabled'} aria-label="${k + 1}번 칸"><b>${v || (m.k === k ? V.now : '')}</b>${v || m.k === k ? '' : `<small>${tr ? '환승' : V.M === 'cross' ? '' : k + 1}</small>`}</button>`; };
    const pts = k => `${M.xy[k][1] * 10 - 5},${M.xy[k][0] * 10 - 5}`, big = V.over ? `<b class="big">${V.pt}점</b>` : `<div>${u.c(V.now, { k: 'big', c: 'r' })}</div>`;
    const map = V.M === 'line' ? `<div class="sline">${K.times(20, cell).join('')}</div>` : `<div class="smap" style="grid-template:repeat(${M.h},1fr)/repeat(${M.w},1fr);aspect-ratio:${M.w}/${M.h}"><svg viewBox="0 0 ${M.w * 10} ${M.h * 10}">${M.lines.map((L, j) => `<polyline points="${[...L, ...(V.M === 'loop' ? [0] : [])].map(pts).join(' ')}" stroke="${[K.col.g, K.col.b, K.col.o][j]}"/>`).join('')}</svg>${V.M === 'loop' ? `<div class="mid">${big}</div>` : ''}${K.times(20, cell).join('')}</div>`;
    return (V.over ? `<h3>내 노선</h3>` : `<div class="top"><h2>${V.ok ? '적었어요' : '빈칸에 적어요'}</h2>${V.M === 'loop' ? '' : big}</div>`) + (V.over && V.M !== 'loop' ? `<p>${big}</p>` : '') + map + (V.over ? '' : V.ok ? '<p>모두 적으면 다음 숫자가 나와요.</p>' : u.btn('여기에 적기', { do: 'put', k: m.k }, { k: 'go wide', dis: m.k == null })) + (V.old.length ? `<p class="mini">지금까지 나온 수: ${V.old.join(', ')}</p>` : '');
  },
});
}
