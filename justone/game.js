/* 저스트원: 모두 힘을 합쳐 술래에게 단어를 맞히게 함. 겹친 힌트는 지워짐 */
{
const nm = (G, id) => G.players.find(p => p.id === id)?.name || '';
const givers = G => G.players.map(p => p.id).filter(id => id !== G.guesser);
const per = G => G.players.length === 3 ? 2 : 1;           // 3명이면 한 사람이 힌트 두 개
const word = G => G.card[G.pick];
const same = t => normText(t).replace(/[^가-힣a-z0-9]/g, '') || normText(t);   // 띄어쓰기·점·느낌표만 다르면 같은 단어로 봄
const bare = w => normText(answersOf(w)[0]);
function deal(G) {
  G.guesser = G.players[G.turn % G.players.length].id; G.turn++; G.stage = 'pick'; G.pick = -1; G.no = []; G.clues = []; G.sent = []; G.guess = ''; G.yn = null;
  G.card = Array.from({ length: 5 }, () => G.words.pop());
}
function toCheck(G) {
  const c = {}; G.clues.forEach(x => { const k = same(x.t); c[k] = (c[k] || 0) + 1; });
  G.clues.forEach(x => { x.dup = c[same(x.t)] > 1; x.off = x.dup; }); G.clues = shuffle(G.clues); G.stage = 'check'; G.vt = null; G.vr = ''; G.until = 0;
}
function finish(G, st) {                                    // ok 맞힘, no 틀림, pass 넘김
  G.stage = 'result'; G.nx = []; G.st = st; G.used++;
  if (st === 'ok') G.score++; else if (st === 'no') { if (G.used < G.total) G.used++; else G.score = Math.max(0, G.score - 1); }
  G.log.push([word(G), st]);
}
const toGuess = G => { G.stage = 'guess'; G.until = 0; G.vt = null; };
/* 힌트 살리기(in)·빼기(out) 투표. 모두 골라야 끝나고 절반을 넘어야 바뀜 */
function settle(G) {
  const v = G.vt, who = givers(G); if (VOTE.left(v.yn, who).length) return; const ok = VOTE.won(v.yn, who), n = x => Object.values(v.yn).filter(y => y === x).length;
  if (ok) v.L.forEach(i => G.clues[i].off = v.kind === 'out'); G.vr = `${v.L.map(i => `‘${G.clues[i].t}’`).join(', ')} ${v.kind === 'out' ? '빼기' : '살리기'}: 찬성 ${n(true)}표, 반대 ${n(false)}표${n(null) ? `, 안 고름 ${n(null)}명` : ''} → ${ok ? (v.kind === 'out' ? '뺐어요' : '살렸어요') : '그대로 둬요'}`; G.vt = null;
}
const goNext = G => { if (!G.cfg.local && G.players.some(p => !G.nx.includes(p.id))) return; if (G.used >= G.total) G.stage = 'over'; else deal(G); };
const count = G => { if (!VOTE.left(G.yn, givers(G)).length) finish(G, VOTE.won(G.yn, givers(G)) ? 'ok' : 'no'); };
playGame({
  lib: { givers, per, word },
  key: 'justone', keepEnd: true, ownNext: true, title: '저스트원', min: 3, max: 8, demo: window.DEMO, panel: window.PANEL,
  rules: ['한 사람이 술래가 되어 1~5번 중 숫자를 골라요. 그 번호의 단어는 술래만 못 봐요.', '나머지 사람은 서로 보지 않고 한 단어 힌트를 써요. 3명이 하면 두 개씩 써요.', '똑같은 힌트는 모두 빠져요. 단어를 그대로 쓰거나 일부를 쓴 힌트도 안 돼요.', '술래에게 보여 주기 전에 힌트를 쓴 사람들이 보드판을 모두 봐요. 같은 힌트에는 엑스가 쳐져 있어요.', '엑스가 된 보드판을 눌러 살리자고 하거나, 비슷한 말을 골라 빼자고 투표할 수 있어요. 15초 안에 고르지 않으면 기권이고, 고른 사람의 절반이 넘어야 바뀌어요.', '술래는 남은 힌트를 보고 단어를 맞혀요. 맞히면 1점!', VOTE.RULE, '틀리면 다음 카드 한 장도 잃어요. 자신이 없으면 넘기는 게 좋아요.', '카드를 다 쓰면 끝나요. 모두 함께 얻은 점수를 확인해요.'],
  options: [LEVEL_OPT, { key: 'cards', label: '카드 수', values: [[5, '5장'], [8, '8장'], [13, '13장']], def: 8 }],
  start(players, cfg, old) {
    const G = { players, cfg, words: shuffle(WORDS[cfg.level]), total: cfg.cards, used: 0, score: 0, turn: 0, log: [] };
    deal(G); return G;
  },
  pending: G => G.stage === 'pick' || G.stage === 'guess' ? [G.guesser] : G.stage === 'clue' ? givers(G).filter(id => !G.sent.includes(id)) : G.stage === 'check' ? (G.vt ? VOTE.left(G.vt.yn, givers(G)) : G.cfg.local ? givers(G).slice(0, 1) : givers(G)) : G.stage === 'judge' ? VOTE.left(G.yn, givers(G)) : G.stage === 'result' && !G.cfg.local ? G.players.map(p => p.id).filter(id => !G.nx.includes(id)) : [],
  act(G, id, a) {
    const giver = id !== G.guesser;
    if (a.do === 'pick' && G.stage === 'pick' && !giver && a.i >= 0 && a.i < 5 && !G.no.includes(a.i)) { G.pick = a.i; G.stage = 'clue'; return true; }
    if (a.do === 'swap' && G.stage === 'clue' && giver && G.no.length < 4) { G.no.push(G.pick); G.pick = -1; G.clues = []; G.sent = []; G.stage = 'pick'; return true; }
    if (a.do === 'clue' && G.stage === 'clue' && giver && !G.sent.includes(id)) {
      const L = (Array.isArray(a.t) ? a.t : []).map(t => cut(t, 14)).slice(0, per(G)), w = bare(word(G));
      if (L.length < per(G) || L.some(t => !normText(t))) return '힌트를 써 주세요.';
      if (L.some(t => /\s/.test(t))) return '힌트는 띄어쓰기 없는 한 단어로 써 주세요.';
      if (L.some(t => normText(t).includes(w) || (normText(t).length > 1 && w.includes(normText(t))))) return '비밀 단어가 들어간 말은 쓸 수 없어요.';
      if (L.length === 2 && normText(L[0]) === normText(L[1])) return '서로 다른 힌트를 써 주세요.';
      L.forEach(t => G.clues.push({ id, t })); G.sent.push(id); if (givers(G).every(x => G.sent.includes(x))) toCheck(G); return true;
    }
    if (G.stage === 'check' && giver) {
      const v = G.vt;
      if (a.do === 'ask') {                                 // 투표에 부치기. 부친 사람은 찬성으로 셈
        if (v) return '지금 하는 투표가 끝나면 다시 해 주세요.'; const L = [...new Set(a.L || [])], out = a.kind === 'out';
        if (!L.length || L.some(i => !G.clues[i] || !!G.clues[i].off === out)) return '목록이 바뀌었어요. 다시 골라 주세요.';
        G.until = 0; G.vr = ''; G.vt = { kind: out ? 'out' : 'in', L, by: id, yn: { [id]: true } }; settle(G); return true;
      }
      if (a.do === 'yn' && v && !(id in v.yn)) { v.yn[id] = !!a.yes; settle(G); return true; }
      if (a.do === 'show' && !v && !G.until) { if (G.cfg.local) toGuess(G); else { G.until = Date.now() + 5000; } return true; }   // 5초 동안은 누구나 멈출 수 있음
      if (a.do === 'hold' && G.until) { G.until = 0; return true; }
      if (a.do === 'go' && !v && G.until && Date.now() >= G.until - 500) { toGuess(G); return true; }
      return false;
    }
    if (a.do === 'guess' && G.stage === 'guess' && !giver) {
      G.guess = cut(a.t); if (!G.guess) finish(G, 'pass'); else if (answersOf(word(G)).some(x => normText(x) === normText(G.guess))) finish(G, 'ok'); else { G.stage = 'judge'; G.yn = {}; } return true;
    }
    if (a.do === 'judge' && G.stage === 'judge' && giver && !(id in G.yn)) { G.yn[id] = !!a.yes; count(G); return true; }
    if (a.do === 'next' && G.stage === 'result' && a.k === G.turn && !G.nx.includes(id)) { G.nx.push(id); goNext(G); return true; }
  },
  skip(G, id) {
    if (G.stage === 'pick') { G.pick = [0, 1, 2, 3, 4].find(i => !G.no.includes(i)); G.stage = 'clue'; }
    else if (G.stage === 'clue') { G.sent.push(id); if (givers(G).every(x => G.sent.includes(x))) toCheck(G); }
    else if (G.stage === 'guess') finish(G, 'pass'); else if (G.stage === 'check') { if (G.vt) { G.vt.yn[id] = null; settle(G); } else toGuess(G); } else if (G.stage === 'result') { G.nx.push(id); goNext(G); } else if (G.stage === 'judge') { G.yn[id] = null; count(G); }
  },
  timeout(G) { if (G.stage === 'check' && !G.vt) toGuess(G); },
  expire(V, { send }) { if (V.cd) send({ do: 'go' }); },
  view(G, id) {
    const iG = id === G.guesser, open = ['judge', 'result', 'over'].includes(G.stage), V = { k: G.turn + G.stage, turn: G.turn, stage: G.stage, iG, who: nm(G, G.guesser), used: G.used, total: G.total, no: G.no, per: per(G), sent: G.sent.includes(id), over: G.stage === 'over', log: G.stage === 'over' ? G.log : 0, st: G.st, guess: G.guess, score: { label: '함께 모은 점수', total: G.score + '점', each: [['남은 카드', G.total - Math.min(G.used, G.total) + '장']] }, pts: G.score };
    V.pick = G.pick; if (!iG || open) V.card = G.card; if (G.pick >= 0 && (!iG || open)) V.word = word(G);   // 술래에게는 카드 내용을 보내지 않음
    if (G.stage === 'clue' && V.sent) V.my = G.clues.filter(c => c.id === id).map(c => ({ t: c.t, by: nm(G, id) }));
    if (G.stage === 'check' && !iG) V.clues = G.clues.map(c => ({ t: c.t, by: nm(G, c.id), off: !!c.off, dup: c.dup })); if (G.stage === 'check' && !iG) { const v = G.vt; V.cd = !!G.until; V.vr = G.vr; if (v) V.vote = { kind: v.kind, L: v.L, by: nm(G, v.by), did: id in v.yn, n: `${Object.keys(v.yn).length}/${givers(G).length}명` }; }
    if (G.stage === 'result' && !G.cfg.local) { V.nx = G.nx.includes(id); V.nn = `${G.nx.length}/${G.players.length}명`; }
    if (G.stage === 'guess') V.clues = G.clues.filter(c => !iG || !c.off).map(c => ({ t: c.t, by: nm(G, c.id), off: !!c.off }));
    if (open) V.clues = G.clues.map(c => ({ t: c.t, by: nm(G, c.id), off: !!c.off }));
    if (G.stage === 'check' && iG) V.cnt = G.clues.length;
    if (G.stage === 'judge') { V.did = id in G.yn; V.cnt = `${Object.keys(G.yn).length}/${givers(G).length}명`; }
    if (G.stage === 'result' && G.yn) V.vt = VOTE.text(G.yn);
    if (V.over) V.fin = { title: `함께 ${G.score}점을 모았어요!`, sub: `카드 ${G.total}장 중에서 맞힌 카드예요.`, bad: G.score * 3 < G.total, rank: G.log.map(([a, b]) => [a, { ok: '맞힘', no: '틀림', pass: '넘김' }[b], '·']) };
    return V;
  },
  html(V, { esc, mem }) {
    const head = `<div class="top"><h2>${V.over ? '게임 끝!' : V.iG ? '내가 술래예요' : `술래: ${esc(V.who)}`}</h2></div>`;
    // 받침대에 꽂힌 단어 카드. 술래에게는 단어 자리에 물음표만 보임
    const card = (o = {}) => `<div class="jo-stand"><ol class="jo-card${V.card ? '' : ' hid'}">${[0, 1, 2, 3, 4].map(i => { const w = V.card ? esc(V.card[i]) : '?', no = V.no.includes(i), in_ = `<i>${i + 1}</i><span${V.card && V.card[i].length > 7 ? ' class="lg"' : ''}>${w}</span>`; return `<li class="${V.pick === i ? 'on' : ''}${no ? ' no' : ''}">${o.pick ? `<button data-p="${i}" ${no ? 'disabled' : ''} aria-label="${i + 1}번">${in_}</button>` : `<div>${in_}</div>`}</li>`; }).join('')}</ol><b class="jo-base"></b></div>`;
    const word = `<p class="jo-word">비밀 단어는 <b>${esc(V.word)}</b></p>`;
    // 세모로 서 있는 보드판. tilt: 식탁에 놓은 듯 조금씩 비뚤게
    const PEN = ['#6b3fb5', '#1f7d45', '#c9303c', '#c9620f', '#2359b5', '#23252e', '#b02a83'], hash = t => [...t].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7);
    const tent = (c, i, o = {}) => {
      const h = hash(c.t + c.by), n = c.t.length, size = n < 4 ? 21 : n < 6 ? 16.5 : n < 8 ? 12.5 : 10, st = o.tilt ? `--r:${(i % 2 ? 1 : -1) * (2 + h % 5)}deg;--x:${h % 13 - 6}px;--y:${(h >> 3) % 23 - 11}px` : `--r:${(h % 3 - 1) * .8}deg`, T = o.tap ? 'button' : 'div';
      return `<${T} class="jo-tent${c.off ? ' down' : ''}${o.pick?.includes(i) ? ' pick' : ''}" style="${st};--pen:${PEN[h % 7]};--fs:${size}cqw" ${o.tap ? `data-pk="${i}" aria-pressed="${!!o.pick?.includes(i)}" aria-label="${esc(c.t)}, ${esc(c.by)}${c.off ? ', 빠진 힌트' : ''}"` : ''}><svg viewBox="0 0 200 96" aria-hidden="true"><ellipse cx="102" cy="88" rx="96" ry="7" fill="#46423a" opacity=".2"/><path d="M184 11l14 61-9 11z" fill="#c9ccd3"/><path d="M19 11h165l5 72H11z" fill="#fff"/><path d="M19 11h165l.6 6H18.3z" fill="#e6e8ed"/><path d="M8 80h184v9H8z" fill="#f4f5f8"/><path d="M8 88h184v2.5H8z" fill="#b9bcc6"/><path d="M19 11h165l5 69M19 11L11 80" fill="none" stroke="#c4c7d0" stroke-width="1.2"/></svg><b>${esc(c.t)}</b><small>${esc(c.by)}</small>${c.off ? '<svg class="jo-x" viewBox="0 0 200 96" aria-hidden="true"><path d="M34 18L168 80M167 17L33 81"/></svg>' : ''}</${T}>`;
    };
    const table = (L, o = {}) => `<div class="jo-table${o.tilt ? ' tilt' : ''}">${L.map(([c, i]) => tent(c, i, o)).join('') || '<p>남은 힌트가 없어요</p>'}</div>`, all = L => (L || []).map((c, i) => [c, i]), up = L => all(L).filter(([c]) => !c.off);
    if (V.stage === 'pick') return head + `<div class="two"><div class="col">${card({ pick: V.iG })}</div><div class="col">${V.iG ? '<p><b>카드에서 번호를 하나 골라요.</b></p><p>친구들은 이 카드의 단어를 모두 보고 있어요. 나만 못 봐요!</p>' : `<p><b>${esc(V.who)} 님이 번호를 고르고 있어요.</b></p><p>술래만 이 카드를 못 봐요. 단어를 말하지 않게 조심해요.</p>`}</div></div>`;
    if (V.stage === 'clue') return head + `<div class="two"><div class="col">${card()}${V.iG ? '' : word}</div><div class="col">${V.iG ? `<p><b>${V.pick + 1}번을 골랐어요.</b></p><p>친구들이 보드판에 힌트를 쓰고 있어요. 화면을 보지 말고 기다려요.</p>` : V.sent ? `${table(all(V.my))}<p>힌트를 냈어요. 모두 쓰면 같은 힌트를 빼고 함께 확인해요.</p>` : `<form id="cf">${Array.from({ length: V.per }, (_, i) => `<label class="jo-tent write" style="--pen:${PEN[i * 4]}"><svg viewBox="0 0 200 96" aria-hidden="true"><ellipse cx="102" cy="88" rx="96" ry="7" fill="#46423a" opacity=".2"/><path d="M184 11l14 61-9 11z" fill="#c9ccd3"/><path d="M19 11h165l5 72H11z" fill="#fff"/><path d="M8 80h184v9H8z" fill="#f4f5f8"/><path d="M8 88h184v2.5H8z" fill="#b9bcc6"/><path d="M19 11h165l5 69M19 11L11 80" fill="none" stroke="#c4c7d0" stroke-width="1.2"/></svg><input id="c${i}" maxlength="14" autocomplete="off" placeholder="한 단어 힌트" aria-label="한 단어 힌트 ${V.per > 1 ? i + 1 : ''}"></label>`).join('')}<button class="btn go wide">보드판 세우기</button></form>${V.no.length < 4 ? '<button class="txt" id="swap">모르는 단어예요 (다른 번호로)</button>' : ''}`}</div></div>`;
    if (V.stage === 'check') {
      if (V.iG) return head + `<div class="two"><div class="col">${card()}</div><div class="col"><p><b>친구들이 힌트를 확인하고 있어요.</b></p><p>조금만 기다려요.</p></div></div>`;
      const v = V.vote, L = V.clues, q = I => I.map(i => `‘${esc(L[i].t)}’`).join(', '); if (mem.jok !== V.k || v) { mem.jok = V.k; mem.js = []; }
      const sel = mem.js = (mem.js || []).filter(i => L[i]), off = sel.length && L[sel[0]].off;
      const top = head + word + (V.vr ? `<p class="jo-vr">${esc(V.vr)}</p>` : '');
      if (v) return top + `<h3>${esc(v.by)} 님이 투표에 부쳤어요</h3>${table(all(L), { pick: v.L })}<p class="jo-q"><b>${q(v.L)}</b><br>${v.kind === 'out' ? `${v.L.length > 1 ? '비슷한 말이니 모두 뺄까요?' : '이 힌트를 뺄까요?'}` : '다시 살릴까요?'}</p>${v.did ? `<p>투표했어요. (${v.n}) 모두 고르면 결과가 나와요.</p>` : `<div class="row"><button class="btn" id="vy">${v.kind === 'out' ? '빼요' : '살려요'}</button><button class="btn go" id="vn">그대로 둬요</button></div><p class="mute">모두 골라야 하고, 절반이 넘어야 바뀌어요. (${v.n})</p>`}`;
      return top + `<h3>모두의 힌트예요${L.some(c => c.dup) ? '. 같은 힌트에는 엑스를 쳤어요' : ''}</h3>${table(all(L), { tap: 1, pick: sel })}` + (V.cd ? `<p class="jo-q"><b><span data-clock></span>초 뒤에 술래에게 보여 줘요.</b></p><button class="btn sub wide" id="hold">잠깐! 고칠 게 있어요</button>`
        : sel.length ? `<p class="jo-q">고른 힌트: <b>${q(sel)}</b></p><div class="row"><button class="btn" id="ask">${off ? '살리자고 투표하기' : sel.length > 1 ? '비슷한 말이라 빼자고 투표하기' : '빼자고 투표하기'}</button><button class="btn sub" id="clr">취소</button></div>`
        : `<p>엑스가 된 보드판을 누르면 살릴지, 남은 보드판을 여러 개 누르면 비슷한 말이라 뺄지 투표할 수 있어요.</p><button class="btn go wide" id="show">술래에게 보여 주기</button>`);
    }
    if (V.stage === 'guess') return head + (V.iG ? `${table(up(V.clues), { tilt: 1 })}<form id="gf"><label class="f">어떤 단어일까요?<input class="in" id="g" maxlength="20" autocomplete="off"></label><button class="btn go wide">정답 말하기</button></form><button class="txt" id="pass">모르겠어요 (넘기기)</button>` : `${word}${table(up(V.clues), { tilt: 1 })}<p>술래가 이 보드판을 보고 생각하고 있어요.</p>`);
    if (V.stage === 'judge') return head + word + `<div class="card surf"><h3>술래의 답</h3><p class="big" style="color:var(--blue)">${esc(V.guess)}</p></div>` + (V.iG ? '<p>단어와 똑같지 않아요. 친구들이 투표하고 있어요.</p>' : V.did ? `<p>투표했어요. (${V.cnt}) 모두 고르면 결과가 나와요.</p>` : '<p>단어와 똑같지 않아요. 정답으로 인정할까요? 고른 사람의 절반이 넘어야 인정돼요.</p><div class="row"><button class="btn" id="jy">인정</button><button class="btn go" id="jn">오답</button></div>') + table(up(V.clues), { tilt: 1 });
    if (V.stage === 'result') { return head + `<h2 style="color:var(--${V.st === 'ok' ? 'blue' : 'coral'})">${{ ok: '맞혔어요! +1점', no: '아쉬워요. 다음 카드도 한 장 잃어요', pass: '이번 카드는 넘겼어요' }[V.st]}</h2>${V.vt ? `<p>술래의 답: <b>${esc(V.guess)}</b><br>${V.vt}</p>` : ''}<div class="two"><div class="col">${card()}</div><div class="col">${table(all(V.clues), { tilt: 1 })}</div></div>${V.nx ? `<p><b>눌렀어요. (${V.nn})</b> 모두 누르면 ${V.used >= V.total ? '결과가 나와요' : '다음 카드로 넘어가요'}.</p>` : `<button class="btn go wide" id="next">${V.used >= V.total ? '결과 보기' : '다음 카드'}${V.nn ? ` (${V.nn})` : ''}</button>`}`; }
    return head + `<div class="card surf"><h3>함께 모은 점수</h3><p class="big">${V.pts}점 / ${V.total}점</p></div><table class="tbl">${V.log.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${{ ok: '맞힘', no: '틀림', pass: '넘김' }[b]}</td></tr>`).join('')}</table>`;
  },
  wire(el, V, { send, mem, redraw }) {
    const on = (q, f) => el.querySelectorAll(q).forEach(b => b.onclick = () => f(b)), sub = (q, f) => { const x = el.querySelector(q); if (x) x.onsubmit = e => { e.preventDefault(); f(); }; };
    on('[data-p]', b => send({ do: 'pick', i: +b.dataset.p })); on('#swap', () => send({ do: 'swap' })); on('#show', () => send({ do: 'show' })); on('#hold', () => send({ do: 'hold' }));
    on('[data-pk]', b => { if (V.cd) return; const i = +b.dataset.pk, L = V.clues; let s = mem.js || []; if (s.length && !!L[s[0]].off !== !!L[i].off) s = []; mem.js = s.includes(i) ? s.filter(x => x !== i) : [...s, i]; redraw(); });   // 엑스인 것과 아닌 것은 따로 고름
    on('#clr', () => { mem.js = []; redraw(); }); on('#ask', () => { const L = mem.js; mem.js = []; send({ do: 'ask', L, kind: V.clues[L[0]].off ? 'in' : 'out' }); }); on('#vy', () => send({ do: 'yn', yes: true })); on('#vn', () => send({ do: 'yn', yes: false }));
    sub('#cf', () => send({ do: 'clue', t: Array.from({ length: V.per }, (_, i) => el.querySelector('#c' + i).value) })); sub('#gf', () => { const t = el.querySelector('#g').value; if (normText(t)) send({ do: 'guess', t }); });
    on('#pass', () => send({ do: 'guess', t: '' })); on('#jy', () => send({ do: 'judge', yes: true })); on('#jn', () => send({ do: 'judge', yes: false })); on('#next', () => send({ do: 'next', k: V.turn }));
  },
});
}
