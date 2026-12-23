/* 그랩 더 마이크: 낱말이 나오는 노래를 먼저 떠올려 부르기 */
{
const next = G => { if (!G.bag.length) G.bag = shuffle(SONG_WORDS); G.w = G.bag.pop(); G.no++; G.D.forEach(d => { d.mute = false; d.none = false; }); G.t = -1; G.stage = 'word'; };
const judge = (G, good) => { const d = G.D[G.t], nm = K.nm(G, G.t); if (good) { d.pts++; K.say(G, `${nm} 님이 '${G.w}' 노래로 1점!`); if (d.pts >= G.cfg.goal) return K.finish(G, G.D.map(x => x.pts)); return next(G); } d.mute = true; K.say(G, `${nm} 님은 '${G.w}' 문제를 쉬어요.`); G.t = -1; G.stage = 'word'; G.D.forEach(x => x.none = false); if (G.D.every(x => x.mute)) next(G); };
const tally = G => { const v = {}, who = G.D.map((_, j) => j).filter(j => j !== G.t); who.forEach(j => v[j] = G.D[j].v); K.say(G, VOTE.text(v)); judge(G, VOTE.won(v, who)); };
kit({
  key: 'grabmic', title: '그랩 더 마이크', min: 2, max: 10, open: true, quiet: true,
  rules: ['낱말이 하나 나와요. 그 낱말이 가사에 들어 있는 노래를 떠올려요.', '생각났으면 가장 먼저 "마이크 잡기"를 눌러요.', '마이크를 잡은 사람은 그 낱말이 들어간 부분을 직접 불러요.', '친구들이 모두 투표해서 절반이 넘게 인정하면 1점! 동점이면 인정되지 않아요. 인정하지 않으면 그 낱말에서는 다시 마이크를 잡을 수 없어요.', '아무도 생각나지 않으면 모두 "모르겠어요"를 눌러 다음 낱말로 넘어가요.', '목표 점수를 먼저 모은 사람이 이겨요.'],
  options: [{ key: 'goal', label: '목표 점수', values: [[3, '3점'], [5, '5점'], [7, '7점']], def: 5 }],
  setup(G) { G.bag = []; G.no = 0; G.D.forEach(d => d.pts = 0); next(G); },
  todo: G => G.cfg.local && G.stage !== 'vote' ? [0] : G.stage === 'word' ? G.D.flatMap((d, i) => d.mute || d.none ? [] : [i]) : G.stage === 'sing' ? [G.t] : G.D.flatMap((d, i) => i !== G.t && d.v === undefined ? [i] : []),
  moves: G => G.stage === 'word' ? [{ do: 'grab', j: K.one(G.D.flatMap((d, i) => d.mute ? [] : [i])) }, { do: 'none' }] : G.stage === 'sing' ? [{ do: 'sang' }] : [{ do: 'vote', y: true }, { do: 'vote', y: false }],
  pass(G, i) { if (G.stage !== 'vote') return false; G.D[i].v = null; if (!this.todo(G).length) tally(G); return true; },
  act(G, i, a) {
    if (G.stage === 'word') { const j = G.cfg.local ? a.j : i; if (a.do === 'grab' && G.D[j] && !G.D[j].mute) { G.t = j; G.stage = 'sing'; return true; } if (a.do === 'none') { G.D[i].none = true; if (G.cfg.local || G.D.every(d => d.none || d.mute)) { K.say(G, `'${G.w}'{은} 아무도 못 불렀어요.`); next(G); } return true; } }
    if (G.stage === 'sing' && a.do === 'sang') { G.stage = 'vote'; G.D.forEach(d => delete d.v); return true; }
    if (G.stage === 'vote' && a.do === 'vote') { G.D[i].v = !!a.y; if (!this.todo(G).length) tally(G); return true; }
  },
  score: G => ({ label: `${G.cfg.goal}점 먼저`, each: G.players.map((p, i) => [p.name, G.D[i].pts]) }),
  view: (G, i) => ({ w: G.w, no: G.no, mute: G.D.map(d => d.mute), none: G.D[i].none, sim: true, did: G.stage === 'vote' && G.D[i].v !== undefined, vc: `${G.D.filter((d, j) => j !== G.t && d.v !== undefined).length}/${G.N - 1}명` }),
  html(V, u) {
    if (V.over) return ''; const word = `<div class="card surf" style="text-align:center"><h3>${V.no}번째 낱말</h3><p class="big" style="font-size:clamp(48px,14vw,90px)">${u.esc(V.w)}</p></div>`;
    if (V.stage === 'word') return word + (u.local ? `<p>먼저 마이크를 잡은 사람을 눌러요.</p><div class="act">${V.P.map((_, j) => u.btn(u.nm(j), { do: 'grab', j }, { dis: V.mute[j] })).join('')}</div>${u.btn('아무도 몰라요', { do: 'none' }, { k: 'sub' })}` : V.mute[V.me] ? '<p>이 낱말은 쉬어요. 다음 낱말을 기다려요.</p>' : V.none ? '<p>다른 친구가 생각하고 있어요.</p>' : `<button class="btn go mic" data-a="${K.J({ do: 'grab' })}">마이크 잡기!</button>${u.btn('모르겠어요', { do: 'none' }, { k: 'sub' })}`);
    if (V.stage === 'sing') return `<h2>${u.local ? u.nm(V.t) + ' 님이' : V.t === V.me ? '내가' : u.nm(V.t) + ' 님이'} 마이크를 잡았어요!</h2>` + word + (V.mine ? `<p>${V.t === V.me || u.local ? '낱말이 들어간 부분을 불러요.' : ''}</p>${u.btn('다 불렀어요', { do: 'sang' }, { k: 'go wide' })}` : '<p>노래를 잘 들어 봐요.</p>');
    return `<h2>'${u.esc(V.w)}'{이} 들어갔나요?</h2><p>${u.local ? `<b>${u.nm(V.me)}</b> 님이 골라 주세요. ` : ''}모두 골라야 하고, 절반이 넘어야 인정돼요. (${V.vc})</p>` + (V.mine ? `<div class="act">${u.btn('인정!', { do: 'vote', y: true })}${u.btn('아니에요', { do: 'vote', y: false }, { k: 'sub' })}</div>` : `<p>${V.did ? '투표했어요. 다른 친구를 기다려요.' : '친구들이 투표하고 있어요.'}</p>`);
  },
});
}
