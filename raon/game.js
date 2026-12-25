/* 라온: 자음과 모음 타일로 낱말 만들기. 타일은 돌려서 다른 글자로 쓸 수 있음. 놀이 방법 네 가지 */
{
const CH = [...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'], JU = [...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'], JO = ['', ...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
const TWO = { ㄲ: 'ㄱㄱ', ㄸ: 'ㄷㄷ', ㅃ: 'ㅂㅂ', ㅆ: 'ㅅㅅ', ㅉ: 'ㅈㅈ', ㅐ: 'ㅏㅣ', ㅒ: 'ㅑㅣ', ㅔ: 'ㅓㅣ', ㅖ: 'ㅕㅣ', ㅘ: 'ㅗㅏ', ㅙ: 'ㅗㅏㅣ', ㅚ: 'ㅗㅣ', ㅝ: 'ㅜㅓ', ㅞ: 'ㅜㅓㅣ', ㅟ: 'ㅜㅣ', ㅢ: 'ㅡㅣ', ㄳ: 'ㄱㅅ', ㄵ: 'ㄴㅈ', ㄶ: 'ㄴㅎ', ㄺ: 'ㄹㄱ', ㄻ: 'ㄹㅁ', ㄼ: 'ㄹㅂ', ㄽ: 'ㄹㅅ', ㄾ: 'ㄹㅌ', ㄿ: 'ㄹㅍ', ㅀ: 'ㄹㅎ', ㅄ: 'ㅂㅅ' }, sp = c => TWO[c] || c;
const parts = c => { const k = c.charCodeAt(0) - 44032; return k < 0 || k > 11171 ? null : [sp(CH[Math.floor(k / 588)]), sp(JU[Math.floor(k % 588 / 28)]), sp(JO[k % 28])]; };
const split = w => [...w].flatMap(c => { const p = parts(c); return p ? [...p.join('')] : ['?']; }), cho = w => [...w].flatMap(c => [...(parts(c)?.[0] || '?')]);
// 타일 한 개로 만들 수 있는 글자들. 앞에 있는 것이 그 타일의 이름
const FACE = { ㄱ: 'ㄱㄴ', ㅏ: 'ㅏㅓㅗㅜ', ㅣ: 'ㅣㅡ', ㅑ: 'ㅑㅕㅛㅠ' }, BASE = Object.fromEntries(Object.entries(FACE).flatMap(([b, L]) => [...L].map(f => [f, b]))), base = f => BASE[f] || f, ORDER = 'ㄱㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎㅏㅣㅑ', isV = c => 'ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ'.includes(c);
function read(J) {                                        // 놓은 순서대로 읽을 수 있는 모든 낱말
  const out = [], go = (i, w) => { if (i === J.length) return void out.push(w); for (let c = 1; c <= 2; c++) { const a = CH.findIndex(x => sp(x) === J.slice(i, i + c).join('')); if (a < 0) continue; let v = i + c, e = v; while (e < J.length && isV(J[e])) e++; if (e === v) continue; const b = JU.findIndex(x => sp(x) === J.slice(v, e).join('')); if (b < 0) continue; for (let f = 0; f <= 2; f++) { if (e + f > J.length) break; const d = f ? JO.findIndex(x => x && sp(x) === J.slice(e, e + f).join('')) : 0; if (d >= 0) go(e + f, w + String.fromCharCode(44032 + a * 588 + b * 28 + d)); } } }; if (J.length < 30) go(0, ''); return [...new Set(out)];
}
const count = L => { const m = {}; for (const f of L) m[base(f)] = (m[base(f)] || 0) + 1; return m; }, left = (J, B) => { const m = count(J); for (const f of B) m[base(f)] = (m[base(f)] || 0) - 1; return m; };
const take = (J, B) => { const m = left(J, B); if (Object.values(m).some(n => n < 0)) return null; const c = count(B); return J.filter(x => !(c[x] > 0 && c[x]--)); };   // J에서 B를 만들고 남는 타일
const tidy = J => J.sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b)), bag = s => [...s].flatMap((c, i, A) => /\d/.test(c) ? [] : Array(+(A.slice(i + 1).join('').match(/^\d+/)[0])).fill(c)), BC = bag('ㄱ7ㅇ5ㄷ4ㄹ4ㅅ4ㅁ3ㅂ3ㅈ3ㅎ3ㅊ2ㅋ2ㅌ2ㅍ2'), BV = bag('ㅏ18ㅣ12ㅑ6');
const M = c => ['mix', 'cross', 'cho', 'high'].includes(c.mode) ? c.mode : 'mix', clock = (G, s) => { G.until = 0; if (!G.cfg.local) { G.total = s; G.until = Date.now() + s * 1000; } }, GW = 8, GH = 6, okP = p => /^[0-7],[0-5]$/.test(p);
/* 가로세로 판: g = { '가로,세로': { c: 글자, B: [타일] } }. 두 글자 이상 이어진 줄은 모두 낱말, 홀로 놓인 글자는 한 글자 낱말 */
function runs(g) {
  const out = [], hit = new Set(), at = (x, y) => g[x + ',' + y]?.c;
  for (const [dx, dy] of [[1, 0], [0, 1]]) for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { if (!at(x, y) || at(x - dx, y - dy)) continue; let w = '', k = 0; const P = []; while (at(x + dx * k, y + dy * k)) { w += at(x + dx * k, y + dy * k); P.push(`${x + dx * k},${y + dy * k}`); k++; } if (k > 1) { out.push({ w, n: k }); P.forEach(p => hit.add(p)); } }
  for (const p in g) if (!hit.has(p)) out.push({ w: g[p].c, n: 1 }); return out;
}
const PT = [0, 1, 3, 6, 10, 15, 21, 28], pt = n => PT[n] ?? n * (n + 1) / 2, rounds = c => M(c) === 'cho' ? c.set : c.rounds;
function round(G) {
  const m = M(G.cfg), C = shuffle(BC), V = shuffle(BV), deal = (a, b) => tidy([...C.splice(0, a), ...V.splice(0, b)]); G.until = 0; G.L = null; G.D.forEach(d => { d.fin = false; d.bad = null; d.got = 0; d.g = {}; d.said = []; });
  if (m === 'mix') { G.D.forEach(d => { d.J = deal(8, 6); d.reg = false; }); G.bag = { c: C, v: V }; G.C = []; G.try = null; G.fresh = []; G.idle = 0; G.t = K.R(G.N); G.stage = 'turn'; clock(G, G.cfg.sec); }
  else if (m === 'high') { G.J = tidy(shuffle(BC).slice(0, 14).concat(shuffle(BV).slice(0, 10))); G.bids = []; G.stage = 'call'; clock(G, G.cfg.sec); }
  else if (m === 'cho') { G.D.forEach(d => d.J = deal(11, 0)); G.t = (G.rd - 1) % G.N; G.top = null; G.all = []; G.stage = 'topic'; G.tp = shuffle(CATS.map((_, k) => k)).slice(0, 3); }
  else { G.D.forEach(d => { d.J = deal(11, 9); d.all = d.J.length; }); G.stage = 'make'; clock(G, G.cfg.sec); }
}
const judge = G => { G.until = 0; G.L = G.D.map(d => M(G.cfg) === 'cross' ? runs(d.g) : d.said); if (G.L.every(L => !L.length)) return tally(G); G.stage = 'judge'; };
function tally(G) {
  G.D.forEach((d, i) => { G.L[i].forEach((o, k) => { const n = G.D.filter((e, j) => j !== i && e.bad?.some(([a, b]) => a === i && b === k)).length; o.no = n * 2 > G.N - 1; }); const ok = G.L[i].filter(o => !o.no), clean = ok.length === G.L[i].length && !d.J.length; d.clear = clean;
    if (M(G.cfg) === 'cross') d.got = K.sum(ok.map(o => pt(o.n))) + (clean ? 10 : 0); else d.got = clean ? 15 : K.sum(ok.map(o => o.n)); d.pts += d.got; }); G.stage = 'end';
}
const nextBid = G => { G.until = 0; const b = G.bids.at(-1); if (!b) { G.res = null; G.stage = 'end'; return; } G.t = b.i; G.stage = 'word'; clock(G, 90); };
const fail = G => { K.say(G, `${K.nm(G, G.t)} 님은 만들지 못했어요.`); G.try = null; G.bids = G.bids.filter(b => b.i !== G.t); nextBid(G); };
const pass = G => { G.try = null; G.t = (G.t + 1) % G.N; G.stage = 'turn'; clock(G, G.cfg.sec); };
function draw(G, i, v) { const b = G.bag, L = v && b.v.length || !b.c.length ? b.v : b.c; if (L.length) { G.D[i].J.push(L.pop()); tidy(G.D[i].J); G.idle = 0; K.say(G, `${K.nm(G, i)} 님이 ${L === b.v ? '모음' : '자음'} 타일을 1개 가져왔어요.`); } else { G.idle++; K.say(G, `${K.nm(G, i)} 님이 넘겼어요.`); } G.fresh = []; if (G.idle >= G.N) { G.until = 0; return K.finish(G, G.D.map(d => d.J.length), { low: true, unit: '개 남음' }); } pass(G); }
const goalOf = G => M(G.cfg) === 'high' ? G.D.some(d => d.pts >= G.cfg.goal) : G.rd >= rounds(G.cfg), T = L => Array.isArray(L) ? L : [], str = L => T(L).filter(f => typeof f === 'string').slice(0, 30);
/* 낱말을 타일 모양 그대로 그림: 첫소리 옆이나 아래에 모음, 맨 아래 받침 */
const tl = c => `<i class="${isV(c) ? 'v' : ''} ${'ㅗㅛㅜㅠㅡ'.includes(c) ? 'h' : ''}">${c}</i>`, block = w => `<span class="ra-y" aria-label="${w}">${[...w].map(c => { const [a, v, f] = parts(c) || [c, '', '']; const H = [...v].filter(x => 'ㅗㅛㅜㅠㅡ'.includes(x)), S = [...v].filter(x => !H.includes(x)); return `<span><span class="t"><span><span class="t">${[...a].map(tl).join('')}</span>${H.map(tl).join('')}</span>${S.map(tl).join('')}</span>${f ? `<span class="t">${[...f].map(tl).join('')}</span>` : ''}</span>`; }).join('')}</span>`;
let SAID = '';
kit({
  lib: { cho, split, read, runs, take, count, base, pt, GW, GH }, key: 'raon', title: '라온', min: 2, max: 4, quiet: true, logs: 2, noLocal: true,
  rules: ['라온은 "즐거운"이라는 뜻의 우리말이에요. 자음 타일 44개와 모음 타일 36개로 낱말을 만들어요.', '타일은 돌려서 쓸 수 있어요! ㄱ을 돌리면 ㄴ, ㅏ를 돌리면 ㅓ·ㅗ·ㅜ, ㅣ를 돌리면 ㅡ, ㅑ를 돌리면 ㅕ·ㅛ·ㅠ가 돼요. ㅏ와 ㅣ를 이으면 ㅐ, ㄱ 두 개를 놓으면 ㄲ이에요.', '라온 재결합(대회 규칙): 각자 타일 14개를 받아요. 차례가 되면 내 타일로 두 글자 이상의 낱말을 만들어 가운데에 놓아요.', '낱말을 한 번 놓은 다음부터는 가운데의 낱말을 쪼개고 내 타일을 더해 새 낱말로 바꿀 수 있어요. "보라색"에 ㄷ, ㅇ, ㅏ를 더하면 "라디오"와 "수박"! 쪼갠 타일은 남김없이 써야 해요.', '만들 수 없으면 자음이나 모음 타일을 1개 가져와요. 내 타일을 가장 먼저 모두 쓰면 이겨요!', '가로세로 게임: 각자 자음 11개와 모음 9개로 3분 동안 낱말을 가로세로로 이어요. 가로줄과 세로줄이 모두 낱말이 되어야 해요. 두 글자 3점, 세 글자 6점, 네 글자 10점! 타일을 모두 쓰면 10점을 더 받아요.', '초성 게임: 각자 자음 11개를 받아요. 주제가 정해지면 모두 한꺼번에, 주제에 맞는 말을 떠올릴 때마다 그 말의 초성 타일을 버려요. 고구마는 ㄱ, ㄱ, ㅁ! 타일이 모자라면 첫 글자의 초성만 버려요.', '초성 게임은 누군가 타일을 다 버리거나 시간이 끝나면 멈춰요. 버린 타일 1개가 1점, 모두 버리면 15점이에요.', '높은 수 게임: 자음 14개와 모음 10개를 함께 보며 낱말을 떠올리고, 그 낱말에 쓴 타일 수를 외쳐요. 가장 큰 수를 외친 사람이 낱말을 만들면 타일 수만큼 점수! 못 만들면 다음으로 큰 수를 외친 사람 차례예요.', '이상한 낱말은 모두 함께 확인해요. 절반보다 많은 사람이 아니라고 하면 인정되지 않아요.'],
  options: [{ key: 'mode', label: '놀이 방법', values: [['mix', '재결합'], ['cross', '가로세로'], ['cho', '초성'], ['high', '높은 수']], def: 'mix' }, { key: 'sec', label: '제한 시간', values: [[60, '1분'], [120, '2분'], [180, '3분']], def: 180 }, { key: 'rounds', label: '라운드', values: [[1, '1번'], [2, '2번'], [3, '3번']], def: 2, when: c => M(c) === 'cross' }, { key: 'set', label: '라운드', values: [[2, '2번'], [3, '3번'], [5, '5번']], def: 5, when: c => M(c) === 'cho' }, { key: 'goal', label: '이기는 점수', values: [[15, '15점'], [25, '25점'], [40, '40점']], def: 25, when: c => M(c) === 'high' }],
  setup(G) { G.D.forEach(d => d.pts = 0); round(G); }, next(G) { if (goalOf(G)) return K.finish(G, G.D.map(d => d.pts)); G.rd++; round(G); },
  todo: G => ['topic', 'turn', 'word'].includes(G.stage) ? [G.t] : G.stage === 'vote' ? G.D.flatMap((d, i) => i === G.t || i in G.v ? [] : [i]) : G.stage === 'judge' ? G.D.flatMap((d, i) => d.bad ? [] : [i]) : G.D.flatMap((d, i) => d.fin ? [] : [i]),
  moves: (G, i) => ({ topic: () => G.tp.map(c => ({ do: 'topic', c })), turn: () => [{ do: 'draw', v: K.R(2) }], word: () => [{ do: 'no' }], vote: () => [{ do: 'v', y: true }], judge: () => [{ do: 'judge', bad: [] }] }[G.stage] || (() => [{ do: 'fin' }]))(),
  timeout(G) { if (G.stage === 'make' || G.stage === 'cho') judge(G); else if (G.stage === 'turn') draw(G, G.t, K.R(2)); else if (G.stage === 'call') nextBid(G); else if (G.stage === 'word') fail(G); else return; G.n++; },
  act(G, i, a) {
    const d = G.D[i], nm = K.nm(G, i), st = G.stage;
    if (st === 'topic') { if (a.do !== 'topic' || !G.tp.includes(a.c)) return false; G.top = CATS[a.c].t; G.tc = a.c; G.stage = 'cho'; clock(G, G.cfg.sec); K.say(G, `주제는 ${G.top}!`); return true; }
    if (st === 'judge') { if (a.do !== 'judge') return false; d.bad = T(a.bad).filter(x => Array.isArray(x)); if (G.D.every(x => x.bad)) tally(G); return true; }
    if (a.do === 'fin' && ['make', 'call', 'cho'].includes(st)) { d.fin = true; if (G.D.every(x => x.fin)) st === 'call' ? nextBid(G) : judge(G); return true; }
    if (st === 'cho') {
      const w = String(a.w || '').trim().slice(0, 12); if (a.do !== 'cho') return false; if (!/^[가-힣]{1,12}$/.test(w)) return '떠올린 말을 한글로 써요.'; if (G.all.includes(w)) return '이미 나온 말이에요.'; const C = cho(w), one = [...parts(w[0])[0]], all = take(d.J, C), rest = all || take(d.J, one); if (!rest) return `'${w}'의 초성 ${C.join(', ')} 타일이 없어요.`;
      const use = all ? C : one; G.all.push(w); d.said.push({ w, n: use.length }); d.J = rest; K.say(G, `${nm} 님: ${w}! (${use.join(' ')})`); if (!d.J.length) judge(G); return true;
    }
    if (st === 'make') {
      if (a.do === 'back') { const o = d.g[a.p]; if (!o) return false; delete d.g[a.p]; d.J = tidy([...d.J, ...o.B.map(base)]); return true; }
      if (a.do === 'move') { if (!d.g[a.p] || !okP(a.q)) return false; const x = d.g[a.q]; d.g[a.q] = d.g[a.p]; if (x) d.g[a.p] = x; else delete d.g[a.p]; return true; }
      if (a.do !== 'set' || !okP(a.p)) return false; if (d.g[a.p]) return '빈칸에 놓아요.'; const B = str(a.B), c = read(B).find(w => w.length === 1), J = take(d.J, B); if (!c || !J) return '한 글자를 완성한 뒤 놓아요.'; d.g[a.p] = { c, B }; d.J = J; return true;
    }
    if (st === 'turn') {
      if (a.do === 'draw') { draw(G, i, a.v); return true; }
      if (a.do !== 'mix') return false; const P = [...new Set(T(a.P))].filter(k => G.C[k]), W = T(a.W).map(o => ({ w: String(o?.w || ''), B: str(o?.B) })); if (P.length && !d.reg) return '먼저 내 타일만으로 낱말을 하나 놓아야 쪼갤 수 있어요.'; if (!W.length) return '낱말을 만들어요.'; if (W.some(o => o.w.length < 2 || !read(o.B).includes(o.w))) return '두 글자 이상의 낱말을 만들어요.';
      const old = P.flatMap(k => G.C[k].B), use = W.flatMap(o => o.B), mine = left(use, old); if (Object.values(mine).some(n => n < 0)) return '쪼갠 타일을 모두 써야 해요.'; const F = Object.entries(mine).flatMap(([b, n]) => Array(n).fill(b)), J = take(d.J, F); if (!F.length) return '내 타일을 1개 이상 써야 해요.'; if (!J) return '가진 타일로만 만들어요.';
      G.try = { P, W, J, from: P.map(k => G.C[k].w), n: F.length }; G.v = {}; G.until = 0; G.stage = 'vote'; return true;
    }
    if (st === 'call') { const b = G.bids.at(-1)?.n || 1; if (a.do !== 'bid' || !(a.n > b && a.n <= 24)) return `${b}보다 큰 수를 외쳐요.`; G.bids.push({ i, n: a.n }); G.D.forEach(x => x.fin = false); K.say(G, `${nm} 님: "${a.n}!"`); return true; }
    if (st === 'word') { if (a.do === 'no') { fail(G); return true; } const B = str(a.B), w = String(a.w || ''), n = G.bids.at(-1).n; if (a.do !== 'add') return false; if (B.length < n) return `타일을 ${n}개 써야 해요.`; if (!take(G.J, B) || !read(B).includes(w)) return '글자가 완성되지 않았어요.'; G.try = { W: [{ w, B }], from: [], n: B.length }; G.v = {}; G.until = 0; G.stage = 'vote'; return true; }
    if (st !== 'vote' || a.do !== 'v') return false; G.v[i] = !!a.y; const L = Object.values(G.v), me = G.D[G.t], q = G.try, no = L.filter(x => !x).length * 2 > L.length; if (L.length < G.N - 1) return true;
    if (M(G.cfg) === 'high') { if (no) { fail(G); return true; } me.got = q.n; me.pts += q.n; G.res = { i: G.t, w: q.W[0].w, n: q.n }; G.stage = 'end'; return true; }
    if (no) { K.say(G, `${K.nm(G, G.t)} 님의 낱말은 인정되지 않아 타일을 되돌렸어요.`); G.fresh = []; pass(G); return true; }
    G.C = [...G.C.filter((_, k) => !q.P.includes(k)), ...q.W]; G.fresh = q.W.map(o => o.w); me.J = q.J; me.reg = true; G.idle = 0; K.say(G, `${K.nm(G, G.t)} 님: ${q.from.length ? q.from.join(', ') + ' → ' : ''}${q.W.map(o => o.w).join(', ')}`);
    if (!me.J.length) { const t = K.nm(G, G.t); K.finish(G, G.D.map(x => x.J.length), { low: true, unit: '개 남음' }); G.title = `${t} 님 승리!`; return true; } pass(G); return true;
  },
  score: G => M(G.cfg) === 'mix' ? { label: `주머니 자음 ${G.bag.c.length}개 · 모음 ${G.bag.v.length}개`, each: G.D.map((d, i) => [K.nm(G, i), d.J.length + '개']) } : { label: M(G.cfg) === 'high' ? `${G.cfg.goal}점 먼저` : `${G.rd}/${rounds(G.cfg)}라운드`, each: G.D.map((d, i) => [K.nm(G, i), d.pts]) },
  view(G, i) {
    const s = G.stage, d = G.D[i], m = M(G.cfg), open = ['judge', 'end', 'over'].includes(s); return { mode: m, J: m === 'high' ? G.J : d.J || [], g: m === 'cross' ? d.g : null, gs: open && m === 'cross' ? G.D.map(x => Object.fromEntries(Object.entries(x.g).map(([p, o]) => [p, o.c]))) : null, L: open ? G.L : null, ct: G.D.map(x => m === 'cross' ? Object.keys(x.g).length : x.J?.length ?? 0), fin: G.D.map(x => x.fin), jd: G.D.map(x => !!x.bad), S: G.D.map(x => x.pts), gt: G.D.map(x => x.got), clear: G.D.map(x => x.clear),
      C: m === 'mix' ? G.C.map(o => ({ w: o.w, B: o.B })) : [], fresh: G.fresh || [], reg: G.D.map(x => !!x.reg), bg: G.bag ? [G.bag.c.length, G.bag.v.length] : null, top: G.top, tp: (G.tp || []).map(c => CATS[c].t), tc: G.tp, said: G.D.map(x => x.said || []), bids: G.bids || [], tr: s === 'vote' ? { W: G.try.W, from: G.try.from, n: G.try.n } : null, res: s === 'end' ? G.res : null, sim: true, mk: [i, G.rd, s, s === 'turn' || s === 'word' ? G.t + '.' + G.D[G.t].J?.length + '.' + (G.C?.length || 0) : s === 'make' ? Object.entries(d.g).map(([p, o]) => p + o.c).join('') : s === 'cho' ? d.said.length : ''].join('|'), go: goalOf(G) ? '최종 결과 보기' : '다음 라운드' };
  },
  html(V, u) {
    const m = u.m, s = V.stage, B = m.B || [], mode = V.mode, J = x => K.J(x);
    const grid = (g, o = {}) => { const P = Object.keys(g).map(p => p.split(',').map(Number)); if (!o.full && !P.length) return '<p class="ra-0">놓은 낱말이 없어요</p>'; const x0 = o.full ? 0 : Math.min(...P.map(p => p[0])), y0 = o.full ? 0 : Math.min(...P.map(p => p[1])), w = o.full ? GW : Math.max(...P.map(p => p[0])) - x0 + 1, h = o.full ? GH : Math.max(...P.map(p => p[1])) - y0 + 1; return `<div class="ra-g ${o.full ? 'full' : 'sm2'}" style="grid-template-columns:repeat(${w},minmax(0,1fr));--w:${w}">${K.times(w * h, k => { const p = `${k % w + x0},${Math.floor(k / w) + y0}`, c = g[p]; return o.full ? `<button ${o.cell(p, c)} class="${c ? '' : 'e'} ${m.p === p ? 'on' : ''}" aria-label="${c || '빈칸'}">${c || ''}</button>` : `<span class="${c ? '' : 'e'}">${c || ''}</span>`; }).join('')}</div>`; };
    const words = (i, L, me) => `<div class="ra-w">${L.map((o, k) => { const bad = m.bad || [], on = bad.some(x => x[0] === i && x[1] === k); return s === 'judge' && !me && V.mine ? `<button class="${on ? 'no' : ''}" data-s="${J({ bad: on ? bad.filter(x => x[0] !== i || x[1] !== k) : [...bad, [i, k]] })}">${u.esc(o.w)}${on ? ' ✕' : ''}</button>` : `<span class="${o.no ? 'no' : ''}">${u.esc(o.w)}</span>`; }).join('')}</div>`;
    const backs = n => `<div class="ra-bk" aria-label="타일 ${n}개">${K.times(Math.min(20, n), () => '<i></i>').join('')}</div>`;
    const seat = (i, me) => {
      const pts = mode === 'mix' ? `<em>${V.ct[i]}개</em>${V.reg[i] ? '' : '<small>첫 낱말 전</small>'}` : `<em>${V.S[i]}점</em>${s === 'end' && mode !== 'high' ? `<small>+${V.gt[i]}${V.clear[i] ? ' (모두 썼어요!)' : ''}</small>` : ''}`;
      if (mode === 'mix') return [pts, me ? '' : backs(V.ct[i])]; if (s === 'over') return [pts, ''];
      if (mode === 'cho') return [pts, s === 'cho' ? (me ? '' : backs(V.ct[i])) + `<div class="ra-w">${V.said[i].slice(me ? -9 : -4).map(o => `<span>${u.esc(o.w)}</span>`).join('')}</div>${V.fin[i] ? '<small>그만!</small>' : ''}` : V.L ? words(i, V.L[i], i === V.me) : backs(V.ct[i])];
      if (mode === 'cross') return [pts, V.L ? grid(V.gs[i]) + words(i, V.L[i], i === V.me) : me ? '' : V.fin[i] ? '<small>다 했어요!</small>' : `<small>글자 ${V.ct[i]}개를 놓았어요</small>`];
      return [pts, s === 'call' ? `<div class="ra-w">${V.bids.filter(b => b.i === i).slice(-1).map(b => `<span>${b.n}!</span>`).join('')}${V.fin[i] ? '<small>없어요</small>' : ''}</div>` : ''];
    };
    if (V.over) return u.table({ k: 'ra', seat, mid: mode === 'mix' ? `<div class="ra-c">${V.C.map(o => `<span class="ra-cw">${block(o.w)}</span>`).join('')}</div>` : '', now: [] });
    // 타일 받침: 같은 타일은 쌓아 두고, 돌린 글자를 바로 고름
    const tray = (pool, extra = {}) => { const c = left(pool, [...B, ...(extra.used || [])]); return `<div class="ra-tr">${[...ORDER].filter(b => pool.includes(b)).map(b => `<span class="${isV(b) ? 'v' : ''} ${c[b] > 0 ? '' : 'z'}">${[...(FACE[b] || b)].map(f => `<button ${c[b] > 0 ? `data-s="${J({ B: [...B, f], p: null })}"` : 'disabled'} aria-label="${f}">${f}</button>`).join('')}<small>${Math.max(0, c[b])}</small></span>`).join('')}</div>`; };
    const cand = B.length ? read(B) : [], hand = (hint, ok = () => true) => { const C = cand.filter(ok), w = C.includes(m.w) ? m.w : C[0]; return { w, x: `<div class="ra-b">${B.map((f, k) => `<button data-s="${J({ B: B.filter((_, q) => q !== k) })}" aria-label="${f} 빼기">${tl(f)}</button>`).join('') || `<span>${hint}</span>`}${w ? `<strong>${w}</strong>` : ''}</div>${C.length > 1 ? `<div class="ra-w">${C.slice(0, 5).map(x => u.sel(x, { w: x }, x === w)).join('')}</div>` : ''}` }; }, wipe = B.length ? u.sel('지우기', { B: [] }, false) : '';
    let mid = '', act = '';
    if (s === 'vote') { const q = V.tr; mid = (q.from.length ? `<p class="ra-0">${q.from.map(w => `'${w}'`).join(', ')}{을} 쪼개서</p>` : '') + `<div class="ra-c">${q.W.map(o => `<span class="ra-cw new">${block(o.w)}</span>`).join('')}</div>` + u.msg(`${u.nm(V.t)} 님: ${q.W.map(o => o.w).join(', ')}`, V.mine ? '맞는 낱말인가요?' : '다른 사람들이 확인하고 있어요.'); if (V.mine) act = `<div class="act">${u.btn('인정!', { do: 'v', y: true })}${u.btn('이상해요', { do: 'v', y: false }, { k: '' })}</div>`; }
    else if (s === 'judge') { mid = u.msg('낱말을 확인해요', V.mine ? '이상한 낱말이 있으면 눌러서 ✕ 표시를 해요. 없으면 바로 확인을 눌러요.' : '모두 확인하면 점수를 계산해요.'); if (V.mine) act = u.btn('확인했어요', { do: 'judge', bad: m.bad || [] }, { k: 'go wide' }); }
    else if (mode === 'mix') {
      const P = m.P || [], W = m.W || [], reg = V.reg[V.me], old = P.flatMap(k => V.C[k]?.B || []), use = W.flatMap(o => o.B), pool = [...old.map(base), ...V.J], need = K.sum(Object.values(left(old, [...use, ...B])).filter(n => n > 0)), H = hand('타일을 순서대로 눌러 낱말을 만들어요', w => w.length > 1), all = H.w ? [...W, { w: H.w, B }] : W, uses = all.flatMap(o => o.B).length, good = all.length && !(B.length && !H.w) && !need && uses > old.length;
      mid = `<div class="ra-c">${V.C.map((o, k) => { const can = V.mine && reg, on = P.includes(k), T2 = can ? 'button' : 'span'; return `<${T2} class="ra-cw ${on ? 'cut' : ''} ${V.fresh.includes(o.w) ? 'new' : ''}" ${can ? `data-s="${J({ P: on ? P.filter(x => x !== k) : [...P, k], W: [], B: [] })}"` : ''}>${block(o.w)}</${T2}>`; }).join('') || '<p class="ra-0">아직 놓인 낱말이 없어요</p>'}</div>` + u.msg(u.mineT(), !V.mine ? '' : !reg ? '내 타일만으로 첫 낱말을 만들어요.' : P.length ? need ? `쪼갠 타일이 ${need}개 남았어요. 모두 써야 해요.` : '쪼갠 타일을 다 썼어요!' : '내 타일로 만들거나, 가운데 낱말을 눌러 쪼개요.');
      if (V.mine) act = (W.length ? `<div class="ra-w">${W.map((o, k) => `<button data-s="${J({ W: W.filter((_, q) => q !== k) })}" aria-label="${o.w} 빼기">${o.w} ✕</button>`).join('')}</div>` : '') + H.x + tray(pool, { used: use }) + `<div class="act">${u.btn(all.length ? `${all.map(o => o.w).join(', ')} 내기` : '낱말을 만들어요', { do: 'mix', P, W: all }, { dis: !good })}${H.w ? u.sel('낱말 하나 더', { W: all, B: [] }, false) : ''}${wipe}${V.bg[0] ? u.btn('자음 1개 가져오기', { do: 'draw', v: 0 }, { k: '' }) : ''}${V.bg[1] ? u.btn('모음 1개 가져오기', { do: 'draw', v: 1 }, { k: '' }) : ''}${V.bg[0] + V.bg[1] ? '' : u.btn('넘기기', { do: 'draw' }, { k: '' })}</div>`; else act = `<div class="ra-tr">${[...ORDER].filter(b => V.J.includes(b)).map(b => `<span class="${isV(b) ? 'v' : ''}"><b>${b}</b><small>${V.J.filter(x => x === b).length}</small></span>`).join('')}</div>`;
      return u.table({ k: 'ra', seat, mid, act, now: [V.t] });
    } else if (mode === 'cross') {
      if (s === 'make') {
        const H = hand('타일을 눌러 한 글자를 만들어요', w => w.length === 1), g = Object.fromEntries(Object.entries(V.g).map(([p, o]) => [p, o.c])), cell = (p, c) => !V.mine ? 'disabled' : c ? m.p && m.p !== p ? `data-a="${J({ do: 'move', p: m.p, q: p })}"` : `data-s="${J({ p: m.p === p ? null : p })}"` : m.p ? `data-a="${J({ do: 'move', p: m.p, q: p })}"` : H.w ? `data-a="${J({ do: 'set', B, p })}"` : 'disabled'; const L = runs(V.g);
        mid = u.msg(V.mine ? m.p ? '옮길 자리를 눌러요' : H.w ? `'${H.w}'{을} 놓을 칸을 눌러요` : '낱말을 가로세로로 이어요' : '다 했어요!', V.mine ? '' : '모두 끝나면 함께 확인해요.') + grid(g, { full: true, cell }); act = (L.length ? `<p class="ra-0">${L.map(o => o.w).join(', ')} · ${K.sum(L.map(o => pt(o.n)))}점${V.J.length ? '' : ' + 10점'}</p>` : '') + (V.mine ? H.x + tray(V.J) + `<div class="act">${m.p ? u.btn('글자 되가져오기', { do: 'back', p: m.p }, { k: '' }) : ''}${wipe}${u.btn('다 했어요', { do: 'fin' }, { k: V.J.length ? '' : 'go' })}</div>` : '');
      } else mid = u.msg(`${V.rd}라운드 끝`, '가로줄과 세로줄의 낱말마다 글자 수만큼 점수를 받아요.');
    } else if (mode === 'cho') {
      mid = V.top ? `<div class="ra-big">${u.esc(V.top)}</div>` : ''; const mine = `<div class="ra-tr one">${V.J.map(c => `<span><b>${c}</b></span>`).join('')}</div>`;
      if (s === 'topic') { mid = u.msg(V.mine ? '주제를 골라요' : `${u.nm(V.t)} 님이 주제를 고르고 있어요`); act = (V.mine ? `<div class="act">${V.tp.map((t, k) => u.btn(u.esc(t), { do: 'topic', c: V.tc[k] }, { k: '' })).join('')}</div>` : '') + mine; return u.table({ k: 'ra', seat, mid, act, now: [V.t] }); }
      if (s === 'cho') { mid += u.msg(V.mine ? '떠올리는 대로 빨리!' : '그만했어요', V.mine ? '말을 쓰면 초성 타일이 저절로 버려져요. ㄱ 타일은 ㄴ으로도 쓸 수 있어요.' : '모두 끝나면 함께 확인해요.'); act = mine + (V.mine ? u.form({ do: 'cho', w: '$w' }, u.input('w', '떠올린 말', { max: 12 }), '외치기') + u.btn('더 떠오르지 않아요', { do: 'fin' }, { k: 'sub' }) : ''); } else mid += u.msg(`${V.rd}라운드 끝`, '버린 타일 1개가 1점, 모두 버리면 15점이에요.');
    } else {
      const top = V.bids.at(-1), all = `<div class="ra-hi"><div>${V.J.filter(c => !isV(c)).map(tl).join('')}</div><div>${V.J.filter(isV).map(tl).join('')}</div></div>`, bid = top ? `<div class="ra-n"><b>${top.n}</b><small>${u.nm(top.i)}</small></div>` : '';
      if (s === 'call') { const b = top?.n || 1; mid = all + bid + u.msg(top ? '더 긴 낱말이 있나요?' : '떠올린 낱말은 타일 몇 개?', '눈으로만 보고 낱말을 떠올린 뒤 타일 수를 외쳐요.'); act = V.mine ? `<div class="ra-w">${K.range(b + 1, Math.min(24, Math.max(b + 6, 9))).map(n => `<button class="pill" data-a="${J({ do: 'bid', n })}">${n}!</button>`).join('')}</div>` + u.btn('더 외칠 것 없어요', { do: 'fin' }, { k: '' }) : '<p>기다리는 중이에요. 더 큰 수가 나오면 다시 외칠 수 있어요.</p>'; }
      else if (s === 'word') { const H = hand('타일을 순서대로 눌러 낱말을 만들어요'); mid = bid + u.msg(V.mine ? `타일을 ${top.n}개 이상 써서 낱말을 만들어요!` : `${u.nm(V.t)} 님이 낱말을 만들고 있어요`) + (V.mine ? '' : all); if (V.mine) act = H.x + tray(V.J) + `<div class="act">${u.btn(H.w ? `“${H.w}” 완성 (${B.length}개)` : '낱말을 만들어요', { do: 'add', B, w: H.w }, { dis: !H.w || B.length < top.n })}${wipe}${u.btn('못 만들겠어요', { do: 'no' }, { k: 'sub' })}</div>`; return u.table({ k: 'ra', seat, mid, act, now: [V.t] }); }
      else mid = V.res ? `<div class="ra-c"><span class="ra-cw new">${block(V.res.w)}</span></div>` + u.msg(`${u.nm(V.res.i)} 님 ${V.res.n}점!`) : u.msg('이번에는 아무도 못 만들었어요', '타일을 모두 바꿔요.');
    }
    return u.table({ k: 'ra', seat, mid, act, now: s === 'vote' ? [V.t] : [] });
  },
  after(el, V, api) { if (V.stage !== 'cho') { SAID = ''; return; } const k = V.rd + '|' + V.said[V.me].length, go = SAID && SAID !== k; SAID = k; if (go) setTimeout(() => { const x = el.querySelector('#w'); delete api.mem.w; if (x) { x.value = ''; x.focus({ preventScroll: true }); } }, 0); },
});
}
