/* 바퀴벌레 포커 로얄: "이건 바퀴벌레야!" 참말일까 거짓말일까. 왕관을 쓴 동물은 벌칙 더미까지 데려옴
   카드: 0~6 동물, 10~16 왕관을 쓴 동물, 20 만능(동물 이름이면 늘 참말), 21 검정(늘 거짓말). 선언: 0~6 동물, 7 로얄 */
{
const Z = ['노린재', '바퀴벌레', '박쥐', '파리', '두꺼비', '쥐', '전갈', '로얄'], BGC = ['#7fb24a', '#b5763f', '#7c6bb0', '#5b8fb5', '#5c9c57', '#9a8d84', '#d0763a'];
const truth = (c, s) => c === 21 ? false : c === 20 ? s < 7 : s === 7 ? c >= 10 : c % 10 === s, name = c => c === 20 ? '만능 카드' : c === 21 ? '검정 카드' : (c >= 10 ? '왕관을 쓴 ' : '') + Z[c % 10];
const LIM = G => G.N === 2 ? 5 : 4;
const begin = (G, i) => { G.t = i; G.pass = null; G.stage = 'give'; if (!G.D[i].h.length) K.win(G, `${K.nm(G, i)} 님이 졌어요!`); };
function put(G, i, c) {                                   // i 앞에 카드를 펼쳐 놓음
  const d = G.D[i]; d.up.push(c); d.up.sort((a, b) => a % 10 - b % 10 || a - b);
  while (c >= 10 && c < 20 && G.pen.length) { c = G.pen.pop(); if (c >= 20) { d.h.push(c); K.say(G, `벌칙 더미에서 ${name(c)}{이} 나와 ${K.nm(G, i)} 님이 손에 넣었어요.`); break; } d.up.push(c); d.up.sort((a, b) => a % 10 - b % 10 || a - b); K.say(G, `왕관 때문에 벌칙 더미의 ${name(c)}도 가져가요!`); }
  if (K.range(0, 6).some(t => d.up.filter(x => x % 10 === t).length >= LIM(G))) K.win(G, `${K.nm(G, i)} 님이 졌어요!`);
}
/* 동물 그림(100x100) */
const eye = (x, y, r = 6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + 1}" cy="${y + 1}" r="${r * .5}" fill="#1b1b1b"/>`;
const PIC = [
  '<path d="M50 20L78 44L70 78L50 90L30 78L22 44Z" fill="#4f7f2a"/><path d="M50 34v54M30 50l20-10 20 10" stroke="#345a18" stroke-width="3" fill="none"/><path d="M22 48L8 40M24 62L8 64M30 76L16 86M78 48l14-8M76 62l16 2M70 76l14 10" stroke="#345a18" stroke-width="4" stroke-linecap="round"/><path d="M42 22L34 8M58 22l8-14" stroke="#345a18" stroke-width="3"/>' + eye(42, 31) + eye(58, 31),
  '<ellipse cx="50" cy="58" rx="22" ry="33" fill="#7a3d17"/><path d="M50 40v50" stroke="#4d2208" stroke-width="3"/><ellipse cx="50" cy="29" rx="17" ry="13" fill="#9c5524"/><path d="M41 19Q28 2 12 8M59 19Q72 2 88 8" stroke="#4d2208" stroke-width="3" fill="none"/><path d="M29 48L10 40M28 62L8 66M32 78L16 92M71 48l19-8M72 62l20 4M68 78l16 14" stroke="#4d2208" stroke-width="4" stroke-linecap="round"/>' + eye(43, 29) + eye(57, 29) + '<path d="M44 38q6 4 12 0" stroke="#fff" stroke-width="2" fill="none"/>',
  '<path d="M50 44Q34 20 4 34Q14 40 13 56Q24 50 30 62Q38 56 44 68H56Q62 56 70 62Q76 50 87 56Q86 40 96 34Q66 20 50 44Z" fill="#3f3266"/><ellipse cx="50" cy="56" rx="14" ry="20" fill="#5a4a8c"/><path d="M40 42l-4-17 12 11M60 42l4-17-12 11" fill="#5a4a8c"/>' + eye(44, 49, 5) + eye(56, 49, 5) + '<path d="M46 60l2 6 2-6M50 60l2 6 2-6" fill="#fff"/>',
  '<ellipse cx="26" cy="52" rx="24" ry="13" fill="#dcecf5" opacity=".9" transform="rotate(-28 26 52)"/><ellipse cx="74" cy="52" rx="24" ry="13" fill="#dcecf5" opacity=".9" transform="rotate(28 74 52)"/><ellipse cx="50" cy="62" rx="16" ry="24" fill="#2b3a48"/><path d="M36 58h28M36 70h28" stroke="#53697c" stroke-width="3"/><circle cx="38" cy="33" r="13" fill="#c4384a"/><circle cx="62" cy="33" r="13" fill="#c4384a"/><circle cx="41" cy="30" r="4" fill="#fff"/><circle cx="65" cy="30" r="4" fill="#fff"/><path d="M50 40v9" stroke="#111" stroke-width="4"/>',
  '<ellipse cx="50" cy="64" rx="36" ry="25" fill="#3f7d3a"/><path d="M16 74q-9 14 6 15h14M84 74q9 14-6 15H64" stroke="#2f6230" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="32" cy="36" r="14" fill="#3f7d3a"/><circle cx="68" cy="36" r="14" fill="#3f7d3a"/>' + eye(32, 35, 9) + eye(68, 35, 9) + '<path d="M26 62q24 18 48 0" stroke="#1d3f1c" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="38" cy="76" r="4" fill="#8fc36b"/><circle cx="60" cy="79" r="5" fill="#8fc36b"/>',
  '<path d="M74 72Q98 80 92 50" stroke="#c58d86" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="52" cy="66" rx="28" ry="21" fill="#6f655f"/><path d="M22 70L6 58Q22 34 44 44Z" fill="#6f655f"/><circle cx="42" cy="36" r="12" fill="#8d817a"/><circle cx="42" cy="36" r="6" fill="#e0aaa3"/>' + eye(29, 53, 5) + '<circle cx="8" cy="59" r="4" fill="#e0868a"/><path d="M12 62L0 68M12 60L-1 60" stroke="#333" stroke-width="1.500"/><path d="M40 84v7M62 84v7" stroke="#c58d86" stroke-width="5" stroke-linecap="round"/>',
  '<path d="M50 78Q80 78 80 50Q80 22 54 20" stroke="#a8461a" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M56 12L42 20L56 28Z" fill="#6b2608"/><ellipse cx="44" cy="70" rx="24" ry="15" fill="#c25a22"/><path d="M24 60Q8 54 10 40M26 80Q10 88 6 76" stroke="#a8461a" stroke-width="6" fill="none"/><path d="M4 42q2-14 12-14l-3 9 9-1q-2 11-13 11zM0 78q-2-12 7-15l0 9 8 2q-5 9-13 8z" fill="#c25a22"/><path d="M38 84l-5 10M48 85l-1 10M58 83l5 10" stroke="#a8461a" stroke-width="4"/>' + eye(29, 65, 5) + eye(29, 76, 5),
];
const crown = '<g><path d="M27 21L23 1l13 9L50-4l14 14 13-9-4 20z" fill="#ffd23a" stroke="#a97500" stroke-width="2.500" stroke-linejoin="round"/><circle cx="50" cy="12" r="3.500" fill="#d8344a"/></g>';
const face = (c, o = {}) => { const b = o.s || o.t || o.a, T = b ? 'button' : 'span', bg = c === 20 ? 'url(#none)' : ''; return `<${T} class="ck-c ${c >= 10 && c < 20 ? 'roy' : ''} ${o.on ? 'on' : ''} ${o.k || ''}" style="--c:${c < 20 ? BGC[c % 10] : c === 20 ? '#e7a92b' : '#25252b'}" ${o.a ? `data-a="${K.J(o.a)}"` : o.s ? `data-s="${K.J(o.s)}"` : o.t ? `data-t="${K.J(o.t)}"` : 'role="img"'} aria-label="${name(c)}"><svg viewBox="-4 -8 108 108" aria-hidden="true">${c < 20 ? (c >= 10 ? `<g transform="translate(9 15) scale(.82)">${PIC[c % 10]}</g><g transform="translate(20 2) scale(.6)">${crown}</g>` : PIC[c]) : c === 20 ? K.range(0, 6).map(t => `<g transform="translate(${[4, 38, 70, 20, 54, 4, 60][t]} ${[2, 0, 6, 34, 34, 66, 66][t]}) scale(.32)">${PIC[t]}</g>`).join('') : '<circle cx="50" cy="46" r="34" fill="#3b3b44"/><path d="M32 28l36 36M68 28L32 64" stroke="#e2e2ea" stroke-width="9" stroke-linecap="round"/>'}</svg><small>${c === 20 ? '만능' : c === 21 ? '없음' : Z[c % 10]}</small></${T}>`; };
const back = '<span class="ck-c back"><b>?</b></span>';
kit({
  lib: { truth, LIM },
  key: 'cockroach', ring: true, title: '바퀴벌레 포커 로얄', min: 2, max: 6,
  rules: ['동물 7가지가 8장씩, 왕관을 쓴 로얄이 동물마다 1장씩, 특수 카드가 2장 있어요. 이기는 사람은 없고, 한 사람만 져요!', '7장은 벌칙 더미로 두고 맨 위 한 장을 펼쳐요. 나머지는 똑같이 나눠 가져요.', '차례가 되면 카드 한 장을 골라 한 사람에게 엎어서 주며 "바퀴벌레야!"처럼 동물 이름이나 "로얄이야!"라고 말해요. 거짓말도 괜찮아요.', '받은 사람은 참말인지 거짓말인지 맞혀요. 맞히면 준 사람이, 틀리면 받은 사람이 그 카드를 앞에 펼쳐 놓아요.', '자신 없으면 카드를 몰래 보고, 아직 못 본 사람에게 다시 넘길 수 있어요. 말을 바꿔도 돼요.', '왕관을 쓴 동물은 그 동물이기도 하고 로얄이기도 해요. 앞에 놓게 되면 벌칙 더미의 맨 위 카드도 함께 가져가요.', '만능 카드는 어떤 동물이라고 말해도 참말이에요. (로얄은 거짓말) 검정 카드는 무엇이라고 말해도 거짓말이에요.', '특수 카드를 받게 되면 손에 넣고, 그 대신 마지막에 말한 것과 맞는 카드 한 장이나 아무 카드 두 장을 손에서 골라 앞에 놓아요.', '같은 동물 4장이 앞에 놓이거나, 차례인데 낼 카드가 없으면 져요. 둘이 할 때는 벌칙 더미가 16장이고, 넘기기가 없고, 5장이면 져요.'],
  setup(G) { const c = shuffle([...K.range(0, 6).flatMap(t => [...Array(8).fill(t), t + 10]), 20, 21]); G.pen = c.splice(0, G.N === 2 ? 16 : 7); const n = Math.floor(c.length / G.N); G.D.forEach(d => { d.h = c.splice(0, n).sort((a, b) => a % 10 - b % 10 || a - b); d.up = []; }); if (c.length) { G.D[0].h.push(c.pop()); G.pen.unshift(...c.splice(0)); } begin(G, 0); },
  todo: G => [G.t],
  moves(G, i) {
    const o = G.D.map((_, j) => j).filter(j => j !== i), h = G.D[i].h;
    if (G.stage === 'give') return [{ do: 'give', c: K.one(h), j: K.one(o), s: K.R(8) }]; if (G.stage === 'pay') { const L = h.filter(c => c < 20), one = L.filter(c => truth(c, G.pass.s)); return [one.length ? { do: 'pay', x: [one[0]] } : { do: 'pay', x: shuffle(L).slice(0, 2) }]; }
    const can = o.filter(j => !G.pass.seen.includes(j)); return G.stage === 'peek' ? [{ do: 'on', j: K.one(can), s: K.R(8) }] : [{ do: 'say', y: true }, { do: 'say', y: false }, ...(can.length && G.N > 2 ? [{ do: 'peek' }] : [])];
  },
  act(G, i, a) {
    const p = G.pass, okS = a.s >= 0 && a.s < 8, h = G.D[i].h, line = (x, y) => K.say(G, `${K.nm(G, x)} → ${K.nm(G, y)}: "이건 ${Z[a.s]}!"`);
    if (G.stage === 'give' && a.do === 'give' && okS && a.j !== i && G.D[a.j] && h.includes(a.c)) { h.splice(h.indexOf(a.c), 1); G.pass = { c: a.c, s: a.s, from: i, seen: [i, a.j] }; G.t = a.j; G.stage = 'guess'; line(i, a.j); return true; }
    if (G.stage === 'guess' && a.do === 'peek' && G.N > 2 && p.seen.length < G.N) { G.stage = 'peek'; return true; }
    if (G.stage === 'peek' && a.do === 'on' && okS && G.D[a.j] && !p.seen.includes(a.j)) { Object.assign(p, { s: a.s, from: i }); p.seen.push(a.j); G.t = a.j; G.stage = 'guess'; line(i, a.j); return true; }
    if (G.stage === 'guess' && a.do === 'say') {
      const right = truth(p.c, p.s) === !!a.y, L = right ? p.from : i; G.shown = { c: p.c, s: p.s, y: !!a.y, by: i, L, right }; K.say(G, `${K.nm(G, i)} 님이 "${a.y ? '참말' : '거짓말'}"! 카드는 ${name(p.c)}. ${right ? '맞혔어요.' : '틀렸어요.'} ${K.nm(G, L)} 님이 가져가요.`);
      if (p.c >= 20) { const e = G.D[L]; e.h.push(p.c); if (!e.h.some(c => c < 20)) { begin(G, L); return true; } G.t = L; G.stage = 'pay'; return true; }
      put(G, L, p.c); if (G.stage !== 'over') begin(G, L); return true;
    }
    if (G.stage === 'pay' && a.do === 'pay') { const x = a.x || [], n = h.filter(c => c < 20).length; if (x.some(c => c >= 20)) return '특수 카드는 앞에 놓을 수 없어요.'; const t = [...h]; for (const c of x) { const k = t.indexOf(c); if (k < 0) return false; t.splice(k, 1); } if (!(x.length === 1 && (truth(x[0], p.s) || n === 1) || x.length === 2)) return `${Z[p.s]} 카드 한 장이나 아무 카드 두 장을 골라요.`; G.D[i].h = t; for (const c of x) if (G.stage !== 'over') { K.say(G, `${K.nm(G, i)} 님이 ${name(c)}{을} 앞에 놓았어요.`); put(G, i, c); } if (G.stage !== 'over') begin(G, i); return true; }
  },
  view: (G, i) => ({ h: G.D[i].h, U: G.D.map(d => d.up), L: G.D.map(d => d.h.length), pen: G.pen.length, top: G.pen.at(-1), lim: LIM(G), sh: G.stage === 'give' || G.stage === 'pay' || G.stage === 'over' ? G.shown : null, p: G.pass ? { s: G.pass.s, from: G.pass.from, seen: G.pass.seen, c: G.stage === 'peek' && G.t === i ? G.pass.c : -1 } : null }),
  html(V, u) {
    const m = u.m, st = V.stage, others = V.P.map((_, j) => j).filter(j => j !== V.me), P = m.x || [];
    const seat = (i, me) => { const T = K.range(0, 6).map(t => V.U[i].filter(c => c % 10 === t)).filter(L => L.length); return [`<small>손패 ${V.L[i]}장</small>`, `<div class="ck-up">${T.map(L => `<div class="ck-st ${L.length >= V.lim - 1 ? 'hot' : ''}">${L.map(c => face(c)).join('')}<b>${L.length}</b></div>`).join('') || '<span class="mini">앞에 놓인 카드가 없어요</span>'}</div>`]; };
    const to = can => `<p><b>누구에게 줄까요?</b></p>${u.row(can.map(j => u.sel(u.nm(j), { j }, m.j === j)))}<p><b>뭐라고 말할까요?</b></p><div class="ck-say">${Z.map((z, s) => `<button data-s="${K.J({ s })}" aria-pressed="${m.s === s}"><svg viewBox="-4 -8 108 108" aria-hidden="true">${s < 7 ? PIC[s] : `<g transform="translate(-10 30) scale(1.200)">${crown}</g>`}</svg>${z}</button>`).join('')}</div>`;
    const pen = `<div class="ck-pen">${u.pile(V.pen, V.pen ? face(V.top) : '', { t: '벌칙 더미', per: 3 })}</div>`, talk = `<div class="ck-talk">${V.p ? `<div class="ck-bub"><small>${u.nm(V.p.from)}</small>"이건 <b>${Z[V.p.s]}</b>!"</div>${V.p.c >= 0 ? face(V.p.c) : back}` : ''}</div>`;
    const sh = V.sh && !V.p ? `<div class="ck-talk">${face(V.sh.c)}<p>"${Z[V.sh.s]}" → ${V.sh.y ? '참말' : '거짓말'}이라고 해서 <b>${V.sh.right ? '맞혔어요' : '틀렸어요'}</b></p></div>` : '';
    let mid = '', act = ''; const hand = f => `<div class="ck-h">${V.h.map((c, k) => face(c, f(c, k))).join('')}</div>`;
    if (V.over) mid = sh;
    else if (st === 'give') { mid = `${pen}${sh}${u.msg(u.mineT(), V.mine ? '카드를 한 장 골라 누군가에게 줘요.' : '줄 카드를 고르고 있어요.')}`; act = hand((c, k) => V.mine ? { s: { c, at: k }, on: m.at === k } : {}) + (V.mine ? to(others) + u.btn('카드 주기', { do: 'give', c: m.c, j: m.j, s: m.s }, { k: 'go wide', dis: m.c == null || m.j == null || m.s == null }) : ''); }
    else if (st === 'guess') { mid = pen + talk + u.msg(V.mine ? '참말일까요?' : `${u.nm(V.t)} 님이 생각하고 있어요`); act = (V.mine ? `<div class="act">${u.btn('참말이야', { do: 'say', y: true }, { k: '' })}${u.btn('거짓말이야', { do: 'say', y: false })}</div>${V.P.length > 2 ? V.p.seen.length < V.P.length ? u.btn('몰래 보고 다른 사람에게 넘기기', { do: 'peek' }, { k: 'sub wide' }) : '<p class="mini">모두 카드를 봤어요. 이제 꼭 맞혀야 해요.</p>' : ''}` : '') + hand(() => ({})); }
    else if (st === 'peek') { mid = pen + talk + u.msg(V.mine ? `진짜는 ${name(V.p.c)}!` : `${u.nm(V.t)} 님이 몰래 보고 있어요`); act = V.mine ? to(others.filter(j => !V.p.seen.includes(j))) + u.btn('넘기기', { do: 'on', j: m.j, s: m.s }, { k: 'go wide', dis: m.j == null || m.s == null }) : hand(() => ({})); }
    else { mid = pen + sh.replace('</p>', '</p>') + `<div class="ck-talk">${face(V.sh.c)}</div>` + u.msg(V.mine ? '특수 카드를 손에 넣었어요' : `${u.nm(V.t)} 님이 대신 놓을 카드를 골라요`, `${Z[V.p.s]} 카드 한 장이나, 아무 카드 두 장을 앞에 놓아요.`); act = hand((c, k) => V.mine && c < 20 ? { t: ['x', k, 2], on: P.includes(k) } : {}) + (V.mine ? u.btn('앞에 놓기', { do: 'pay', x: P.map(k => V.h[k]) }, { k: 'go wide', dis: !P.length }) : ''); }
    return u.table({ k: 'ck', seat, mid, act });
  },
});
}
