/* 그랩 더 마이크: 낱말이 나오는 노래를 먼저 떠올려 부르기 */
{
/* G.s는 낱말 화면이 새로 열릴 때마다 커지는 번호, G.res는 바로 앞의 결과(모두의 화면에 크게 보여 줌) */
const open = G => { G.t = -1; G.stage = 'word'; G.s = (G.s || 0) + 1; G.late = []; };
const next = G => { if (!G.bag.length) G.bag = shuffle(SONG_WORDS); G.w = G.bag.pop(); G.no++; G.D.forEach(d => { d.mute = false; d.none = false; }); open(G); G.fresh = G.s; };
const judge = (G, good) => { const d = G.D[G.t], nm = K.nm(G, G.t), t = G.t, w = G.w; if (good) { d.pts++; K.say(G, `${nm} 님이 '${w}' 노래로 1점!`); if (d.pts >= G.cfg.goal) return K.finish(G, G.D.map(x => x.pts)); next(G); } else { d.mute = true; K.say(G, `${nm} 님은 '${w}' 문제를 쉬어요.`); G.D.forEach(x => x.none = false); open(G); if (G.D.every(x => x.mute)) next(G); } G.res = { s: G.s, ok: good, t, w }; };
const tally = G => { const v = {}, who = G.D.map((_, j) => j).filter(j => j !== G.t); who.forEach(j => v[j] = G.D[j].v); K.say(G, VOTE.text(v)); judge(G, VOTE.won(v, who)); if (G.res?.s === G.s) G.res.v = VOTE.text(v); };
const T = {}, HUE = ['#ff3d6e', '#2f8dff', '#22c07a', '#ff9a1f', '#a45cff', '#13b8c4', '#ff62c0', '#c3a100', '#8a93a8', '#e2572b'];
/* 마이크: 은색 그물 머리와 손잡이(새로 그림) */
const MIC = (c = '#e8264f') => `<svg viewBox="0 0 120 240" aria-hidden="true"><defs><radialGradient id="mb" cx=".35" cy=".3"><stop stop-color="#fff"/><stop offset=".45" stop-color="#c4c9d6"/><stop offset="1" stop-color="#5b6072"/></radialGradient><linearGradient id="mh"><stop stop-color="#15161f"/><stop offset=".35" stop-color="#5b5e70"/><stop offset=".6" stop-color="#2a2b38"/><stop offset="1" stop-color="#0d0e14"/></linearGradient></defs><path d="M37 112H83L73 226Q72 236 60 236Q48 236 47 226Z" fill="url(#mh)"/><circle cx="60" cy="56" r="50" fill="url(#mb)"/><g fill="none" stroke="#454a5c" stroke-width="1.500" opacity=".65"><path d="M14 38Q60 58 106 38M10 56Q60 78 110 56M15 76Q60 96 105 76M26 20Q60 36 94 20M60 6V106M36 12Q26 56 38 101M84 12Q94 56 82 101M20 28Q8 56 22 88M100 28Q112 56 98 88"/></g><path d="M12 66Q60 92 108 66L106 80Q60 106 14 80Z" fill="${c}"/><path d="M16 72Q60 96 104 72" fill="none" stroke="#fff" stroke-width="2" opacity=".5"/><path d="M34 100H86L84 116H36Z" fill="#8d93a6"/><path d="M34 100H86L85 106H35Z" fill="#d9dde8"/><rect x="53" y="140" width="14" height="28" rx="6" fill="${c}"/><rect x="56" y="143" width="8" height="11" rx="3.500" fill="#fff" opacity=".85"/><ellipse cx="42" cy="34" rx="14" ry="9" transform="rotate(-35 42 34)" fill="#fff" opacity=".65"/></svg>`;
const LIGHT = '<div class="gm-l" aria-hidden="true"><i></i><i></i><i></i><i></i></div>', CROWD = `<svg class="gm-c" viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true">${K.times(17, i => { const x = i * 25 + (i % 3) * 4, y = 30 + (i * 7 % 13); return `<g class="p${i % 3}"><circle cx="${x}" cy="${y}" r="10"/><path d="M${x - 17} 62Q${x - 15} ${y + 10} ${x} ${y + 10}Q${x + 15} ${y + 10} ${x + 17} 62Z"/>${i % 2 ? `<path d="M${x + 11} ${y + 16}L${x + 15} ${y - 14}" stroke="#0a0618" stroke-width="5" stroke-linecap="round"/><path d="M${x + 15} ${y - 13}L${x + 18} ${y - 28}" stroke="${['#ff5fa2', '#5fe0ff', '#ffe25f'][i % 3]}" stroke-width="4" stroke-linecap="round"/>` : ''}</g>`; }).join('')}</svg>`;
SND.def({
  count: q => [0, .75, 1.5].forEach((a, i) => { q.tone(440, a, .22, { w: 'square', v: .16, cut: 2600 }); q.tone(110, a, .3, { v: .5, to: 60 }); q.noise(a + .3, .4, 400 + i * 300, .1 + i * .06, { swell: 1, to: 1800 }); }),
  open: q => { q.tone(880, 0, .5, { w: 'square', v: .16, cut: 4000 }); q.tone(1320, 0, .6, { v: .2 }); q.tone(80, 0, .5, { v: .7, to: 40 }); q.noise(0, .5, 6000, .35, { w: 'highpass' }); },
  beat: q => { q.tone(68, 0, .16, { v: .6, to: 42 }); q.tone(60, .2, .18, { v: .42, to: 38 }); },
  grab: q => { q.noise(0, .12, 1800, 1, { q: .6 }); q.tone(120, 0, .35, { v: .8, to: 45 }); q.tone(2100, .1, .42, { v: .1, to: 2700, a: .15 }); [523, 659, 784, 1047].forEach((f, i) => q.tone(f, .16 + i * .06, .5, { w: 'sawtooth', v: .12, cut: 3200 })); q.noise(.25, 1.5, 1500, .32, { swell: 1, q: .5 }); },
  drum: q => { for (let i = 0; i < 44; i++) q.noise(i * .042, .06, 260 + i % 2 * 60, .35 + i * .012, { q: 1.2 }); },
  yes: q => { [[523, 0], [523, .13], [523, .26], [698, .4], [880, .6], [1047, .8]].forEach(([f, a]) => { q.tone(f, a, .34, { w: 'sawtooth', v: .17, cut: 3500 }); q.tone(f / 2, a, .34, { w: 'square', v: .07, cut: 1200 }); }); q.noise(.4, 1.8, 1700, .45, { swell: 1, q: .5 }); for (let i = 0; i < 26; i++) q.noise(.5 + i * .06 + Math.random() * .03, .04, 1500 + Math.random() * 1500, .3, { q: 1.5 }); },
  no: q => { q.tone(150, 0, .85, { w: 'sawtooth', v: .34, cut: 1500, hold: .8 }); q.tone(157, 0, .85, { w: 'square', v: .2, cut: 1100, hold: .8 }); q.tone(300, .95, .6, { w: 'triangle', v: .22, to: 150 }); },
  none: q => [392, 349, 311, 262].forEach((f, i) => q.tone(f, i * .22, i > 2 ? .7 : .24, { w: 'triangle', v: .26 })),
  win: q => { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => { q.tone(f, i * .14, i > 5 ? 1.3 : .3, { w: 'sawtooth', v: .17, cut: 3600 }); q.tone(f / 2, i * .14, .3, { v: .16 }); }); q.noise(.5, 2.8, 1600, .5, { swell: 1, q: .5 }); },
});
document.body.classList.add('gmb');
kit({
  key: 'grabmic', title: '그랩 더 마이크', min: 2, max: 10, open: true, quiet: true,
  rules: ['낱말이 하나 나와요. 그 낱말이 가사에 들어 있는 노래를 떠올려요.', '3, 2, 1이 끝나고 낱말이 나오면, 가장 먼저 가운데 마이크를 눌러 잡아요.', '마이크를 잡은 사람은 그 낱말이 들어간 부분을 직접 불러요.', '친구들이 모두 투표해서 절반이 넘게 인정하면 1점! 동점이면 인정되지 않아요. 인정하지 않으면 그 낱말에서는 다시 마이크를 잡을 수 없어요.', '아무도 생각나지 않으면 모두 "모르겠어요"를 눌러 다음 낱말로 넘어가요.', '목표 점수를 먼저 모은 사람이 이겨요.'],
  options: [{ key: 'goal', label: '목표 점수', values: [[3, '3점'], [5, '5점'], [7, '7점']], def: 5 }],
  setup(G) { G.bag = []; G.no = 0; G.s = 0; G.res = null; G.D.forEach(d => d.pts = 0); next(G); },
  todo: G => G.cfg.local && G.stage !== 'vote' ? [0] : G.stage === 'word' ? G.D.flatMap((d, i) => d.mute || d.none ? [] : [i]) : G.stage === 'sing' ? [G.t] : G.D.flatMap((d, i) => i !== G.t && d.v === undefined ? [i] : []),
  moves: G => G.stage === 'word' ? [{ do: 'grab', j: K.one(G.D.flatMap((d, i) => d.mute ? [] : [i])) }, { do: 'none' }] : G.stage === 'sing' ? [{ do: 'sang' }] : [{ do: 'vote', y: true }, { do: 'vote', y: false }],
  pass(G, i) { if (G.stage !== 'vote') return false; G.D[i].v = null; if (!this.todo(G).length) tally(G); return true; },
  free: (G, i, a) => a.do === 'grab' && G.stage === 'sing' && a.s === G.s,
  act(G, i, a) {
    if (a.do === 'grab' && G.stage === 'sing') { if (i !== G.t && !G.D[i].mute && Date.now() - G.at < 1500 && !G.late.some(x => x[0] === i)) { G.late.push([i, Date.now() - G.at]); return true; } return false; }   // 간발의 차로 늦은 사람
    if (G.stage === 'word') { const j = G.cfg.local ? a.j : i; if (a.do === 'grab' && G.D[j] && !G.D[j].mute) { G.t = j; G.stage = 'sing'; G.at = Date.now(); G.ms = Number.isFinite(a.ms) && a.ms > 0 && a.ms < 6e5 ? Math.round(a.ms) : 0; return true; } if (a.do === 'none') { G.D[i].none = true; if (G.cfg.local || G.D.every(d => d.none || d.mute)) { K.say(G, `'${G.w}'{은} 아무도 못 불렀어요.`); const w = G.w; next(G); G.res = { s: G.s, none: true, w }; } return true; } }
    if (G.stage === 'sing' && a.do === 'sang') { G.stage = 'vote'; G.D.forEach(d => delete d.v); return true; }
    if (G.stage === 'vote' && a.do === 'vote') { G.D[i].v = !!a.y; if (!this.todo(G).length) tally(G); return true; }
  },
  score: G => ({ label: `${G.cfg.goal}점 먼저`, each: G.players.map((p, i) => [p.name, G.D[i].pts]) }),
  view: (G, i) => ({ s: G.s, fresh: G.fresh, res: G.res, late: G.stage === 'sing' ? G.late : null, ms: G.ms, w: G.w, no: G.no, mute: G.D.map(d => d.mute), none: G.D[i].none, sim: true, did: G.stage === 'vote' && G.D[i].v !== undefined, vc: `${G.D.filter((d, j) => j !== G.t && d.v !== undefined).length}/${G.N - 1}명` }),
  html(V, u) {
    if (V.over) return `<div class="gmx end">${LIGHT}<div class="gm-mic">${MIC()}</div>${CROWD}</div>${SND.paper(70)}`;
    if (T.s !== V.s) { T.s = V.s; T.t0 = performance.now(); T.done = 0; T.open = 0; }
    /* 낱말이 열리는 순서: 앞 결과(2.4초) → 3·2·1(새 낱말일 때만) → 낱말과 마이크 */
    const res = V.res?.s === V.s ? V.res : null; T.a = res ? 2400 : 0; T.b = T.a + (V.fresh === V.s ? 2250 : 0); const e = performance.now() - T.t0, go = V.stage !== 'word' || e >= T.b;
    const word = `<div class="gm-word"><small>${V.no}번째 낱말</small><b>${go ? u.esc(V.w) : '?'}</b></div>`, wrap = (k, x, tip = '') => `<div class="gmx ${k}" style="--e:${(-e / 1000).toFixed(2)}s;--a:${T.a / 1000}s">${LIGHT}${x}${CROWD}</div>${tip}`;
    if (V.stage === 'word') {
      const mine = V.me, can = !V.mute[mine] && !V.none, over = go ? '' : (res && e < T.a ? `<div class="gm-res ${res.ok ? 'ok' : 'no'}" role="status">${res.ok ? SND.paper(40) : ''}<b>${res.none ? '아무도 몰랐어요' : res.ok ? '성공! +1점' : '땡!'}</b><span>${res.none ? `낱말: ${u.esc(res.w)}` : `${u.nm(res.t)} 님 · ${u.esc(res.w)}`}</span>${res.v ? `<small>${res.v}</small>` : ''}</div>` : '') + (V.fresh === V.s ? `<div class="gm-cnt" aria-hidden="true"><i>3</i><i>2</i><i>1</i></div>` : '');
      const mic = u.local ? `<div class="gm-many">${V.P.map((_, j) => `<button type="button" data-g="${j}" ${go && !V.mute[j] ? '' : 'disabled'}>${MIC(HUE[j % HUE.length])}<b>${u.nm(j)}</b></button>`).join('')}</div>` : `<button type="button" class="gm-mic ${go && can ? 'hot' : ''}" data-g="${mine}" ${go && can ? '' : 'disabled'} aria-label="마이크 잡기">${MIC()}<i></i><i></i><i></i></button><p class="gm-say">${V.mute[mine] ? '이번 낱말은 쉬어요' : V.none ? '다른 친구가 생각하고 있어요' : go ? '떠올랐으면 마이크를 잡아요!' : '준비…'}</p>`;
      return wrap(`word${go ? ' go' : ''}`, word + mic + over, `<div class="act">${u.local ? u.btn('아무도 몰라요', { do: 'none' }, { k: 'sub', dis: !go }) : can ? u.btn('모르겠어요', { do: 'none' }, { k: 'sub', dis: !go }) : ''}${SND.btn()}</div>`);
    }
    if (V.stage === 'sing') { const me = V.t === V.me && !u.local; return wrap('sing', `<div class="gm-flash"></div>${word}<div class="gm-star"><div class="gm-mic">${MIC(u.local ? HUE[V.t % HUE.length] : undefined)}</div><h2>${me ? '내가 잡았다!' : `${u.nm(V.t)} 님이 잡았다!`}</h2><p>${V.ms ? `${(V.ms / 1000).toFixed(2)}초 만에 잡았어요` : ''}${V.late?.length ? `<br>${V.late.map(([i, ms]) => `${u.nm(i)} 님 ${(ms / 1000).toFixed(2)}초 차이로 놓침!`).join('<br>')}` : ''}</p></div><div class="gm-eq" aria-hidden="true">${K.times(24, i => `<i style="--h:${.35 + (i * 37 % 60) / 100};--t:${.32 + (i * 53 % 40) / 100}s"></i>`).join('')}</div>`, (V.mine ? `<p>낱말이 들어간 부분을 불러요.</p>${u.btn('다 불렀어요', { do: 'sang' }, { k: 'go wide' })}` : '<p>노래를 잘 들어 봐요.</p>') + `<div class="act">${SND.btn()}</div>`); }
    return wrap('vote', `${word}<h2>${u.nm(V.t)} 님의 노래,<br>'${u.esc(V.w)}'{이} 들어갔나요?</h2><p class="gm-say">${u.local ? `<b>${u.nm(V.me)}</b> 님이 골라 주세요. ` : ''}${V.vc} 투표</p>${V.mine ? `<div class="gm-ox"><button type="button" data-a="${K.J({ do: 'vote', y: true })}" class="o"><i></i>인정!</button><button type="button" data-a="${K.J({ do: 'vote', y: false })}" class="x"><i></i>아니에요</button></div>` : `<p>${V.did ? '투표했어요. 두구두구두구…' : '친구들이 투표하고 있어요. 두구두구두구…'}</p>`}`, `<p class="mini">모두 골라야 하고, 절반이 넘어야 인정돼요.</p>`);
  },
  after(el, V, api) {
    SND.wire(el); clearTimeout(T.tm); clearInterval(T.hb); const e = () => performance.now() - T.t0, once = (k, f) => { if (T[k] !== V.s) { T[k] = V.s; f(); } };
    if (V.over) { if (!T.fin) { T.fin = 1; SND.play('win'); } return; } T.fin = 0;
    if (V.stage === 'word') {
      const res = V.res?.s === V.s ? V.res : null; if (res && e() < 1200) once('sr', () => SND.play(res.ok ? 'yes' : res.none ? 'none' : 'no'));
      if (e() < T.b) { if (V.fresh === V.s && e() >= T.a) once('sc', () => SND.play('count')); T.tm = setTimeout(() => api.redraw(), Math.max(16, (e() < T.a ? T.a : T.b) - e() + 8)); }
      else { once('so', () => { T.open = performance.now(); SND.play('open'); }); if (api.host) { const beat = () => { SND.play('beat'); T.hb = setTimeout(beat, Math.max(430, 1050 - (performance.now() - T.open) / 45)); }; T.hb = setTimeout(beat, 900); } }
      el.querySelectorAll('[data-g]').forEach(b => { let hit = 0; const go = () => { if (hit || b.disabled) return; hit = 1; b.classList.add('hit'); api.send({ do: 'grab', j: +b.dataset.g, s: V.s, ms: performance.now() - T.open }); }; b.onpointerdown = ev => { if (!ev.button) go(); }; b.onclick = go; });   // 손이 닿는 순간 바로 잡음
    }
    if (V.stage === 'sing') once('sg', () => SND.play('grab')); if (V.stage === 'vote') once('sv', () => SND.play('drum'));
  },
});
}
