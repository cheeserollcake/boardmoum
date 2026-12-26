/* 설명 보기: 실제 게임을 컴퓨터끼리 한 판 진행시켜, 고른 장면을 진짜 화면으로 보여 주면서 자막·손가락·목소리로 설명함
   HOWTO.open(게임)  지금 화면 위에 겹쳐 엶(같은 페이지를 #how로 한 번 더 엶)
   HOWTO.run(게임, 도구)  #how로 열린 쪽에서 재생
   게임마다의 자료는 '게임/how.js'의 HOW = { n, cfg, goal, S: [장면], end }
   장면 = { a: 행동 이름, st: 단계, c: (a, G, i) => 조건, t: 누르기 전 말, u: 누른 뒤 말, h: 강조할 곳, p: a => [누를 곳], v: 보는 사람, w: (G) => 행동 없이 보여 줄 때의 조건 } */
const HOWTO = (() => {
  const has = () => typeof HOW !== 'undefined' && !!HOW.S;
  const HAND = '<svg id="hw-hand" viewBox="0 0 60 74" aria-hidden="true"><path d="M22 40V11a6 6 0 0 1 12 0v20l17 5q6 2 5 9l-4 17q-2 8-10 8H28q-6 0-10-5L6 47q-3-5 1-8 4-2 8 1z" fill="#fff" stroke="#24324a" stroke-width="3.500" stroke-linejoin="round"/></svg>';
  function open(game) {
    document.getElementById('how')?.remove(); const d = document.createElement('div'), PAGE = game.panel || location.href.split('#')[0]; d.id = 'how'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', game.title + ' 설명');
    d.innerHTML = `<iframe title="${BG.esc(game.title)} 설명" src="${BG.esc(PAGE)}#how" allow="autoplay"></iframe>`; document.body.append(d);
    const on = e => { if (e.source === d.firstChild.contentWindow && e.data?.how === 'close') { removeEventListener('message', on); d.remove(); } }; addEventListener('message', on);
  }

  /* ---------- 장면 모으기 ---------- 씨앗이 정해진 난수로 진행해서 언제 봐도 같은 판이 나옴 */
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const NAMES = ['민준', '서연', '도윤', '지우', '하준', '수아', '예린', '시우', '채원', '건우'], cp = x => JSON.parse(JSON.stringify(x));
  function play(game, seed, any) {
    HOWLIB = game.lib; const brain = window.BOT?.[game.key], n = Math.min(game.max, Math.max(game.min, HOW.n || 4)), P = NAMES.slice(0, n).map((name, i) => ({ id: 'com' + i, name, lv: 5 })), cfg = { ...Object.fromEntries((game.options || []).map(o => [o.key, o.def])), ...HOW.cfg }, R = Math.random, now = Date.now; let off = 0, out = [];
    Math.random = rng(seed); Date.now = () => now() + off;
    try {
      P.forEach(p => Object.assign(p, B.roll(5, P))); const G = game.start(P.map(p => ({ ...p })), cfg); HOW.set?.(G); const M = P.map(() => ({})), t0 = now(); let k = 0; const start = cp(G);
      const L = HOW.S, take = (g, x) => { out[k] = { ...x, g }; k++; while (k < L.length && L[k].w && !L[k].a && L[k].w(G)) { out[k] = { g: cp(G) }; k++; } };
      while (k < L.length && !L[k].a && L[k].w(G)) { out[k] = { g: cp(G) }; k++; }
      for (let q = 0; q < 6000 && k < L.length && now() - t0 < 2600; q++) {
        while (k < L.length && !L[k].a && L[k].w(G)) { out[k] = { g: cp(G) }; k++; } if (k >= L.length || G.stage === 'over') break;
        const pend = game.pending(G), s = L[k];
        if (['result', 'end'].includes(G.stage) && !pend.length) { const g = cp(G), x = G.n !== undefined ? { do: 'next', n: G.n } : { do: 'next', k: G.round ?? G.b ?? G.turn }; if (game.act(G, P[0].id, x) !== true) break; if (s.a === 'next' && (!s.st || s.st === g.stage)) take(g, { a: x, i: 0, af: cp(G) }); continue; }
        if (G.stage === 'fly' || G.stage === 'show' && game.key === 'mahe') { game.act(G, P[0].id, { do: 'land', n: G.n }); continue; }
        if (brain.see) P.forEach((p, i) => { B.as(p, p.id); brain.see(G, i, M[i]); });
        const live = brain.live?.(G), who = live ? P.map(p => p.id) : pend; let did = false;
        for (const id of who) {
          const i = P.findIndex(p => p.id === id); B.as(P[i], id); let a; try { a = brain.act(G, i, M[i], { id, g: game, ids: P.map(p => p.id) }); } catch { } if (a === null) continue; if (a && HOW.fix) { const f = HOW.fix(a, G, i); if (f === null) continue; a = f || a; }
          const g = a && a.do === s.a && (any || s.v === 'any' || i === (s.v || 0)) && (!s.st || s.st === G.stage) && (!s.c || s.c(a, G, i)) ? cp(G) : null, ok = a ? game.act(G, id, a) : 0;
          if (ok !== true) { if (!live) game.skip(G, id); } else if (g) take(g, { a, i, af: cp(G) }); did = true; break;
        }
        if (!did) { off += 600; if (G.until && G.until < Date.now()) { game.timeout?.(G); G.until = 0; } }
      }
      for (let q = 0; q < 6000 && G.stage !== 'over' && now() - t0 < 3200; q++) { const pend = game.pending(G); if (['result', 'end'].includes(G.stage) && !pend.length) { if (game.act(G, P[0].id, G.n !== undefined ? { do: 'next', n: G.n } : { do: 'next', k: G.round ?? G.b ?? G.turn }) !== true) break; continue; } if (G.stage === 'fly' || G.stage === 'show' && game.key === 'mahe') { game.act(G, P[0].id, { do: 'land', n: G.n }); continue; } let did = false; for (const id of brain.live?.(G) ? P.map(p => p.id) : pend) { const i = P.findIndex(p => p.id === id); B.as(P[i], id); let a; try { a = brain.act(G, i, M[i], { id, g: game, ids: P.map(p => p.id) }); } catch { } if (a === null) continue; if (a && HOW.fix) { const f = HOW.fix(a, G, i); if (f === null) continue; a = f || a; } if (!a || game.act(G, id, a) !== true) game.skip(G, id); did = true; break; } if (!did) { off += 600; if (G.until && G.until < Date.now()) { game.timeout?.(G); G.until = 0; } } }
      return { start, out, n: k, over: G.stage === 'over' ? cp(G) : null, P };
    } finally { Math.random = R; Date.now = now; }
  }
  /* 이야기에 맞춰 따로 만든 판. own: [설정, 판을 고치는 함수] 또는 'prev'(앞 장면이 끝난 판에서 이어 감) */
  function made(game, s) { const R = Math.random; Math.random = rng(s.seed || 5); try { const n = s.n || Math.min(game.max, Math.max(game.min, HOW.n || 4)), P = NAMES.slice(0, n).map((name, i) => ({ id: 'com' + i, name, lv: 5 })), G = game.start(P, { ...Object.fromEntries((game.options || []).map(o => [o.key, o.def])), ...HOW.cfg, ...s.own[0] }); s.own[1]?.(G); return G; } finally { Math.random = R; } }
  /* 장면 안의 한 걸음. 난수를 정해 두어 언제 봐도 같음. rnd: [[나올 값, 가짓수], …] 주사위처럼 정해진 값이 나오게 함. next: 다음 라운드로 */
  function apply(game, g, q, sd) {
    const R = Math.random, F = rng(sd), L = [...(q.rnd || [])]; Math.random = () => { const x = L.shift(); return x ? (x[0] + .5) / x[1] : F(); };
    try { if (q.set) { q.set(g); return [null, true]; } let [i, a] = q.next ? [0, { do: 'next', n: g.n, k: g.round ?? g.b ?? g.turn }] : q.act || q.do; if (typeof a === 'function') a = a(g); return [a, game.act(g, g.players[i].id, a), i]; } finally { Math.random = R; }
  }
  function after(game, s, k) { const L = []; let g = cp(s.g); (s.p?.(s.a, s.g, s.i) || []).forEach((q, z) => { if (!q.set && !q.act && !q.do && !q.next) return; apply(game, g, q, k * 97 + z); L.push(cp(g)); }); return L; }
  function record(game) { let best = null; const t = Date.now(); for (let s = 0; s < 14 && Date.now() - t < 5000; s++) { let r; try { r = play(game, (HOW.seed || 7) + s * 13, s > 5); } catch (e) { console.error('how', e); continue; } if (!best || r.n + (r.over ? .5 : 0) > best.n + (best.over ? .5 : 0)) best = r; if (r.n >= HOW.S.length && r.over) break; } return best; }

  /* ---------- 재생 ---------- */
  function run(game, tool) {
    document.body.classList.add('how'); SND.hush = true; const app = document.getElementById('app'), { esc } = BG, X = [];
    const cap = document.createElement('div'); cap.id = 'hw'; document.body.append(cap); let k = 0, on = false, tok = 0, voice = BG.load('bg.voice', true), mem = {}, sent = false, cur = null, R = null;
    const wait = ms => new Promise((ok, no) => { const my = tok, t0 = Date.now(); let left = ms, lt = Date.now(); const f = () => { if (my !== tok) return no('stop'); const nw = Date.now(); if (on) left -= nw - lt; lt = nw; left <= 0 ? ok() : setTimeout(f, 40); }; f(); });
    const close = () => { hush(); parent.postMessage({ how: 'close' }, '*'); };
    const AU = new Audio(), hush = () => { AU.onended = AU.onerror = null; AU.pause(); try { speechSynthesis.cancel(); } catch { } };
    { const v = document.createElement('script'); v.src = window.VOX || window.DEMO ? `voice/${game.key}.js` : 'voice.js' + (document.querySelector('script[src*="?v="]')?.src.match(/\?v=.*/)?.[0] || ''); document.head.append(v); }
    /* 말 속의 @{선택자}: 그 뒤의 말을 할 때 강조를 그곳으로 옮김. 조각마다 자막과 목소리가 따로 있음 */
    const segs = t => t.split(/(?=@\{)/).map(x => { const m = x.match(/^@\{([^}]*)\}/); return { h: m ? m[1] : null, t: (m ? x.slice(m[0].length) : x).trim() }; }).filter(s => s.t).reduce((L, s) => { const p = L.at(-1); if (p && !/[.!?…,]\*?$/.test(p.t)) { p.t += ' ' + s.t; p.h = s.h ?? p.h; } else L.push(s); return L; }, []);   // 말이 도막 나지 않게, 문장이나 쉼표에서만 나눔
    async function say(t) { for (const s of segs(t)) { if (s.h !== null) { const e = hl(s.h); if (e) fit(e, true); } await say1(s.t); } }
    function say1(t) {                                    // 자막을 띄우고, 다 읽을 때까지 기다림
      const e = document.getElementById('hw-t'); if (!e) return; hush(); e.innerHTML = esc(t).replace(/\*(.+?)\*/g, '<b>$1</b>'); e.style.fontSize = ''; for (let z = parseFloat(getComputedStyle(e).fontSize); e.scrollHeight > e.clientHeight + 2 && z > 12.5;) e.style.fontSize = (z -= .7) + 'px'; const plain = t.replace(/\*/g, ''), min = 1300 + plain.length * 88; const rec = window.VOICE?.[plain]; let done = !voice || !rec && !window.speechSynthesis;
      if (!done && rec) { AU.src = 'data:audio/mpeg;base64,' + rec; AU.onended = AU.onerror = () => done = true; if (on) AU.play().catch(() => done = true); return (async () => { await wait(220); while (!done) await wait(100); await wait(330); })(); }
      if (!done) { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(plain); u.lang = 'ko-KR'; u.rate = 1.08; const v = speechSynthesis.getVoices().find(v => v.lang.startsWith('ko')); if (v) u.voice = v; u.onend = u.onerror = () => done = true; speechSynthesis.speak(u); } catch { done = true; } }
      return (async () => { await wait(done ? min : Math.min(min, 1500)); if (!done) for (let q = 0; q < 60 && !done && q * 250 < min * 1.6; q++) await wait(250); await wait(350); })();
    }
    const view = (g, i) => { const id = g.players[i].id, p = g.stage === 'over' ? [] : game.pending(g); return { ...game.view(g, id), wait: p.map(x => g.players.find(y => y.id === x)?.name), mine: p.includes(id), ppl: g.players.map(x => x.name), mi: i }; };
    function draw(g, i, keep) {
      calm();      if (!keep) mem = {}; const V = view(g, i), api = { me: g.players[i].id, host: true, local: false, esc, send: () => { sent = true; }, pad: (b, key, o = {}) => { const p = tool.pad(b, key, o); p.ink.length = 0; pen = { ...p, o, cv: b.querySelector('canvas') }; paintInk(pen.cv, o.base || []); return p; }, show: tool.show, padInk: () => [], toast() { }, redraw: () => draw(g, i, true), mem }; cur = { g, i };
      app.dataset.mk = 'how' + i; if (keep && app.querySelector('.g')) MOTION.before(app, V.me ?? i); app.innerHTML = `<div class="g hw-g">${ring(game.key, V, game.html(V, api))}</div>`; try { game.wire?.(app, V, api); } catch (e) { console.error('how', e); } if (V.score) { const s = V.score, f = document.getElementById('score'); f.hidden = true; } level(); fit(); if (keep) MOTION.after(app, { key: 'how' + i, me: V.me ?? i, game: game.key, ev: null });
    }
    let pen = null; const PEN = document.createElement('div'); PEN.innerHTML = '<svg id="hw-pen" viewBox="0 0 90 90" aria-hidden="true"><path d="M3 87l6-20 14 14z" fill="#f3d3a4" stroke="#24324a" stroke-width="3" stroke-linejoin="round"/><path d="M3 87l2.500-8 5.500 5.500z" fill="#24324a"/><path d="M9 67L62 14l14 14-53 53z" fill="#ffb52e" stroke="#24324a" stroke-width="3" stroke-linejoin="round"/><path d="M62 14l7-7q4-3 8 1l5 5q4 4 1 8l-7 7z" fill="#ff7b8a" stroke="#24324a" stroke-width="3" stroke-linejoin="round"/><path d="M16 74L69 21" stroke="#fff" stroke-width="3" opacity=".5"/></svg>'; document.body.append(PEN.firstChild); const PN = document.getElementById('hw-pen');
    const tick = () => new Promise((ok, no) => { const my = tok, t = performance.now(); requestAnimationFrame(() => my !== tok ? no('stop') : ok(on ? Math.min(60, performance.now() - t) : 0)); });
    /* 연필로 획을 차례차례 그림. 판에 실제로 그린 것으로 남아서 다음 버튼이 그대로 눌림 */
    async function sketch(ink) {
      const p = pen; if (!p?.cv) return; ink = ink.map(s => ({ ...s, c: s.c || p.o.color })); const L = ink.map(s => { let d = 0; for (let i = 2; i < s.p.length; i += 2) d += Math.hypot(s.p[i] - s.p[i - 2], s.p[i + 1] - s.p[i - 1]); return d + 40; }), all = L.reduce((a, b) => a + b, 0), T = Math.max(1800, Math.min(5200, all / 1.1)); let z = 0; p.ink.length = 0; fit(p.cv);
      while (z < all) { z = Math.min(all, z + all * await tick() / T); let r = z, k = 0; while (k < L.length - 1 && r > L[k]) r -= L[k++]; const s = ink[k], m = Math.max(2, Math.ceil(s.p.length / 2 * Math.min(1, r / L[k])) * 2); p.ink.splice(0, p.ink.length, ...ink.slice(0, k), { ...s, p: s.p.slice(0, m) }); paintInk(p.cv, [...(p.o.base || []), ...p.ink]); const q = p.cv.getBoundingClientRect(); PN.style.left = q.left + s.p[m - 2] / 1000 * q.width + 'px'; PN.style.top = q.top + s.p[m - 1] / 750 * q.height + 'px'; PN.classList.add('on'); }
      PN.classList.remove('on'); p.o.change?.(p.ink); await wait(350);
    }
    /* 손가락으로 바늘을 돌림 */
    async function dial(g, i, el, to) { const from = 50; for (let z = 0; z < 1;) { z = Math.min(1, z + await tick() / 1900); const v = from + (to - from) * (z < .5 ? 2 * z * z : 1 - 2 * (1 - z) ** 2); mem.v = Math.round(v); draw(g, i, true); const r = app.querySelector(el)?.getBoundingClientRect(); if (r) { const a = Math.PI * v / 100; HD.style.transition = 'none'; HD.style.left = r.left + r.width / 2 - Math.cos(a) * r.width * .3 + 'px'; HD.style.top = r.top + r.width / 2 - Math.sin(a) * r.width * .3 + 'px'; HD.className.baseVal = 'on dn'; } } HD.style.transition = ''; await wait(350); }
    /* 말풍선: 소리 내어 말하는 모습 */
    const bub = (t, q) => { if (!t) return document.querySelectorAll('.hw-bub').forEach(e => e.remove()); const n = document.querySelectorAll('.hw-bub').length, e = document.createElement('div'), r = (app.querySelector(q) || app).getBoundingClientRect(); e.className = 'hw-bub'; e.textContent = t; e.style.left = r.left + r.width * (.2 + n * .3) + 'px'; e.style.top = r.top - 8 + 'px'; document.body.append(e); };
    /* 물건(el)을 옆 사람에게 넘기고, 받은 사람의 화면으로 바꿈 */
    const who = t => { let e = document.getElementById('hw-who'); if (!t) return e?.remove(); if (!e) { e = document.createElement('div'); e.id = 'hw-who'; document.body.append(e); } e.innerHTML = t; };
    async function pass(el, x, from) {
      const nm = i => `<b>${esc(x.g.players[i].name)}</b>`, go = (a, b) => app.querySelector(el)?.animate([{ transform: a }, { transform: b }], { duration: 800, easing: 'ease-in-out', fill: 'both' }); fit(app.querySelector(el)); who(`${nm(from)} → ${nm(x.i)}`); SND.hush = false; SND.play('draw', 0, 10); SND.hush = true;
      go('none', 'translateX(130%) rotate(5deg)'); await wait(850); draw(x.g, x.i); fit(app.querySelector(el)); go('translateX(-130%) rotate(-5deg)', 'none'); await wait(850); who(`${nm(x.i)} 님의 화면`);
    }
    /* 화면을 자막 위 자리에 맞추고, 봐야 할 곳이 보이게 옮김 */
    let look = null, SC = 0, UT = 0, TB = 0; for (const e of ['wheel', 'touchmove']) app.addEventListener(e, () => UT = Date.now(), { passive: true }); const need = () => { const g = app.firstElementChild; g.style.transform = 'none'; g.style.marginBottom = 0; const W = app.clientWidth, H = app.clientHeight; return Math.max(Math.min(1, H / (g.scrollHeight + 8), W / Math.max(g.scrollWidth, g.offsetWidth)), innerWidth < 700 ? .7 : .6); };
    const states = s => [s.g, s.af, ...(s.mid || [])].filter(Boolean), measure = () => { SC = 1; TB = 0; let m = 1; for (const s of X) for (const g of states(s)) { if (g.stage === 'over') continue; draw(g, s.i || 0); app.firstElementChild.style.transform = 'none'; TB = Math.max(TB, (app.querySelector('.tb') || app.querySelector('.g').firstElementChild)?.offsetHeight || 0); } for (const s of X) for (const g of states(s)) { if (g.stage === 'over' && !app.querySelector('.tb')) continue; draw(g, s.i || 0); m = Math.min(m, need()); } SC = m; };
    /* 판의 크기를 모든 장면에서 똑같이: 모자란 높이는 가운데가 채움 */
    const level = () => { const t = app.querySelector('.tb'), c = t?.querySelector('.tb-c'), o = !t && app.querySelector('.g').firstElementChild; if (!TB) return; if (o) { o.style.minHeight = TB + 'px'; o.style.alignContent = 'start'; return; } if (!c) return; c.style.minHeight = ''; const T = Math.min(TB, (app.clientHeight - 20) / SC), d = T - t.offsetHeight; if (d > 1) { const b = c.offsetHeight; c.style.minHeight = b + d + 'px'; const e = t.offsetHeight - T; if (e > 1) c.style.minHeight = Math.max(b, b + d - e) + 'px'; } };
    function fit(el, soft) {
      if (el !== undefined) look = el; const g = app.firstElementChild; if (!g) return; const y = app.scrollTop, W = app.clientWidth, H = app.clientHeight; g.style.transform = 'none'; g.style.marginBottom = 0; const w = Math.max(g.scrollWidth, g.offsetWidth), h = g.scrollHeight, s = SC || need();
      g.style.transform = `translateX(${(W - w * s) / 2}px) scale(${s})`; g.style.marginBottom = h * (s - 1) + 'px'; app.scrollTop = y;
      const e = look?.isConnected ? look : null; if (!e || app.scrollHeight <= H + 3 || Date.now() - UT < 2500 && soft) return; const a = e.getBoundingClientRect(), b = app.getBoundingClientRect(), up = a.top - b.top - 60, dn = a.bottom - b.bottom + 16, z = up < 0 ? up : dn > 0 ? Math.min(dn, up) : 0; if (Math.abs(z) > 3) app.scrollTo({ top: y + z, behavior: soft ? 'smooth' : 'auto' });
    }
    /* 집중 표시: 노란 빛살이 깜빡이고, 작은 것은 화살표가 가리키며 커졌다 작아짐 */
    const FX = document.createElement('div'); FX.id = 'hw-fx'; document.body.append(FX); let FT = 0, FA = [];
    const RAY = '<svg class="ry" viewBox="0 0 120 100" aria-hidden="true">' + [[-78, 34], [-48, 46], [-14, 56], [20, 50], [52, 36]].map(([a, l]) => `<path transform="translate(60 98) rotate(${a}) translate(0 -34)" d="M-3 0Q-9 ${-l * .7} 0 ${-l}Q9 ${-l * .7} 3 0Z"/>`).join('') + '</svg>', ARW = '<svg class="aw" viewBox="0 0 60 70" aria-hidden="true"><path d="M20 4h20v30h15L30 66 5 34h15z"/></svg>';
    function calm() { clearInterval(FT); FX.innerHTML = ''; FA.forEach(a => a.cancel()); FA = []; }
    function focus(L) {
      calm(); L = L.filter(e => e?.isConnected).slice(0, 3); if (!L.length) return; const W = app.clientWidth * app.clientHeight, D = L.map(e => { const r = e.getBoundingClientRect(), tiny = r.height < 74 && r.width < 190, d = document.createElement('div'); d.className = 'fc' + (tiny ? ' tiny' : ''); d.innerHTML = RAY + (tiny ? ARW : ''); FX.append(d); if (r.width * r.height < W * .14 && !e.matches('span:has(input),input') && e.animate) FA.push(e.animate([{ transform: 'scale(1)' }, { transform: `scale(${tiny ? 1.16 : 1.05})` }, { transform: 'scale(1)' }], { duration: 1000, iterations: Infinity, composite: 'add', easing: 'ease-in-out' })); return [e, d]; });
      const set = () => D.forEach(([e, d]) => { if (!e.isConnected) return d.remove(); const r = e.getBoundingClientRect(), B = app.getBoundingClientRect(), x = Math.max(B.left + 34, Math.min(B.right - 34, r.left + r.width / 2)), up = r.top - B.top > (d.classList.contains('tiny') ? 74 : 40), y = Math.min(up ? r.top : r.bottom, B.bottom - 4); d.style.left = (r.width > 260 ? Math.min(B.right - 60, r.right - 30) : x) + 'px'; d.style.top = Math.max(B.top + (up ? 0 : 0), y) + 'px'; d.classList.toggle('dn', !up); }); set(); FT = setInterval(set, 90);
    }
    const hl = q => { calm(); app.querySelectorAll('.hw-hl').forEach(e => e.classList.remove('hw-hl')); if (!q) return null; let L = []; try { L = [...app.querySelectorAll(q)]; } catch { } L = L.filter(e => e.getClientRects().length); if (!L.length) (window.HOWBAD ||= []).push(k + ' 없음 ' + q); L.forEach(e => e.classList.add('hw-hl')); focus(L); return L[0] || null; };
    /* 강조할 곳을 따로 적지 않은 장면은 처음 누를 곳을 가리킴 */
    const aim = s => { try { const P = s.p?.(s.a, s.g, s.i), q = P?.find(q => typeof q === 'string' || Array.isArray(q)); return q ? app.querySelector(Array.isArray(q) ? q[0] : q) : P ? null : nextTap(s.a, new Set(), s.m?.(s.a, s.g, s.i))?.el; } catch { return null; } };
    const hand = document.createElement('div'); hand.innerHTML = HAND; document.body.append(hand.firstChild); const HD = document.getElementById('hw-hand'), away = () => HD.className.baseVal = '';
    async function tap(el) { UT = 0; fit(el, true); await wait(420); for (let q = 0, y = -1; q < 12 && y !== app.scrollTop; q++) { y = app.scrollTop; await wait(60); } const r = el.getBoundingClientRect(); HD.style.left = r.left + r.width / 2 + 'px'; HD.style.top = r.top + Math.min(r.height * .6, r.height - 6) + 'px'; HD.className.baseVal = 'on'; await wait(620); HD.className.baseVal = 'on dn'; SND.hush = false; SND.play('click', 0, 10); SND.hush = true; await wait(170); try { el.click(); } catch (e) { console.error('how', e); } HD.className.baseVal = 'on'; await wait(260); }
    async function type(el, t) { el.classList.add('hw-hl'); fit(el); for (let q = 1; q <= t.length; q++) { el.value = t.slice(0, q); el.dispatchEvent(new Event('input', { bubbles: true })); await wait(90); } await wait(220); el.classList.remove('hw-hl'); }
    /* 행동 a를 하려면 다음에 무엇을 눌러야 하는지 화면에서 찾음 */
    function nextTap(a0, seen, m) {
      const a = { ...a0, ...m }, J = x => { try { return JSON.parse(x); } catch { return null; } }, S = JSON.stringify, full = o => { const r = { ...o }; for (const z in r) if (typeof r[z] === 'string' && r[z][0] === '$') r[z] = mem[r[z].slice(1)] ?? ''; return r; }, same = (x, y) => S(x) === S(y) || typeof x !== 'object' && typeof y !== 'object' && !isNaN(+x) && x !== '' && y !== '' && +x === +y, eq = o => Object.keys(o).every(z => same(o[z], a[z]) || !o[z] && (!(z in a0) || o[z] == null && z !== 'k' && z !== 'p' && z !== 'x' && z !== 'v')), ok = e => e && !e.disabled && e.getClientRects().length, all = q => [...app.querySelectorAll(q)].filter(ok);
      const inp = all('[data-in]').find(e => typeof a[e.dataset.in] === 'string' && e.value !== a[e.dataset.in]); if (inp) return { el: inp, t: a[inp.dataset.in] };
      const hit = all('[data-a]').find(e => { const o = J(e.dataset.a); return o && eq(full(o)); }); if (hit) return { el: hit };
      const cnt = L => (L || []).filter(v => v != null).length;
      for (const e of all('[data-t]')) { const [z, v] = J(e.dataset.t) || [], L = mem[z] || [], A = Object.values(a0).filter(Array.isArray); if (!L.includes(v) && (Array.isArray(a[z]) ? a[z].includes(v) : A.length === 1 && A[0].includes(v))) return { el: e }; }
      for (const e of all('[data-s]')) {
        const o = J(e.dataset.s), key = e.dataset.s; if (!o) continue; const K0 = Object.keys(o).filter(z => o[z] != null && o[z] !== '' && a[z] != null); if (!K0.length) continue;
        const good = z => { const t = a[z], v = o[z], c = mem[z]; if (Array.isArray(v)) return Array.isArray(t) && cnt(v) === cnt(c) + 1 && (v.length === t.length ? v.every((q, r) => q == null || S(q) === S(t[r])) : v.every((q, r) => S(q) === S(t[r]))); if (typeof t === 'number' && typeof v === 'string') return String(t).startsWith(v) && v.length === String(c ?? '').length + 1; return same(v, t); };
        if (K0.every(good)) { if (K0.some(z => !same(mem[z], o[z])) && !seen.has(key)) { seen.add(key); return { el: e }; } }
        else if ((K0.length > 1 || o.n > (mem.n || 0)) && typeof o.n === 'number' && K0.filter(z => z !== 'n').every(good) && o.n <= a.n && !seen.has(key)) { seen.add(key); return { el: e }; }   // 한 장씩 늘려 고르는 것
      }
      for (const e of all('[data-s]')) { const o = J(e.dataset.s); if (o?.f && typeof a[o.f] === 'number' && mem.f !== o.f && String(mem[o.f] ?? '') !== String(a[o.f])) return { el: e }; }
      const f = all('[data-f]').find(e => { const o = J(e.dataset.f); return o && eq(full(o)) && ok(e.querySelector('.go') || e.querySelector('button')); }); if (f) return { el: f.querySelector('.go') || f.querySelector('button') };
      return null;
    }
    /* 지금 판에서 한 걸음 나아감. set: 판을 바꿈, act: [사람, 행동] 바로 함, do: [사람, 행동] 화면을 눌러서 함 */
    async function step(q, sd) {
      const g = cp(cur.g), i = (q.act || q.do || [cur.i])[0]; let a = q.do?.[1]; if (typeof a === 'function') a = a(g); if (q.do) { if (cur.i !== i) { draw(cur.g, i); await wait(500); } const seen = new Set(); sent = false; for (let z = 0; z < 16 && !sent; z++) { const n = nextTap(a, seen, q.m); if (!n) break; n.t !== undefined ? await type(n.el, n.t) : await tap(n.el); } if (!sent) (window.HOWBAD ||= []).push(k + ' 못 누름 ' + JSON.stringify(a)); away(); }
      const st = g.stage, R = apply(game, g, q, sd); a = R[0]; if (R[1] !== true) (window.HOWBAD ||= []).push(k + ' 못 함 ' + JSON.stringify(a) + R[1]);
      const v = q.v ?? cur.i; hl(''); SND.hush = false; MOTION.before(app, cur.i); draw(g, v); const p = a && window.soundOf?.(game.key, a, g, i, st); if (p) playSound(p); setTimeout(() => SND.hush = true, 900); fit(app.querySelector(q.h || '.tb-c') || null); const V = view(g, v), took = MOTION.after(app, { key: 'how' + v, me: V.me ?? v, game: game.key, ev: a ? { n: 1, i, a: a.do } : null, snd: p?.[0], turn: V.t, to: V.to, own: V.own }); if (q.h) hl(q.h); await wait((q.ms ?? 600) + took);
    }
    async function act(s, x) {
      sent = false; const seen = new Set(), P = s.p ? s.p(x.a, x.g, x.i) : null;
      if (P) { for (const q of P) { if (q.say) { hl(q.h || ''); fit(app.querySelector('.hw-hl') || undefined, true); away(); await say(q.say); hl(''); continue; }
        if (typeof q === 'function') { await q({ app, mem, wait, bub, hl, away, snd: (n, a) => { SND.hush = false; SND.play(n, a, 10); SND.hush = true; }, redraw: () => draw(cur.g, cur.i, true) }); continue; }
        if (q.look != null) { draw(cur.g, q.look); await wait(q.ms || 500); continue; }                          // 다른 사람의 화면으로
        if (q.set || q.act || q.do || q.next) { await step(q, X.indexOf(s) * 97 + P.indexOf(q)); continue; } if (q.ink) { await sketch(q.ink); continue; } if (q.bub) { bub(q.bub, q.on); SND.hush = false; SND.play('pop', 0, 10); SND.hush = true; await wait(q.ms || 900); continue; } if (q.dial != null) { await dial(x.g, x.i, q.on, q.dial); continue; } { const z = typeof q === 'string' && app.querySelector(q); for (let n = 0; z && n < 60 && app.querySelector(q)?.disabled; n++) await wait(100); } if (Array.isArray(q)) { const e = app.querySelector(q[0]); if (e) await type(e, q[1]); continue; } const e = [...app.querySelectorAll(q)].find(e => e.getClientRects().length); if (e) await tap(e); } }
      else for (let q = 0; q < 14 && !sent; q++) { const z = nextTap(x.a, seen, s.m?.(x.a, x.g, x.i)); if (!z) break; z.t !== undefined ? await type(z.el, z.t) : await tap(z.el); }
    }
    const panel = () => {
      cap.innerHTML = `<div class="hw-p">${X.map((_, i) => `<i class="${i < k ? 'd' : i === k ? 'n' : ''}"></i>`).join('')}</div><p id="hw-t" aria-live="polite"></p><div class="hw-b"><button data-h="v" aria-pressed="${voice}">${voice ? '목소리 켬' : '목소리 끔'}</button><button data-h="b" ${k ? '' : 'disabled'}>◀ 이전</button><button data-h="p" class="go">${on ? '잠깐 멈춤' : '▶ 계속'}</button><button data-h="n">다음 ▶</button><button data-h="x">닫기</button></div>`;
      cap.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { const w = b.dataset.h; if (w === 'x') close(); if (w === 'v') { voice = !voice; BG.save('bg.voice', voice); if (!voice) { AU.pause(); AU.onended?.(); speechSynthesis?.cancel(); } b.setAttribute('aria-pressed', voice); b.textContent = voice ? '목소리 켬' : '목소리 끔'; } if (w === 'p') { on = !on; if (AU.onended) on ? AU.play().catch(() => { }) : AU.pause(); try { on ? speechSynthesis.resume() : speechSynthesis.pause(); } catch { } b.textContent = on ? '잠깐 멈춤' : '▶ 계속'; } if (w === 'b') go(k - 1); if (w === 'n') go(k + 1); });
    };
    const cover = end => { tok++; away(); who(''); bub(); hush(); let c = document.getElementById('hw-c'); c?.remove(); c = document.createElement('div'); c.id = 'hw-c'; c.innerHTML = `<div class="surf"><h2>${esc(game.title)}</h2><p>${end ? '이제 직접 해 보세요!' : `실제로 하는 모습을 보면서 배워요. ${X.length}장면이에요.`}</p><button class="btn go wide" data-c="go">${end ? '처음부터 다시 보기' : '▶ 설명 보기'}</button>${end ? '' : `<button class="btn wide" data-c="v" aria-pressed="${voice}">${voice ? 'AI 목소리로 읽어 줘요' : '목소리 없이 자막만'}</button>`}<button class="btn sub wide" data-c="x">닫기</button></div>`; document.body.append(c); c.querySelector('[data-c="go"]').onclick = () => { c.remove(); on = true; go(0); }; c.querySelector('[data-c="x"]').onclick = close; const v = c.querySelector('[data-c="v"]'); if (v) v.onclick = () => { voice = !voice; BG.save('bg.voice', voice); v.textContent = voice ? 'AI 목소리로 읽어 줘요' : '목소리 없이 자막만'; }; };
    async function go(j) {
      hush(); if (j < 0) j = 0; if (j >= X.length) return cover(true); tok++; k = j; on = true; panel(); away(); PN.classList.remove('on'); who(''); const s = X[j], my = tok;
      try {
        if (s.show) { await s.show(); fit(null); hl(s.h); await say(s.t); hl(''); for (const q of s.p || []) { if (Array.isArray(q)) { const e = app.querySelector(q[0]); if (e) await type(e, q[1]); continue; } const e = [...app.querySelectorAll(q)].find(e => e.getClientRects().length); if (e) await tap(e); } away(); s.after?.(); fit(null); if (s.u) { await wait(500); await say(s.u); } else await wait(700); if (my === tok) go(j + 1); return; }
        draw(s.g, s.i || 0); bub();
        if (s.pass) {                                    // 말하면서 바로 움직이고, 끝나면 옆 사람에게 넘김
          who(`<b>${esc(s.g.players[s.i].name)}</b> 님의 화면`); fit(app.querySelector(s.pass)); await Promise.all([say(s.t), (async () => { await wait(900); await act(s, s); })()]); away(); const x = X[j + 1];
          if (x?.a) await Promise.all([s.u ? say(s.u) : 0, pass(s.pass, x, s.i)]); else if (s.u) await say(s.u); await wait(500); if (my === tok) go(j + 1); return;
        }
        let e = hl(s.h); if (!e && s.h1) e = hl(s.h1); if (!e && s.a && (e = aim(s))) { e.classList.add('hw-hl'); focus([e]); } fit(e || app.querySelector('.tb-c,.tb-a') || null); if (s.t) await say(s.t); if (s.a) { hl(''); await act(s, s); away(); bub(); SND.hush = false; MOTION.before(app, s.i); draw(s.af, s.i); const q = window.soundOf?.(game.key, s.a, s.af, s.i, s.g.stage); if (q) playSound(q); setTimeout(() => SND.hush = true, 900); { const hu = hl(s.hu || '') || app.querySelector('.tb-c') || null; hl(''); app.firstElementChild.style.transition = 'none'; fit(hu); app.offsetWidth; const V = view(s.af, s.i), took = MOTION.after(app, { key: 'how' + s.i, me: V.me ?? s.i, game: game.key, ev: { n: 1, i: s.i, a: s.a.do }, snd: q?.[0], turn: V.t, to: V.to, own: V.own }); app.firstElementChild.style.transition = ''; await wait(700 + took); hl(s.hu || ''); } if (s.u) await say(s.u); else await wait(900); } else if (s.p) { hl(''); await act(s, s); away(); await wait(500); bub(); if (s.u) await say(s.u); }
        if (my === tok) go(j + 1);
      } catch (e) { if (e !== 'stop') { console.error('how', e); if (my === tok) setTimeout(() => my === tok && go(j + 1), 1500); } }
    }
    let RT = 0; addEventListener('resize', () => { clearTimeout(RT); RT = setTimeout(() => { if (!X.some(s => s.g)) return fit(); const c = cur, m = { ...mem }; measure(); if (c) { draw(c.g, c.i); Object.assign(mem, m); draw(c.g, c.i, true); } }, 250); }); parent.postMessage({ how: 'ready' }, '*'); app.innerHTML = '<div class="g"><h2>설명을 준비하고 있어요…</h2></div>';
    if (tool.film) { X.push(...tool.film); panel(); X[0].show(); window.HOWX = { X, go }; return cover(false); }
    setTimeout(() => {
      const ALL = HOW.S; HOW.S = ALL.filter(s => !s.own); R = record(game); if (!R) return close(); X.push({ g: R.start, i: 0, t: HOW.goal, h: HOW.h }); let ri = 0; ALL.forEach(s => { if (s.own) { let g; try { const l = X.at(-1); g = s.own === 'prev' ? cp(l.mid?.at(-1) || l.af || l.g) : made(game, s); if (s.mod) s.mod(g); } catch (e) { console.error('how', e); return; } const y = { ...s, a: null, g, i: typeof s.v === 'number' ? s.v : typeof s.v === 'function' ? s.v(g) : s.own === 'prev' ? X.at(-1).i : 0 }; y.mid = after(game, y, X.length); X.push(y); return; } const x = R.out[ri++]; if (x && s.mod) { x.g = cp(x.g); s.mod(x.g); if (x.af) { x.af = cp(x.af); s.mod(x.af); } } if (x) X.push({ ...s, ...x, i: x.i ?? (typeof s.v === 'number' ? s.v : typeof s.v === 'function' ? s.v(x.g) : 0), t: s.t, a: x.a, p: s.p }); });
      X.push({ g: !HOW.last && R.over || X.at(-1).mid?.at(-1) || X.at(-1).af || X.at(-1).g, i: 0, t: HOW.end, h: HOW.eh }); window.HOWX = { X, R, go, async probe(x) { on = true; tok++; k = X.indexOf(x); draw(x.g, x.i); if (x.t) for (const q of segs(x.t)) if (q.h) hl(q.h); if (!x.a) { if (x.p) await act(x, x); if (x.u) for (const q of segs(x.u)) if (q.h) hl(q.h); return true; } if (x.p && x.p(x.a, x.g, x.i)?.length === 0) return true; await act(x, x); return sent; }, miss: HOW.S.length - R.n, over: !!R.over, set voice(v) { voice = v; } }; panel(); measure(); document.querySelectorAll('.cn-pop,.rv,#reveal,.reveal').forEach(e => e.remove()); draw(X[0].g, 0); cover(false);
    }, 60);
  }
  return { has, open, run };
})();
window.HOWTO = HOWTO;
/* 게임마다의 자료 적기: hw(첫 말, { n, cfg, h }, [['행동@단계' 또는 null, 앞 말, 뒤 말, { c, w, h, hu, p, v }]], 끝말) */
let HOWLIB = null;
const hw = (goal, o, L, end) => ({ goal, ...o, end, S: L.map(([a, t, u, x]) => { const [d, st] = a ? a.split('@') : []; return { a: d, st, t, u, ...x }; }) });
