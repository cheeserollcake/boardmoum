/* 5초 준다: 5초 안에 주제에 맞는 말 세 가지 말하기 */
{
const com = (G, i) => G.players[i].id.startsWith('com'), judges = G => { const L = G.players.map((_, i) => i).filter(i => i !== G.t && !com(G, i)); return L.length ? L : [G.t]; };
const topic = G => { if (!G.bag.length) G.bag = shuffle(CATS.map((_, k) => k)); G.c = G.bag.pop(); G.tried = 0; G.seen = false; G.said = []; G.stage = 'ready'; };
function result(G, ok) { G.w && G.said.push(...G.w); if (ok) { G.D[G.t].pts++; G.res = { i: G.t, ok: true }; K.say(G, `${K.nm(G, G.t)} 님 성공!`); G.stage = 'end'; } else { K.say(G, `${K.nm(G, G.t)} 님 실패!`); if (++G.tried >= G.N) { G.res = { i: G.first, ok: false }; G.D[G.first].pts++; G.stage = 'end'; } else { G.t = (G.t + 1) % G.N; G.w = null; G.seen = true; G.stage = 'ready'; } } }
const SEMC = ['#e23b3b', '#2b78d8', '#2f9e4f', '#e58a00', '#8b4fc4', '#0f8f98', '#d6409f', '#6b7280'];
kit({
  key: 'fivesec', title: '5초 준다', min: 2, max: 8, logs: 3,
  rules: ['차례가 되면 카드가 나와요. "시작"을 누르면 주제가 보이고, 바로 5초가 흘러요!', '5초 안에 주제에 맞는 말 세 가지를 소리 내어 말해요.', '다른 사람들이 인정하는지 골라요. 절반보다 많이 인정하면 성공! 카드를 가져가 한 칸 나아가요.', '실패하면 다음 사람이 같은 주제에 도전해요. 앞에서 나온 말은 다시 쓸 수 없어요.', '모두 실패하면 원래 차례였던 사람이 카드를 가져가요. 다음 카드는 그다음 사람부터 시작해요.', '어려운 주제라면? 문제 바꾸기 카드로 새 주제를 받거나, 떠넘기기 카드로 다음 사람에게 넘길 수 있어요. 저마다 2장씩 있어요.', '카드 10장을 먼저 모으면 이겨요.'],
  options: [{ key: 'goal', label: '모을 카드', values: [[3, '3장'], [5, '5장'], [10, '10장']], def: 10 }],
  setup(G) { G.D.forEach(d => { d.pts = 0; d.sw = 2; d.ps = 2; }); G.bag = []; G.first = K.R(G.N); G.t = G.first; topic(G); },
  next(G) { if (G.D.some(d => d.pts >= G.cfg.goal)) return K.finish(G, G.D.map(d => d.pts)); G.rd++; G.first = (G.first + 1) % G.N; G.t = G.first; G.w = null; topic(G); },
  todo: G => G.stage === 'judge' ? judges(G).filter(i => !(i in G.v)) : [G.t],
  moves: G => G.stage === 'ready' ? [{ do: 'go' }] : G.stage === 'say' ? [{ do: 'done' }] : [{ do: 'v', y: !!K.R(2) }],
  act(G, i, a) {
    if (G.stage === 'ready') { if (a.do !== 'go') return false; G.stage = 'say'; G.w = null; return true; }
    if (G.stage === 'say' && a.do === 'swap') { const d = G.D[i]; if (!d.sw) return false; d.sw--; const t = G.tried; topic(G); G.tried = t; G.seen = true; K.say(G, `${K.nm(G, i)} 님: 문제 바꾸기!`); return true; }
    if (G.stage === 'say' && a.do === 'toss') { const d = G.D[i]; if (!d.ps) return false; d.ps--; G.t = (G.t + 1) % G.N; G.seen = true; G.w = null; G.stage = 'ready'; K.say(G, `${K.nm(G, i)} 님이 ${K.nm(G, G.t)} 님에게 떠넘겼어요!`); return true; }
    if (G.stage === 'say') { if (a.do !== 'done') return false; if (com(G, i)) { G.w = Array.isArray(a.w) ? a.w.slice(0, 3) : []; } if (G.players.every((_, j) => com(G, j))) { result(G, G.w?.length === 3); return true; } if (com(G, i) && G.w.length < 3) { result(G, false); return true; } G.v = {}; G.stage = 'judge'; return true; }
    if (a.do !== 'v') return false; G.v[i] = !!a.y; const J = judges(G), y = J.filter(j => G.v[j]).length, n = J.filter(j => j in G.v).length; if (n === J.length) result(G, y * 2 > J.length); return true;
  },
  score: G => ({ label: `카드 ${G.cfg.goal}장 먼저`, each: G.D.map((d, i) => [K.nm(G, i), d.pts]) }),
  view: (G, i) => ({ topic: G.stage === 'ready' && !G.seen ? null : CATS[G.c].t, S: G.D.map(d => d.pts), sp: G.D.map(d => [d.sw, d.ps]), goal: G.cfg.goal, w: G.stage === 'judge' || G.stage === 'end' ? G.w : null, said: G.said, res: G.stage === 'end' ? G.res : null, vt: G.stage === 'judge' ? [Object.keys(G.v).length, judges(G).length, judges(G)[0] === G.t] : null, com: com(G, G.t), mk: [i, G.rd, G.stage, G.t].join('|'), go: G.D.some(d => d.pts >= G.cfg.goal) ? '최종 결과 보기' : '다음 카드' }),
  html(V, u) {
    const seat = i => [`<em>${V.S[i]}장</em><small>바꾸기 ${V.sp[i][0]} · 떠넘기기 ${V.sp[i][1]}</small>`, `<div class="fv-w">${K.times(V.goal, k => `<i class="${k < V.S[i] ? 'on' : ''}">${k + 1 === V.S[i] ? K.pawn(SEMC[i % 8]) : ''}</i>`).join('')}</div>`]; if (V.over) return u.table({ k: 'fv', seat, mid: '' });
    const st = V.stage, card = `<div class="fv-c ${V.topic ? 'open' : ''}">${V.topic ? `<small>세 가지 말하기</small><b>${u.esc(V.topic)}</b>` : '<strong>5초<br>준다!</strong>'}</div>`, clock = st === 'say' ? '<div class="fv-t" role="timer"><b data-five>5</b></div>' : '';
    const mid = `<div class="fv-m">${card}${clock}</div>${V.w?.length ? `<p class="fv-s">“${V.w.map(u.esc).join(', ')}”</p>` : ''}${V.said.length && st !== 'end' ? `<p>이미 나온 말: ${V.said.map(u.esc).join(', ')}</p>` : ''}` + (st === 'end' ? u.msg(V.res.ok ? `${u.nm(V.res.i)} 님 성공!` : '모두 실패!', V.res.ok ? '카드를 가져가요.' : `원래 차례였던 ${u.nm(V.res.i)} 님이 카드를 가져가요.`) : st === 'judge' ? u.msg(V.mine ? V.vt[2] ? '세 가지를 모두 말했나요?' : `${u.nm(V.t)} 님, 성공일까요?` : '판정을 기다리고 있어요', `${V.vt[0]}/${V.vt[1]}명이 골랐어요.`) : u.msg(u.mineT(), st === 'ready' ? V.mine ? V.topic ? '같은 주제에 도전해요! 준비되면 눌러요.' : '준비되면 시작을 눌러요. 바로 5초가 흘러요!' : '' : V.com ? '컴퓨터가 말하는 중…' : '큰 소리로 세 가지!'));
    const act = !V.mine || st === 'end' ? '' : st === 'ready' ? u.btn('시작!', { do: 'go' }, { k: 'go wide' }) : st === 'say' ? u.btn('다 말했어요!', { do: 'done' }, { k: 'go wide' }) + (V.sp[V.t][0] || V.sp[V.t][1] ? `<div class="act">${V.sp[V.t][0] ? u.btn(`문제 바꾸기 (${V.sp[V.t][0]})`, { do: 'swap' }, { k: 'sub' }) : ''}${V.sp[V.t][1] ? u.btn(`떠넘기기 (${V.sp[V.t][1]})`, { do: 'toss' }, { k: 'sub' }) : ''}</div>` : '') : `<div class="act">${u.btn('인정!', { do: 'v', y: true })}${u.btn('인정 안 해요', { do: 'v', y: false }, { k: '' })}</div>`;
    return u.table({ k: 'fv', seat, mid, act, now: st === 'end' ? [] : [V.t] });
  },
  // 5초 시계는 화면마다 따로 흐르고, 말하는 사람의 화면이 끝을 알림
  after(el, V, api) { const b = el.querySelector('[data-five]'); clearInterval(window.fvT); if (!b) return; const m = api.mem; m.t0 ||= Date.now(); const f = () => { const left = 5000 - (Date.now() - m.t0); b.textContent = Math.max(0, Math.ceil(left / 1000)); b.parentNode.style.setProperty('--p', Math.max(0, left / 50) + '%'); if (left <= 0) { clearInterval(window.fvT); if (V.mine && !m.sent) { m.sent = 1; api.send({ do: 'done' }); } } }; f(); window.fvT = setInterval(f, 100); },
});
}
