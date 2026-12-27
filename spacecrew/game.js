/* 스페이스크루: 말없이 협력해 정해진 사람이 정해진 카드를 따기 */
{
const C = ['r', 'b', 'g', 'y', 'k'], CN = ['빨강', '파랑', '초록', '노랑', '로켓'], col = x => x / 10 | 0, num = x => x % 10;
const nt = G => Math.min(G.lv, 10);
function deal(G) { const c = shuffle([...K.times(36, i => (i / 9 | 0) * 10 + i % 9 + 1), 41, 42, 43, 44]); G.D.forEach(d => { d.h = []; d.say = null; d.won = 0; }); c.forEach((x, i) => G.D[i % G.N].h.push(x)); G.D.forEach(d => d.h.sort((a, b) => a - b)); G.cap = G.D.findIndex(d => d.h.includes(44)); G.J = shuffle(c.filter(x => x < 40)).slice(0, nt(G)).map(x => ({ x, o: -1, ok: false })); G.t = G.cap; G.tr = []; G.last = null; G.stage = 'job'; }
const legal = (G, i) => { const h = G.D[i].h; if (!G.tr.length) return h; const f = h.filter(x => col(x) === col(G.tr[0][1])); return f.length ? f : h; };
const canSay = (h, x) => { const s = h.filter(y => col(y) === col(x)); return x < 40 && (x === s[0] || x === s.at(-1)); };
const over = (G, ok) => { G.ok = ok; if (ok) G.win++; G.stage = 'end'; };
/* 카드 그림: 색마다 다른 행성, 로켓 */
const SX = ['#ff5a6a', '#4aa3ff', '#3fd18a', '#ffc93c', '#e9ecf5'], PL = [
  '<circle cx="50" cy="92" r="26" fill="#ff5a6a"/><path d="M28 84q22 10 44 0M26 98q24 10 48 0" stroke="#b22a45" stroke-width="5" fill="none"/>', '<circle cx="50" cy="92" r="22" fill="#4aa3ff"/><ellipse cx="50" cy="92" rx="38" ry="9" fill="none" stroke="#bfe0ff" stroke-width="5" transform="rotate(-16 50 92)"/>', '<circle cx="50" cy="92" r="26" fill="#3fd18a"/><path d="M32 78q14-6 18 6t-14 14zM58 96q14-6 14 6-8 10-16 6z" fill="#17885a"/>', K.times(10, i => `<path d="M50 56l5 12H45z" fill="#ffc93c" transform="rotate(${i * 36} 50 92)"/>`).join('') + '<circle cx="50" cy="92" r="22" fill="#ffdf7a"/>', '<path d="M50 56q18 18 14 46H36Q32 74 50 56z" fill="#e9ecf5"/><circle cx="50" cy="82" r="7" fill="#4aa3ff"/><path d="M36 92L24 108l13-3zM64 92l12 16-13-3z" fill="#ff5a6a"/><path d="M43 104l7 18 7-18z" fill="#ffb03a"/>'];
const sx = (x, o = {}) => { const b = o.s || o.a, T = b ? 'button' : 'span', c = SX[col(x)]; return `<${T} class="sx-c ${o.k || ''} ${o.on ? 'on' : ''}" ${o.a ? `data-a="${K.J(o.a)}"` : o.s ? `data-s="${K.J(o.s)}" aria-pressed="${!!o.on}"` : 'role="img"'} aria-label="${CN[col(x)]} ${num(x)}"><svg viewBox="0 0 100 146" aria-hidden="true"><rect x="2" y="2" width="96" height="142" rx="12" fill="#141a3a" stroke="${c}" stroke-width="5"/>${[[78, 22], [66, 40], [84, 52], [20, 62], [16, 124], [82, 128]].map(([a, d], i) => `<circle cx="${a}" cy="${d}" r="${1 + i % 3 * .7}" fill="#fff" opacity=".8"/>`).join('')}${PL[col(x)]}<text x="27" y="46" font-size="46" font-weight="900" text-anchor="middle" fill="${c}">${num(x)}</text></svg></${T}>`; };
document.body.classList.add('b-spacecrew');
kit({
  lib: { legal, canSay, col, num },
  key: 'spacecrew', ring: true, title: '스페이스크루', min: 3, max: 5,
  rules: ['모두 한 팀이에요. 4가지 색 1~9 카드와 로켓 1~4 카드를 나눠 가져요. 로켓 4를 가진 사람이 선장이에요.', '선장부터 차례대로 임무 카드를 하나씩 맡아요. 맡은 카드는 반드시 내가 따야 해요!', '한 사람이 카드를 내면 모두 같은 색을 내야 해요. 그 색이 없으면 아무거나 내요.', '처음 낸 색에서 가장 큰 숫자를 낸 사람이 모두 가져가고 다음을 시작해요. 로켓은 언제나 이겨요.', '카드 이야기는 할 수 없어요. 대신 한 임무에 한 번, 내 카드 하나를 보여 주며 그 색에서 가장 크다·가장 작다·하나뿐이다를 알릴 수 있어요.', '맡은 카드를 다른 사람이 따면 임무 실패! 모두 제대로 따면 성공이고, 다음에는 임무 카드가 하나 늘어나요.'],
  options: [{ key: 'lv', label: '시작 임무 카드', values: [[1, '1장'], [2, '2장'], [3, '3장'], [5, '5장']], def: 1 }, { key: 'cnt', label: '비행 횟수', values: [[3, '3번'], [5, '5번'], [8, '8번']], def: 5 }],
  setup(G) { G.lv = G.cfg.lv; G.win = 0; deal(G); }, next(G) { if (G.rd >= G.cfg.cnt) return K.win(G, `${G.cfg.cnt}번 비행 중 ${G.win}번 성공!`); if (G.ok) G.lv++; G.rd++; deal(G); },
  todo: G => [G.t], moves: (G, i) => G.stage === 'job' ? G.J.flatMap((j, k) => j.o < 0 ? [{ do: 'job', k }] : []) : legal(G, i).map(x => ({ do: 'play', x })),
  free: (G, i, a) => a.do === 'say' && G.stage === 'play' && !G.tr.length,
  act(G, i, a) {
    const d = G.D[i], nm = K.nm(G, i);
    if (G.stage === 'job') { const j = G.J[a.k]; if (a.do !== 'job' || !j || j.o >= 0) return false; j.o = i; G.t = (i + 1) % G.N; if (G.J.every(x => x.o >= 0)) { G.stage = 'play'; G.t = G.cap; } return true; }
    if (a.do === 'say') { if (G.tr.length || d.say || !d.h.includes(a.x) || !canSay(d.h, a.x)) return false; const s = d.h.filter(y => col(y) === col(a.x)); d.say = [a.x, s.length === 1 ? '하나뿐' : a.x === s[0] ? '가장 작음' : '가장 큼']; K.say(G, `${nm} 님이 신호를 보냈어요: ${CN[col(a.x)]} ${num(a.x)} (${d.say[1]})`); return 2; }
    if (a.do !== 'play' || !d.h.includes(a.x)) return false; if (!legal(G, i).includes(a.x)) return `${CN[col(G.tr[0][1])]} 카드를 내야 해요.`;
    d.h.splice(d.h.indexOf(a.x), 1); if (d.say?.[0] === a.x) d.say[2] = true; (!G.tr.length && G.last && K.give(G, G.last.w)), G.tr.push([i, a.x]); if (G.tr.length < G.N) { G.t = (i + 1) % G.N; return true; }
    const led = col(G.tr[0][1]), pw = x => col(x) === 4 ? 100 + num(x) : col(x) === led ? num(x) : 0, w = G.tr.reduce((p, q) => pw(q[1]) > pw(p[1]) ? q : p)[0]; G.last = { c: G.tr, w }; G.D[w].won++; let bad = null; G.tr.forEach(([, x]) => { const j = G.J.find(y => y.x === x); if (j) { if (j.o === w) j.ok = true; else bad = j; } });
    G.tr = []; G.t = w; if (bad) { K.say(G, `임무 실패! ${CN[col(bad.x)]} ${num(bad.x)}{은} ${K.nm(G, bad.o)} 님이 따야 했어요.`); over(G, false); } else if (G.J.every(j => j.ok)) over(G, true); else if (G.D.some(x => !x.h.length)) over(G, false); return true;
  },
  score: G => ({ label: `${Math.min(G.rd, G.cfg.cnt)}/${G.cfg.cnt}번째 비행`, each: [['성공', G.win], ['임무 카드', nt(G) + '장']] }),
  view: (G, i) => ({ h: G.D[i].h, ok2: G.t === i && G.stage === 'play' ? legal(G, i) : [], say: G.stage === 'play' && !G.tr.length && !G.D[i].say, J: G.J.map(j => [j.x, j.o, j.ok]), S: G.D.map(d => d.say), W: G.D.map(d => d.won), cap: G.cap, tr: G.tr, last: G.last, res: G.ok, mk: i + '|' + G.rd + G.stage + G.n, go: G.rd >= G.cfg.cnt ? '최종 결과 보기' : G.ok ? '다음 임무' : '다시 도전' }),
  html(V, u) {
    const m = u.m, st = V.stage, talk = m.talk && V.say, end = st === 'end';
    const seat = (i, me) => { const s = V.S[i], J = V.J.filter(j => j[1] === i), p = V.tr.find(t => t[0] === i); return [`${i === V.cap ? '<em>선장</em>' : ''}<small>딴 횟수 ${V.W[i]}</small>`, `<div class="sc2">${J.map(([x, , ok]) => `<span class="sx-j ${ok ? 'ok' : ''}">${sx(x)}${ok ? '<b>완료</b>' : ''}</span>`).join('')}${s ? `<span class="sx-s ${s[2] ? 'dim' : ''}">${sx(s[0])}<b>${s[1]}</b></span>` : ''}</div>`]; };
    if (V.over) return u.table({ k: 'sx', seat, mid: '' });
    const jobs = V.J.map(([x, o], k) => o < 0 ? sx(x, { a: V.mine && st === 'job' ? { do: 'job', k } : null, k: 'job' }) : '').join('');
    const T = V.tr.length ? V.tr : (V.last && (end || st === 'play') ? V.last.c : []), old = !V.tr.length, table = T.length ? `<div class="sx-t ${old && !end ? 'old' : ''}">${T.map(([i, x]) => `<div class="${old && V.last.w === i ? 'win' : ''}">${sx(x)}<small>${u.nm(i)}</small></div>`).join('')}</div>` : '';
    const mid = st === 'job' ? `<div class="sx-t">${jobs}</div>` + u.msg(V.mine ? '맡을 임무를 골라요' : `${u.nm(V.t)} 님이 임무를 고르고 있어요`, '맡은 카드는 반드시 내가 따야 해요.') : table + (end ? u.msg(V.res ? '임무 성공!' : '임무 실패', V.last ? `마지막 카드는 ${u.nm(V.last.w)} 님이 땄어요.` : '') : u.msg(u.mineT(), V.tr.length ? `<b>${CN[col(V.tr[0][1])]}</b> 카드를 내야 해요. 없으면 아무거나 내요.` : V.last ? `지난번은 ${u.nm(V.last.w)} 님이 땄어요. 새로 시작해요.` : '선장부터 시작해요.'));
    const hand = `<div class="sx-h">${V.h.map(x => talk ? sx(x, { s: canSay(V.h, x) ? { x: m.x === x ? null : x } : null, on: m.x === x, k: canSay(V.h, x) ? '' : 'dim' }) : sx(x, { s: V.mine && V.ok2.includes(x) ? { x: m.x === x ? null : x } : null, on: m.x === x, k: V.mine && st === 'play' && !V.ok2.includes(x) ? 'dim' : '' })).join('')}</div>`;
    const act = end ? '' : hand + (st === 'job' ? '' : talk ? `<p>그 색에서 가장 크거나, 가장 작거나, 하나뿐인 카드만 알릴 수 있어요.</p><div class="act">${u.btn('이 카드로 신호 보내기', { do: 'say', x: m.x }, { k: '', dis: m.x == null })}${u.sel('취소', { talk: false, x: null }, false)}</div>` : `<div class="act">${V.mine ? u.btn(m.x == null ? '낼 카드를 골라요' : '카드 내기', { do: 'play', x: m.x }, { dis: m.x == null }) : ''}${V.say ? u.sel('무전 신호 (한 번)', { talk: true, x: null }, false) : ''}</div>`);
    return u.table({ k: 'sx', seat, mid, act, now: end ? [] : [V.t] });
  },
});
}
