/* 핏: 한꺼번에 외치며 카드를 바꿔 한 가지를 9장 모으기 */
{
const C = [['밀', 'y', 100], ['보리', 'w', 85], ['옥수수', 'o', 75], ['귀리', 'g', 60], ['커피', 'k', 80], ['오렌지', 'r', 65], ['콩', 't', 55], ['설탕', 'b', 50]];
const deal = G => { const c = shuffle(K.times(G.N * 9, i => i / 9 | 0)); G.D.forEach((d, i) => { d.h = Array(G.N).fill(0); c.slice(i * 9, i * 9 + 9).forEach(x => d.h[x]++); d.o = null; }); G.stage = 'trade'; };
/* 물건 그림과 종 */
const PC = { y: '#d29a12', w: '#a8813f', o: '#dd8a1a', g: '#7f8f3a', k: '#6b3f22', r: '#e0641f', t: '#3f8a5a', b: '#5b7fb5' };
const EAR = (c, h) => `<path d="M50 96V30" stroke="#8a6a1f" stroke-width="4"/>${K.times(5, i => `<ellipse cx="${39}" cy="${32 + i * 11}" rx="6" ry="10" fill="${c}" transform="rotate(-32 39 ${32 + i * 11})"/><ellipse cx="61" cy="${32 + i * 11}" rx="6" ry="10" fill="${c}" transform="rotate(32 61 ${32 + i * 11})"/>`).join('')}<ellipse cx="50" cy="20" rx="6" ry="11" fill="${c}"/>${h ? '<path d="M50 14V0M40 24L30 6M60 24L70 6" stroke="#b48a2c" stroke-width="2"/>' : ''}`;
const GP = [EAR('#e8b52e'), EAR('#c9a25a', 1), '<path d="M50 6q18 16 16 50q-4 26-16 30q-12-4-16-30Q32 22 50 6z" fill="#ffd23a"/>' + K.times(18, i => `<circle cx="${40 + i % 3 * 10}" cy="${24 + (i / 3 | 0) * 10}" r="4" fill="#f0a81c"/>`).join('') + '<path d="M50 94Q24 84 26 46Q44 62 50 94Q56 62 74 46Q76 84 50 94z" fill="#5fa03a"/>', '<path d="M50 96V16" stroke="#7f8f3a" stroke-width="4"/>' + K.times(6, i => `<path d="M50 ${24 + i * 11}q${i % 2 ? -18 : 18} 2 ${i % 2 ? -22 : 22} 16" stroke="#7f8f3a" stroke-width="2.500" fill="none"/><ellipse cx="${i % 2 ? 27 : 73}" cy="${44 + i * 10}" rx="5" ry="10" fill="#c9cf7a"/>`).join(''), '<ellipse cx="36" cy="44" rx="20" ry="27" fill="#7a4526" transform="rotate(-24 36 44)"/><path d="M28 24q18 18 14 42" stroke="#3f2110" stroke-width="5" fill="none"/><ellipse cx="66" cy="62" rx="18" ry="25" fill="#935832" transform="rotate(26 66 62)"/><path d="M74 42q-16 14-14 40" stroke="#4d2a14" stroke-width="5" fill="none"/>', '<circle cx="50" cy="56" r="34" fill="#f58a1f"/><circle cx="50" cy="56" r="26" fill="#ffb25a"/>' + K.times(8, i => `<path d="M50 56V32" stroke="#fff3dc" stroke-width="3" transform="rotate(${i * 45} 50 56)"/>`).join('') + '<path d="M50 22q4-16 22-15q-3 15-22 15z" fill="#4f9a3a"/>', '<path d="M18 66Q26 22 82 18Q86 62 30 82Q16 84 18 66z" fill="#7cc06a"/>' + [[36, 62], [51, 49], [66, 36]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="#4f9a4a"/><circle cx="${x - 3}" cy="${y - 3}" r="3" fill="#cdeec0"/>`).join(''), '<path d="M20 50l30-16 30 16v30L50 96 20 80z" fill="#eef4fb"/><path d="M20 50l30 15 30-15M50 65v31" stroke="#a9bdd6" stroke-width="3" fill="none"/><path d="M34 26l15-8 15 8v12L49 46 34 38z" fill="#fff" stroke="#a9bdd6" stroke-width="2.500"/>'];
const card = j => `<span class="pt-c" style="--c:${PC[C[j][1]]}"><b>${C[j][2]}</b><svg viewBox="0 0 100 100" aria-hidden="true">${GP[j]}</svg><small>${C[j][0]}</small></span>`;
const BELL = '<svg viewBox="0 0 160 110" aria-hidden="true"><ellipse cx="80" cy="98" rx="70" ry="11" fill="#5a3616"/><ellipse cx="80" cy="93" rx="66" ry="10" fill="#8a5a2a"/><path d="M22 90Q24 30 80 28Q136 30 138 90Q80 102 22 90Z" fill="#f4c33a"/><path d="M36 82Q42 42 70 38" stroke="#fff3c0" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M22 90Q80 104 138 90" stroke="#b98413" stroke-width="5" fill="none"/><rect x="73" y="14" width="14" height="16" fill="#b98413"/><circle cx="80" cy="13" r="10" fill="#d8412f"/></svg>';
document.body.classList.add('b-pit');
kit({
  key: 'pit', ring: true, title: '핏', min: 3, max: 8, noLocal: true, quiet: true,
  rules: ['사람 수만큼 곡식과 물건 종류가 있고, 종류마다 카드가 9장이에요. 모두 9장씩 받아요.', '차례가 없어요! 필요 없는 같은 카드 1~4장을 골라 "두 장! 두 장!" 하고 외쳐요. 무슨 카드인지는 말하지 않아요.', '같은 장수를 외친 사람을 찾으면 서로 바꿔요.', '한 종류 9장을 모두 모으면 바로 종을 쳐요. 그 종류의 점수를 얻어요.', '정한 점수를 먼저 모은 사람이 이겨요.'],
  options: [{ key: 'goal', label: '목표 점수', values: [[100, '100점'], [200, '200점'], [300, '300점']], def: 200 }],
  setup(G) { G.D.forEach(d => d.pts = 0); deal(G); }, next(G) { if (G.D.some(d => d.pts >= G.cfg.goal)) return K.finish(G, G.D.map(d => d.pts)); G.rd++; deal(G); },
  todo: G => G.players.map((_, i) => i),
  moves(G, i) { const h = G.D[i].h; if (h.includes(9)) return [{ do: 'bell' }]; const top = h.indexOf(Math.max(...h)), L = h.flatMap((n, c) => n && (c !== top || K.R(12) === 0) ? [c] : []), c = K.one(L), n = 1 + K.R(Math.min(4, h[c])), j = G.D.findIndex((d, k) => k !== i && d.o?.n === n); return [j >= 0 ? { do: 'swap', j, c, n } : { do: 'offer', c, n }]; },
  act(G, i, a) {
    const d = G.D[i], ok = a.n >= 1 && a.n <= 4 && d.h[a.c] >= a.n;
    if (a.do === 'offer' && ok) { d.o = { c: a.c, n: a.n }; return true; } if (a.do === 'stop') { d.o = null; return true; }
    if (a.do === 'swap' && ok && a.j !== i) { const e = G.D[a.j], o = e?.o; if (!o || o.n !== a.n) return '한발 늦었어요!'; if (o.c === a.c && false) return false; d.h[a.c] -= a.n; e.h[a.c] += a.n; e.h[o.c] -= o.n; d.h[o.c] += o.n; d.o = e.o = null; d.note = `${K.nm(G, a.j)} 님에게 ${C[o.c][0]} ${o.n}장을 받았어요.`; e.note = `${K.nm(G, i)} 님에게 ${C[a.c][0]} ${a.n}장을 받았어요.`; return true; }
    if (a.do === 'bell' && d.h.includes(9)) { const c = d.h.indexOf(9); d.pts += C[c][2]; G.w = [i, c]; G.D.forEach(x => { x.o = null; x.note = ''; }); K.say(G, `땡땡땡! ${K.nm(G, i)} 님이 ${C[c][0]} 9장을 모아 ${C[c][2]}점!`); G.stage = 'end'; return true; }
  },
  score: G => ({ label: `${G.cfg.goal}점 먼저`, each: G.players.map((p, i) => [p.name, G.D[i].pts]) }),
  view: (G, i) => ({ pts: G.D.map(d => d.pts), h: G.D[i].h, o: G.D[i].o, note: G.D[i].note, O: G.D.map((d, j) => j !== i && d.o ? d.o.n : 0), w: G.w, mk: i + '|' + G.rd + '|' + G.stage + G.D[i].h.join(), go: G.D.some(d => d.pts >= G.cfg.goal) ? '최종 결과 보기' : '다음 판' }),
  html(V, u) {
    const m = u.m, c = m.c, mx = c == null ? 0 : Math.min(4, V.h[c]), n = Math.min(m.n || 1, mx), end = V.stage === 'end', full = V.h.includes(9);
    const seat = (i, me) => [`<em>${V.pts[i]}점</em>`, me ? V.o ? `<span class="pt-sh">"${V.o.n}장!"</span>` : '' : (V.O[i] ? `<span class="pt-sh">"${V.O[i]}장! ${V.O[i]}장!"</span>` : `<div class="pt-n">${K.times(9, () => '<span class="pt-c back"></span>').join('')}</div>`) + (c != null && V.O[i] === n && !end ? u.btn(`${n}장 바꾸기`, { do: 'swap', j: i, c, n }, { k: 'go f7-aim' }) : ''), !me && c != null && V.O[i] === n ? 'now' : ''];
    if (V.over) return u.table({ k: 'pt', seat, mid: '', now: [] });
    const bell = `<button class="pt-bell ${full ? 'hot' : ''}" ${full && !end ? `data-a="${K.J({ do: 'bell' })}"` : 'disabled'} aria-label="종 치기">${BELL}</button>`;
    const mid = end ? bell + u.msg(`${u.nm(V.w[0])} 님이 종을 쳤어요!`, `${C[V.w[1]][0]} 9장을 모아 ${C[V.w[1]][2]}점을 얻었어요.`) + `<div class="pt-k">${K.times(9, () => card(V.w[1])).join('')}</div>` : bell + u.msg(full ? '다 모았어요! 종을 쳐요!' : '차례가 없어요. 외치고 바꿔요!', V.note ? `<b>${u.esc(V.note)}</b>` : '한 가지를 9장 모으면 종을 쳐요.');
    const hand = `<div class="pt-g">${V.h.map((k, j) => k ? `<button class="pt-k" data-s="${K.J({ c: c === j ? null : j, n: 1 })}" aria-pressed="${c === j}" aria-label="${C[j][0]} ${k}장">${K.times(k, () => card(j)).join('')}<em>${k}</em></button>` : '').join('')}</div>`;
    const doing = c == null ? '<p>필요 없는 물건을 골라요.</p>' : `<div class="kr">${K.range(1, mx).map(x => u.sel(x + '장', { n: x }, n === x)).join('')}${u.btn(`"${n}장!" 외치기`, { do: 'offer', c, n }, { k: '' })}</div>`;
    return u.table({ k: 'pt', seat, mid, now: [], act: end ? '' : hand + doing + (V.o ? `<p>외치는 중: <b>${C[V.o.c][0]} ${V.o.n}장</b> <button class="txt" data-a="${K.J({ do: 'stop' })}">그만두기</button></p>` : '') });
  },
});
}
