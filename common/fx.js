/* 소리와 종이 꽃가루, 끝난 뒤의 축하 화면. 게임마다 SND.def({ 이름: (도구, 값) => … })로 소리를 만들어 둠 */
const SND = (() => {
  let ac = null; const map = {}, last = {}; const wake = () => { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch { } };
  addEventListener('pointerdown', wake, true); addEventListener('keydown', wake, true);
  const lastOut = {};
  function kit(x, t, v = .8) {
    const out = x.createDynamicsCompressor(), vol = x.createGain(); vol.gain.value = v; out.connect(vol); vol.connect(x.destination);
    return {
      vol, x, t, rnd: (a, b) => a + Math.random() * (b - a),
      tone(f, at, len, o = {}) { const s = x.createOscillator(), g = x.createGain(), q = x.createBiquadFilter(); s.type = o.w || 'sine'; s.frequency.setValueAtTime(f, t + at); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + at + len); q.type = 'lowpass'; q.frequency.value = o.cut || 8000; g.gain.setValueAtTime(.0001, t + at); g.gain.exponentialRampToValueAtTime(o.v || .3, t + at + (o.a || .005)); if (o.hold) g.gain.setValueAtTime(o.v || .3, t + at + len * o.hold); g.gain.exponentialRampToValueAtTime(.0001, t + at + len); s.connect(q); q.connect(g); g.connect(out); s.start(t + at); s.stop(t + at + len + .05); },
      noise(at, len, f, v, o = {}) { const n = Math.ceil(x.sampleRate * len), b = x.createBuffer(1, n, x.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (o.swell ? Math.sin(Math.PI * i / n) : (1 - i / n) ** (o.p || 2)); const s = x.createBufferSource(), k = x.createBiquadFilter(), g = x.createGain(); s.buffer = b; k.type = o.w || 'bandpass'; k.frequency.setValueAtTime(f, t + at); if (o.to) k.frequency.exponentialRampToValueAtTime(o.to, t + at + len); k.Q.value = o.q || 1; g.gain.value = v; s.connect(k); k.connect(g); g.connect(out); s.start(t + at); },
    };
  }
  const on = () => BG.load('bg.sound', true) !== false;
  function play(name, arg, gap = 300) {
    if (!on() || SND.hush) return; const w = (() => { try { return parent !== window && location.hash.startsWith('#sim-') && parent.SND || null; } catch { return null; } })(); if (w) return w.play(name, arg, Math.max(gap, 260));   // 화면 나누기에서는 바깥에서 한 번만
    const now = Date.now(); if (now - (last[name] || 0) < gap) return; last[name] = now; wake(); if (ac && map[name]) try {
      const q = kit(ac, ac.currentTime + .02), o = lastOut[name]; if (o && name === 'dice') { o.gain.cancelScheduledValues(ac.currentTime); o.gain.setTargetAtTime(0, ac.currentTime, .018); }   // 주사위를 잇달아 굴리면 앞 소리는 바로 줄임
      lastOut[name] = q.vol; map[name](q, arg);
    } catch { }
  }
  /* ---------- 함께 쓰는 소리 ---------- 모두 계산으로 만든 소리. 짧고 부드럽게 */
  // 단단한 조각이 나무 탁자에 닿는 소리: 아주 짧은 부딪힘 + 낮은 나무 울림. 음높이가 들리지 않게 잡음만 씀
  const knock = (k, at, v, low = 1) => { const r = k.rnd(.88, 1.14); k.noise(at, .012, 2100 * r, v * .55, { w: 'lowpass', q: .5, p: 3 }); k.noise(at, .05, 520 * r * low, v * 1.5, { q: 1.1, p: 4 }); k.noise(at + .001, .075, 190 * r * low, v * 1.7, { w: 'lowpass', q: .8, p: 4 }); };
  // 주사위가 구르는 동안 부딪히는 때: 처음엔 잦고 점점 뜸해짐
  const tumble = (n = 1, T = .85) => { const L = []; for (let d = 0; d < n; d++) { let t = d * .035, g = .055 + Math.random() * .02; while (t < T) { L.push([t, .75 * (1 - t / T) + .16]); t += g * (.75 + Math.random() * .55); g *= 1.2; } } return L.sort((a, b) => a[0] - b[0]).filter((x, i, A) => !i || x[0] - A[i - 1][0] > .018); };
  const seq = (k, L, o = {}) => L.forEach(([f, at, len = .3, v = .2]) => { k.tone(f, at, len, { w: 'sine', v, ...o }); k.tone(f * 2, at, len * .6, { w: 'sine', v: v * .22, ...o }); });
  Object.assign(map, {
    dice: (k, a) => { const L = Array.isArray(a) ? a.map((t, i, A) => [t, Math.max(.16, .8 * (1 - t / (A.at(-1) + .25)))]).filter((x, i, A) => !i || x[0] - A[i - 1][0] > .03) : tumble(a?.n || 1); L.forEach(([t, v]) => knock(k, t, v, k.rnd(.9, 1.15))); },
    card: k => { k.noise(0, .1, 2600, .3, { to: 1300, q: .7, p: 1.5 }); k.noise(.075, .03, 700, .5, { w: 'lowpass', p: 3 }); },
    draw: k => k.noise(0, .13, 1500, .28, { to: 3000, q: .8, swell: 1 }),
    deal: k => [0, .09, .18].forEach(t => k.noise(t, .07, 2300, .26, { q: .7, p: 2 })),
    step: k => { k.noise(0, .035, 900, .32, { q: .9, p: 3 }); k.tone(330, 0, .05, { to: 470, v: .05 }); },   // 말이 한 칸 폴짝
    place: k => knock(k, 0, .75), tile: k => { knock(k, 0, .5, 1.5); k.noise(0, .02, 3200, .18, { q: 1.4, p: 3 }); },
    click: k => { k.noise(0, .012, 2600, .5, { q: 1.1, p: 3 }); k.noise(.055, .02, 1500, .6, { q: 1.1, p: 3 }); k.noise(.055, .05, 320, .7, { w: 'lowpass', p: 3 }); },   // 달칵
    whoosh: k => k.noise(0, .26, 500, .5, { to: 2400, q: .9, swell: 1 }),
    chip: k => { [0, .045].forEach((t, i) => { k.noise(t, .018, 3300 - i * 500, .5 - i * .2, { q: 2, p: 3 }); k.tone(2150 - i * 320, t, .05, { v: .05, w: 'sine' }); k.noise(t, .04, 700, .45, { q: 1, p: 4 }); }); },
    chips: k => K6(7).forEach(i => { const t = i * .042 + k.rnd(0, .02); k.noise(t, .018, k.rnd(2500, 3700), .34, { q: 2, p: 3 }); k.noise(t, .035, 650, .3, { q: 1, p: 4 }); }),
    coin: k => { [[2637, 0], [3951, .05]].forEach(([f, a]) => { k.tone(f, a, .32, { v: .08 }); k.tone(f * 1.51, a, .16, { v: .03 }); }); k.noise(0, .015, 5200, .16, { p: 3 }); },
    gem: k => [[1568, 0], [2349, .05]].forEach(([f, a]) => k.tone(f, a, .28, { v: .09 })),
    link: k => seq(k, [[659, 0, .16, .15], [880, .09, .16, .16], [1319, .18, .4, .15]]),
    turn: k => seq(k, [[587, 0, .2, .09], [784, .11, .34, .09]]),
    good: k => seq(k, [[659, 0, .18, .18], [988, .1, .4, .18]]), ok: k => seq(k, [[784, 0, .22, .13]]),
    bad: k => [[330, 0], [262, .16]].forEach(([f, a]) => k.tone(f, a, .26, { w: 'triangle', v: .2, cut: 1300 })),
    ding: k => { k.tone(1175, 0, .7, { v: .16 }); k.tone(2350, 0, .4, { v: .04 }); },
    bell: k => { [1, 2.76, 5.4].forEach((m, i) => k.tone(740 * m, 0, 1.3 / (i + 1), { v: .2 / (i * 1.6 + 1) })); },
    last: k => [0, .34, .68].forEach(a => [1, 2.76].forEach((m, i) => k.tone(880 * m, a, .7 / (i + 1), { v: .2 / (i * 2 + 1) }))),   // 마지막 바퀴를 알리는 종 세 번
    pen: (k, a) => { const T = Math.max(.25, Math.min(1.6, a?.t || .6)); k.noise(0, T, 2900, .13, { q: .8, swell: 1 }); for (let t = .03; t < T; t += k.rnd(.05, .1)) k.noise(t, .05, k.rnd(2200, 4200), .1, { q: 1.4, swell: 1 }); },
    mallet: k => { [0, .2].forEach(t => { knock(k, t, .95, .8); k.noise(t, .09, 1100, .4, { p: 3 }); }); k.noise(.3, .3, 420, .5, { to: 170, w: 'lowpass' }); },   // 망가뜨리기
    ratchet: k => { K6(5).forEach(i => k.noise(i * .065, .016, 2100 + i * 160, .5, { q: 2, p: 3 })); seq(k, [[784, .4, .16, .12], [1047, .5, .3, .13]]); },                                 // 고치기
    dig: k => K6(3).forEach(i => k.noise(i * .1, .09, 800 - i * 90, .5, { q: .8, p: 2 })),
    boom: k => { k.noise(0, .5, 340, 1.1, { w: 'lowpass', p: 3 }); k.tone(110, 0, .55, { to: 36, v: .6 }); },
    bubble: k => K6(4).forEach(i => k.tone(260 + i * 70, i * .08, .1, { to: 560 + i * 90, v: .13 })),
    air: (k, a) => { const T = .75 + Math.min(4, a?.n || 1) * .28; for (let t = 0; t < T; t += k.rnd(.035, .1)) { const f = k.rnd(230, 620), l = k.rnd(.05, .11); k.tone(f, t, l, { to: f * k.rnd(1.7, 2.6), v: k.rnd(.07, .17) }); } k.noise(0, T, 480, .13, { q: .9, swell: 1, w: 'lowpass' }); [T, T + .09].forEach((t, i) => k.tone(520 + i * 240, t, .08, { to: 1150 + i * 300, v: .12 })); },   // 뽀글뽀글
    tock: (k, n) => { const f = n <= 3 ? 1320 : 990; k.noise(0, .014, 3400, .4, { q: 2, p: 3 }); k.tone(f, 0, .09, { w: 'triangle', v: .22, cut: 4200 }); },   // 1초마다 똑. 3초부터 높아짐
    buzz: k => { k.tone(196, 0, .55, { w: 'sawtooth', v: .17, cut: 900 }); k.tone(147, 0, .55, { w: 'sawtooth', v: .15, cut: 800 }); },   // 시간 끝
    flap: k => K6(3).forEach(i => k.noise(i * .07, .06, 1200, .34, { to: 600, q: .8 })),
    dog: k => seq(k, [[523, 0, .09, .16], [698, .09, .16, .16]]),
    drum: k => { for (let t = 0, g = .06; t < 1.15; t += g) k.noise(t, .05, 230, .32 + t * .35, { w: 'lowpass', p: 3 }); k.noise(1.2, .5, 5200, .3, { w: 'highpass', p: 3 }); knock(k, 1.2, 1, .7); },   // 두구두구… 짠
    tada: k => { [523, 659, 784].forEach(f => k.tone(f, 0, .16, { w: 'triangle', v: .13, cut: 3200 })); [698, 880, 1047].forEach(f => k.tone(f, .17, .8, { w: 'triangle', v: .14, cut: 3600, hold: .3 })); },
    sneak: k => [[294, 0], [311, .15], [294, .3], [233, .45]].forEach(([f, a]) => k.tone(f, a, .17, { w: 'triangle', v: .17, cut: 1500 })),
    win: k => {
      seq(k, [[523, 0, .16, .2], [523, .14, .1, .16], [523, .24, .1, .16], [698, .36, .26, .22], [880, .6, .22, .22], [1047, .82, .9, .24]], { w: 'triangle', cut: 4200 }); [349, 440, 523].forEach(f => k.tone(f, .82, 1.2, { w: 'triangle', v: .1, cut: 2200, hold: .4 }));
      K6(9).forEach(i => k.tone([1047, 1319, 1568, 2093, 1760][i % 5], 1.05 + i * .085, .28, { v: .055 })); k.noise(.82, .8, 6500, .13, { w: 'highpass' });
    },
    over: k => seq(k, [[523, 0, .3, .15], [440, .22, .3, .15], [349, .44, .8, .16]], { w: 'triangle', cut: 2400 }),
  });
  function K6(n) { return Array.from({ length: n }, (_, i) => i); }
  /* 잔잔한 배경음악: 느린 화음 네 개와 가끔 떨어지는 물방울 같은 소리(새로 지은 것) */
  const bgm = { on: false, tm: 0, bus: null, n: 0 };
  function music(go) {
    const w = (() => { try { return parent !== window && location.hash.startsWith('#sim-') && parent.SND || null; } catch { return null; } })(); if (w) return location.hash === '#sim-0' ? w.music(go) : undefined;
    go = go && on(); if (go === bgm.on && (!go || ac)) return; bgm.on = go; clearTimeout(bgm.tm); if (!go) { if (bgm.bus) { bgm.bus.vol.gain.setTargetAtTime(0, ac.currentTime, .5); bgm.bus = null; } return; }
    const CH = [[147, 220, 294, 349], [131, 196, 262, 330], [117, 175, 233, 294], [110, 165, 220, 262]], PEN = [587, 659, 784, 880, 1047], step = () => {
      if (!bgm.on || !on()) { bgm.on = false; return; } wake(); if (!ac || ac.state !== 'running') { bgm.tm = setTimeout(step, 400); return; }
      const k = bgm.bus = kit(ac, ac.currentTime + .05, .5), c = CH[bgm.n++ % 4]; c.forEach((f, i) => k.tone(f, i * .05, 4.6, { v: .085, a: 1.1, hold: .45, cut: 900 })); [0, .24, 2, 2.24].forEach((t, i) => k.tone(58, t, .2, { to: 44, v: i % 2 ? .16 : .26 })); K6(3).forEach(i => Math.random() < .75 && k.tone(PEN[Math.floor(Math.random() * 5)], .5 + i * 1.2 + Math.random() * .4, 1.3, { v: .035, a: .02 })); bgm.tm = setTimeout(step, 4000);
    }; step();
  }
  return {
    def: m => Object.assign(map, m), music, play, on, kit, map, toggle: () => { BG.save('bg.sound', !on()); if (!on()) music(false); },
    btn: () => `<button type="button" class="txt fx-snd" data-snd>${on() ? '소리 끄기' : '소리 켜기'}</button>`,
    wire(el) { el.querySelectorAll('[data-snd]').forEach(b => b.onclick = () => { SND.toggle(); b.textContent = on() ? '소리 끄기' : '소리 켜기'; }); },
    paper: (n = 46) => matchMedia('(prefers-reduced-motion: reduce)').matches ? '' : `<div class="fx-paper" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i style="left:${(i * 37.7) % 100}%;--c:${['#ff4f7b', '#ffd23f', '#3ec9ff', '#7be05a', '#b77bff', '#fff'][i % 6]};--d:${(i * 13 % 17) / 12}s;--x:${(i * 29 % 40) - 20}vw;--r:${i % 2 ? 1 : -1}"></i>`).join('')}</div>`,
  };
})();
window.SND = SND;

/* ---------- 끝난 뒤의 축하 화면 ---------- 판은 그대로 두고 그 위에 겹쳐서 보여 줌. 먼저 축하, '결과 보기'를 누르면 순위 */
const FIN = (() => {
  let el = null, key = '', step = 0, late = 0; const hide = () => { clearTimeout(late); late = 0; el?.remove(); el = null; key = ''; step = 0; };
  /* f = { title, sub, rank: [[이름, 점수, 몇 번째]], bad: 아쉽게 끝남, pic: 그림, team: 색, more: 결과에 덧붙일 것 }, o = { host, again, lobby, leave, wait } */
  function show(k, f, o) {
    if (key === k && (el?.isConnected || late)) return; const fresh = key !== k; hide(); key = k; if (f.wait && fresh) { late = setTimeout(() => { late = 0; key = ''; show(k, { ...f, wait: 0 }, o); }, f.wait); return; } el = document.createElement('div'); el.id = 'fin'; document.body.append(el); draw(f, o); if (fresh) SND.play(f.bad ? 'over' : 'win', 0, 1500);
  }
  function draw(f, o) {
    const esc = BG.esc, btn = `<div class="fin-b">${o.host ? `<button class="btn go" data-f="again">다시 하기</button>${o.lobbyText ? `<button class="btn" data-f="lobby">${o.lobbyText}</button>` : ''}` : '<p>방장이 다시 시작하면 바로 이어져요.</p>'}<button class="btn sub" data-f="leave">나가기</button></div>`;
    el.className = `st${step} ${f.bad ? 'bad' : ''} ${f.team || ''}`;
    if (step === 0) el.innerHTML = `${f.bad ? '' : SND.paper(60)}<div class="fin-c" role="alertdialog" aria-label="게임 종료"><p class="fin-t">게임 종료</p>${f.pic || (f.bad ? '' : '<svg class="fin-cup" viewBox="0 0 100 100" aria-hidden="true"><path d="M26 20H8q0 26 22 30M74 20h18q0 26-22 30" fill="none" stroke="#e8a90c" stroke-width="7" stroke-linecap="round"/><path d="M24 10h52v24q0 30-26 32-26-2-26-32z" fill="#ffcf3f"/><path d="M34 16v18q0 14 8 22" fill="none" stroke="#fff3c0" stroke-width="6" stroke-linecap="round"/><path d="M45 64h10l3 16H42z" fill="#e8a90c"/><rect x="30" y="79" width="40" height="13" rx="4" fill="#8a5a2b"/></svg>')}<h2>${esc(f.title)}</h2>${f.sub ? `<p>${esc(f.sub)}</p>` : ''}<button class="btn go" data-f="res">결과 보기</button></div>`;
    else if (step === 1) { const R = f.rank || []; el.innerHTML = `<div class="fin-c res" role="dialog" aria-label="결과"><h2>${R.length ? '순위' : '결과'}</h2>${R.length ? `<ol>${R.map(([n, s, k]) => `<li class="r${k}"><b>${k}</b><span>${esc(n)}</span><em>${esc(s)}</em></li>`).join('')}</ol>` : `<p class="fin-big">${esc(f.title)}</p>`}${f.more || ''}${btn}<button class="txt" data-f="board">판 보기</button></div>`; }
    else el.innerHTML = '<button class="btn go" data-f="res">결과 보기</button>';
    el.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { const w = b.dataset.f; if (w === 'res') { step = 1; draw(f, o); } else if (w === 'board') { step = 2; draw(f, o); } else o[w]?.(); });
  }
  return { show, hide };
})();
/* 화면 가운데에 잠깐 겹치는 알림. ms가 지나면 사라지고, 그동안 컴퓨터는 기다림(BG.holdT) */
const FLASH = (html, cls = '', ms = 1600) => { if (SND.hush !== undefined) return; document.querySelector('.fx-flash')?.remove(); const e = document.createElement('div'); e.className = 'fx-flash ' + cls; e.setAttribute('role', 'status'); e.innerHTML = html; document.body.append(e); BG.holdT = Math.max(BG.holdT || 0, Date.now() + ms); setTimeout(() => { e.classList.add('bye'); setTimeout(() => e.remove(), 260); }, ms); return e; };
/* 두구두구… 공개: 여러 장면을 차례로 보여 줌. L = [{ h: 내용, s: 소리, ms, c: 꾸밈 }]. 누르면 다음 장면으로 */
const REVEAL = L => { if (SND.hush !== undefined) return; let e = null, t = 0, k = -1; BG.holdT = Date.now() + K6sum(L); const next = () => { clearTimeout(t); if (++k >= L.length) { e?.classList.add('bye'); setTimeout(() => e?.remove(), 260); BG.holdT = 0; return; } const x = L[k]; e?.remove(); e = document.createElement('div'); e.className = 'fx-flash rv ' + (x.c || ''); e.setAttribute('role', 'status'); e.innerHTML = (x.p ? SND.paper(40) : '') + x.h; e.onclick = next; document.body.append(e); if (x.s) SND.play(x.s, 0, 100); t = setTimeout(next, x.ms); }; document.querySelectorAll('.fx-flash').forEach(x => x.remove()); next(); };
const K6sum = L => L.reduce((a, x) => a + x.ms, 0);
/* 점수로 순위 만들기: [[이름, 점수]] → [[이름, 글, 등수]] */
const RANK = (L, unit = '점') => { const S = [...L].sort((a, b) => b[1] - a[1]); return S.map(([n, s]) => [n, s + unit, S.findIndex(x => x[1] === s) + 1]); };
window.REVEAL = REVEAL; window.RANK = RANK; window.FIN = FIN; window.FLASH = FLASH;
