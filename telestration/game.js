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
  if (G.done.length === G.players.length) { G.step++; if (G.step >= steps(G.players.length)) { G.stage = 'over'; G.until = 0; const P = shrink(G.books); G.books.forEach((b, i) => b.pages.forEach((x, j) => { if (x.ink) x.ink = P[i][j]; })); } else begin(G); }
  return true;
}
const nm = (G, id) => G.players.find(p => p.id === id)?.name || '';
const good = b => { const g = [...b.pages].reverse().find(x => 't' in x); return !!g && answersOf(b.word).some(x => normText(x) === normText(g.t)); };
/* 결과에 모든 그림을 한꺼번에 보내므로 작게 줄임: 5칸 단위 좌표, 앞 점과의 차이만 */
function shrink(books) {
  for (let tol = 6; ; tol *= 1.6) {
    const out = books.map(b => b.pages.map(pg => pg.ink ? pg.ink.map(k => {
      const o = [Math.round(k.w) || 9, k.c === '#ffffff' ? 1 : 0]; let px = 0, py = 0;
      for (let j = 0; j + 1 < k.p.length; j += 2) { if (j && j < k.p.length - 2 && Math.hypot(k.p[j] - px * 5, k.p[j + 1] - py * 5) < tol) continue; const x = Math.round(k.p[j] / 5), y = Math.round(k.p[j + 1] / 5); o.push(x - px, y - py); px = x; py = y; }
      return o; }) : null));
    if (tol > 90 || JSON.stringify(out).length < 60000) return out;
  }
}
const grow = a => a.map(o => { const p = []; let x = 0, y = 0; for (let j = 2; j < o.length; j += 2) { x += o[j]; y += o[j + 1]; p.push(x * 5, y * 5); } return { c: o[1] ? '#ffffff' : '#16233d', w: o[0], p }; });
/* 스케치북: 위에 스프링, 은색 테두리, 아래에 순서 인덱스. s는 지금 순서(0부터), n은 모두 몇 장인지 */
const book = (V, id) => `<div class="tl-w"><div class="tl-book"><div class="tl-page"><div class="tl-coil" aria-hidden="true"></div><b class="tl-name">${V.draw ? '그려 봐요!' : '맞혀 봐요!'}</b><div class="tl-in"><div class="pad" id="${id}"></div>${V.draw ? `<i class="tl-no" aria-hidden="true">${V.s + 1}</i>` : ''}</div></div><div class="tl-tabs" aria-label="${V.n}장 가운데 ${V.s + 1}번째">${Array.from({ length: V.n }, (_, i) => `<i class="${i === V.s ? 'now' : i < V.s ? 'ok' : ''}">${i + 1}</i>`).join('')}</div></div></div>`;
playGame({
  lib: { bookAt, drawing },
  key: 'telestration', title: '텔레스트레이션', noFin: true, min: 3, max: 12, demo: window.DEMO, panel: window.PANEL,
  rules: ['각자 비밀 단어를 하나씩 골라요.', '단어를 보고 그림을 그려요. 글자나 숫자는 쓰면 안 돼요.', '시간이 끝나면 스케치북이 옆 사람에게 넘어가요. 받은 사람은 그림만 보고 무엇인지 써요.', '다음 사람은 그 답만 보고 다시 그림을 그려요. 그림과 답을 번갈아 이어 가요.', '다 돌면 모든 스케치북의 그림과 답을 나란히 펼쳐 봐요. 처음 단어가 끝까지 전해졌는지 확인해요!', '사람이 홀수면 처음에 옆 사람 단어부터 그려요.'],
  options: [LEVEL_OPT, { key: 'sec', label: '그리는 시간', values: [[45, '45초'], [60, '60초'], [90, '90초']], def: 60 }],
  start(players, cfg) { const W = shuffle(WORDS[cfg.level]); return { players, sec: cfg.sec, stage: 'word', step: 0, done: [], until: 0, books: players.map(p => ({ owner: p.id, opts: [W.pop(), W.pop(), W.pop()], word: '', pages: [] })) }; },
  pending: G => G.stage === 'word' ? G.books.filter(b => !b.word).map(b => b.owner) : G.stage === 'play' ? G.players.map(p => p.id).filter(id => !G.done.includes(id)) : [],
  act(G, id, a) {
    if (a.do === 'word' && G.stage === 'word') { const b = G.books.find(b => b.owner === id); if (b.word || !b.opts[a.i]) return false; b.word = b.opts[a.i]; if (G.books.every(b => b.word)) begin(G); return true; }
    if (a.do === 'ink' && a.s === G.step && drawing(G) && Array.isArray(a.ink)) return put(G, id, { ink: a.ink.slice(0, 400) });
    if (a.do === 'text' && a.s === G.step && !drawing(G)) return put(G, id, { t: cut(a.t) || '모르겠어요' });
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
    if (V.over) V.res = G.books.map(b => ({ who: nm(G, b.owner), w: b.word, ok: good(b), L: b.pages.map(x => [nm(G, x.by), x.ink ? 0 : x.t, x.ink || 0]) }));
    return V;
  },
  html(V, { esc, local }) {
    if (V.stage === 'word') return V.opts ? `<h2>비밀 단어를 골라요</h2><p>${V.odd ? '고른 단어는 옆 사람이 그려요.' : '고른 단어를 내가 그려요.'}</p>${V.opts.map((w, i) => `<button class="btn sub wide" style="font-size:22px" data-w="${i}">${esc(w)}</button>`).join('')}` : `<h2>단어를 골랐어요</h2><p>모두 고르면 시작해요.</p>`;
    if (V.stage === 'play') {
      if (V.sent) return `<h2>${V.draw ? '그림을' : '답을'} 냈어요</h2><p>모두 끝나면 스케치북이 넘어가요.</p>`;
      const top = `<div class="top"><div>${V.draw ? `<p class="mute">이것을 그려요</p><p class="big">${esc(V.word)}</p>` : '<h2>무엇을 그린 걸까요?</h2>'}</div><span class="clock" data-clock></span></div>`;
      return V.draw ? `${top}${book(V, 'pad')}<div class="tools"><button data-t="9" aria-pressed="true">가는 펜</button><button data-t="22" aria-pressed="false">굵은 펜</button><button data-t="0" aria-pressed="false">지우개</button><button id="undo">되돌리기</button><button class="end" id="done">다 그렸어요</button></div>` : `${top}${book(V, 'pic')}<form id="tf"><label class="f">답<input class="in" id="t" maxlength="20" autocomplete="off"></label><button class="btn go wide">답 내기</button></form>`;
    }
    const R = V.res, ok = R.filter(b => b.ok).length, n = R[0].L.length;
    /* 스케치북 한 권이 한 줄. 왼쪽에서 오른쪽으로 그림과 답이 바뀌어 감 */
    const cell = (b, i, [by, t, ink], j) => { const end = j === n - 1; return `<li><small>${j + 1}. ${esc(by)}</small>${ink ? `<canvas width="400" height="300" data-c="${i},${j}" role="img" aria-label="${esc(by)} 님의 그림"></canvas>` : `<b class="${end ? (b.ok ? 'good' : 'bad') : ''}">${esc(t)}</b>`}</li>`; };
    return `<h2>${ok ? `${R.length}권 중 ${ok}권이 끝까지 전해졌어요` : '모든 단어가 바뀌었어요!'}</h2><p>한 줄이 스케치북 한 권이에요. 왼쪽에서 오른쪽으로 이렇게 바뀌었어요.</p>
      <div class="tl-res" tabindex="0" role="region" aria-label="모두의 그림과 답">${R.map((b, i) => `<section style="min-width:${n * 80}px"><h3><span>${esc(b.who)}의 스케치북</span><span>처음 단어: <b>${esc(b.w)}</b>${b.ok ? ' · 성공!' : ''}</span></h3><ol style="--c:${n}">${b.L.map((x, j) => cell(b, i, x, j)).join('')}</ol></section>`).join('')}</div>`;
  },
  wire(el, V, { send, pad, show }) {
    const $ = q => el.querySelector(q);
    el.querySelectorAll('[data-w]').forEach(b => b.onclick = () => send({ do: 'word', i: +b.dataset.w }));
    if ($('#pad')) {
      const P = pad($('#pad'), V.pk); el.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { const w = +b.dataset.t; P.tool(w ? '#16233d' : '#ffffff', w || 60); el.querySelectorAll('[data-t]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
      $('#undo').onclick = P.undo; $('#done').onclick = () => send({ do: 'ink', s: V.s, ink: slimInk(P.ink) });
    }
    if ($('#pic')) show($('#pic'), V.ink || []);
    el.querySelectorAll('[data-c]').forEach(c => { const [i, j] = c.dataset.c.split(','); const w = c.clientWidth || 200, d = Math.min(3, devicePixelRatio || 1), f = Math.max(1, 190 / w); c.width = Math.round(w * d); c.height = Math.round(w * d * .75); paintInk(c, grow(V.res[i].L[j][2]).map(k => ({ ...k, w: k.w * f }))); });   // 작은 칸에서도 선이 끊겨 보이지 않게 조금 굵게
    if ($('#tf')) $('#tf').onsubmit = e => { e.preventDefault(); if (normText($('#t').value)) send({ do: 'text', s: V.s, t: $('#t').value }); };
  },
});
}
