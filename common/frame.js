/* 화면 고정: 게임판의 크기와 자리를 먼저 정해 두고, 그 안에만 그림. 카드가 늘거나 입력 칸이 생겨도 아무것도 밀리지 않음
   FRAME(app, { key 게임, n 인원 })   그린 직후에 부름
     탁자(.tb) 게임: 상대 자리, 가운데, 내 자리, 할 일 칸의 높이가 정해져 있음
     그 밖의 게임: 제목 칸(.fr-h), 판(.fr-b), 할 일 칸(.fr-a). 단추와 입력 칸은 늘 맨 아래 할 일 칸에 놓임
   기록(.lg)은 판 아래로 내려 스크롤해서 봄
   SLOTS = { 게임: { 화면종류+인원: [r, h, a, t, m] } } 미리 재어 둔 값. r 판 전체가 들어가는 배율(%), h 제목 칸, a 할 일 칸, t 상대 자리, m 내 자리 높이(px) */
const FRAME = (() => {
  const REF = { p: [375, 666], n: [668, 478], l: [1165, 706], t: [805, 1066] }, kindOf = (W, H) => W < 560 ? 'p' : W < 760 && W > H * .8 ? 'n' : W > H ? 'l' : 't';
  /* 할 일 칸으로 옮길 것. 판을 품은 폼은 단추만 옮김 */
  const ACT = 'form,.btn.wide,.act,.row,.tools,#cnok,#next,.tb-act', BOARD = '.sc-board,.jx,.er-w,.er-pad,.st-sh,.jo,.pad';
  const NOACT = { splendor: 1, starletter: 1, nothanks: 1, owlsecret: 1, decrypto: 1 };
  let Z = { k: '' }; const wide_ = kd => kd === 'l' || kd === 'n' ? 340 : kd === 't' ? 310 : 210;
  const pick = (S, kd, n) => { if (!S) return null; if (S[kd + n]) return S[kd + n]; const L = Object.keys(S).filter(k => k[0] === kd).map(k => +k.slice(1)).sort((a, b) => Math.abs(a - n) - Math.abs(b - n) || b - a); return L.length ? S[kd + L[0]] : null; };
  const px = (e, h) => { e.style.height = h + 'px'; e.style.minHeight = '0'; e.style.flex = 'none'; };
  /* 넘치면 그 칸 안의 것만 줄임 */
  function shrink(e, id, wd) {
    const L = [...e.children].filter(c => !c.matches('.mv-l') && getComputedStyle(c).position !== 'absolute'); if (!L.length) return; let z = Z[id] || 1; const set = () => L.forEach(c => c.style.zoom = z < 1 ? z : ''); if (z < 1) set();
    for (let q = 0; q < 9 && z > .4; q++) { const o = Math.max(e.scrollHeight - e.clientHeight, wd ? e.scrollWidth - e.clientWidth : 0); if (o <= 2) break; z = Math.max(.4, z * Math.min(.97, Math.max(.8, Math.sqrt(Math.min(e.clientHeight / e.scrollHeight, wd ? e.clientWidth / e.scrollWidth : 1))))); set(); } if (z < 1) Z[id] = z;
  }
  /* 재기: 본 값들 가운데 큰 쪽(q). 드물게 아주 큰 것은 그 칸 안에서 줄여 넣음 */
  const Q = (k, v, q) => { const M = window.FRM, L = (M._ ||= {})[k] ||= []; if (v) { L.push(v); L.sort((a, b) => a - b); } M[k] = L.length ? L[Math.min(L.length - 1, Math.floor(L.length * q))] : 0; };
  const hOf = e => e ? e.offsetHeight : 0;
  function run(app, o) {
    const g = app.firstElementChild; if (!g?.matches('.g') || o.key === 'mosaic') return; const W = app.clientWidth, H = app.clientHeight, k0 = kindOf(W, H), kd = k0 === 'n' && innerHeight > innerWidth && (innerWidth >= 760 || g.querySelector('.tb.se')) ? 't' : k0, n = o.n || 4, S = pick(window.SLOTS?.[o.key + ':' + o.mode], kd, n) || pick(window.SLOTS?.[o.key], kd, n) || [100, 0, 0, 0, 0], M = window.FRM, k = [o.key, o.mode, W, H, n].join(); if (Z.k !== k) Z = { k };
    const [rw, rh] = REF[kd], wide1 = W > H && W > 560 && g.querySelector('.tb.se') ? W / 1060 : 9, s = Math.min(wide1, M ? M.s || 1 : Math.min(1, S[0] / 100 * Math.min(H / rh, W / rw))), pad = 6, lw = W / s, lh = H / s - pad * 2;
    g.style.cssText = `width:${lw}px;max-width:none;margin:0;padding:${pad}px;gap:8px;flex:none;align-self:flex-start;transform-origin:0 0;${s < 1 ? `transform:scale(${s});` : ''}`;
    const fr = document.createElement('div'), ex = document.createElement('div'); fr.className = 'fr'; ex.className = 'fr-x'; const wait = g.querySelector(':scope>.wait'), log = g.querySelector(':scope>.lg'); [...g.children].forEach(c => c === log || c === wait || fr.append(c)); g.prepend(fr); if (log) ex.append(log); g.append(ex);
    if (!M) px(fr, lh); const tb = fr.querySelector(':scope>.tb:not(.dcx)'); tb ? table(fr, tb, wait, S, M, lh, kd) : plain(fr, wait, S, M, o.key);
    g.style.marginBottom = s < 1 ? g.offsetHeight * (s - 1) + 'px' : '0';
  }
  /* 둘러앉은 자리(.ring): 나는 아래, 나머지는 위와 좌우에 모두 같은 크기로. 왼쪽 사람은 왼쪽을, 오른쪽 사람은 오른쪽을 아래로 두고 앉은 것처럼 자리째 90도 돌림
     h 자리 높이(돌리면 폭), w 자리 폭. 가로 화면은 좌우 자리가 판 전체 높이를, 세로 화면은 위 자리와 내 자리 사이를 씀 */
  /* 블리츠: 카드가 자리를 꽉 채우도록 크기를 정함. 쌓인 장수나 글자 수가 달라도 카드 크기는 늘 같음 */
  const BIG = { bz: { c: [.2, .235], w: { l: 390, n: 390, t: 350, p: 250 } } };
  function cards(tb, kd) { tb.querySelectorAll('.tb-s').forEach(e => { const t = e.querySelector('.bz-c'), H = e.clientHeight - 30, W = Math.min(e.clientWidth - (kd === 'p' ? 74 : 98), H * 1.55); [e.querySelector('.bz-st'), e.querySelector('.bz-e')].forEach(x => { if (x) { x.style.width = W + 'px'; x.style.height = H + 'px'; } }); if (t) { const n = +t.dataset.n, two = n > 6; t.style.setProperty('--f', (n < 2 ? H * .4 : Math.min(H * (two ? .19 : .23), (W - 16) / (two ? Math.max(6.5, n * .72) : n + .6))).toFixed(1) + 'px'); t.style.setProperty('--y', (H * (n < 2 ? .36 : .4)).toFixed(1) + 'px'); } }); }
  function ring(tb, m, c, a, me, S, M, lh, kd) {
    const bg = tb.matches('.bz') && BIG.bz, cap = bg ? bg.c : [.15, .19], wx = bg ? bg.w[kd] : wide_(kd);
    const cs = getComputedStyle(tb), P = parseFloat(cs.paddingTop), G = 8, W = tb.clientWidth - P * 2, wide = kd === 'l' || kd === 'n', of = q => [...tb.querySelectorAll(q + ' .tb-s')], L = of('.tb-l'), T = of('.tb-t'), R = of('.tb-r'), ns = Math.max(L.length, R.length), nt = T.length, foe = [...L, ...T, ...R], em = a.matches('.em');
    if (M) { tb.classList.add('ms'); tb.style.minHeight = '0'; } else tb.style.height = '100%';
    const am = M ? M.a || 0 : S[2] || (em ? 0 : hOf(a)), mm = M ? M.m || 60 : S[4] || hOf(me), low = mm + am + (am ? 7 : 0), h = Math.min(M ? M.t || 80 : S[3] || 80, W * cap[wide ? 0 : 1]), H = (M ? lh : tb.clientHeight) - P * 2, up = H - low - G, sx = ns ? h + G : 0, ty = nt ? h + G : 0, sideH = wide ? H : up - ty;
    const w = Math.max(h * 1.15, Math.min(wx, nt ? ((wide ? W - 2 * sx : W) - (nt - 1) * G) / nt : 1e4, ns ? (sideH - (ns - 1) * G) / ns : 1e4)), set = (e, x, y, ww, hh, o = '') => { e.style.cssText += `;position:absolute;margin:0;left:${P + x}px;top:${P + y}px;width:${ww}px;${hh == null ? '' : `height:${hh}px;`}min-height:0;min-width:0;max-width:none;${o}`; };
    const mw = wide ? W - 2 * sx : W, mx = (W - Math.min(mw, 1000)) / 2; set(m, mx, H - low, Math.min(mw, 1000), M ? null : low); set(c, sx, ty, W - 2 * sx, M ? null : Math.max(50, up - ty)); m.style.justifySelf = c.style.alignSelf = 'auto';
    const y0 = wide ? 0 : ty, col = (Q, x, r) => Q.forEach((e, k) => { const y = y0 + sideH / 2 + ((Q.length - 1) / 2 - k) * (w + G); e.classList.add(r > 0 ? 'q90' : 'q270'); set(e, x - w / 2, y - h / 2, w, M ? null : h, `transform:rotate(${r}deg);`); });
    col(L, h / 2, 90); col([...R].reverse(), W - h / 2, -90); T.forEach((e, k) => set(e, W / 2 + (k - (nt - 1) / 2) * (w + G) - w / 2, 0, w, M ? null : h));
    if (M) { Q('t', Math.max(0, ...foe.map(hOf)), .85); Q('a', em ? 0 : hOf(a), .97); Q('m', hOf(me), .95); Q('c', [...c.children].filter(x => getComputedStyle(x).position !== 'absolute').reduce((z, x) => z + hOf(x) + 9, 12), .92); const h2 = Math.min(M.t, W * cap[wide ? 0 : 1]), lo = M.m + M.a + 7, t2 = nt ? h2 + G : 0, sd = ns ? ns * h2 * 1.5 + (ns - 1) * G : 0; M.need = P * 2 + 12 + (wide ? Math.max(t2 + M.c + G + lo, sd) : t2 + Math.max(M.c, sd) + G + lo); return; }
    px(me, mm); if (am) px(a, am); else a.style.display = 'none'; if (bg) cards(tb, kd); foe.forEach(x => shrink(x, 's' + x.dataset.p, 1)); shrink(me, 'me'); if (am) shrink(a, 'a' + (a.querySelector('[data-a*=\'"do":"next"\']') ? 'n' : '')); shrink(c, 'c', 1);
  }
  function table(fr, tb, wait, S, M, lh, kd) {
    const m = tb.querySelector('.tb-m'), c = tb.querySelector('.tb-c'); let a = m.querySelector('.tb-a'); if (!a) { a = document.createElement('div'); a.className = 'tb-a em'; m.append(a); }
    const rest = [...fr.children].filter(x => x !== tb); rest.forEach(x => { a.append(x); a.classList.remove('em'); }); if (wait) { if (a.matches('.em')) a.append(wait); else if (wait.querySelector('button')) a.append(wait); else wait.remove(); }
    if (tb.matches('.ring')) return ring(tb, m, c, a, m.querySelector('.tb-s'), S, M, lh, kd);
    const me = m.querySelector('.tb-s'), cs = getComputedStyle(tb), gap = parseFloat(cs.rowGap) || 0, P = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom), grid = cs.display === 'grid', side = grid && /m/.test(cs.gridTemplateAreas.split('"')[1] || '') === false && cs.gridTemplateAreas.includes('c c m'), foe = [...tb.querySelectorAll('.tb-s')].filter(x => x !== me);
    if (M) {                                        // 재기: 아무 높이도 정하지 않고 저절로 커지는 만큼
      tb.style.minHeight = '0'; tb.classList.add('ms'); const top = foe.filter(x => !grid || x.closest('.tb-t')), T = Math.max(0, ...top.map(hOf)), col = q => { const L = [...(tb.querySelector(q)?.querySelectorAll('.tb-s,.tb-tm') || [])]; return L.reduce((z, x) => z + hOf(x) + gap, 0); }, D = grid ? Math.max(col('.tb-l'), col('.tb-r')) : 0, rows = grid ? (tb.querySelector('.tb-t')?.children.length ? 1 : 0) : new Set(foe.map(x => Math.round(x.offsetTop))).size, tm = grid ? 0 : [...tb.querySelectorAll('.tb-tm')].reduce((z, x) => z + hOf(x) + gap, 0), em = a.matches('.em');
      const A = em ? 0 : hOf(a), Me = hOf(me), C = [...c.children].filter(x => getComputedStyle(x).position !== 'absolute').reduce((z, x) => z + hOf(x) + 9, 12); Q('t', T, .92); Q('e', grid ? Math.max(0, ...foe.filter(x => !x.closest('.tb-t')).map(hOf)) : 0, .92); Q('a', A, .97); Q('m', Me, .95); Q('d', D, .92); Q('c', C, .92);
      const low = Math.max(M.c, grid ? M.d : 0); M.need = P + 12 + rows * (M.t + gap) + tm + (side ? Math.max(low, M.m + M.a + 8) : low + M.m + M.a + 7 + gap); return;
    }
    const [, , sa, st, sm, se] = S; tb.style.height = '100%'; tb.style.minHeight = '0'; const am = sa || (a.matches('.em') ? 0 : hOf(a)), mm = sm || hOf(me);
    if (grid) { const R = cs.gridTemplateAreas.split('" "').length, t = tb.querySelector('.tb-t')?.children.length || side ? st : 0; tb.style.gridTemplateRows = side ? `${st || 'auto'}${st ? 'px' : ''} minmax(0,1fr)` : `${t ? t + 'px' : 'auto'} minmax(0,1fr) ${mm + am + (am ? 7 : 0)}px`; tb.querySelectorAll('.tb-t .tb-s').forEach(x => { x.style.height = '100%'; x.style.minHeight = '0'; }); tb.querySelectorAll('.tb-l .tb-s,.tb-r .tb-s').forEach(x => { x.style.height = side ? '100%' : (se || st || hOf(x)) + 'px'; x.style.minHeight = '0'; }); }
    else if (st) foe.forEach(x => { x.style.height = st + 'px'; x.style.minHeight = '0'; });
    px(me, mm); if (am) px(a, am); else a.style.display = 'none'; c.style.minHeight = '0'; if (side && am && tb.matches('.se')) { m.style.alignSelf = 'stretch'; px(a, Math.max(am, m.clientHeight - mm - 7)); }
    if (!grid) { px(m, mm + am + (am ? 7 : 0)); m.style.flex = '0 0 100%'; tb.style.alignContent = 'flex-start'; const t = c.offsetTop, h = tb.clientHeight - parseFloat(cs.paddingBottom) - t - gap - (mm + am + (am ? 7 : 0)); c.style.height = Math.max(60, h) + 'px'; c.style.flex = '0 0 100%'; }
    foe.forEach(x => st && shrink(x, 's' + x.dataset.p)); shrink(me, 'me'); if (am) shrink(a, 'a' + (a.querySelector('[data-a*=\'"do":"next"\']') ? 'n' : '')); shrink(c, 'c');
  }
  function plain(fr, wait, S, M, key) {
    const h = document.createElement('div'), b = document.createElement('div'), a = document.createElement('div'); h.className = 'fr-h'; b.className = 'fr-b'; a.className = 'fr-a'; const L = [...fr.children];
    while (L.length && L[0].matches('h2,p,.top')) h.append(L.shift()); L.forEach(x => b.append(x)); fr.append(h, b, a); if (!h.children.length) h.hidden = true;
    if (!NOACT[key]) [...b.querySelectorAll(ACT)].forEach((e, i) => { if (e.closest('.fr-a') || !e.isConnected || e.closest('[data-stay]') || e.parentElement.closest(ACT)?.closest('.fr-a')) return; if (e.matches('form') && e.querySelector(BOARD)) { e.id ||= 'fm' + i; e.querySelectorAll('.btn.wide').forEach(x => { x.setAttribute('form', e.id); a.append(x); }); return; } const nx = e.nextElementSibling; a.append(e); if (nx?.matches('p.mute')) a.append(nx); });
    else fr.querySelectorAll(':scope>.fr-b>.btn.wide,:scope>.fr-b>p.mute').forEach(x => a.append(x));
    if (wait) a.append(wait); const has = [...a.children].some(x => !x.matches('.wait'));
    if (M) { fr.classList.add('ms'); Q('h', hOf(h), .97); Q('a', has ? hOf(a) : 0, .97); const B = [...b.children].filter(x => getComputedStyle(x).position !== 'absolute').reduce((z, x) => z + hOf(x) + 8, 0); Q('c', B, .95); M.need = 12 + M.h + M.c + M.a + 16; return; }
    const [, sh, sa] = S; if (sh) { h.hidden = false; px(h, sh); } const am = sa || (has ? hOf(a) : 0); if (am) px(a, am); else a.hidden = true; if (sh) shrink(h, 'h'); if (am) shrink(a, 'a'); shrink(b, 'b');
  }
  return Object.assign(run, { kindOf, REF });
})();
window.FRAME = FRAME;
