/* 노땡스: 카드를 받기 싫으면 코인 하나. 이어진 숫자는 가장 작은 것만 점수.
   탁자에 둘러앉은 모습으로 보여 줌. 내 자리가 늘 아래, 차례는 왼쪽(시계 방향)으로 돎 */
{
const runs = c => { const s = [...c].sort((a, b) => a - b), r = []; s.forEach(x => r.at(-1)?.at(-1) === x - 1 ? r.at(-1).push(x) : r.push([x])); return r; };
const pts = d => K.sum(runs(d.c).map(r => r[0])) - d.chip;
const flip = G => { G.card = G.deck.pop() ?? 0; G.pot = 0; if (!G.card) K.finish(G, G.D.map(pts), { low: true }); };

// 숫자가 커질수록 파랑 → 연두 → 노랑 → 주황 → 빨강 → 보라
const HUE = [[3, 60, 180, 226], [10, 42, 158, 218], [12, 116, 180, 48], [16, 178, 196, 32], [20, 242, 178, 30], [23, 240, 138, 30], [25, 234, 90, 30], [28, 218, 44, 42], [31, 138, 42, 128], [35, 88, 40, 138]];
const hue = n => { const k = Math.max(1, HUE.findIndex(h => h[0] >= n)), a = HUE[k - 1], b = HUE[k], t = (n - a[0]) / (b[0] - a[0]); return [1, 2, 3].map(i => Math.round(a[i] + (b[i] - a[i]) * t)).join(','); };
const R = 1.52;                                            // 카드 세로/가로
const card = (n, k = '') => { const t = n === 6 || n === 9 ? n + '.' : n; return `<span class="nt-c ${k}" data-c="${n}" style="--h:${hue(n)}" role="img" aria-label="${n}"><i>${t}</i><i>${t}</i><b>${t}</b><i>${t}</i><i>${t}</i></span>`; };

// 코인 더미: 적으면 흩어 놓고, 많으면 가운데가 높은 더미로 쌓음. 단위는 코인 반지름 10
const FLAT = [[0, 0], [23, 4], [-7, 15], [16, 19], [40, 16]], HEAP = [[0, 0, 5], [-20, 3, 3.4], [20, 2, 3.6], [-9, 12, 3], [11, 13, 2.6], [-11, -10, 3.4], [11, -11, 3], [-30, -8, 1.4], [31, 13, 1.2], [-28, 15, 1.2], [32, -9, 1.3]];
const heap = n => {
  let S;
  if (n <= 5) S = FLAT.slice(0, n).map(([x, y]) => [x, y, 1]);
  else { S = HEAP.slice(0, Math.min(11, 3 + Math.floor(n / 3))).map(p => [...p, 0]); for (let i = 0; i < n; i++) S.reduce((a, b) => (b[3] + 1) / b[2] < (a[3] + 1) / a[2] - 1e-9 ? b : a)[3]++; S = S.filter(p => p[3]).map(([x, y, , h]) => [x, y, h]); }
  S.sort((a, b) => a[1] - b[1]); let g = '', x0 = 0, x1 = 0, y0 = 0, y1 = 0;
  for (const [x, y, h] of S) {
    g += `<ellipse cx="${x + 1.5}" cy="${y + 3.2}" rx="10.4" ry="6.6" fill="#000" opacity=".2"/>`;
    for (let k = 0; k < h; k++) { const X = x + (h > 1 ? Math.sin(k * 2.3 + x) * .9 : 0), Y = y - k * 3.2; g += `<g transform="translate(${X.toFixed(1)} ${Y.toFixed(1)})"><path d="M-10 0v2a10 6.4 0 0 0 20 0v-2z" fill="#08080b"/><ellipse rx="10" ry="6.4" fill="#34363f"/>${k === h - 1 ? '<path d="M0 -3.600L1.300 -1.300L5 -1L2.200 .6L3.100 3L0 1.700L-3.100 3L-2.200 .6L-5 -1L-1.300 -1.300Z" fill="#8b8f9d"/>' : ''}</g>`; }
    x0 = Math.min(x0, x - 12); x1 = Math.max(x1, x + 14); y0 = Math.min(y0, y - h * 3.2 - 5); y1 = Math.max(y1, y + 12);
  }
  return { g, x: x0, y: y0, w: Math.max(1, x1 - x0), h: Math.max(1, y1 - y0) };
};
const coins = (n, max = 1e3, high = 1e3, s = 1) => { if (!n) return ''; const p = heap(n), z = Math.min(s, max / p.w, high / p.h); return `<svg width="${(p.w * z).toFixed(1)}" height="${(p.h * z).toFixed(1)}" viewBox="${p.x} ${p.y} ${p.w} ${p.h}" aria-hidden="true">${p.g}</svg>`; };

// 자리: 내 왼쪽부터 시계 방향. l 왼쪽, t 위, r 오른쪽
const SEAT = { 2: 'lr', 3: 'ltr', 4: 'lttr', 5: 'ltttr', 6: 'llttrr' };
// 이어진 카드는 한 묶음(가장 작은 카드가 맨 위), 묶음끼리는 띄움. len 안에 들어가게 줄 수와 크기를 고름
const pack = (gs, len, deep, w) => {
  for (let s = 1; ; s -= .04) {
    const W = w * s, rows = []; let x = 1e9;
    for (const g of gs) { const st = Math.min(W * .4, g.length > 1 ? Math.max(W * .3, (len - W) / (g.length - 1)) : 0), L = W + st * (g.length - 1); if (x + L > len + .5) { rows.push([]); x = 0; } rows.at(-1).push([g, x, st]); x += L + W * .13; rows.at(-1).w = x - W * .13; }
    if (s < .3 || rows.every(r => r.w <= len + 1) && rows.length * W * R + (rows.length - 1) * 4 <= deep + 1) return { W, rows };
  }
};
let old = null, eye = null;
const place = (el, V, base, move) => {
  const T = el.querySelector('.nt-t'); if (!T?.clientWidth) return;
  const W = T.clientWidth, H = T.clientHeight, N = V.P.length, land = W > H * 1.15, P = {}, at = (e, x, y, w, r, z) => { P[e.dataset.c] = [x, y, w, r]; e.style.cssText += `;width:${w}px;font-size:${w}px;left:${x}px;top:${y}px;transform:translate(-50%,-50%) rotate(${r}deg);z-index:${z}`; };
  const pad = Math.max(7, W * .014), mw = Math.min(H * .185, W * .19, 128), ow = Math.min(H * (land ? .125 : .105), W * .135, 92), cw = Math.min(H * .19, W * .23, 138), od = ow * R, mh = mw * R;
  const lay = SEAT[N - 1], at0 = [], top = [...lay].filter(c => c === 't').length, tH = top ? od + pad * 2 : pad, bY = H - pad - mh, side = Math.max(od * (land ? 1.45 : 1.3), 74), si = land ? Math.min(W * .12, 130) : 0, chips = {}, cnt = { l: 0, r: 0, t: 0 };
  const zone = (i, x, y, w, h) => { T.querySelector(`[data-z="${i}"]`).style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; };
  const info = (i, x, y, w, h, row) => { const e = T.querySelector(`[data-p="${i}"]`), n = V.chip[i]; e.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; e.classList.toggle('row', !!row); e.querySelector('.nt-h').innerHTML = coins(n, row ? w * .5 : w - 6, h - (row ? 4 : 24), i === base ? (land ? 2 : 1.35) : land ? 1.5 : 1.05); chips[i] = [x + w / 2, y + h / 2]; };
  const put = (i, x, y, len, deep, w, rot) => {            // x, y는 자리의 가운데. 가로 len, 세로 deep인 판을 rot만큼 돌림
    const { W: cW, rows } = pack(V.C[i], len, deep, w), c = Math.cos(rot * Math.PI / 180), s = Math.sin(rot * Math.PI / 180), h = cW * R; let z = 60;
    rows.forEach((r, k) => { const dy = (k - (rows.length - 1) / 2) * (h + 4); r.forEach(([g, gx, st]) => g.forEach((n, j) => { const dx = gx - r.w / 2 + cW / 2 + j * st; at(T.querySelector(`[data-c="${n}"]`), x + dx * c - dy * s, y + dx * s + dy * c, cW, rot, z--); })); });
  };
  // 나
  const mi = Math.min(W * .27, 190); zone(base, pad / 2, bY - pad / 2, W - pad, mh + pad); info(base, W - pad - mi, bY, mi, mh); put(base, (W - mi - pad) / 2 + pad / 2, bY + mh / 2, W - mi - pad * 3, mh, mw, 0);
  // 다른 사람
  const n = { l: 0, r: 0 }; for (const c of lay) if (c !== 't') n[c]++;
  [...lay].forEach((c, k) => {
    const i = (base + k + 1) % N;
    if (c === 't') { const w = (W - pad) / top, x = pad + cnt.t++ * w, iw = Math.min(w * .36, 120); zone(i, x - pad / 2 + 1, pad / 2, w - 2, od + pad); info(i, x, pad, iw, od); put(i, x + iw + (w - iw - pad) / 2, pad + od / 2, w - iw - pad, od, ow, 180); return; }
    const all = bY - tH - pad, h = all / n[c], j = cnt[c]++, y = tH + (c === 'l' ? n.l - 1 - j : j) * h, x = c === 'l' ? pad : W - pad - side, ih = Math.min(h * .36, 62);
    zone(i, c === 'l' ? pad / 2 : W - pad * 1.5 - side - si, y - 1, side + si + pad + (land ? 2 : 0), h - 4);
    if (land) { const ix = c === 'l' ? pad : W - pad - si; info(i, ix, y + Math.max(0, (h - 110) / 2), si, Math.min(h - 4, 110)); put(i, c === 'l' ? pad + si + 6 + side / 2 : W - pad - si - 6 - side / 2, y + (h - 6) / 2, h - 10, side, ow, c === 'l' ? 90 : -90); return; }
    info(i, x, y, side, ih); put(i, x + side / 2, y + ih + (h - ih - 8) / 2, h - ih - 12, side, ow, c === 'l' ? 90 : -90);
  });
  // 가운데: 덮인 더미에서 한 장을 꺼내 펼침. 더미의 두께가 남은 장수. 코인은 넓으면 옆에, 좁으면 아래에
  const cy = (tH + bY) / 2, room = W - (side + si + pad * 2) * 2, gap = Math.min(16, W * .022), th = V.left * Math.min(1.1, cw / 110), dw = Math.min(cw, (room - gap - (land ? 60 : 0)) * .48 - th * .5), mw2 = Math.min(cw, dw * 1.08), dh = dw * R, ph = land ? dh : Math.min(74, Math.max(40, bY - tH - dh - 66)), pw = land ? Math.min(150, room - dw - mw2 - gap * 2 - th) : Math.min(room, 170);
  const x0 = W / 2 - (dw + th + gap + mw2 + (land ? gap + pw : 0)) / 2, y0 = land ? cy - 6 : cy - ph / 2 - 6, dk = T.querySelector('.nt-dk'), mid = T.querySelector('.nt-t>.mid'), pot = T.querySelector('.nt-pot'), left = T.querySelector('.nt-left');
  const mx = x0 + dw + th + gap + mw2 / 2, px = land ? mx + mw2 / 2 + gap + pw / 2 : W / 2, py = land ? y0 : y0 + dh / 2 + 24 + ph / 2, dc = [x0 + dw / 2 + th, y0 - th / 2, dw, 0];
  if (mid) at(mid, mx, y0, mw2, 0, 70);
  dk.style.cssText = `left:${x0}px;top:${y0 - dh / 2 + th / 2}px;width:${dw}px;height:${dh}px;font-size:${dw}px`; dk.innerHTML = K.times(V.left, k => `<i style="transform:translate(${(k * th / V.left).toFixed(1)}px,${(-k * th / V.left).toFixed(1)}px)"></i>`).join('');
  pot.style.cssText = `left:${px}px;top:${py}px;width:${pw}px;height:${ph}px`; pot.innerHTML = V.card ? coins(V.pot, pw, ph - 24, land ? 2 : 1.5) + `<b>${V.pot ? V.pot + '개' : ''}</b>` : ''; left.style.cssText = `left:${x0 + dw / 2}px;top:${y0 + dh / 2 + th / 2 + 3}px`;
  const pc = [px, py], now = { P, chip: [...V.chip], n: V.C.map(c => c.flat().length), card: V.card, pot: V.pot, W, H, base, chips, pc };
  // 움직임: 가져간 카드가 날아가 이어 붙고, 코인이 오감
  if (move && old && old.W === W && old.H === H && old.base === base && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    const tf = ([x, y, w, r], q) => `translate(-50%,-50%) translate(${x - q[0]}px,${y - q[1]}px) rotate(${r}deg) scale(${w / q[2]})`, E = { duration: 650, easing: 'cubic-bezier(.3,.9,.3,1)', fill: 'backwards' };
    for (const c in P) { const e = T.querySelector(`[data-c="${c}"]`), a = old.P[c], b = P[c]; if (!a) e.animate([{ transform: tf(dc, b) + ' rotateY(90deg)' }, { transform: tf(b, b) + ' rotateY(0deg)' }], { ...E, delay: 420, duration: 420 }); else if (a.some((v, k) => Math.abs(v - b[k]) > .6)) { if (+c === eye?.card) e.style.zIndex = 90; e.animate([{ transform: tf(a, b) }, { transform: tf(b, b) }], E); } }
    const R0 = T.getBoundingClientRect(), HD = (a, b, i, dl = 0) => { const q = [R0.left + chips[i][0], R0.top + chips[i][1]], c = [R0.left + pc[0], R0.top + pc[1]], n = Math.hypot(q[0] - c[0], q[1] - c[1]) || 1; MOTION.hand(MOTION.layerOf(T.parentElement), [R0.left + a[0], R0.top + a[1]], [R0.left + b[0], R0.top + b[1]], [q[0] + (q[0] - c[0]) / n * 90, q[1] + (q[1] - c[1]) / n * 90], i, dl, 620); };
    const fly = (n, a, b) => { const e = document.createElement('div'); e.className = 'nt-fly'; e.innerHTML = coins(n, 150, 120, land ? 1.6 : 1.1); T.append(e); const m = p => `translate(-50%,-50%) translate(${p[0]}px,${p[1]}px)`; e.animate([{ transform: m(a) }, { transform: m([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 26]) }, { transform: m(b) }], { duration: 520, easing: 'ease-in-out' }).onfinish = () => e.remove(); };
    V.chip.forEach((c, i) => { const d = c - old.chip[i]; if (d === -1 && V.pot === old.pot + 1) { fly(1, chips[i], pc); HD(chips[i], pc, i); } else if (d > 0 && d === old.pot) fly(d, pc, chips[i]); const g = V.C[i].flat().length > old.n[i] ? old.card : 0; if (g && old.P[g] && P[g]) HD(old.P[g], P[g], i); });
  }
  if (move && old) heard(V, old, now); old = now; eye = { card: V.card };
};
let ro = null;
/* 소리: 코인을 내면 딱, 가져가면 우수수, 이어지는 카드면 딩동댕 */
function heard(V, a, b) {
  const paid = V.chip.some((c, i) => c === a.chip[i] - 1 && V.pot === a.pot + 1), won = V.chip.findIndex((c, i) => V.C[i].flat().length > a.n[i]); if (paid) return SND.play('chip', 0, 80); if (won < 0) return;
  SND.play('card', 0, 80); if (a.pot) setTimeout(() => SND.play('chips', 0, 80), 200); if (a.card && V.C[won].some(r => r.length > 1 && r.includes(a.card))) setTimeout(() => SND.play('link', 0, 80), a.pot ? 620 : 380);
}
kit({
  key: 'nothanks', title: '노땡스', min: 3, max: 7, open: true, logs: 1,
  rules: ['3부터 35까지의 카드 33장 중 9장을 몰래 빼고 24장으로 해요. 카드에 적힌 숫자는 벌점이에요.', '차례가 되면 가운데 카드를 가져가거나, 코인 하나를 내고 다음 사람에게 넘겨요.', '카드를 가져가면 그 옆에 쌓인 코인도 모두 가져와요. 새 카드가 나오고, 가져간 사람의 다음 사람부터 시작해요.', '코인이 없으면 반드시 카드를 가져가야 해요.', '숫자가 이어진 카드(예: 24, 25, 26)는 저절로 한 묶음이 되고, 가장 작은 숫자만 벌점이에요. 남은 코인 하나는 벌점을 1점 줄여요.', '카드가 모두 없어지면 벌점이 가장 적은 사람이 이겨요.'],
  setup(G) { const n = G.N <= 5 ? 11 : G.N === 6 ? 9 : 7; G.D.forEach(d => { d.c = []; d.chip = n; }); G.deck = shuffle(K.range(3, 35)).slice(9); G.stage = 'play'; flip(G); },
  todo: G => [G.t], moves: (G, i) => G.D[i].chip ? [{ do: 'no' }, { do: 'take' }] : [{ do: 'take' }],
  act(G, i, a) {
    const d = G.D[i];
    if (a.do === 'no') { if (!d.chip) return '코인이 없어요. 카드를 가져가야 해요.'; d.chip--; G.pot++; G.t = (i + 1) % G.N; return true; }
    if (a.do === 'take') { d.c.push(G.card); d.chip += G.pot; K.say(G, `${K.nm(G, i)} 님이 ${G.card} 카드${G.pot ? `와 코인 ${G.pot}개` : ''}를 가져갔어요.`); G.t = (i + 1) % G.N; flip(G); return true; }
  },
  fin: G => ({ wait: 1300, sub: '벌점이 가장 적어요!' }),
  view: G => ({ k: 'nt', card: G.card, pot: G.pot, left: G.deck.length, C: G.D.map(d => runs(d.c)), chip: G.D.map(d => d.chip) }),
  html(V, u) {
    const t = `<div class="nt-t">${V.P.map((_, i) => `<div class="nt-z ${!V.over && i === V.t ? 'now' : ''}" data-z="${i}"></div>`).join('')}<div class="nt-dk" aria-hidden="true"></div>${V.C.flat(2).map(n => card(n)).join('')}${V.card ? card(V.card, 'mid') : ''}<div class="nt-pot" role="img" aria-label="쌓인 코인 ${V.pot}개"></div><span class="nt-left">${V.card ? `남은 카드 ${V.left}장` : ''}</span>${V.P.map((p, i) => `<div class="nt-p ${!V.over && i === V.t ? 'now' : ''}" data-p="${i}"><b>${u.esc(p)}</b><span class="nt-h"></span><em>${V.chip[i]}<s>개</s></em></div>`).join('')}</div>`;
    if (V.over) return t; const can = V.mine;
    return `<div class="nt">${t}<div class="nt-b"><p>${V.mine && !u.local ? '<strong>내 차례예요.</strong>' : `<strong>${u.nm(V.t)}</strong> 님 차례예요.`} ${can && !V.chip[V.t] ? '코인이 없어서 가져가야 해요.' : ''}</p><div class="act">${u.btn('노땡스! 코인 내기', { do: 'no' }, { k: '', dis: !can || !V.chip[V.t] })}${u.btn('카드 가져가기', { do: 'take' }, { dis: !can })}</div></div></div>`;
  },
  after(el, V, api) {
    const base = api.local ? 0 : V.me; place(el, V, base, true);
    ro?.disconnect(); let first = true; ro = new ResizeObserver(() => { if (first) { first = false; return; } place(el, V, base, false); }); const T = el.querySelector('.nt-t'); if (T) ro.observe(T);
  },
});
}
