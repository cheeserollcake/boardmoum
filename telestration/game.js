/* 텔레스트레이션: 단어 → 그림 → 답 → 그림 → … 으로 스케치북을 돌림 */
{
const steps = n => Math.min(n % 2 ? n - 1 : n, 8);          // 항상 답으로 끝나도록 짝수 번
const seat = (n, b, s) => (b + s + (n % 2)) % n;            // 홀수면 처음에 한 번 넘기고 시작
const bookAt = (G, id) => { const n = G.players.length, i = G.players.findIndex(p => p.id === id); return G.players.findIndex((_, b) => seat(n, b, G.step) === i); };
const drawing = G => G.step % 2 === 0;
function begin(G) { G.stage = 'play'; G.done = []; G.total = drawing(G) ? G.sec : 40; G.until = Date.now() + G.total * 1000; }
function put(G, id, x) {
  if (G.stage !== 'play' || G.done.includes(id)) return false;
  G.books[bookAt(G, id)].pages.push({ by: id, ...x }); G.done.push(id);
  if (G.done.length === G.players.length) { G.step++; if (G.step >= steps(G.players.length)) { G.stage = 'show'; G.until = 0; G.b = 0; G.p = 0; } else begin(G); }
  return true;
}
const nm = (G, id) => G.players.find(p => p.id === id)?.name || '';
const good = b => { const g = [...b.pages].reverse().find(x => 't' in x); return !!g && answersOf(b.word).some(x => normText(x) === normText(g.t)); };
playGame({
  key: 'telestration', title: '텔레스트레이션', min: 3, max: 12, demo: window.DEMO, panel: window.PANEL,
  rules: ['각자 비밀 단어를 하나씩 골라요.', '단어를 보고 그림을 그려요. 글자나 숫자는 쓰면 안 돼요.', '시간이 끝나면 스케치북이 옆 사람에게 넘어가요. 받은 사람은 그림만 보고 무엇인지 써요.', '다음 사람은 그 답만 보고 다시 그림을 그려요. 그림과 답을 번갈아 이어 가요.', '다 돌면 스케치북을 한 권씩 펼쳐 봐요. 처음 단어가 끝까지 전해졌는지 확인해요!', '사람이 홀수면 처음에 옆 사람 단어부터 그려요.'],
  options: [LEVEL_OPT, { key: 'sec', label: '그리는 시간', values: [[45, '45초'], [60, '60초'], [90, '90초']], def: 60 }],
  start(players, cfg) { const W = shuffle(WORDS[cfg.level]); return { players, sec: cfg.sec, stage: 'word', step: 0, done: [], until: 0, books: players.map(p => ({ owner: p.id, opts: [W.pop(), W.pop(), W.pop()], word: '', pages: [] })) }; },
  pending: G => G.stage === 'word' ? G.books.filter(b => !b.word).map(b => b.owner) : G.stage === 'play' ? G.players.map(p => p.id).filter(id => !G.done.includes(id)) : [],
  act(G, id, a) {
    if (a.do === 'word' && G.stage === 'word') { const b = G.books.find(b => b.owner === id); if (b.word || !b.opts[a.i]) return false; b.word = b.opts[a.i]; if (G.books.every(b => b.word)) begin(G); return true; }
    if (a.do === 'ink' && a.s === G.step && drawing(G) && Array.isArray(a.ink)) return put(G, id, { ink: a.ink.slice(0, 400) });
    if (a.do === 'text' && a.s === G.step && !drawing(G)) return put(G, id, { t: cut(a.t) || '모르겠어요' });
    if (a.do === 'page' && G.stage === 'show' && a.k === G.b * 100 + G.p) {
      const L = G.books[G.b].pages.length; if (G.p < L) G.p++; else if (G.b < G.books.length - 1) { G.b++; G.p = 0; } else G.stage = 'over'; return true;
    }
  },
  timeout(G) { if (G.stage === 'play') { const s = G.step; for (const p of G.players) if (G.step === s && !G.done.includes(p.id)) put(G, p.id, drawing(G) ? { ink: [] } : { t: '모르겠어요' }); } },
  skip(G, id) { if (G.stage === 'word') { const b = G.books.find(b => b.owner === id); b.word = b.opts[0]; if (G.books.every(b => b.word)) begin(G); } else put(G, id, drawing(G) ? { ink: [] } : { t: '모르겠어요' }); },
  expire(V, { send, padInk }) { if (V.stage !== 'play' || V.sent) return; if (V.draw) send({ do: 'ink', s: V.s, ink: slimInk(padInk(V.pk)) }); else send({ do: 'text', s: V.s, t: document.getElementById('t')?.value || '' }); },
  view(G, id) {
    const V = { k: G.stage + G.step, stage: G.stage, s: G.step, n: steps(G.players.length), over: G.stage === 'over' };
    if (G.stage === 'word') { const b = G.books.find(b => b.owner === id); V.opts = b.word ? null : b.opts; V.word = b.word; V.odd = G.players.length % 2; }
    if (G.stage === 'play') {
      V.sent = G.done.includes(id); V.draw = drawing(G); V.pk = 'd' + G.step + G.books[0].word;
      if (!V.sent) { const b = G.books[bookAt(G, id)], l = b.pages.at(-1); if (V.draw) V.word = l ? l.t : b.word; else V.ink = l.ink; }
    }
    if (G.stage === 'show') { const b = G.books[G.b], l = b.pages[G.p - 1]; V.k += G.b + '-' + G.p; V.pg = G.b * 100 + G.p; V.owner = nm(G, b.owner); V.first = b.word; V.bi = G.b + 1; V.bn = G.books.length; V.last = G.p === b.pages.length; V.good = V.last && good(b); V.end = V.last && G.b === G.books.length - 1; if (l) V.page = { by: nm(G, l.by), t: l.t, ink: l.ink }; if (l?.ink === undefined && G.p > 1) V.prev = b.pages[G.p - 2].ink; }
    if (V.over) V.sum = G.books.map(b => [nm(G, b.owner), b.word, [...b.pages].reverse().find(x => 't' in x)?.t || '', good(b)]);
    return V;
  },
  html(V, { esc, local }) {
    if (V.stage === 'word') return V.opts ? `<h2>비밀 단어를 골라요</h2><p>${V.odd ? '고른 단어는 옆 사람이 그려요.' : '고른 단어를 내가 그려요.'}</p>${V.opts.map((w, i) => `<button class="btn sub wide" style="font-size:22px" data-w="${i}">${esc(w)}</button>`).join('')}` : `<h2>단어를 골랐어요</h2><p>모두 고르면 시작해요.</p>`;
    if (V.stage === 'play') {
      if (V.sent) return `<h2>${V.draw ? '그림을' : '답을'} 냈어요</h2><p>모두 끝나면 스케치북이 넘어가요.</p>`;
      const top = `<div class="top"><div>${V.draw ? `<p class="mute">이것을 그려요</p><p class="big">${esc(V.word)}</p>` : '<h2>무엇을 그린 걸까요?</h2>'}</div><span class="clock" data-clock></span></div>`;
      return V.draw ? `${top}<div class="pad" id="pad"></div><div class="tools"><button data-t="9" aria-pressed="true">가는 펜</button><button data-t="22" aria-pressed="false">굵은 펜</button><button data-t="0" aria-pressed="false">지우개</button><button id="undo">되돌리기</button><button class="end" id="done">다 그렸어요</button></div>` : `${top}<div class="pad" id="pic"></div><form id="tf"><label class="f">답<input class="in" id="t" maxlength="20" autocomplete="off"></label><button class="btn go wide">답 내기</button></form>`;
    }
    if (V.stage === 'show') return `<div class="top"><div><p class="mute">스케치북 ${V.bi}/${V.bn}</p><h2>${esc(V.owner)} 님의 스케치북</h2></div></div><div class="card surf"><h3>처음 단어</h3><p class="big" style="font-size:28px">${esc(V.first)}</p></div>
      ${V.page ? `<p><b>${esc(V.page.by)}</b> 님이 ${V.page.ink ? '그린 그림' : '쓴 답'}</p>${V.page.ink ? '<div class="pad" id="pic"></div>' : `<div class="pad" id="pic" ${V.prev ? '' : 'hidden'}></div><p class="big" style="color:var(--blue)">${esc(V.page.t)}</p>`}` : ''}
      ${V.last ? `<h2 style="color:var(--${V.good ? 'blue' : 'coral'})">${V.good ? '끝까지 잘 전해졌어요!' : '이렇게 바뀌었어요!'}</h2>` : ''}<button class="btn go wide" id="page">${V.end ? '모두 보기' : V.last ? '다음 스케치북' : '다음 장'}</button>`;
    return `<h2>${V.sum.filter(x => x[3]).length}권이 끝까지 전해졌어요</h2><table class="tbl">${V.sum.map(([a, b, c, d]) => `<tr><td>${esc(a)}</td><td style="text-align:left">${esc(b)} → ${esc(c)}</td><td>${d ? '성공' : ''}</td></tr>`).join('')}</table>`;
  },
  wire(el, V, { send, pad, show }) {
    const $ = q => el.querySelector(q);
    el.querySelectorAll('[data-w]').forEach(b => b.onclick = () => send({ do: 'word', i: +b.dataset.w }));
    if ($('#pad')) {
      const P = pad($('#pad'), V.pk); el.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { const w = +b.dataset.t; P.tool(w ? '#16233d' : '#ffffff', w || 60); el.querySelectorAll('[data-t]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
      $('#undo').onclick = P.undo; $('#done').onclick = () => send({ do: 'ink', s: V.s, ink: slimInk(P.ink) });
    }
    if ($('#pic') && !$('#pic').hidden) show($('#pic'), V.ink || V.page?.ink || V.prev || []);
    if ($('#tf')) $('#tf').onsubmit = e => { e.preventDefault(); if (normText($('#t').value)) send({ do: 'text', s: V.s, t: $('#t').value }); };
    if ($('#page')) $('#page').onclick = () => send({ do: 'page', k: V.pg });
  },
});
}
