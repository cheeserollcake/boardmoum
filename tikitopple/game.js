/* 티키토플: 내 비밀 티키를 위로 올리기 */
{
const T = [['해', 'y'], ['달', 'b'], ['별', 'p'], ['불', 'r'], ['물', 't'], ['숲', 'g'], ['돌', 'k'], ['꽃', 'o'], ['땅', 'w']];
const CARD = { u1: ['1칸 위로', 1], u2: ['2칸 위로', 2], u3: ['3칸 위로', 3], bot: ['맨 아래로', 0], out: ['맨 아래 없애기', 0] };
const deal = G => { G.S = shuffle(K.range(0, 8)); G.D.forEach(d => { d.g = shuffle(K.range(0, 8)).slice(0, 3); d.h = ['u1', 'u1', 'u2', 'u3', 'bot', 'out', 'out']; d.first = true; }); G.t = (G.rd - 1) % G.N; G.stage = 'play'; };
const val = (G, d) => { const p = d.g.map(x => G.S.indexOf(x)); return [p[0] === 0 ? 9 : 0, p[1] >= 0 && p[1] < 2 ? 5 : 0, p[2] >= 0 && p[2] < 3 ? 2 : 0]; };
/* 티키 그림: 나무 조각상 아홉 가지 */
const TC = ['#e9a21c', '#3f74c0', '#8a58bd', '#d2452f', '#1f9a9a', '#4c9a3f', '#6d6a70', '#e0759a', '#9a6a3a'], CC = { u1: '#4c9a3f', u2: '#2f86b8', u3: '#8a58bd', bot: '#d28a1c', out: '#c0392b' };
const TOP = ['<path d="M80 3l5 9 10-5-2 10h-26l-2-10 10 5z" fill="#ffe27a"/>', '<path d="M88 2a12 12 0 1 0 6 16A13 13 0 0 1 88 2z" fill="#f2f6ff"/>', '<path d="M80 1l4 8 9 1-6 6 1 6H72l1-6-6-6 9-1z" fill="#fff"/>', '<path d="M80 1q12 9 6 20H72q-4-11 8-20z" fill="#ffb03a"/>', '<path d="M80 2q12 12 6 19H74q-6-7 6-19z" fill="#bff0f0"/>', '<path d="M80 21V8q-14-9-18 2q12-1 18 5q6-6 18-5q-4-11-18-2z" fill="#a8e07a"/>', '<path d="M64 21l5-13 9 4 8-7 11 16z" fill="#c9c6cc"/>', '<g fill="#fff"><circle cx="80" cy="6" r="5"/><circle cx="71" cy="13" r="5"/><circle cx="89" cy="13" r="5"/></g><circle cx="80" cy="13" r="4" fill="#ffd23a"/>', '<path d="M62 21l18-17 18 17z" fill="#d9a86a"/>'];
const EY = [[13, 9, 0], [10, 12, 0], [15, 6, 0], [13, 8, 14], [12, 12, 0], [14, 7, -10], [12, 6, 0], [11, 11, 0], [13, 8, 10]], MO = ['M52 68q28 15 56 0v7q-28 13-56 0z', 'M58 68h44v9H58z', 'M54 72q26-13 52 0q-26 13-52 0z', 'M52 66h56l-7 12H59z', 'M66 66h28q8 7 0 13H66q-8-6 0-13z', 'M52 70q28 9 56 0l-5 9H57z', 'M56 70h48v5H56z', 'M60 68q20 16 40 0z', 'M52 67h56v11H52z'];
const tiki = x => { const [rx, ry, r] = EY[x]; return `<svg viewBox="0 0 160 88" aria-hidden="true">${TOP[x]}<rect x="14" y="19" width="132" height="66" rx="13" fill="${TC[x]}"/><path d="M14 72h132v2q0 11-13 11H27q-13 0-13-11z" fill="#000" opacity=".18"/><path d="M3 40q0-11 11-9v26q-11 2-11-9zM157 40q0-11-11-9v26q11 2 11-9z" fill="${TC[x]}" stroke="#0003" stroke-width="2"/>${[50, 110].map((c, k) => `<g transform="rotate(${k ? -r : r} ${c} 44)"><ellipse cx="${c}" cy="44" rx="${rx + 5}" ry="${ry + 4}" fill="#0003"/><ellipse cx="${c}" cy="44" rx="${rx}" ry="${ry}" fill="#fff8e2"/><circle cx="${c}" cy="44" r="${Math.min(5, ry - 1)}" fill="#2a1a0a"/></g>`).join('')}<path d="M80 34l9 27H71z" fill="#0003"/><path d="${MO[x]}" fill="#2a1a0a"/><path d="M66 69v7M80 70v8M94 69v7" stroke="#fff8e2" stroke-width="4"/><path d="M24 27h112" stroke="#fff" stroke-width="4" stroke-dasharray="9 7" opacity=".5"/><text x="28" y="80" font-size="13" font-weight="900" fill="#fff">${T[x][0]}</text></svg>`; };
const up = n => `<svg viewBox="0 0 40 40" aria-hidden="true">${K.times(n, k => `<path d="M8 ${36 - k * 11}L20 ${24 - k * 11}L32 ${36 - k * 11}" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 ${36 - k * 11}L20 ${24 - k * 11}L32 ${36 - k * 11}" fill="none" stroke="${CC['u' + n]}" stroke-width="5.500" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</svg>`;
const ICON = { u1: up(1), u2: up(2), u3: up(3), bot: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3v24M9 18l11 12 11-12M6 36h28" fill="none" stroke="#d28a1c" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>', out: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 2q15 13 11 26q-3 9-11 10q-8-1-11-10q-2-9 4-14q1 6 4 7q-3-9 3-19z" fill="#e8562c"/><path d="M20 20q8 8 0 16q-8-8 0-16z" fill="#ffd23a"/></svg>' };
document.body.classList.add('b-tikitopple');
kit({
  lib: { val, CARD },
  key: 'tikitopple', ring: true, title: '티키토플', min: 2, max: 4,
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
  view: (G, i) => ({ pts: G.D.map(d => d.pts), S: G.S, g: G.D[i].g, h: G.D[i].h, f: G.D[i].first, L: G.D.map(d => d.h.length), all: G.stage === 'play' ? null : G.D.map(d => [d.g, d.got]), go: G.rd >= G.N ? '최종 결과 보기' : '다음 라운드' }),
  html(V, u) {
    const m = u.m, need = m.c && m.c !== 'out', G = [9, 5, 2], play = V.stage === 'play';
    const seat = (i, me) => { const a = V.all && V.all[i], g = a ? a[0] : me && !u.local || u.local && i === V.me ? V.g : null; return [`<em>${V.pts[i]}점</em>${play ? `<small>카드 ${V.L[i]}장</small>` : ''}`, g ? `<div class="tt-g">${g.map((x, k) => `<div class="${V.S.includes(x) ? '' : 'out'}"><span class="tk">${tiki(x)}</span>${a ? `+${a[1][k]}` : `${['맨 위', '2등 안', '3등 안'][k]} ${G[k]}점`}</div>`).join('')}</div>` : '<small>비밀 목표 3개</small>']; };
    const pole = `<div class="tt-pole">${V.S.map((x, k) => { const g = play ? V.g.indexOf(x) : -1, b = play && V.mine && need; return `<div><span class="n">${k + 1}</span><${b ? 'button' : 'span'} class="tk" data-fl="t${x}" ${b ? `data-s="${K.J({ x: m.x === x ? null : x })}" aria-pressed="${m.x === x}"` : 'role="img"'} aria-label="${k + 1}번째 ${T[x][0]} 티키">${tiki(x)}</${b ? 'button' : 'span'}>${g >= 0 ? `<span class="gl">${G[g]}</span>` : ''}</div>`; }).join('')}</div>`;
    const mid = pole + (V.over ? '' : V.all ? u.msg('비밀 목표 공개!') : u.msg(u.mineT(), V.mine ? !m.c ? '쓸 카드를 먼저 골라요.' : need && m.x == null ? '움직일 티키를 눌러요.' : '카드를 쓸 수 있어요.' : '티키를 움직이고 있어요.'));
    const act = play ? `<div class="tt-h">${V.h.map((c, j) => `<button class="tt-c" style="--c:${CC[c]}" data-s="${K.J({ c, at: j, x: null })}" aria-pressed="${m.at === j}" ${!V.mine || c === 'out' && V.f ? 'disabled' : ''}>${ICON[c]}${CARD[c][0]}</button>`).join('')}</div>${V.mine ? u.btn(!m.c ? '카드를 골라요' : need && m.x == null ? '위에서 티키를 골라요' : '카드 쓰기', { do: 'use', c: m.c, x: m.x ?? -1 }, { k: 'go wide', dis: !m.c || need && m.x == null }) : ''}` : '';
    return u.table({ k: 'tt', seat, mid, act, now: play ? [V.t] : [] });
  },
});
}
