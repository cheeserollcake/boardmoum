/* 히트&아웃: 투수가 숨긴 공을 타자가 찾는 야구 심리전 */
{
const B = ['', '1루타', '2루타', '3루타', '홈런'], bat = G => G.half % 2, pit = G => 1 - G.half % 2, inn = G => (G.half >> 1) + 1;
const half = G => { G.outs = 0; G.open = []; G.on = [0, inn(G) > G.cfg.inn ? 1 : 0, 0]; G.stage = 'hide'; G.t = pit(G); G.D[bat(G)].by[inn(G) - 1] ??= 0; };
function run(G, n) { let r = 0; if (!G.outs) { const on = [0, 0, 0]; G.on.forEach((x, k) => { if (x) k + n >= 3 ? r++ : on[k + n] = 1; }); G.on = on; if (n === 4) r++; else G.on[n - 1] = 1; } else { const push = k => { if (k > 2) { r++; return; } if (G.on[k]) push(k + 1); G.on[k] = 1; }; for (let k = 0; k < n; k++) { if (k) G.on[k - 1] = 0; push(k); } } return r; }
kit({
  key: 'hitout', title: '히트&아웃', min: 2, max: 2,
  rules: ['둘이서 투수와 타자를 번갈아 맡아요.', '투수는 1루·2루·3루·홈 중 한 곳에 공을 몰래 숨겨요.', '타자는 공이 어디 있을지 하나를 열어요. 찾으면 안타! 1루에서 찾으면 1루타, 2루면 2루타, 3루면 3루타, 홈이면 홈런이에요.', '못 찾으면 아웃이에요. 연 자리는 그대로 두고 남은 곳에서 다시 골라요. 안타가 나오면 투수가 공을 새로 숨겨요.', '아웃이 하나도 없을 때는 주자들이 안타만큼 함께 달려요. 아웃이 있으면 뒤에서 밀려야만 움직여요.', '아웃 3개면 공격과 수비를 바꿔요. 정한 회가 끝나면 점수가 많은 사람이 이기고, 같으면 2루에 주자를 두고 연장전을 해요.'],
  options: [{ key: 'inn', label: '몇 회', values: [[1, '1회'], [3, '3회'], [5, '5회']], def: 3 }],
  setup(G) { G.half = 0; G.D.forEach(d => { d.pts = 0; d.by = []; }); half(G); },
  todo: G => [G.t], moves: G => G.stage === 'hide' ? [1, 2, 3, 4].map(b => ({ do: 'hide', b })) : [1, 2, 3, 4].filter(b => !G.open.includes(b)).map(b => ({ do: 'open', b })),
  act(G, i, a) {
    if (!(a.b >= 1 && a.b <= 4)) return false; const d = G.D[bat(G)], nm = K.nm(G, bat(G));
    if (G.stage === 'hide' && a.do === 'hide') { G.ball = a.b; G.stage = 'bat'; G.t = bat(G); return true; }
    if (G.stage !== 'bat' || a.do !== 'open' || G.open.includes(a.b)) return false;
    if (a.b === G.ball) { const r = run(G, a.b); d.pts += r; d.by[inn(G) - 1] += r; K.say(G, `${nm} 님 ${B[a.b]}!${r ? ` ${r}점!` : ''}`); G.open = []; if (G.half % 2 && inn(G) >= G.cfg.inn && d.pts > G.D[pit(G)].pts) return K.finish(G, G.D.map(x => x.pts)), true; G.stage = 'hide'; G.t = pit(G); return true; }
    G.open.push(a.b); G.outs++; K.say(G, `아웃! (${G.outs}아웃)`);
    if (G.outs === 3) { K.say(G, `공은 ${a.b, ['', '1루', '2루', '3루', '홈'][G.ball]}에 있었어요. 공격과 수비를 바꿔요.`); if (G.half % 2 && inn(G) >= G.cfg.inn && G.D[0].pts !== G.D[1].pts) return K.finish(G, G.D.map(x => x.pts)), true; G.half++; half(G); } return true;
  },
  view: (G, i) => ({ on: G.on, outs: G.outs, open: G.open, bat: bat(G), inn: inn(G), top: !(G.half % 2), S: G.D.map(d => [d.by, d.pts]), ball: i === pit(G) && G.stage === 'bat' ? G.ball : 0, mx: Math.max(G.cfg.inn, inn(G)) }),
  html(V, u) {
    const sc = `<div style="overflow-x:auto"><table class="tbl sb"><tr><td></td>${K.range(1, V.mx).map(n => `<td>${n}</td>`).join('')}<td>점수</td></tr>${V.S.map(([by, p], i) => `<tr><td>${u.nm(i)}</td>${K.times(V.mx, k => `<td>${by[k] ?? ''}</td>`).join('')}<td><b>${p}</b></td></tr>`).join('')}</table></div>`;
    if (V.over) return sc; const can = V.mine, hide = V.stage === 'hide', P = [[3, 2], [2, 3], [1, 2], [2, 1], [3, 2]];
    const base = b => { const op = V.open.includes(b), run = b < 4 && V.on[b - 1]; return `<button class="bs b${b}${run ? ' run' : ''}${u.m.b === b ? ' on' : ''}" ${can && !op ? `data-s="${K.J({ b })}"` : 'disabled'}><b>${op ? '아웃' : V.ball === b ? '공' : ['', '1루', '2루', '3루', '홈'][b]}</b><small>${op ? '' : B[b]}</small>${run ? '<i>주자</i>' : ''}</button>`; };
    return `<p class="mini">${V.inn}회 ${V.top ? '초' : '말'} · ${u.nm(V.bat)} 님 공격 · ${V.outs}아웃</p><h2>${hide ? (can ? '공을 숨길 곳을 골라요' : '투수가 공을 숨기고 있어요') : can ? '공은 어디 있을까요?' : '타자가 고르고 있어요'}</h2><div class="field">${[1, 2, 3, 4].map(base).join('')}<span>${V.outs}아웃</span></div>${can ? u.btn(hide ? '여기에 숨기기' : '휘두르기!', { do: hide ? 'hide' : 'open', b: u.m.b }, { k: 'go wide', dis: !u.m.b }) : ''}${sc}`;
  },
});
}
