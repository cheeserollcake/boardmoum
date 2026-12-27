/* 라스베가스: 주사위를 놓아 지폐 차지하기. 같은 수면 모두 무효 */
{
const C = ['r', 'b', 'g', 'o', 'p'], money = () => shuffle([[1, 6], [2, 8], [3, 8], [4, 6], [5, 6], [6, 5], [7, 5], [8, 5], [9, 5]].flatMap(([v, n]) => Array(n).fill(v)));
const round = G => { G.C = K.times(6, () => { const b = []; while (K.sum(b) < 5) { if (!G.bank.length) G.bank = money(); b.push(G.bank.pop()); } return { b: b.sort((x, y) => y - x), d: G.D.map(() => 0) }; }); G.D.forEach(d => { d.left = 8; }); G.t = (G.rd - 1) % G.N; G.stage = 'play'; roll(G); };
const roll = G => { G.rk = K.rk(); G.dice = K.times(G.D[G.t].left, () => 1 + K.R(6)).sort(); };
function pay(G) { G.C.forEach((c, k) => { const L = c.d.map((n, i) => [n, i]).filter(([n]) => n && c.d.filter(x => x === n).length === 1).sort((a, b) => b[0] - a[0]); c.w = []; c.b.forEach((v, j) => { if (L[j]) { G.D[L[j][1]].won += v; c.w.push(L[j][1]); } }); }); G.stage = 'end'; }
/* 카지노 간판 여섯 개와 주사위, 지폐 */
const NEON = [['황금 조개', '#ffc93c', '<path d="M50 62Q20 60 16 34Q32 16 50 16T84 34Q80 60 50 62Z" fill="#ffc93c"/><path d="M50 62V18M50 62L30 22M50 62L70 22M50 62L19 34M50 62L81 34" stroke="#b07a00" stroke-width="3"/>'], ['달빛 궁전', '#6fd3ff', '<path d="M58 14a25 25 0 1 0 18 40A28 28 0 0 1 58 14z" fill="#6fd3ff"/><path d="M74 16l3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#fff"/>'], ['불새', '#ff6b4a', '<path d="M50 64Q30 50 34 34Q40 42 44 36Q42 22 54 12Q54 26 62 32Q68 36 66 24Q80 44 50 64Z" fill="#ff6b4a"/><path d="M50 62q-9-10 0-22q9 12 0 22z" fill="#ffd23a"/>'], ['초록 오아시스', '#5be08a', '<path d="M48 64Q52 42 46 30" stroke="#b3793c" stroke-width="6" fill="none"/><path d="M46 30Q28 16 16 30Q32 26 46 30Q44 10 60 10Q48 18 46 30Q66 16 80 32Q62 26 46 30" fill="#5be08a"/><path d="M22 66q28-9 56 0z" fill="#ffe08a"/>'], ['분홍 플라밍고', '#ff8ad0', '<path d="M40 64V44M50 64V44" stroke="#ff8ad0" stroke-width="3"/><ellipse cx="46" cy="38" rx="18" ry="11" fill="#ff8ad0"/><path d="M60 34Q78 26 66 14Q58 8 56 18" stroke="#ff8ad0" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M56 18l-6 5 8 1z" fill="#333"/>'], ['보라 왕관', '#b98cff', '<path d="M18 58L14 22l18 14 18-24 18 24 18-14-4 36z" fill="#b98cff"/><circle cx="50" cy="44" r="6" fill="#ffd23a"/><path d="M18 62h64" stroke="#ffd23a" stroke-width="6"/>']];
const sign = k => `<svg class="sg" viewBox="0 0 100 96" aria-hidden="true"><rect x="2" y="2" width="96" height="92" rx="13" fill="#120a26" stroke="${NEON[k][1]}" stroke-width="3"/>${K.times(9, j => `<circle cx="${10 + j * 10}" cy="8" r="1.800" fill="${j % 2 ? '#fff' : NEON[k][1]}"/>`).join('')}<g transform="translate(8 9) scale(.84)">${NEON[k][2]}</g><circle cx="84" cy="80" r="13" fill="${NEON[k][1]}"/><text x="84" y="87" font-size="19" font-weight="900" text-anchor="middle" fill="#120a26">${k + 1}</text><text x="36" y="86" font-size="11.500" font-weight="800" text-anchor="middle" fill="${NEON[k][1]}">${NEON[k][0]}</text></svg>`;
const PIP = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
const die = (v, c) => `<span class="ld" style="--c:${K.col[c]}" ${v ? `role="img" aria-label="${v}"` : ''}>${v ? K.times(9, i => `<i class="${PIP[v].includes(i) ? 'p' : ''}"></i>`).join('') : ''}</span>`;
const bill = (v, off, w) => `<span class="lv-m ${off ? 'off' : ''}" ${w === undefined ? '' : `data-own="${w}"`}>${v}만</span>`;
document.body.classList.add('b-lasvegas');
kit({
  key: 'lasvegas', ring: true, title: '라스베가스', min: 2, max: 5, open: true,
  rules: ['카지노 6곳에 상금이 놓여요. 모두 주사위 8개씩 가지고 시작해요.', '차례가 되면 남은 주사위를 모두 굴려요. 나온 눈 하나를 골라, 그 눈의 주사위를 전부 같은 번호 카지노에 놓아요.', '모두 주사위를 다 놓으면 카지노마다 주사위가 많은 사람부터 큰 상금을 가져가요.', '주사위 개수가 같은 사람들은 서로 무효! 아무것도 못 받아요.', '4라운드 동안 상금을 가장 많이 모은 사람이 이겨요.'],
  options: [{ key: 'rounds', label: '라운드', values: [[2, '2번'], [3, '3번'], [4, '4번']], def: 4 }],
  setup(G) { G.bank = money(); G.D.forEach(d => d.won = 0); round(G); },
  next(G) { if (G.rd >= G.cfg.rounds) return K.finish(G, G.D.map(d => d.won), { unit: '만 원' }); G.rd++; round(G); },
  todo: G => [G.t], moves: G => [...new Set(G.dice)].map(v => ({ do: 'put', v })),
  act(G, i, a) {
    const n = G.dice.filter(x => x === a.v).length; if (a.do !== 'put' || !n) return false; G.C[a.v - 1].d[i] += n; G.D[i].left -= n; K.say(G, `${K.nm(G, i)} 님이 ${a.v}번에 주사위 ${n}개를 놓았어요.`);
    const t = K.next(G, i, j => G.D[j].left); if (t < 0) pay(G); else { G.t = t; roll(G); } return true;
  },
  score: G => ({ label: `${G.rd}/${G.cfg.rounds}라운드`, each: G.players.map((p, i) => [p.name, G.D[i].won + '만']) }),
  view: G => ({ C: G.C, dice: G.dice, rk: G.rk, L: G.D.map(d => d.left), W: G.D.map(d => d.won), go: G.rd >= G.cfg.rounds ? '최종 결과 보기' : '다음 라운드' }),
  html(V, u) {
    const play = V.stage === 'play', end = V.stage === 'end', ds = (n, v, c, k = '') => K.times(n, () => die(v, c)).join('');
    const seat = (i, me) => [`<em>${V.W[i]}만</em>`, play ? `<div class="lv-l">${ds(V.L[i], 0, C[i])}</div>` : '', ''];
    if (V.over) return u.table({ k: 'lv2', seat, mid: '' });
    const cas = V.C.map((c, k) => { const tie = c.d.map((n, i) => n && c.d.filter(x => x === n).length > 1); return `<section class="lv-c" style="--n:${NEON[k][1]}" aria-label="${k + 1}번 카지노">${sign(k)}<div class="lv-b">${c.b.map((v, j) => play ? bill(v) : `<div class="lv-w">${bill(v, c.w[j] == null, c.w[j] ?? -1)}<span>${c.w[j] == null ? '주인 없음' : `→ ${u.nm(c.w[j])}`}</span></div>`).join('')}</div><div class="lv-d">${c.d.map((n, i) => n ? `<span class="${tie[i] ? 'tie' : ''}" title="${u.nm(i)} ${n}개">${ds(n, k + 1, C[i])}</span>` : '').join('')}</div></section>`; }).join('');
    const G = [...new Set(V.dice)], roll = `<div class="lv-r" data-dice="${V.rk}" data-late data-by="${V.t}">${G.map(v => { const n = V.dice.filter(x => x === v).length, s = `${ds(n, v, C[V.t])}`; return V.mine ? `<button class="grp" data-a="${K.J({ do: 'put', v })}" aria-label="${v}번 카지노에 ${n}개 놓기">${s}</button>` : `<span class="grp">${s}</span>`; }).join('')}</div>`;
    const mid = `<div class="lv-g">${cas}</div>` + u.msg(end ? `${V.rd}라운드 상금 나누기` : u.mineT(), end ? '개수가 같은 사람들은 서로 무효예요.' : V.mine ? '' : '주사위를 굴렸어요.') + (play && !V.mine ? roll : '');
    return u.table({ k: 'lv2', seat, mid, act: play && V.mine ? `<p><b>놓을 눈을 하나 골라요.</b> 고른 눈의 주사위를 모두 같은 번호 카지노에 놓아요.</p>${roll}` : '', now: play ? [V.t] : [] });
  },
});
}
