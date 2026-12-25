/* 가짜 예술가 뉴욕에 가다: 한 획씩 함께 그리기. 한 명은 무엇을 그리는지 모름 */
{
const COL = ['#d8344f', '#2766d1', '#1d8a4e', '#e07a10', '#7b3fc4', '#0f8f9c', '#8a5a2b', '#d13fa0', '#4a4f5c', '#a39200'];
const nm = (G, id) => G.players.find(p => p.id === id)?.name || '', color = (G, id) => COL[G.players.findIndex(p => p.id === id) % 10];
const artists = G => { const L = G.players.map((_, i) => G.players[(G.lead + 1 + i) % G.players.length].id); return L.filter(id => id !== G.qm); };
const now = G => { const L = artists(G); return L[G.ink.length % L.length]; };
function deal(G) {
  G.lead = G.round++ % G.players.length; G.qm = G.auto ? '' : G.players[G.lead].id; G.ink = []; G.votes = {}; G.guess = ''; G.yn = null; G.fake = ''; G.seen = [];
  if (G.auto) { const g = shuffle(Object.keys(TITLES))[0]; begin(G, g, shuffle(TITLES[g].split(' '))[0]); } else G.stage = 'word';
}
function begin(G, genre, title) { G.genre = genre; G.title = title; G.fake = shuffle(artists(G))[0]; G.stage = 'look'; }
function count(G) {
  const c = {}; Object.values(G.votes).forEach(v => { if (v) c[v] = (c[v] || 0) + 1; }); G.tally = Object.entries(c).sort((a, b) => b[1] - a[1]);
  const t = G.tally; if (t[0] && t[0][0] === G.fake && !(t[1] && t[1][1] === t[0][1])) { G.stage = 'guess'; G.hold = Date.now() + 5400; } else end(G, 'free');
}
function end(G, r) {                                        // free, lucky: 가짜와 출제자 +2 / caught: 나머지 예술가 +1
  G.stage = 'result'; G.r = r; G.hold = Date.now() + 6000; const add = (id, n) => { if (id) G.pts[id] = (G.pts[id] || 0) + n; };
  if (r === 'caught') artists(G).forEach(id => id !== G.fake && add(id, 1)); else { add(G.fake, 2); add(G.qm, 2); }
}
/* 출제자에게 보여 줄 분류 추천 6개. 다 돌 때까지 같은 것이 다시 안 나옴 */
const rec = (mem, rd) => { if (mem.rec?.rd !== rd) { if (!(mem.recBag?.length >= 6)) mem.recBag = shuffle(GENRES); mem.rec = { rd, L: mem.recBag.splice(0, 6) }; } return mem.rec.L; };
let STG = '', SEEN = '';
const drawn = G => G.ink.length >= artists(G).length * 2;
const jury = G => G.players.map(p => p.id).filter(id => id !== G.fake);   // 가짜 예술가를 뺀 모두
const tallyYN = G => { if (!VOTE.left(G.yn, jury(G)).length) end(G, VOTE.won(G.yn, jury(G)) ? 'lucky' : 'caught'); };
playGame({
  lib: { artists, now, TITLES },
  key: 'fakeartist', title: '가짜 예술가 뉴욕에 가다', min: 5, max: 10, demo: window.DEMO, panel: window.PANEL,
  rules: ['출제자가 분류와 제목을 정해요. 예: 동물, 기린', '예술가들은 제목을 알지만, 한 명인 가짜 예술가는 분류만 알아요.', '한 그림을 함께 그려요. 차례마다 손을 떼지 않고 한 획만 그려요. 두 바퀴를 돌아요.', '너무 잘 그리면 가짜가 제목을 알아채고, 너무 못 그리면 내가 의심받아요!', '가짜 예술가라고 생각하는 사람을 골라 투표해요. 동점이면 못 잡은 거예요.', '가짜가 안 들키거나, 들켜도 제목을 맞히면 가짜와 출제자가 2점씩 얻어요. 못 맞히면 다른 예술가들이 1점씩 얻어요.'],
  options: [{ key: 'auto', label: '문제 내기', values: [[0, '돌아가며 출제'], [1, '자동 출제']], def: 0 }, { key: 'goal', label: '목표 점수', values: [[3, '3점'], [5, '5점']], def: 5 }],
  start(players, cfg) { const G = { players, auto: cfg.auto, goal: cfg.goal, pts: {}, round: 0 }; deal(G); return G; },
  pending: G => G.stage === 'word' ? [G.qm] : G.stage === 'look' ? artists(G).filter(id => !G.seen.includes(id)) : G.stage === 'draw' ? [now(G)] : G.stage === 'vote' ? artists(G).filter(id => !(id in G.votes)) : G.stage === 'guess' ? [G.fake] : G.stage === 'judge' ? VOTE.left(G.yn, jury(G)) : [],
  act(G, id, a) {
    if (a.do === 'word' && G.stage === 'word' && id === G.qm) { const g = cut(a.g, 12), t = cut(a.t, 16); if (!g || !t) return '분류와 제목을 모두 써 주세요.'; begin(G, g, t); return true; }
    if (a.do === 'seen' && G.stage === 'look' && artists(G).includes(id) && !G.seen.includes(id)) { G.seen.push(id); if (G.seen.length === artists(G).length) G.stage = 'draw'; return true; }
    if (a.do === 'line' && G.stage === 'draw' && now(G) === id && a.n === G.ink.length && Array.isArray(a.p) && a.p.length > 3) { G.ink.push({ c: color(G, id), w: 10, p: a.p.slice(0, 1600) }); if (drawn(G)) G.stage = 'vote'; return true; }
    if (a.do === 'vote' && G.stage === 'vote' && artists(G).includes(id) && artists(G).includes(a.who) && a.who !== id && !(id in G.votes)) { G.votes[id] = a.who; if (Object.keys(G.votes).length === artists(G).length) count(G); return true; }
    if (a.do === 'guess' && G.stage === 'guess' && id === G.fake) { G.guess = cut(a.t, 16); if (!G.guess) return '제목을 써 주세요.'; if (normText(G.guess) === normText(G.title)) end(G, 'lucky'); else { G.stage = 'judge'; G.yn = {}; } return true; }
    if (a.do === 'judge' && G.stage === 'judge' && id !== G.fake && !(id in G.yn)) { G.yn[id] = !!a.yes; tallyYN(G); return true; }
    if (a.do === 'next' && G.stage === 'result' && a.k === G.round) { if (Object.values(G.pts).some(n => n >= G.goal)) G.stage = 'over'; else deal(G); return true; }
  },
  skip(G, id) {
    if (G.stage === 'word') { const g = shuffle(Object.keys(TITLES))[0]; begin(G, g, shuffle(TITLES[g].split(' '))[0]); }
    else if (G.stage === 'look') { G.seen.push(id); if (G.seen.length === artists(G).length) G.stage = 'draw'; }
    else if (G.stage === 'draw') { G.ink.push({ c: '#ffffff', w: 1, p: [0, 0] }); if (drawn(G)) G.stage = 'vote'; }
    else if (G.stage === 'vote') { G.votes[id] = ''; if (Object.keys(G.votes).length === artists(G).length) count(G); } else if (G.stage === 'guess') end(G, 'caught'); else if (G.stage === 'judge') { G.yn[id] = null; tallyYN(G); }
  },
  view(G, id) {
    const open = ['judge', 'result', 'over'].includes(G.stage), isF = id === G.fake, V = { mv: G.votes[id] || '', k: G.round + G.stage + (G.stage === 'draw' ? G.ink.length : ''), rd: G.round, stage: G.stage, over: G.stage === 'over', isQ: id === G.qm, isF, genre: G.genre, title: G.stage === 'word' ? '' : !isF || open ? G.title : '', qm: nm(G, G.qm), ink: G.ink, n: G.ink.length, col: color(G, id), seen: G.seen.includes(id), voted: id in G.votes, A: artists(G).map(x => [x, nm(G, x), color(G, x)]), score: { label: `${G.goal}점 먼저`, each: G.players.map(p => [p.name, G.pts[p.id] || 0]) } };
    if (G.stage === 'draw') { V.now = nm(G, now(G)); V.lap = Math.floor(G.ink.length / artists(G).length) + 1; }
    if (G.stage === 'judge') { V.canJ = id !== G.fake && !(id in G.yn); V.did = id in G.yn; V.jc = `${Object.keys(G.yn).length}/${jury(G).length}명`; }
    if (G.stage === 'result' && G.yn) V.vt = VOTE.text(G.yn);
    if (open || G.stage === 'guess') { V.fake = nm(G, G.fake); V.guess = G.guess; V.tally = Object.fromEntries(G.tally || []); V.fi = G.players.findIndex(p => p.id === G.fake); V.fc = color(G, G.fake); const t = G.tally || []; V.tg = t[0] && !(t[1] && t[1][1] === t[0][1]) ? [nm(G, t[0][0]), color(G, t[0][0]), t[0][1], t[0][0] === G.fake] : null; }
    if (open) { V.r = G.r; V.end = Object.values(G.pts).some(n => n >= G.goal); const m = Math.max(...G.players.map(p => G.pts[p.id] || 0)); V.win = G.players.filter(p => (G.pts[p.id] || 0) === m).map(p => p.name); }
    if (V.over) V.fin = { title: `${V.win.join(', ')} 님 승리!`, sub: `${G.goal}점을 먼저 모았어요!`, rank: RANK(G.players.map(p => [p.name, G.pts[p.id] || 0])) };
    return V;
  },
  html(V, { esc, mem, me }) {
    /* 이젤: 나무 기둥과 다리, 위쪽 고정대, 받침대 위에 놓인 붓. 붓 끝은 내 색 */
    const easel = id => `<div class="ez"><svg viewBox="0 0 116 108" aria-hidden="true"><g stroke="#7a4d22" stroke-width=".6" stroke-linejoin="round"><path d="M56 20H60L61.500 100H54.500Z" fill="#a87440"/><path d="M49.500 0H55L18 107H11Z" fill="#c98f55"/><path d="M66.500 0H61L98 107H105Z" fill="#c98f55"/><rect x="54.500" y="1" width="7" height="92" rx="1" fill="#d9a468"/></g><rect x="6.800" y="11.200" width="104" height="78" rx="1" fill="rgba(60,40,15,.3)"/><rect x="5.200" y="9.200" width="105.600" height="79.600" rx=".9" fill="#efe9dc" stroke="#cfc5b0" stroke-width=".4"/><g stroke="#7a4d22" stroke-width=".5"><rect x="50" y="5.600" width="16" height="5" rx="1.200" fill="#b87b40"/><rect x="2" y="88.600" width="112" height="5.400" rx="1.300" fill="#d9a468"/><rect x="2" y="92" width="112" height="2.600" rx="1.100" fill="#b87b40"/></g><circle cx="58" cy="8" r="1.300" fill="#e9c46a" stroke="#7a4d22" stroke-width=".4"/><g transform="translate(72 90.600)"><rect x="0" y="-.8" width="19" height="1.600" rx=".8" fill="#8a5a2b"/><rect x="18.500" y="-1.100" width="4" height="2.200" fill="#c9ced6"/><path d="M22.500 -1.200Q27 -1.500 29 0Q27 1.500 22.500 1.200Z" fill="${V.isQ ? '#4a4f5c' : esc(V.col)}"/></g></svg><div class="pad" id="${id}"></div></div>`;
    const dot = c => `<i class="fa-dot" style="background:${esc(c)}"></i>`, legend = `<ul class="pills fa-leg">${V.A.map(([a, n, c]) => `<li>${dot(c)}${esc(n)}${V.over || V.stage === 'result' ? (V.tally[a] ? ` ${V.tally[a]}표` : '') : ''}</li>`).join('')}</ul>`;
    const info = `<div class="card surf"><h3>분류: ${esc(V.genre)}</h3><p class="big" style="font-size:30px">${V.title ? esc(V.title) : '가짜 예술가!'}</p>${V.title ? '' : '<p>제목을 모르는 사람은 나뿐이에요. 아는 척하며 그려요.</p>'}</div>`;
    if (V.stage === 'word') return V.isQ ? `<h2>문제를 내 주세요</h2><p>나는 이번 출제자예요. 그림은 그리지 않아요.</p><form id="wf"><label class="f">분류 (모두에게 보여요)<input class="in" id="g" maxlength="12" autocomplete="off" placeholder="예: 동물"></label><div class="fa-rec"><p class="mute">분류 추천: 누르면 위 칸에 들어가요.</p><div class="fa-pick">${rec(mem, V.rd).map(x => `<button type="button" data-r="${esc(x)}">${esc(x)}</button>`).join('')}</div><button type="button" class="txt" id="more">다른 분류 추천받기</button></div><label class="f">제목 (가짜 예술가만 몰라요)<input class="in" id="t" maxlength="16" autocomplete="off" placeholder="예: 기린"></label><button class="btn go wide">문제 내기</button></form>` : `<h2>${esc(V.qm)} 님이 문제를 내고 있어요</h2>`;
    if (V.stage === 'look') return `<h2>내 역할을 확인해요</h2>${info}${V.isQ ? '<p>예술가들이 확인하고 있어요.</p>' : V.seen ? '<p>확인했어요. 모두 확인하면 시작해요.</p>' : '<button class="btn go wide" id="seen">확인했어요</button>'}`;
    if (V.stage === 'draw') return `<div class="top"><div><p class="mute">${V.lap}바퀴째 · 분류: ${esc(V.genre)}${V.title ? ` · 제목: ${esc(V.title)}` : ' · 나는 가짜 예술가'}</p><h2>${V.mine ? `${dot(V.col)}내 차례, 한 획만!` : `${esc(V.now)} 님 차례예요`}</h2></div></div><div class="two">${easel(V.mine ? 'pad' : 'pic')}<div class="col">${V.mine ? '<div class="row"><button class="btn sub" id="undo">다시 그리기</button><button class="btn go" id="ok" disabled>이 획으로 정하기</button></div>' : ''}${legend}</div></div>`;
    if (V.stage === 'vote') {
      const ask = !V.isQ && !V.voted, sel = ask ? mem.v : V.mv;
      const names = `<div class="fa-pick">${V.A.map(([a, n, c]) => `<button data-v="${esc(a)}" aria-pressed="${sel === a}" class="${a === me ? 'mine' : ''}" ${ask && a !== me ? '' : 'disabled'}>${dot(c)}${esc(n)}${a === me ? ME : ''}</button>`).join('')}</div>`;
      return `<h2>누가 가짜 예술가일까요?</h2><div class="two">${easel('pic')}<div class="col">${ask ? '<p>의심스러운 사람을 누르고 선택 완료를 눌러요.</p>' : ''}${names}${V.isQ ? '<p>예술가들이 투표하고 있어요.</p>' : V.voted ? '<p>투표했어요. 모두 고르면 결과가 나와요.</p>' : `<button class="btn go wide" id="vote" ${sel ? '' : 'disabled'}>선택 완료</button>`}</div></div>`;
    }
    if (V.stage === 'guess') return `<h2>가짜 예술가는 ${esc(V.fake)} 님!</h2>${easel('pic')}${V.isF ? `<form id="gf"><label class="f">들켰어요! 제목을 맞히면 이겨요. (분류: ${esc(V.genre)})<input class="in" id="t" maxlength="16" autocomplete="off"></label><button class="btn go wide">정답 말하기</button></form>` : `<p>${esc(V.fake)} 님이 제목을 맞히고 있어요.</p>`}`;
    if (V.stage === 'judge') return `<h2>${esc(V.fake)} 님의 답: ${esc(V.guess)}</h2><p>제목은 <b>${esc(V.title)}</b>예요.</p>${V.canJ ? '<p>정답으로 인정할까요? 모두 골라야 하고, 절반이 넘어야 인정돼요.</p><div class="row"><button class="btn" id="jy">인정</button><button class="btn go" id="jn">오답</button></div>' : `<p>${V.did ? '투표했어요.' : '친구들이 투표하고 있어요.'} (${V.jc}) 모두 고르면 결과가 나와요.</p>`}${easel('pic')}`;
    const t = { free: '가짜 예술가가 안 들켰어요!', lucky: '들켰지만 제목을 맞혔어요!', caught: '가짜 예술가를 잡았어요!' }[V.r];
    return `<h2>${t}</h2><div class="fa-open"><div style="--c:${esc(V.fc)}"><small>가짜 예술가</small><b>${esc(V.fake)}</b><i>이 색으로 그렸어요</i></div><div style="--c:#2b2f3d"><small>제목</small><b>${esc(V.title)}</b><i>분류: ${esc(V.genre)}</i></div></div><p>그림에서 가짜 예술가의 획만 진하게 보여요. ${V.r === 'caught' ? '다른 예술가들이 1점씩 얻어요.' : `가짜 예술가${V.qm ? '와 출제자가 2점씩' : '가 2점을'} 얻어요.`}</p>${V.vt ? `<p>가짜 예술가의 답: <b>${esc(V.guess)}</b><br>${V.vt}</p>` : ''}${easel('pic')}${legend}${V.over ? '' : `<button class="btn go wide" id="next">${V.end ? '최종 결과 보기' : '다음 라운드'}</button>`}`;
  },
  wire(el, V, { send, pad, show, mem, redraw }) {
    if (V.stage !== 'vote') mem.v = null;
    const $ = q => el.querySelector(q), on = (q, f) => el.querySelectorAll(q).forEach(b => b.onclick = () => f(b));
    const open = ['guess', 'judge', 'result', 'over'].includes(V.stage), pale = c => '#' + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * .22 + 255 * .78).toString(16).padStart(2, '0')).join('');
    if ($('#pic')) { const L = open ? [...V.ink.filter(k => k.c !== V.fc).map(k => ({ ...k, c: /^#[0-9a-f]{6}$/i.test(k.c) ? pale(k.c) : k.c })), ...V.ink.filter(k => k.c === V.fc).map(k => ({ ...k, w: k.w * 1.5 }))] : V.ink; show($('#pic'), L);
      // 방금 그린 획은 붓이 지나가듯 천천히 나타남
      const cv = $('#pic canvas'), q = V.ink.at(-1), ani = V.stage === 'draw' && SEEN === V.rd + '|' + (V.n - 1) && q?.p.length > 5; if (cv && ani) { const T0 = performance.now(), T = Math.min(1300, 350 + q.p.length * 7), f = () => { const z = Math.min(1, (performance.now() - T0) / T); if (!cv.isConnected) return; paintInk(cv, [...V.ink.slice(0, -1), { ...q, p: q.p.slice(0, Math.max(4, Math.ceil(q.p.length / 2 * z) * 2)) }]); if (z < 1) requestAnimationFrame(f); }; f(); } }
    SEEN = V.rd + '|' + V.n; const e = BG.esc, was = STG, dot = c => `<i class="fa-big" style="background:${e(c)}"></i>`; STG = V.stage;
    if (was && was !== V.stage && !V.over) {   // 지목된 사람의 정체를 차례로 공개
      const vote = [{ h: '<small>표를 세고 있어요…</small><b>두구두구두구</b>', s: 'drum', ms: 1500 }, V.tg ? { h: `<small>가장 많이 지목된 사람</small>${dot(V.tg[1])}<b>${e(V.tg[0])}</b><p>${V.tg[2]}표</p>`, ms: 1800 } : { h: '<b>표가 갈렸어요!</b><p>아무도 지목되지 않았어요.</p>', ms: 1700 }];
      if (V.stage === 'guess') REVEAL([...vote, { h: `<small>${e(V.fake)} 님은…</small><b class="fa-stamp">가짜 예술가!</b><p>제목을 맞힐 마지막 기회!</p>`, s: 'tada', ms: 2100, c: 'red' }]);
      if (V.stage === 'result' && V.r === 'free') REVEAL([...vote, { h: `${V.tg ? `<small>${e(V.tg[0])} 님은 진짜 예술가였어요!</small>` : ''}${dot(V.fc)}<b class="fa-stamp">가짜는 ${e(V.fake)}!</b><p>들키지 않았어요.</p>`, s: 'sneak', ms: 2700, c: 'red' }]);
      if (V.stage === 'result' && V.r !== 'free') REVEAL([{ h: `<small>가짜 예술가의 답</small><b>${e(V.guess) || '…'}</b>`, s: 'drum', ms: 1500 }, V.r === 'lucky' ? { h: `<b>제목을 맞혔어요!</b><p>가짜 예술가의 승리</p>`, s: 'sneak', ms: 2100, c: 'red' } : { h: `<b>예술가들의 승리!</b><p>제목은 ${e(V.title)}</p>`, s: 'tada', ms: 2200, p: 1 }]);
    }
    if ($('#pad')) { const ok = $('#ok'), P = pad($('#pad'), 'f' + V.rd + '-' + V.n, { one: true, base: V.ink, color: V.col, change: L => ok.disabled = !(L[0]?.p.length > 3) }); ok.disabled = !(P.ink[0]?.p.length > 3); $('#undo').onclick = P.clear; ok.onclick = () => send({ do: 'line', n: V.n, p: slimInk(P.ink, 9000)[0].p }); }
    if ($('#wf')) $('#wf').onsubmit = e => { e.preventDefault(); send({ do: 'word', g: $('#g').value, t: $('#t').value }); };
    if ($('#gf')) $('#gf').onsubmit = e => { e.preventDefault(); send({ do: 'guess', t: $('#t').value }); };
    on('#seen', () => send({ do: 'seen' })); on('[data-v]', b => { mem.v = b.dataset.v; redraw(); }); on('#vote', () => { const who = mem.v; mem.v = null; send({ do: 'vote', who }); });
    on('[data-r]', b => { $('#g').value = b.dataset.r; $('#t').focus(); }); on('#more', () => { mem.rec = null; redraw(); }); on('#jy', () => send({ do: 'judge', yes: true })); on('#jn', () => send({ do: 'judge', yes: false })); on('#next', () => send({ do: 'next', k: V.rd }));
  },
});
}
