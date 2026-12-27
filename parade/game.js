/* 퍼레이드: 행렬에 카드를 붙이고 되도록 적게 가져오기 */
{
const C = ['r', 'b', 'g', 'y', 'p', 'k'], NAME = ['빨강', '파랑', '초록', '노랑', '보라', '검정'];
const col = x => x % 6, num = x => Math.floor(x / 6), cd = (u, x, o = {}) => u.c(num(x), { c: C[col(x)], u: NAME[col(x)], ...o });
const taken = (L, x) => { const n = num(x), m = L.length - n; return L.filter((y, k) => k < m && (col(y) === col(x) || num(y) <= n)); };
const cnt = (d, c) => d.got.filter(x => col(x) === c).length;
const sort = a => a.sort((x, y) => col(x) - col(y) || x - y);
function score(G) {
  G.D.forEach((d, i) => { d.flip = K.range(0, 5).filter(c => { const n = cnt(d, c), o = Math.max(...G.D.map((e, j) => j === i ? 0 : cnt(e, c))); return n && (G.N === 2 ? n >= o + 2 : n >= o); }); d.pts = K.sum(d.got.map(x => d.flip.includes(col(x)) ? 1 : num(x))); });
  K.finish(G, G.D.map(d => d.pts), { low: true, tie: G.D.map(d => -d.got.length) });
}
/* 카드 그림: 이상한 나라의 여섯 손님이 행진함. 색마다 한 명 */
const PC = [['#c8323c', '#f7c9c6'], ['#2f6fb8', '#c6dcf4'], ['#3d8a45', '#cfe8c8'], ['#d99a12', '#fbe8b0'], ['#8450a8', '#e2cff0'], ['#33363f', '#d5d6dc']];
const WHO = ['여왕', '소녀', '애벌레', '모자 장수', '고양이', '토끼'];
const FIG = [
  '<path d="M20 86q10-38 30-38t30 38z" fill="A"/><circle cx="50" cy="38" r="17" fill="#ffe3cf"/><path d="M31 27l5-17 8 9 6-12 6 12 8-9 5 17z" fill="#f4c430" stroke="#a97a00" stroke-width="2"/><path d="M34 34q-4 16 3 22M66 34q4 16-3 22" stroke="#5b2a1c" stroke-width="6" fill="none"/><path d="M50 60l6 7-6 8-6-8z" fill="#fff"/>',
  '<path d="M24 88q6-40 26-40t26 40z" fill="A"/><path d="M36 88q2-26 14-26t14 26z" fill="#fff"/><circle cx="50" cy="35" r="17" fill="#ffe3cf"/><path d="M31 42q-4-28 19-28t19 28q3 12-3 18q0-22-6-28q-14 2-22-4q-4 8-4 32q-6-6-3-18z" fill="#f0c04a"/><path d="M38 17q12-8 24 0" stroke="A" stroke-width="5" fill="none"/>',
  '<path d="M12 84q-2-18 14-18q2-16 18-14q4-16 20-12" stroke="A" stroke-width="22" stroke-linecap="round" fill="none"/><circle cx="68" cy="32" r="17" fill="A"/><path d="M60 16l-6-9M76 16l5-9" stroke="A" stroke-width="4" stroke-linecap="round"/><path d="M16 74v9M34 64v9M52 54v9" stroke="#fff" stroke-width="3" opacity=".6"/>',
  '<path d="M22 88q6-34 28-34t28 34z" fill="A"/><circle cx="50" cy="45" r="15" fill="#ffe3cf"/><path d="M26 32h48v6H26zM33 6h34l-3 27H36z" fill="#5a3b1a"/><path d="M35 24h30l-1 8H36z" fill="A"/><path d="M42 58l8 6 8-6v12l-8-5-8 5z" fill="#c8323c"/>',
  '<path d="M20 88q2-34 30-34t30 34z" fill="A"/><path d="M26 22l4 20h40l4-20-13 9H39z" fill="A"/><ellipse cx="50" cy="42" rx="24" ry="19" fill="A"/><path d="M34 46q16 20 32 0q-16 7-32 0z" fill="#fff"/><path d="M78 84q14-10 6-28" stroke="A" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M26 70h16M58 70h16M30 80h14M56 80h14" stroke="#fff" stroke-width="3.500" opacity=".6"/>',
  '<path d="M24 88q4-32 26-32t26 32z" fill="A"/><path d="M38 34Q28 2 38 2t8 30zM62 34Q72 2 62 2t-8 30z" fill="#fff" stroke="A" stroke-width="2.500"/><ellipse cx="50" cy="42" rx="18" ry="16" fill="#fff" stroke="A" stroke-width="2.500"/><circle cx="50" cy="76" r="8" fill="#f4c430" stroke="#a97a00" stroke-width="2"/><path d="M50 76v-5M50 76h4" stroke="#333" stroke-width="2"/>'];
const EYE = [[44, 38, 56, 38], [44, 37, 56, 37], [63, 31, 74, 31], [45, 46, 55, 46], [42, 38, 58, 38], [44, 41, 56, 41]];
const pc = (x, o = {}) => { const c = col(x), [A, B] = PC[c], e = EYE[c], b = o.s || o.t, T = b ? 'button' : 'span'; return `<${T} class="pr-c ${o.k || ''} ${o.on ? 'on' : ''}" ${o.s ? `data-s="${K.J(o.s)}"` : o.t ? `data-t="${K.J(o.t)}"` : ''} ${b ? `aria-pressed="${!!o.on}"` : 'role="img"'} aria-label="${NAME[c]} ${num(x)}${o.f ? ', 1점으로 셈' : ''}">${o.f ? `<svg viewBox="0 0 100 146"><rect x="2" y="2" width="96" height="142" rx="11" fill="${A}" stroke="#fff" stroke-width="4"/><text x="50" y="92" fill="#fff" font-size="52" font-weight="900" text-anchor="middle">1</text></svg>` : `<svg viewBox="0 0 100 146"><rect x="2" y="2" width="96" height="142" rx="11" fill="${B}" stroke="${A}" stroke-width="4"/><path d="M4 118Q50 100 96 118V134Q96 142 88 142H12Q4 142 4 134Z" fill="${A}" opacity=".3"/><g transform="translate(6 44) scale(.88)">${FIG[c].replaceAll('"A"', `"${A}"`)}<circle cx="${e[0]}" cy="${e[1]}" r="2.500" fill="#222"/><circle cx="${e[2]}" cy="${e[3]}" r="2.500" fill="#222"/></g><circle cx="20" cy="22" r="17" fill="${A}"/><text x="20" y="30" fill="#fff" font-size="${num(x) > 9 ? 20 : 24}" font-weight="900" text-anchor="middle">${num(x)}</text><text x="86" y="137" fill="${A}" font-size="20" font-weight="900" text-anchor="middle">${num(x)}</text></svg>`}</${T}>`; };
const pback = `<span class="pr-c"><svg viewBox="0 0 100 146"><rect x="2" y="2" width="96" height="142" rx="11" fill="#6b3f7f" stroke="#fff" stroke-width="4"/>${K.times(12, k => `<path d="M${18 + k % 3 * 32} ${22 + (k >> 2) * 0 + Math.floor(k / 3) * 34}l10 14-10 14-10-14z" fill="#d9b8ea" opacity=".6"/>`).join('')}</svg></span>`;
document.body.classList.add('b-parade');
kit({
  lib: { taken, col, num },
  key: 'parade', ring: true, title: '퍼레이드', min: 2, max: 6,
  rules: ['6가지 색, 0부터 10까지의 카드예요. 숫자는 벌점이에요.', '차례가 되면 손에서 한 장을 행렬 맨 뒤에 붙여요.', '낸 카드의 숫자만큼, 그 바로 앞의 카드들은 안전해요. (3을 내면 바로 앞 3장은 안전)', '안전하지 않은 카드 중에서 색이 같거나, 숫자가 낸 카드와 같거나 작은 카드는 모두 내가 가져와요.', '누군가 6가지 색을 모두 모으거나 카드 더미가 떨어지면, 모두 한 번씩 더 내고 끝나요. 그다음 남은 4장 중 2장을 골라 내 벌점에 더해요.', '색마다 가장 많이 가진 사람은 그 색 카드를 한 장에 1점으로만 계산해요. (둘이 할 때는 2장 이상 더 많아야 해요.) 벌점이 가장 적은 사람이 이겨요.'],
  setup(G) { G.deck = shuffle(K.range(0, 65)); G.D.forEach(d => { d.h = sort(G.deck.splice(0, 5)); d.got = []; }); G.L = G.deck.splice(0, 6); G.last = -1; G.stage = 'play'; },
  todo: G => G.stage === 'pick' ? G.D.flatMap((d, i) => d.h.length > 2 ? [i] : []) : [G.t],
  moves: (G, i) => G.stage === 'pick' ? [{ do: 'pick', x: shuffle(G.D[i].h).slice(0, 2) }] : G.D[i].h.map(x => ({ do: 'play', x })),
  act(G, i, a) {
    const d = G.D[i];
    if (G.stage === 'pick') { if (a.do !== 'pick' || a.x?.length !== 2 || a.x[0] === a.x[1] || !a.x.every(x => d.h.includes(x))) return false; d.got.push(...a.x); sort(d.got); d.h = []; if (!this.todo(G).length) score(G); return true; }
    if (a.do !== 'play' || !d.h.includes(a.x)) return false; const t = taken(G.L, a.x); d.h.splice(d.h.indexOf(a.x), 1); G.L = G.L.filter(x => !t.includes(x)); G.L.push(a.x); d.got.push(...t); sort(d.got);
    K.say(G, `${K.nm(G, i)} 님이 ${NAME[col(a.x)]} ${num(a.x)}{을} 내고 ${t.length ? `${t.length}장을 가져갔어요.` : '한 장도 안 가져갔어요!'}`);
    if (G.last < 0) { if (G.deck.length) d.h.push(G.deck.pop()); sort(d.h); if (!G.deck.length || new Set(d.got.map(col)).size === 6) { G.last = i; K.say(G, '이제 모두 한 번씩만 더 해요!'); } }
    else if (i === G.last) { G.stage = 'pick'; return true; }
    G.t = (i + 1) % G.N; return true;
  },
  view: (G, i) => ({ L: G.L, h: G.D[i].h, T: G.t === i && G.stage === 'play' ? Object.fromEntries(G.D[i].h.map(x => [x, taken(G.L, x)])) : {}, D: G.D.map(d => d.got), F: G.D.map(d => d.flip || []), left: G.deck.length, pts: G.D.map(d => d.pts), last: G.last >= 0, sim: G.stage === 'pick' }),
  html(V, u) {
    const m = u.m, st = V.stage, n = m.c == null ? -1 : num(m.c), t = V.T[m.c] || [], p = m.x || [];
    // 가져온 카드: 색깔끼리 겹쳐 놓음
    const seat = (i, me) => { const G = K.range(0, 5).map(c => V.D[i].filter(x => col(x) === c)).filter(L => L.length); return [`<em>${V.D[i].length}장</em>${V.over ? `<small>벌점 ${V.pts[i]}</small>` : `<small>${G.length}/6색</small>`}`, `<div class="pr-g">${G.map(L => { const f = V.F[i].includes(col(L[0])); return `<div class="pr-st ${f ? 'flip' : ''}">${L.map(x => pc(x, { f })).join('')}</div>`; }).join('') || '<span class="mini">가져온 카드가 없어요</span>'}</div>`]; };
    const line = `<div class="pr-way"><div class="pr-dk">${u.pile(V.left, pback, { per: 6 })}</div><div class="pr-l">${V.L.map((x, k) => pc(x, { k: n >= 0 ? t.includes(x) ? 'take' : k >= V.L.length - n ? 'safe' : 'far' : '' })).join('')}${V.mine && V.stage === 'play' && V.h.length ? pc(m.c ?? V.h[0], { k: m.c != null ? 'ghost' : 'hid' }) : ''}</div></div>`;
    const mid = V.over ? '' : line + (st === 'pick' ? u.msg('마지막으로 2장을 골라요', '남은 손패 중 2장을 내 앞에 놓아요. 벌점에 더해져요.') : u.msg(u.mineT(), n >= 0 ? t.length ? `이 카드를 내면 <b>${t.length}장</b>을 가져와요. 바로 앞 ${n}장은 안전해요.` : '이 카드를 내면 한 장도 가져오지 않아요!' : V.last ? '마지막 바퀴예요!' : V.mine ? '낼 카드를 골라요. 무엇을 가져올지 미리 보여 줘요.' : '행렬은 더미에서 나와 오른쪽으로 이어져요.'));
    const hand = V.h.length && !V.over ? `<div class="pr-h">${V.h.map(x => pc(x, st === 'pick' ? { t: ['x', x, 2], on: p.includes(x) } : { s: V.mine ? { c: m.c === x ? null : x } : null, on: m.c === x })).join('')}</div>` : '';
    const act = V.over ? '' : hand + (st === 'pick' ? V.h.length > 2 ? u.btn('이 2장 놓기', { do: 'pick', x: p }, { k: 'go wide', dis: p.length !== 2 }) : '<p>모두 고르면 점수를 계산해요.</p>' : V.mine ? u.btn('행렬에 붙이기', { do: 'play', x: m.c }, { k: 'go wide', dis: m.c == null }) : '');
    return u.table({ k: 'pr', seat, mid, act, now: st === 'play' ? [V.t] : [] });
  },
});
}
