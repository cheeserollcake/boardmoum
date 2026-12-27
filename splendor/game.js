/* 스플랜더: 보석을 모아 카드를 사고 카드로 더 비싼 카드 사기. 그림은 art.js */
{
const CN = ['다이아몬드', '사파이어', '에메랄드', '루비', '오닉스', '황금'], R5 = [0, 1, 2, 3, 4];
const P = [[[0, [0, 1, 1, 1, 1]], [0, [0, 1, 2, 1, 1]], [0, [0, 2, 2, 0, 1]], [0, [1, 0, 1, 3, 0]], [0, [0, 0, 2, 1, 0]], [0, [0, 0, 2, 0, 2]], [0, [0, 0, 0, 3, 0]], [1, [0, 0, 4, 0, 0]]], [[1, [0, 3, 2, 2, 0]], [1, [2, 0, 3, 0, 3]], [2, [0, 1, 4, 2, 0]], [2, [0, 0, 0, 5, 3]], [2, [0, 5, 0, 0, 0]], [3, [6, 0, 0, 0, 0]]], [[3, [0, 3, 3, 5, 3]], [4, [0, 0, 0, 0, 7]], [4, [3, 0, 0, 3, 6]], [5, [3, 0, 0, 0, 7]]]];
const deck = l => shuffle(P[l].flatMap(([p, o], q) => R5.map(c => ({ c, p, l, a: l * 60 + q * 5 + c, k: R5.map(x => o[(x - c + 5) % 5]) }))));
// 카드로 깎인 뒤 실제로 낼 보석. gold는 황금으로 메울 수, no는 그래도 모자란 수
const bill = (d, x) => { const pay = x.k.map((n, c) => Math.min(Math.max(0, n - d.cards[c]), d.g[c])), lack = x.k.map((n, c) => Math.max(0, n - d.cards[c] - d.g[c])), s = K.sum(lack); return { pay, lack, gold: Math.min(s, d.g[5]), no: Math.max(0, s - d.g[5]) }; }, can = (d, x) => !!x && !bill(d, x).no;
function pay(G, d, x) { const b = bill(d, x); b.pay.forEach((n, c) => { d.g[c] -= n; G.bank[c] += n; }); d.g[5] -= b.gold; G.bank[5] += b.gold; d.cards[x.c]++; d.own.push(x); d.pts += x.p; }
const fits = (G, d) => G.nob.flatMap((n, k) => n.k.every((x, c) => d.cards[c] >= x) ? [k] : []);
function visit(G, k) { const d = G.D[G.t]; d.nobs.push(G.nob.splice(k, 1)[0]); d.pts += 3; K.say(G, `${K.nm(G, G.t)} 님에게 귀족이 찾아왔어요! +3점`); end(G); }
function end(G) { if (G.D[G.t].pts >= G.cfg.goal) G.last = true; G.t = (G.t + 1) % G.N; G.stage = 'play'; if (G.last && !G.t) K.finish(G, G.D.map(x => x.pts), { tie: G.D.map(x => -x.own.length) }); }
function done(G) { const d = G.D[G.t]; if (K.sum(d.g) > 10) { G.stage = 'toss'; return; } const f = fits(G, d); if (f.length > 1) G.stage = 'noble'; else if (f.length) visit(G, f[0]); else end(G); }
const refill = (G, l, k) => { if (G.deck[l].length) G.row[l][k] = G.deck[l].pop(); else G.row[l].splice(k, 1); };
const kinds = b => b.slice(0, 5).filter(Boolean).length;
let SEEN = null;
kit({
  lib: { bill, can, fits, kinds },
  key: 'splendor', title: '스플랜더', min: 2, max: 4, open: true, logs: 2,
  rules: ['차례가 되면 네 가지 중 하나만 해요.', '① 서로 다른 색 보석을 하나씩 3개 가져오기', '② 같은 색 보석 2개 가져오기. 그 색이 4개 이상 남아 있을 때만 할 수 있어요.', '③ 카드 한 장을 찜하고 황금 코인 하나 받기. 펼친 카드나 더미 맨 위 카드를 찜할 수 있고, 3장까지 들고 있을 수 있어요.', '④ 보석을 내고 카드 사기. 펼친 카드나 내가 찜한 카드를 살 수 있어요.', '황금 코인은 카드를 살 때 모자란 보석 대신 어떤 색으로나 쓸 수 있어요. 그냥 가져올 수는 없고, 찜할 때만 하나씩 받아요.', '산 카드는 그 색 보석 하나처럼 계속 쓸 수 있어요. 그래서 다음 카드가 점점 싸져요!', '코인은 황금까지 합쳐 10개까지만 가질 수 있어요. 넘으면 돌려놓아요.', '귀족이 원하는 카드를 모두 모으면 귀족이 찾아와 3점을 줘요. 한 차례에 한 명만 와요.', '누군가 목표 점수가 되면 그 바퀴까지만 하고, 점수가 가장 높은 사람이 이겨요. 같으면 카드를 적게 산 사람이 이겨요.'],
  options: [{ key: 'goal', label: '목표 점수', values: [[8, '8점'], [12, '12점'], [15, '15점']], def: 15 }],
  setup(G) { const n = [0, 0, 4, 5, 7][G.N]; G.bank = [n, n, n, n, n, 5]; G.deck = [0, 1, 2].map(deck); G.row = G.deck.map(d => d.splice(0, 4)); G.nob = shuffle([...R5.map(i => R5.map(c => [i, (i + 1) % 5, (i + 2) % 5].includes(c) ? 3 : 0)), ...R5.map(i => R5.map(c => [i, (i + 1) % 5].includes(c) ? 4 : 0))].map((k, a) => ({ k, a }))).slice(0, G.N + 1); G.D.forEach(d => { d.g = [0, 0, 0, 0, 0, 0]; d.cards = [0, 0, 0, 0, 0]; d.own = []; d.res = []; d.nobs = []; d.pts = 0; }); G.last = false; G.stage = 'play'; },
  todo: G => [G.t],
  moves(G, i) {
    const d = G.D[i]; if (G.stage === 'toss') return d.g.flatMap((n, c) => n ? [{ do: 'toss', c }] : []); if (G.stage === 'noble') return fits(G, d).map(k => ({ do: 'noble', k }));
    const buy = []; G.row.forEach((r, l) => r.forEach((x, k) => can(d, x) && buy.push({ do: 'buy', l, k }))); d.res.forEach((x, k) => can(d, x) && buy.push({ do: 'buy', l: 3, k })); if (buy.length) return buy;
    const av = shuffle(R5.filter(c => G.bank[c])), m = []; if (av.length) m.push({ do: 'take', g: av.slice(0, 3) }, { do: 'take', g: av.slice(0, 3) }); if (d.res.length < 3) { const l = K.one([0, 1, 2].filter(q => G.row[q].length)) ?? 0; if (G.row[l].length) m.push({ do: 'keep', l, k: K.R(G.row[l].length) }); if (G.deck[l].length) m.push({ do: 'keep', l, k: 'top' }); } return m.length ? m : [{ do: 'rest' }];
  },
  act(G, i, a) {
    const d = G.D[i], nm = K.nm(G, i);
    if (G.stage === 'toss') { if (a.do !== 'toss' || !d.g[a.c]) return false; d.g[a.c]--; G.bank[a.c]++; done(G); return true; }
    if (G.stage === 'noble') { if (a.do !== 'noble' || !fits(G, d).includes(a.k)) return false; visit(G, a.k); return true; }
    if (a.do === 'take') { const g = a.g || [], two = g.length === 2 && g[0] === g[1]; if (g.includes(5)) return '황금은 카드를 찜할 때만 받을 수 있어요.'; if (!g.length || g.length > 3 || g.some(c => !(c >= 0 && c < 5) || !G.bank[c])) return false; if (two ? G.bank[g[0]] < 4 : new Set(g).size !== g.length) return two ? '같은 색 2개는 그 색이 4개 이상 남아 있을 때만 가져올 수 있어요.' : false; if (!two && g.length < Math.min(3, kinds(G.bank))) return '서로 다른 색 3개를 골라요.'; g.forEach(c => { G.bank[c]--; d.g[c]++; }); K.say(G, `${nm} 님이 ${two ? CN[g[0]] + ' 2개' : g.map(c => CN[c]).join(', ')}{을} 가져갔어요.`); done(G); return true; }
    if (a.do === 'keep') { const top = a.k === 'top', x = top ? G.deck[a.l]?.at(-1) : G.row[a.l]?.[a.k]; if (!x) return false; if (d.res.length >= 3) return '찜은 3장까지예요.'; d.res.push(x); const y = G.bank[5] > 0; if (y) { G.bank[5]--; d.g[5]++; } if (top) G.deck[a.l].pop(); else refill(G, a.l, a.k); K.say(G, `${nm} 님이 ${top ? '더미에서 카드를 몰래' : '카드를'} 찜${y ? '하고 황금을 받았어요.' : '했어요.'}`); done(G); return true; }
    if (a.do === 'buy') { const x = a.l === 3 ? d.res[a.k] : G.row[a.l]?.[a.k]; if (!x) return false; if (!can(d, x)) return '보석이 모자라요.'; pay(G, d, x); if (a.l === 3) d.res.splice(a.k, 1); else refill(G, a.l, a.k); K.say(G, `${nm} 님이 ${CN[x.c]} 카드를 샀어요.${x.p ? ` +${x.p}점` : ''}`); done(G); return true; }
    if (a.do === 'rest') { if (kinds(G.bank) || d.res.length < 3 && (G.row.flat().length || G.deck.flat().length)) return false; done(G); return true; }
  },
  score: G => ({ label: `${G.cfg.goal}점 먼저`, each: G.players.map((p, i) => [p.name, G.D[i].pts]) }),
  view: (G, i) => ({ k: 'sp' + (G.stage === 'over'), goal: G.cfg.goal, bank: G.bank, row: G.row, left: G.deck.map(d => d.length), nob: G.nob, D: G.D.map(d => ({ g: d.g, cards: d.cards, own: d.own, nobs: d.nobs, pts: d.pts, res: d.res.map(x => x.l) })), res: G.D[i].res, fit: G.stage === 'noble' && G.t === i ? fits(G, G.D[i]) : [], last: G.last }),
  html(V, u) {
    const m = u.m, me = V.D[V.me], play = V.mine && V.stage === 'play', g = m.g || [], at = -(Date.now() % 2800);
    const star = '<i class="sp-tw" aria-hidden="true"></i>', nm = (x, l) => `${CN[x.c]} 카드 ${x.p}점, 값 ${x.k.map((n, c) => n ? `${CN[c]} ${n}` : '').filter(Boolean).join(' ')}`;
    const card = (x, l, k) => { const ok = can(me, x); return `<button class="sp-c${ok ? ' can' : ''}" style="--d:${at - (k * 370 + l * 610) % 2800}ms" aria-pressed="${m.l === l && m.k === k}" data-s="${K.J(m.l === l && m.k === k ? { l: null, k: null } : { l, k, g: [], i: 0 })}" aria-label="${nm(x)}${ok ? ', 지금 살 수 있어요' : ''}">${SP.card(x)}${ok ? star : ''}</button>`; };
    // 탁자 둘레의 자리. 내가(한 대로 할 때는 첫 사람이) 늘 아래, 다음 차례인 사람부터 왼쪽에서 시계 방향
    const base = u.local ? 0 : V.me, N = V.P.length, POS = { 2: ['t'], 3: ['l', 'r'], 4: ['l', 't', 'r'] }[N], where = i => i === base ? 'me' : POS[(i - base + N) % N - 1];
    const seat = (i, pos) => { const d = V.D[i];
      const cols = R5.map(c => { const L = d.own.filter(x => x.c === c).sort((a, b) => a.p - b.p); return `<div class="sp-col" role="img" aria-label="${CN[c]} 카드 ${L.length}장, 코인 ${d.g[c]}개"><div class="sp-own${L.length > 4 ? ' many' : ''}">${L.map(x => SP.card(x)).join('') || '<span class="sp-slot"></span>'}${L.length > 1 ? `<b>${L.length}</b>` : ''}</div><div class="sp-pile">${SP.stack(c, d.g[c])}<b>${d.g[c] || ''}</b></div></div>`; }).join('');
      const backs = d.res.length && (u.local || i !== V.me || V.over) ? `<div class="sp-bks" role="img" aria-label="찜한 카드 ${d.res.length}장">${d.res.map(l => `<span>${SP.back(l)}</span>`).join('')}</div>` : '';
      return `<section data-p="${i}" class="sp-seat ${pos === 'l' ? 't q90' : pos === 'r' ? 't q270' : pos} ${!V.over && i === V.t ? 'now' : ''}"><h3><span>${u.nm(i)}</span><em>${d.pts}점</em>${d.nobs.map(n => `<span class="sp-nb">${SP.noble(n)}</span>`).join('')}<small>코인 ${K.sum(d.g)}/10</small></h3><div class="sp-cols">${cols}<div class="sp-col gold" role="img" aria-label="황금 코인 ${d.g[5]}개">${backs || '<div class="sp-own"></div>'}<div class="sp-pile">${SP.stack(5, d.g[5])}<b>${d.g[5] || ''}</b></div></div></div>${pos === 'me' || V.over || pos === 'big' ? '' : `<button class="sp-see" data-s="${K.J({ peek: i })}" aria-label="${u.nm(i)} 님 자리 크게 보기"></button>`}</section>`; };
    if (V.over) return `<div class="sp-seats">${V.P.map((_, i) => seat(i, 'big')).join('')}</div>`;
    const bank = `<div class="sp-bank">${[0, 1, 2, 3, 4, 5].map(c => { const n = g.filter(y => y === c).length; return `<button data-g="${c}" class="${c === 5 ? 'gold' : ''}" aria-pressed="${!!n || c === 5 && !!m.i}" ${play && (c === 5 || V.bank[c]) || c === 5 ? '' : 'disabled'} aria-label="${CN[c]} ${V.bank[c]}개 남음${n ? `, ${n}개 고름` : ''}">${SP.stack(c, V.bank[c] - n)}<b>${V.bank[c] - n}</b><small>${CN[c]}</small></button>`; }).join('')}</div>`;
    const rows = [2, 1, 0].map(l => `<div class="sp-row"><button class="sp-c deck" ${V.left[l] ? '' : 'disabled'} aria-pressed="${m.l === l && m.k === 'top'}" data-s="${K.J({ l, k: 'top', g: [], i: 0 })}" aria-label="${l + 1}단계 더미 ${V.left[l]}장">${V.left[l] ? SP.back(l) : ''}<b>${V.left[l]}장</b></button>${V.row[l].map((c, k) => card(c, l, k)).join('')}</div>`).join('');
    const board = `<div class="sp-b"><div class="sp-nob">${V.nob.map((n, k) => V.fit.includes(k) ? `<button class="sp-n can" data-a="${K.J({ do: 'noble', k })}" style="--d:${at}ms" aria-label="이 귀족 맞이하기">${SP.noble(n)}${star}</button>` : `<span class="sp-n" role="img" aria-label="귀족 3점, 카드 ${n.k.map((x, c) => x ? `${CN[c]} ${x}장` : '').filter(Boolean).join(' ')}">${SP.noble(n)}</span>`).join('')}</div><div class="sp-rows">${rows}</div>${bank}</div>`;
    // 할 일 칸
    const x = m.k === 'top' ? null : m.l === 3 ? V.res[m.k] : V.row[m.l]?.[m.k], tot = K.sum(me.g), two = g.length === 2 && g[0] === g[1], full = V.res.length >= 3;
    let say = '', btn = '', tray = '';
    if (V.stage === 'toss') { say = V.mine ? `<p>코인이 ${tot}개예요. <strong>10개</strong>가 될 때까지 돌려놓을 코인을 눌러요.</p>` : '<p>코인이 10개를 넘어서 돌려놓고 있어요.</p>'; if (V.mine) tray = me.g.map((n, c) => n ? `<button data-a="${K.J({ do: 'toss', c })}" aria-label="${CN[c]} 돌려놓기">${SP.token(c)}<b>${n}</b></button>` : '').join(''); }
    else if (V.stage === 'noble') say = V.mine ? '<p><strong>귀족이 여러 명 찾아왔어요!</strong> 반짝이는 귀족 중 한 명을 눌러요.</p>' : '<p>맞이할 귀족을 고르고 있어요.</p>';
    else if (m.i) say = '<p><strong>황금 코인은 바로 가져올 수 없어요.</strong> 카드를 한 장 찜하면 하나 따라와요. 카드를 살 때 모자란 보석 대신 <strong>어떤 색으로나</strong> 쓸 수 있어요.</p>';
    else if (m.k === 'top') { say = `<p>${m.l + 1}단계 더미의 맨 위 카드를 나만 보고 찜해요. ${V.bank[5] ? '황금 코인도 하나 받아요.' : '황금 코인이 다 떨어져서 카드만 받아요.'}</p>`; btn = u.btn('몰래 찜하기', { do: 'keep', l: m.l, k: 'top' }, { dis: !play || full }); }
    else if (x) {
      const b = bill(me, x), chips = b.pay.map((n, c) => n ? `<span>${SP.token(c)}<b>${n}</b></span>` : '').join('') + (b.gold && !b.no ? `<span>${SP.token(5)}<b>${b.gold}</b></span>` : ''), lack = b.lack.map((n, c) => n ? `${CN[c]} ${n}개` : '').filter(Boolean).join(', ');
      say = b.no ? `<p>아직 못 사요. <strong>${lack}</strong>가 모자라요.${me.g[5] ? ` 황금 ${me.g[5]}개를 써도 ${b.no}개 부족해요.` : ''}</p>` : `<p><strong>살 수 있어요!</strong> ${chips ? '낼 코인은 이만큼이에요.' : '가진 카드만으로 공짜예요.'}${b.gold ? ` 모자란 ${lack}는 황금으로 내요.` : ''}</p>`; if (!b.no) tray = chips;
      btn = u.btn('사기', { do: 'buy', l: m.l, k: m.k }, { dis: !play || !!b.no }) + (m.l < 3 ? u.btn(full ? '찜은 3장까지예요' : V.bank[5] ? '찜하고 황금 받기' : '찜하기 (황금 없음)', { do: 'keep', l: m.l, k: m.k }, { k: '', dis: !play || full }) : '');
    } else if (g.length) {
      const need = Math.min(3, kinds(V.bank)), ok = two || g.length >= need, c = g[0];
      say = `<p>${two ? `<strong>같은 색 2개</strong>를 골랐어요. 이대로 가져와요.` : g.length >= need ? '<strong>다른 색</strong>으로 다 골랐어요. 이대로 가져와요.' : g.length === 1 ? `다른 색을 ${need - 1}개 더 고르거나, ${V.bank[c] >= 4 ? `${CN[c]}{을} 한 번 더 눌러 <strong>같은 색 2개</strong>를 골라요.` : `그만두려면 다시 눌러요. ${CN[c]}{은} 4개보다 적게 남아서 2개는 못 가져와요.`}` : `다른 색을 <strong>${need - g.length}개 더</strong> 골라요.`}${tot + g.length > 10 ? ` 가져오면 ${tot + g.length}개라서 ${tot + g.length - 10}개를 돌려놓아야 해요.` : ''}</p>`;
      tray = g.map(c => `<button data-g="${c}" data-off="1" aria-label="${CN[c]} 빼기">${SP.token(c)}</button>`).join(''); btn = u.btn('보석 가져오기', { do: 'take', g }, { dis: !play || !ok }) + `<button class="btn" data-s="${K.J({ g: [] })}">취소</button>`;
    } else { const no = !kinds(V.bank) && full; say = `<ul class="sp-help"><li><b>보석</b><span>다른 색은 하나씩 <strong>3개</strong>, 같은 색은 <strong>2개</strong>까지 가져와요. 같은 색 2개는 그 색이 4개 이상 남았을 때만 돼요.</span></li><li><b>카드</b><span>반짝이는 카드는 지금 살 수 있어요. 산 카드는 그 색 보석 하나로 계속 쳐요.</span></li><li><b>황금</b><span>카드를 <strong>찜하면 하나</strong> 따라와요. 살 때 어떤 색으로나 쓸 수 있어요.</span></li></ul>`; if (play && no) btn = u.btn('쉬기', { do: 'rest' }, { k: 'sub' }); }
    const act = `<div class="sp-act${V.res.length ? ' two' : ''}"><div><h2>${V.mine && !u.local ? '내 차례예요' : `${u.nm(V.t)} 님 차례예요`}${V.last ? ' <small>마지막 바퀴!</small>' : ''}</h2>${say}${tray ? `<div class="sp-tray">${tray}</div>` : ''}${btn ? `<div class="act">${btn}</div>` : ''}</div>${V.res.length ? `<div class="sp-res"><h4>찜한 카드</h4><div>${V.res.map((x, k) => card(x, 3, k)).join('')}</div></div>` : ''}</div>`;
    const peek = m.peek != null ? `<div class="sp-peek" data-s="${K.J({ peek: null })}"><div>${seat(m.peek, 'big')}<button class="btn" data-s="${K.J({ peek: null })}">닫기</button></div></div>` : '';
    return `<div class="sp ring n${N}">${board}${act}${K.range(0, N - 1).map(k => (base + k) % N).map(i => { const w = where(i); return w === 'l' || w === 'r' ? `<div class="sp-q q${w}">${seat(i, w)}</div>` : seat(i, w); }).join('')}${peek}</div>`;
  },
  fin: G => ({ wait: 900 }),
  after(el, V, api) {
    // 차례가 넘어가면 소리, 누군가 목표 점수가 되면 마지막 바퀴를 크게 알림
    const now = [V.t, V.last, V.n], was = SEEN; SEEN = now; if (was && !V.over && V.n >= was[2]) {
      if (V.last && !was[1]) { SND.play('last'); const m = Math.max(...V.D.map(d => d.pts)); FLASH(`<b>마지막 바퀴!</b>${api.esc(V.P[V.D.findIndex(d => d.pts === m)])} 님이 ${V.goal}점을 넘었어요. 이번 바퀴까지만 해요.`, '', 2600); }
      else if (V.t !== was[0]) setTimeout(() => SND.play('turn', 0, 500), 380);
    }
    el.querySelectorAll('[data-g]').forEach(b => b.onclick = () => {
    const m = api.mem, c = +b.dataset.g; let g = m.g || []; m.l = m.k = null; m.i = c === 5 && !m.i ? 1 : 0; if (c === 5) g = [];
    else if (b.dataset.off) { g = [...g]; g.splice(g.indexOf(c), 1); } else if (g.includes(c)) g = g.length === 1 && V.bank[c] >= 4 ? [c, c] : g.filter(x => x !== c); else g = g.length === 2 && g[0] === g[1] || g.length >= 3 ? [c] : [...g, c];
    m.g = g; api.redraw(); });
  },
});
}
