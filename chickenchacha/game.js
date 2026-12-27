/* 치킨차차: 그림을 기억해 앞으로 달리고 꽁지깃 모으기 */
{
const Z = ['🥚', '🐣', '🌼', '🍄', '🐌', '🐛', '🐞', '🍓', '🌽', '🍀', '🐟', '🦋'], C = ['r', 'b', 'g', 'o'], LEN = 24;
const at = (G, p) => G.D.findIndex(d => d.p === p);
function goal(G, i) { let p = (G.D[i].p + 1) % LEN; const jump = []; while (at(G, p) >= 0) { if (at(G, p) === i) return null; jump.push(at(G, p)); p = (p + 1) % LEN; } return { p, jump }; }
/* 마당 그림 12가지와 닭 */
const ZN = ['달걀', '병아리', '해바라기', '버섯', '달팽이', '애벌레', '무당벌레', '딸기', '옥수수', '네잎클로버', '물고기', '나비'], HC = ['#d8433a', '#2f74c4', '#3a9a4a', '#ee8f1e'];
const ZP = ['<path d="M50 10C70 10 84 42 84 62A34 32 0 0 1 16 62C16 42 30 10 50 10Z" fill="#fff3da" stroke="#d1b07a" stroke-width="4"/><circle cx="38" cy="54" r="5" fill="#e0c090"/><circle cx="60" cy="68" r="6" fill="#e0c090"/>',
  '<circle cx="50" cy="56" r="33" fill="#ffd93b"/><path d="M50 22q-6-14 4-18q0 8 8 9z" fill="#ffb91a"/><circle cx="39" cy="50" r="5" fill="#222"/><circle cx="61" cy="50" r="5" fill="#222"/><path d="M50 54l-9 8 9 7 9-7z" fill="#f0761e"/><path d="M40 89v8M60 89v8" stroke="#f0761e" stroke-width="5"/>',
  K.times(12, i => `<ellipse cx="50" cy="20" rx="8" ry="16" fill="#ffc61a" transform="rotate(${i * 30} 50 48)"/>`).join('') + '<circle cx="50" cy="48" r="17" fill="#7a4522"/><path d="M50 76v22" stroke="#4f9a3a" stroke-width="7"/>',
  '<path d="M38 54h24l5 36q-17 9-34 0z" fill="#fff0d8" stroke="#d9bd8e" stroke-width="3"/><path d="M8 56Q12 12 50 12T92 56Q50 68 8 56Z" fill="#d93a32"/><circle cx="32" cy="38" r="7" fill="#fff"/><circle cx="58" cy="28" r="8" fill="#fff"/><circle cx="74" cy="46" r="6" fill="#fff"/>',
  '<path d="M6 84Q6 70 20 72H84Q96 70 92 48Q90 40 84 46Q84 62 70 66L14 78Z" fill="#c9a26a"/><circle cx="46" cy="52" r="30" fill="#b5673a"/><path d="M46 52m-4 0a6 6 0 1 1 10 4a14 14 0 1 1-20-12a22 22 0 1 1 34 14" stroke="#6d3417" stroke-width="5" fill="none"/><path d="M84 46l-4-16M90 46l6-14" stroke="#c9a26a" stroke-width="4" stroke-linecap="round"/>',
  '<path d="M16 68a14 14 0 1 1 22-10a14 14 0 1 1 22 2a14 14 0 1 1 20-10" fill="none" stroke="#7cc04a" stroke-width="20" stroke-linecap="round"/><circle cx="78" cy="42" r="18" fill="#4f9a3a"/><circle cx="72" cy="40" r="4" fill="#fff"/><circle cx="85" cy="40" r="4" fill="#fff"/><path d="M72 26L66 12M84 26l6-14" stroke="#4f9a3a" stroke-width="4"/>',
  '<circle cx="50" cy="26" r="17" fill="#222"/><circle cx="50" cy="58" r="33" fill="#e2322c"/><path d="M50 26v65" stroke="#222" stroke-width="5"/><circle cx="34" cy="50" r="7" fill="#222"/><circle cx="66" cy="50" r="7" fill="#222"/><circle cx="36" cy="72" r="6" fill="#222"/><circle cx="64" cy="72" r="6" fill="#222"/><circle cx="43" cy="22" r="4" fill="#fff"/><circle cx="57" cy="22" r="4" fill="#fff"/>',
  '<path d="M50 96Q12 66 16 38Q32 22 50 32Q68 22 84 38Q88 66 50 96Z" fill="#e2323f"/><path d="M50 34Q30 34 24 18Q42 22 50 10Q58 22 76 18Q70 34 50 34Z" fill="#4f9a3a"/>' + [[36, 52], [56, 50], [44, 68], [62, 66], [51, 82]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.500" ry="4" fill="#ffe08a"/>`).join(''),
  '<path d="M50 6q18 16 16 50q-4 26-16 30q-12-4-16-30Q32 22 50 6z" fill="#ffd23a"/>' + K.times(12, i => `<circle cx="${40 + i % 3 * 10}" cy="${26 + (i / 3 | 0) * 11}" r="4.500" fill="#f0a81c"/>`).join('') + '<path d="M50 96Q22 84 24 46Q44 62 50 96Q56 62 76 46Q78 84 50 96z" fill="#5fa03a"/>',
  K.times(4, i => `<path d="M50 50Q22 40 28 20Q36 8 50 22Q64 8 72 20Q78 40 50 50Z" fill="#46a045" transform="rotate(${i * 90} 50 48)"/>`).join('') + '<path d="M52 52q4 26 16 42" stroke="#46a045" stroke-width="6" fill="none"/>',
  '<ellipse cx="44" cy="50" rx="34" ry="22" fill="#3f9ad8"/><path d="M72 50L96 30V70Z" fill="#2f7ab8"/><circle cx="26" cy="45" r="6" fill="#fff"/><circle cx="25" cy="45" r="3" fill="#222"/><path d="M44 34q9 16 0 32M57 35q8 15 0 30" stroke="#bfe3f7" stroke-width="4" fill="none"/>',
  '<path d="M48 50Q12 4 8 34Q8 54 48 52Q12 58 22 80Q36 94 50 54Q64 94 78 80Q88 58 52 52Q92 54 92 34Q88 4 52 50Z" fill="#b06ad0"/><circle cx="26" cy="36" r="7" fill="#ffd23a"/><circle cx="74" cy="36" r="7" fill="#ffd23a"/><path d="M50 34v46" stroke="#3a2348" stroke-width="7" stroke-linecap="round"/><path d="M48 34L38 18M52 34l10-16" stroke="#3a2348" stroke-width="3"/>'];
const pic = z => `<svg viewBox="0 0 100 100" aria-hidden="true">${ZP[z]}</svg>`;
const hen = (i, f, flip) => `<svg viewBox="0 0 110 100" aria-hidden="true"><g ${flip ? 'transform="translate(110 0) scale(-1 1)"' : ''}>${f.map((k, j) => `<path d="M80 62Q${88 + j * 4} ${14 + j * 9} ${100 + j * 2} ${8 + j * 15}Q${110} ${34 + j * 9} 80 62z" fill="${HC[k]}" stroke="#fff" stroke-width="2"/>`).join('')}<path d="M28 44Q26 74 54 80Q90 84 92 54Q72 66 54 48Q50 22 36 22Q26 26 28 44Z" fill="#fff" stroke="#7a6a58" stroke-width="3"/><path d="M28 24q-4-14 6-14q2-8 9-3q9-2 7 12q-10 6-22 5z" fill="#e2322c"/><path d="M26 36L10 42l16 5z" fill="#ffb01f"/><circle cx="36" cy="34" r="4" fill="#222"/><path d="M50 58q14 14 28 0q-2 16-16 15q-10-2-12-15z" fill="${HC[i]}"/><path d="M52 80v14M64 80v14" stroke="#ffb01f" stroke-width="5"/></g></svg>`;
document.body.classList.add('b-chickenchacha');
kit({
  lib: { goal },
  key: 'chickenchacha', ring: true, title: '치킨차차', min: 2, max: 4, open: true,
  rules: ['가운데에 그림 12장이 엎어져 있고, 둘레에는 같은 그림이 그려진 길 24칸이 있어요.', '차례가 되면 내 닭 바로 앞 칸의 그림이 무엇인지 보고, 같은 그림을 가운데에서 찾아 뒤집어요.', '맞으면 한 칸 나아가고 계속해요. 틀리면 다시 엎고 다음 사람 차례예요. 뒤집은 카드를 한 번 더 누르면 엎어져요.', '바로 앞에 다른 닭이 있으면, 그 닭들을 넘어 처음 나오는 빈칸의 그림을 찾아야 해요. 찾으면 뛰어넘으면서 그 닭들의 꽁지깃을 모두 가져와요.', '모든 꽁지깃을 모은 사람이 이겨요.'],
  setup(G) { G.F = shuffle(K.range(0, 11)); G.W = [...shuffle(K.range(0, 11)), ...shuffle(K.range(0, 11))]; G.D.forEach((d, i) => { d.p = Math.floor(LEN / G.N) * i; d.f = [i]; }); G.up = null; G.stage = 'play'; },
  todo: G => [G.t], moves: (G, i) => G.up ? [{ do: 'ok' }] : [{ do: 'flip', x: K.R(3) ? G.F.indexOf(G.W[goal(G, i).p]) : K.R(12) }],
  act(G, i, a) {
    if (G.up) { if (a.do !== 'ok') return false; const hit = G.up.hit; G.up = null; if (!hit) G.t = (i + 1) % G.N; return true; }
    if (a.do !== 'flip' || !(a.x >= 0 && a.x < 12)) return false; const g = goal(G, i), hit = G.F[a.x] === G.W[g.p]; G.up = { x: a.x, hit };
    if (hit) { G.D[i].p = g.p; const w = g.jump.flatMap(j => G.D[j].f.splice(0)); G.D[i].f.push(...w); K.say(G, `${K.nm(G, i)} 님이 맞혔어요!${w.length ? ` 꽁지깃 ${w.length}개를 빼앗았어요!` : ''}`); if (G.D[i].f.length === G.N) K.win(G, `${K.nm(G, i)} 님 승리!`); } else K.say(G, `${K.nm(G, i)} 님, 아쉬워요.`); return true;
  },
  score: G => ({ label: '꽁지깃', each: G.players.map((p, i) => [p.name, G.D[i].f.length]) }),
  view: G => ({ W: G.W, D: G.D.map(d => [d.p, d.f]), up: G.up ? { ...G.up, z: G.F[G.up.x] } : null, go2: G.stage === 'play' ? goal(G, G.t)?.p : -1 }),
  html(V, u) {
    const N = V.W.length, xy = (p, r) => { const a = -Math.PI / 2 + p * 2 * Math.PI / N; return [50 + r * Math.cos(a), 50 + r * Math.sin(a), p * 360 / N]; };
    const eggs = V.W.map((z, p) => { const [x, y, a] = xy(p, 43); return `<span data-cell="${p}" class="cc-e ${p === V.go2 && !V.up ? 'aim' : ''}" style="left:${x}%;top:${y}%;--a:${a}deg" role="img" aria-label="${ZN[z]} 알">${pic(z)}</span>`; }).join('');
    const hens = V.D.map(([p, f], i) => { const [x, y] = xy(p, 43); return `<span class="cc-k" data-w="${i}" data-at="${p}" style="left:${x}%;top:${y}%" role="img" aria-label="${u.nm(i)} 님의 닭, 꽁지깃 ${f.length}개">${hen(i, f, x > 50)}<b>${u.nm(i)}</b></span>`; }).join('');
    const yard = K.times(12, x => { const o = V.up?.x === x; return `<button data-turn="${o ? 1 : 0}" class="cc-t ${o ? 'up' : ''}" ${V.mine && (!V.up || o) ? `data-a="${K.J(o ? { do: 'ok' } : { do: 'flip', x })}"` : 'disabled'} aria-label="${x + 1}번 마당 타일${o ? `, ${ZN[V.up.z]}` : ''}">${o ? pic(V.up.z) : '<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M12 44q4-14 6 0M26 40q4-16 7 0M42 44q4-14 6 0M18 24q4-14 6 0M36 22q4-14 6 0" stroke="currentColor" stroke-width="4" fill="none" stroke-linecap="round"/></svg>'}</button>`; }).join('');
    const mid = `<div class="cc-b" data-loop="${N}">${eggs}<div class="cc-y">${yard}</div>${hens}</div>` + (V.over ? '' : u.msg(V.up ? V.up.hit ? '맞았어요!' : '다른 그림이에요' : u.mineT(), V.up ? V.up.hit ? V.mine ? '이 카드를 다시 눌러 엎고, 다음 카드를 뒤집어요.' : '한 칸 나아가고 한 번 더 뒤집어요.' : V.mine ? '그림과 자리를 기억하고, 이 카드를 다시 눌러 엎으면 다음 차례예요.' : '그림과 자리를 잘 기억해 둬요.' : `빨간 테두리 알과 같은 그림(<b>${ZN[V.W[V.go2]] || ''}</b>)을 마당에서 찾아요.`));
    const seat = (i, me) => [`<em>꽁지깃 ${V.D[i][1].length}</em>`, `<div class="cc-f">${V.D[i][1].map(k => `<svg viewBox="0 0 20 40" aria-hidden="true"><path d="M10 39Q-3 20 10 1Q23 20 10 39z" fill="${HC[k]}"/><path d="M10 39V8" stroke="#fff" stroke-width="1.500" opacity=".7"/></svg>`).join('')}</div>`, V.D[i][1].length ? '' : 'dim'];
    return u.table({ k: 'cc', seat, mid });
  },
});
}
