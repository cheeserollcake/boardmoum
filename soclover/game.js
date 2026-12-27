/* 쏘클로버: 카드 4장의 이웃한 두 낱말을 힌트 하나로 묶고, 친구들이 제자리를 찾음
   카드의 낱말은 [위, 오른쪽, 아래, 왼쪽]. rot만큼 시계 방향으로 돌림. 자리는 0 왼위, 1 오른위, 2 오른아래, 3 왼아래 */
{
const face = (c, rot) => [0, 1, 2, 3].map(i => c[(i - rot + 4) % 4]);
const nm = (G, id) => G.players.find(p => p.id === id)?.name || '';
const PLACE = ['왼쪽 위', '오른쪽 위', '오른쪽 아래', '왼쪽 아래'];
const SIDE = ['위', '오른쪽', '아래', '왼쪽'];
/* 그림: 두 봉우리짜리 잎 네 장, 카드 자리의 홈과 네모 손잡이. 손잡이는 카드 구멍으로 보임 */
const PEG = [[35.5, 35.5], [64.5, 35.5], [35.5, 64.5], [64.5, 64.5]];
const LEAF = `<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="#86cb33">${[[36, 19], [64, 19], [36, 81], [64, 81], [19, 36], [19, 64], [81, 36], [81, 64]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="17"/>`).join('')}<rect x="19" y="19" width="62" height="62"/></g><path d="M50 21.500V78.500M21.500 50H78.500M21.500 21.500H78.500V78.500H21.500Z" fill="none" stroke="#6fb022" stroke-width=".7"/>${PEG.map(([x, y]) => `<rect x="${x - 3.6}" y="${y - 3.6}" width="7.2" height="7.2" rx="1.700" fill="#69aa1e"/><rect x="${x - 3.2}" y="${y - 3.4}" width="6.400" height="6.200" rx="1.500" fill="#a2df55"/>`).join('')}</svg>`;
const HOLE = 'M41 36H59Q64 36 64 41V59Q64 64 59 64H41Q36 64 36 59V41Q36 36 41 36Z', PAPER = `<svg viewBox="0 0 100 100" aria-hidden="true"><path class="pp" fill-rule="evenodd" d="M9 1H91Q99 1 99 9V91Q99 99 91 99H9Q1 99 1 91V9Q1 1 9 1Z${HOLE}"/><path fill="#86cb33" fill-rule="evenodd" d="M7 7Q50 40 93 7Q60 50 93 93Q50 60 7 93Q40 50 7 7Z${HOLE}"/></svg>`;
const ICON = {                                  // 판 주인에게만 보이는 표시
  turn: '<svg class="sc-ic" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19"/><path d="M29 13.500A11 11 0 1 0 31 21M30 6.500V14H22.500"/></svg>',
  move: '<svg class="sc-ic" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19"/><path d="M20 7V33M7 20H33M16 11L20 7L24 11M16 29L20 33L24 29M11 16L7 20L11 24M29 16L33 20L29 24"/></svg>',
};
const STATE = { ok: '정답', turn: '방향이 달라요', move: '자리가 달라요', no: '가짜 카드' };
function openBoard(G) { const b = G.boards[G.b]; G.stage = 'solve'; G.try = 1; G.slot = [null, null, null, null]; G.lock = [0, 0, 0, 0]; G.tray = shuffle([0, 1, 2, 3, 4]); G.rots = [0, 0, 0, 0, 0].map(() => Math.floor(Math.random() * 4)); G.oks = []; }
const solvers = G => G.players.map(p => p.id).filter(id => id !== G.boards[G.b].id), sign = G => G.slot.map(c => c === null ? '-' : c + '' + G.rots[c]).join();   // sign: 지금 놓인 모양
/* 확인하기: 판 주인을 뺀 모두가 눌러야 채점(태블릿 한 대면 한 번). 카드를 바꾸면 처음부터 다시 누름 */
function grade(G) {
  if (!G.local && !solvers(G).every(id => G.oks.includes(id))) return; G.oks = [];
  const b = G.boards[G.b], good = G.slot.map((c, i) => c === i && G.rots[c] === b.rot[i]), n = good.filter(Boolean).length;
  if (G.try === 1 && n < 4) { G.try = 2; G.lock = good.map(Number); G.slot = G.slot.map((c, i) => good[i] ? c : null); return; }
  G.good = good; G.pt = G.try === 1 ? 6 : n; G.score += G.pt; b.pt = G.pt; G.got.push([nm(G, b.id), G.pt]); G.stage = 'result';
}
let off = null;                                  // 카드나 단추가 아닌 곳을 누르면 고른 카드를 놓음
document.addEventListener('click', e => { if (off && !e.target.closest?.('button, input, a, label, dialog')) off(); });
playGame({
  lib: { face, solvers, sign },
  key: 'soclover', title: '쏘클로버', min: 3, max: 6, demo: window.DEMO, panel: window.PANEL,
  rules: ['각자 클로버 판에 낱말 카드 4장이 놓여요. 카드 자리와 방향은 마음대로 바꿀 수 있어요.', '클로버의 네 변마다 바깥쪽 낱말 두 개를 함께 떠올리게 하는 한 단어 힌트를 써요.', '모두 쓰면 한 사람씩 판을 공개해요. 카드에는 가짜 한 장이 섞여요.', '판 주인은 말하지 않고, 나머지 사람이 상의해서 카드를 제자리에 놓아요. 카드를 돌릴 수도 있어요. 의견이 갈리면 판 주인의 왼쪽 사람이 정하고, 모두 확인하기를 눌러야 제출돼요.', '한 번에 모두 맞히면 6점! 틀리면 틀린 카드만 빼고 한 번 더 도전하고, 맞힌 카드 수만큼 점수를 얻어요.'],
  options: [LEVEL_OPT],
  start(players, cfg) {
    let W = shuffle(WORDS[cfg.level]).map(w => answersOf(w)[0]); W = shuffle([...new Set(W)]);
    return { players, local: cfg.local, oks: [], stage: 'write', b: 0, score: 0, got: [], boards: players.map(p => ({ id: p.id, cards: Array.from({ length: 5 }, () => W.splice(0, 4)), rot: [0, 0, 0, 0].map(() => Math.floor(Math.random() * 4)), clue: null })) };
  },
  pending: G => G.stage === 'write' ? G.boards.filter(b => !b.clue).map(b => b.id) : G.stage === 'solve' ? solvers(G).filter(id => G.local || !G.oks.includes(id)) : [],
  act(G, id, a) {
    if ((a.do === 'swap' || a.do === 'turn') && G.stage === 'write') {      // 힌트를 쓰기 전에 내 카드 자리와 방향 바꾸기
      const b = G.boards.find(b => b.id === id), ok = i => Number.isInteger(i) && i >= 0 && i < 4; if (b.clue || !ok(a.i)) return false;
      if (a.do === 'turn') { b.rot[a.i] = (b.rot[a.i] + 1) % 4; return true; }
      if (!ok(a.j) || a.i === a.j) return false; for (const L of [b.cards, b.rot]) [L[a.i], L[a.j]] = [L[a.j], L[a.i]]; return true;
    }
    if (a.do === 'write' && G.stage === 'write') {
      const b = G.boards.find(b => b.id === id), L = (Array.isArray(a.t) ? a.t : []).map(t => cut(t, 12)); if (b.clue) return false;
      if (L.length !== 4 || L.some(t => !normText(t))) return '네 변에 모두 힌트를 써 주세요.'; if (L.some(t => /\s/.test(t))) return '힌트는 띄어쓰기 없는 한 단어로 써 주세요.';
      const used = b.cards.slice(0, 4).flat().map(normText); if (L.some(t => used.includes(normText(t)))) return '내 카드에 있는 낱말은 힌트로 쓸 수 없어요.';
      b.clue = L; if (G.boards.every(b => b.clue)) openBoard(G); return true;
    }
    if (G.stage === 'solve' && id !== G.boards[G.b].id) {
      const at = G.slot.indexOf(a.c), okC = a.c >= 0 && a.c < 5, okS = a.s >= 0 && a.s < 4 && !G.lock[a.s];
      if (a.do === 'put' && okC && okS && !(at >= 0 && G.lock[at])) { const was = G.slot[a.s]; if (at >= 0) G.slot[at] = was; G.slot[a.s] = a.c; G.oks = []; return true; }
      if (a.do === 'rot' && okC && !(at >= 0 && G.lock[at])) { G.rots[a.c] = (G.rots[a.c] + 1) % 4; if (at >= 0) G.oks = []; return true; }
      if (a.do === 'take' && at >= 0 && !G.lock[at]) { G.slot[at] = null; G.oks = []; return true; }
      if (a.do === 'check') {
        if (G.slot.some(x => x === null)) return '네 자리에 카드를 모두 놓아 주세요.';
        if (a.v !== sign(G)) return '카드가 방금 바뀌었어요. 다시 확인해 주세요.'; if (!G.oks.includes(id)) G.oks.push(id); grade(G); return true;
      }
    }
    if (a.do === 'next' && G.stage === 'result' && a.k === G.b) { if (G.b < G.boards.length - 1) { G.b++; openBoard(G); } else G.stage = 'over'; return true; }
  },
  skip(G, id) { if (G.stage === 'write') { G.boards.find(b => b.id === id).clue = ['?', '?', '?', '?']; if (G.boards.every(b => b.clue)) openBoard(G); } else if (!G.slot.includes(null)) { G.oks.push(id); grade(G); } else { G.good = [0, 0, 0, 0]; G.pt = G.lock.filter(Boolean).length; G.score += G.pt; G.boards[G.b].pt = G.pt; G.got.push([nm(G, G.boards[G.b].id), G.pt]); G.stage = 'result'; } },
  view(G, id) {
    const V = { k: G.stage + G.b, stage: G.stage, b: G.b, over: G.stage === 'over', score: { label: '함께 모은 점수', total: G.score + '점', each: G.got }, max: G.boards.length * 6, sum: G.score, got: G.got };
    if (V.over) V.all = G.boards.map(b => ({ n: nm(G, b.id), clue: b.clue, pt: b.pt, cards: b.rot.map((r, i) => face(b.cards[i], r)) })); if (V.over) V.fin = { title: `모두 합쳐 ${G.score}점!`, sub: G.score >= V.max ? '완벽해요! 모든 클로버를 한 번에 맞혔어요.' : `가장 높은 점수는 ${V.max}점이에요. ${G.score >= V.max * .7 ? '마음이 아주 잘 통했어요!' : '다음에는 더 잘 통할 거예요!'}`, rank: RANK(G.got.map(([n, p]) => [n + ' 님의 클로버', p])) };
    if (G.stage === 'write') { const b = G.boards.find(b => b.id === id); V.sent = !!b.clue; V.cards = b.rot.map((r, i) => face(b.cards[i], r)); }
    if (G.stage === 'solve' || G.stage === 'result') { const b = G.boards[G.b]; V.owner = nm(G, b.id); V.isO = b.id === id; V.clue = b.clue; V.tr = G.try;
      if (G.stage === 'solve') { V.C = G.rots.map((r, i) => face(b.cards[i], r)); V.slot = G.slot; V.lock = G.lock; V.tray = G.tray.filter(c => !G.slot.includes(c)); V.sg = sign(G); V.did = G.oks.includes(id); V.n = G.local ? '' : ` (${G.oks.length}/${solvers(G).length}명)`;
        if (V.isO) { V.cards = b.rot.map((r, i) => face(b.cards[i], r)); V.st = G.slot.map((c, i) => c === null ? '' : c === 4 ? 'no' : c !== i ? 'move' : G.rots[c] === b.rot[i] ? 'ok' : 'turn'); } }   // 맞고 틀림은 판 주인에게만 보냄
      else { V.cards = b.rot.map((r, i) => face(b.cards[i], r)); V.pt = G.pt; V.last = G.b === G.boards.length - 1; } }
    return V;
  },
  html(V, { esc, mem }) {
    const card = (w, x = '', in_ = '') => { const q = [...w].sort(); return `<div class="sc-card ${x}" data-k="${esc(q.join('_'))}" data-r="${w.indexOf(q[0])}">${PAPER}${w.map((t, i) => `<span class="w${i}" style="--n:${t.length}">${esc(t)}</span>`).join('')}${in_}</div>`; };
    const board = (side, cell) => `<div class="sc-board">${LEAF}<div class="c">${[0, 1, 3, 2].map(cell).join('')}</div>${[0, 1, 2, 3].map(i => `<div class="sc-side s${i}">${side(i)}</div>`).join('')}</div>`;
    const stack = t => [...t].map(c => `<i>${esc(c)}</i>`).join('');
    const box = i => { const a = `id="k${i}" maxlength="12" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${SIDE[i]} 힌트"`; return i % 2 ? `<div class="sc-vb ph" data-ph="${SIDE[i]}힌트"><div class="sc-v" aria-hidden="true">${stack(SIDE[i] + '힌트')}</div><input ${a}></div>` : `<input class="kin" ${a} placeholder="${SIDE[i]} 힌트">`; };   // 왼쪽과 오른쪽은 한 글자씩 세로로
    if (V.stage === 'write') return V.sent ? '<h2>힌트를 다 썼어요</h2><p>모두 쓰면 한 사람씩 판을 공개해요.</p>' : `<h2>네 잎에 힌트를 써요</h2><p class="mute">잎에 맞닿은 낱말 두 개를 함께 떠올릴 한 단어를 써요. 카드를 누르고 다른 카드를 누르면 자리가 바뀌고, 한 번 더 누르면 돌아가요.</p><form id="wf">${board(box, i => `<button type="button" class="sc-slot" data-w="${i}" aria-pressed="${mem.w === i}" aria-label="${PLACE[i]} 카드: ${esc(V.cards[i].join(', '))}">${card(V.cards[i], mem.w === i ? 'sel' : '')}</button>`)}<button class="btn go wide" style="margin-top:14px">다 썼어요</button></form>`;
    const clue = i => i % 2 ? `<strong class="sc-v" style="--n:${V.clue[i].length}" aria-label="${esc(V.clue[i])}">${stack(V.clue[i])}</strong>` : `<strong class="sc-clue" style="--n:${V.clue[i].length}">${esc(V.clue[i])}</strong>`;
    if (V.stage === 'solve') {
      const s = V.isO ? null : mem.c;
      return `<div class="top"><div><p class="mute">${V.tr === 2 ? '두 번째 도전! 맞힌 카드는 그대로 두었어요.' : '첫 번째 도전'}</p><h2>${esc(V.owner)} 님의 클로버</h2></div></div>${V.isO ? '<p>내 판이에요. 아무 말도 하지 말고 지켜봐요. 내 정답 위에 친구들이 놓은 카드가 겹쳐 보여요.</p>' : '<p class="mute">카드를 누르고 놓을 자리를 눌러요. 고른 카드를 한 번 더 누르면 돌아가요.<br>의견이 갈린다면 구경꾼(클로버 주인)의 왼쪽 플레이어가 최종 결정을 내립니다.</p>'}
        <div class="two sc-two">${board(clue, i => { const c = V.slot[i]; if (V.isO) return `<div class="sc-mine">${card(V.cards[i])}${c === null ? '' : `<div class="sc-over ${V.st[i]}" role="img" aria-label="${PLACE[i]}: ${STATE[V.st[i]]}">${card(V.C[c], '', ICON[V.st[i]] || '')}</div>`}</div>`; return `<button class="sc-slot ${V.lock[i] ? 'lock' : ''}${s != null && c === null ? ' on' : ''}" data-s="${i}" ${V.lock[i] ? 'disabled' : ''} aria-label="${PLACE[i]} 자리">${c === null ? '' : card(V.C[c], s === c ? 'sel' : '')}</button>`; })}
        <div class="col"><div class="sc-tray">${V.tray.map(c => `<button data-c="${c}" ${V.isO ? 'disabled' : ''}>${card(V.C[c], s === c ? 'sel' : '')}</button>`).join('')}</div>
        ${V.isO ? `<ul class="sc-key">${Object.entries(STATE).map(([k, t]) => `<li class="${k}"><i>${ICON[k] || ''}</i>${t}</li>`).join('')}</ul>` : `<div class="row"><button class="btn sub" id="rot" ${s == null ? 'disabled' : ''}>고른 카드 돌리기</button><button class="btn sub" id="take" ${V.slot.includes(s) && s != null ? '' : 'disabled'}>빼기</button><button class="btn go" id="chk" ${V.slot.includes(null) || V.did ? 'disabled' : ''}>${V.did ? '눌렀어요' : '확인하기'}${V.slot.includes(null) ? '' : V.n}</button></div>${V.n ? `<p class="mute">${V.did ? '모두 누르면 정답을 확인해요. 카드를 바꾸면 다시 눌러야 해요.' : '판 주인을 뺀 모두가 확인하기를 눌러야 제출돼요.'}</p>` : ''}`}</div></div>`;
    }
    if (V.stage === 'result') return `<h2 style="color:var(--${V.pt === 6 ? 'blue' : 'coral'})">${V.pt === 6 ? '한 번에 성공! +6점' : `+${V.pt}점`}</h2><p>${esc(V.owner)} 님의 클로버는 이랬어요.</p>${board(clue, i => card(V.cards[i]))}<button class="btn go wide" id="next">${V.last ? '결과 보기' : '다음 사람 클로버'}</button>`;
    const say = (L, i) => i % 2 ? `<strong class="sc-v" style="--n:${L[i].length}">${stack(L[i])}</strong>` : `<strong class="sc-clue" style="--n:${L[i].length}">${esc(L[i])}</strong>`;
    return `<h2>우리들의 클로버</h2><p>모두 합쳐 <b>${V.sum}점</b>이에요. 가장 높은 점수는 ${V.max}점!</p><div class="sc-all n${V.all.length}">${V.all.map(o => `<section><h3>${esc(o.n)} 님<em class="${o.pt === 6 ? 'six' : ''}">+${o.pt}점</em></h3>${board(i => say(o.clue, i), i => card(o.cards[i]))}</section>`).join('')}</div>`;
  },
  wire(el, V, { send, mem, redraw }) {
    const on = (q, f) => el.querySelectorAll(q).forEach(b => b.onclick = () => f(b)); if (V.stage !== 'solve') mem.c = null; off = () => { if (mem.c == null && mem.w == null) return; mem.c = mem.w = null; redraw(); }; if (V.stage !== 'write') mem.w = null;
    on('[data-w]', b => { const i = +b.dataset.w, w = mem.w; if (w == null) { mem.w = i; redraw(); } else if (w === i) send({ do: 'turn', i }); else { mem.w = null; send({ do: 'swap', i: w, j: i }); } });
    const f = el.querySelector('#wf');
    el.querySelectorAll('#wf input').forEach((b, i, L) => {
      const v = b.parentElement.matches('.sc-vb') ? b.parentElement : null, fit = () => {
        const n = Math.max(1, [...b.value].length); if (!v) return b.style.setProperty('--n', n);
        const t = v.firstElementChild; v.classList.toggle('ph', !b.value); t.style.setProperty('--n', n); t.replaceChildren(...[...(b.value || v.dataset.ph)].map(c => { const x = document.createElement('i'); x.textContent = c; return x; }));
      };
      for (const e of ['input', 'compositionupdate', 'compositionend', 'change']) b.addEventListener(e, () => { fit(); setTimeout(fit); }); fit();   // 한글을 조합하는 동안에도 바로 보임
      b.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing && L[i + 1]) { e.preventDefault(); L[i + 1].focus(); } });
    });
    if (f) f.onsubmit = e => { e.preventDefault(); mem.w = null; send({ do: 'write', t: [0, 1, 2, 3].map(i => el.querySelector('#k' + i).value) }); };
    const pick = c => { if (mem.c === c) send({ do: 'rot', c }); else { mem.c = c; redraw(); } };
    on('[data-c]', b => pick(+b.dataset.c)); on('[data-s]', b => { const s = +b.dataset.s, c = V.slot[s]; if (mem.c == null || mem.c === c) { if (c !== null) pick(c); } else { const c = mem.c; mem.c = null; send({ do: 'put', c, s }); } });   // 놓고 나면 선택이 풀려서, 이어서 누른 카드와 바뀌지 않음
    on('#rot', () => send({ do: 'rot', c: mem.c })); on('#take', () => { const c = mem.c; mem.c = null; send({ do: 'take', c }); }); on('#chk', () => { mem.c = null; send({ do: 'check', v: V.sg }); }); on('#next', () => send({ do: 'next', k: V.b }));
  },
});
}
