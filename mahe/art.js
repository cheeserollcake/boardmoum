/* 마헤: 섬 그림, 거북이 말, 구르는 주사위, 소리. 모두 코드로 새로 그림
   좌표는 판을 100x100으로 봄 */
const MA = (() => {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rnd = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const f1 = n => +n.toFixed(1);
  /* 칸: 21번은 섬 아래쪽 모래밭, 1번부터 오른쪽으로 돌아감 */
  const spot = p => { const a = p / 21 * Math.PI * 2, k = p === 21 ? .8 : 1; return [50 + 42.5 * Math.sin(a) * k, 46 + 36.5 * Math.cos(a) * k]; };
  const raft = i => [47.2 + (i % 4) * 14, 91.4 + (i >> 2) * 4.9];
  const STEP = 5.1, stack = (cy, k, n) => Math.max(cy, 7 + (n - 1) * STEP) - k * STEP;   // 쌓인 거북이의 높이. 위쪽 칸에서 높이 쌓이면 판 밖으로 나가지 않게 내림
  const ARENA = { x: 50, y: 41, a: 21, b: 15.5 };          // 주사위가 구르는 섬 가운데 모래밭

  /* ---------- 판 ---------- */
  const board = (() => {
    const R = rnd(7), wave = [], bush = [], palm = [];
    for (let i = 0; i < 90; i++) { const x = R() * 100, y = R() * 100, w = 2 + R() * 4; wave.push(`<path d="M${f1(x)} ${f1(y)}q${f1(w / 2)} -${f1(w / 4)} ${f1(w)} 0" stroke="${R() < .5 ? '#8fd6f2' : '#0f64a8'}" opacity="${f1(.25 + R() * .4)}"/>`); }
    const edge = (rx, ry, wob, s) => { const Q = rnd(s), n = 16, P = Array.from({ length: n }, (_, i) => { const a = i / n * 6.2832, k = 1 + (Q() - .5) * wob; return [50 + Math.sin(a) * rx * k, 42.5 - Math.cos(a) * ry * k]; }); return 'M' + P.map((p, i) => { const q = P[(i + 1) % n]; return `${i ? '' : `${f1((P[n - 1][0] + p[0]) / 2)} ${f1((P[n - 1][1] + p[1]) / 2)}`}Q${f1(p[0])} ${f1(p[1])} ${f1((p[0] + q[0]) / 2)} ${f1((p[1] + q[1]) / 2)}`; }).join('') + 'Z'; };
    const inA = (x, y, m) => ((x - ARENA.x) / (ARENA.a + m)) ** 2 + ((y - ARENA.y) / (ARENA.b + m)) ** 2 < 1;
    for (let i = 0; i < 900 && palm.length < 46; i++) {
      const a = R() * 6.2832, k = Math.sqrt(R()), x = 50 + Math.cos(a) * 29 * k, y = 42.5 + Math.sin(a) * 25 * k; if (inA(x, y, 2.4) || (Math.abs(x - 50) < 8 && y > 56)) continue;
      if (x > 57 && y < 27) continue; bush.push(`<circle cx="${f1(x + R() * 3 - 1.5)}" cy="${f1(y + R() * 3 - 1.5)}" r="${f1(1.8 + R() * 1.8)}" fill="${['#2c7a35', '#3b8f3c', '#246b33', '#57a544'][i % 4]}"/>`);
      const r = 2.3 + R() * 1.3, t = R() * 6; palm.push(`<g transform="translate(${f1(x)} ${f1(y)})">` + Array.from({ length: 7 }, (_, j) => `<path transform="rotate(${Math.round(j * 51.4 + t * 57)}) scale(${f1(r)})" d="M0 0Q.5 -.36 1.05 .1Q.5 .1 0 0" fill="${j % 2 ? '#6fbf4b' : '#1f6b34'}"/>`).join('') + `<circle r=".45" fill="#7b5426"/></g>`);
      if (R() < .25) palm.push(`<circle cx="${f1(x + 1.5)}" cy="${f1(y + 1.5)}" r=".5" fill="${R() < .5 ? '#e2476a' : '#f7c948'}"/>`);
    }
    const swim = p => { const [x, y] = spot(p), a = Math.round(-p / 21 * 360); return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${a})" opacity=".62"><path d="M4.600 0Q6.300 -1.200 6.600 0Q6.300 1.200 4.600 0" fill="#1d6a5c"/><path d="M2.600 -2.300Q4 -5.200 5 -4.200Q4.300 -2.600 3.200 -1.500ZM2.600 2.300Q4 5.200 5 4.200Q4.300 2.600 3.200 1.500ZM-3 -2Q-4.600 -4 -5 -3Q-4.600 -1.600 -3.400 -1ZM-3 2Q-4.600 4 -5 3Q-4.600 1.600 -3.400 1Z" fill="#1d6a5c"/><ellipse rx="4.500" ry="3.400" fill="#2f8a6c" stroke="#1d6a5c" stroke-width=".5"/><path d="M-1.500 -1.700H1.500L2.700 0L1.500 1.700H-1.500L-2.700 0ZM-2.700 0H-4.400M2.700 0H4.400M-1.500 -1.700L-2.300 -2.900M1.500 -1.700L2.300 -2.900M-1.500 1.700L-2.300 2.900M1.500 1.700L2.300 2.900" fill="none" stroke="#1d6a5c" stroke-width=".45"/></g>`; };
    const num = p => { const [x, y] = spot(p), o = p === 21 ? 0 : 1; const nx = x + Math.sin(p / 21 * 6.2832) * 5.4 * o, ny = y + Math.cos(p / 21 * 6.2832) * 5.2 * o; return p === 21 ? `<circle cx="50" cy="${f1(y)}" r="3.700" fill="#fff8df" stroke="#c48a1c" stroke-width=".6"/><text x="50" y="${f1(y + 1.6)}" fill="#8a5a08">21</text>` : `<text x="${f1(Math.min(95.4, Math.max(4.6, nx)))}" y="${f1(ny + 1.6)}" fill="#fff" stroke="#0b4f86" stroke-width=".7" paint-order="stroke">${p}</text>`; };
    const log = i => `<rect x="39" y="${88.4 + i * 2.35}" width="59" height="2.200" rx="1.100" fill="${i % 2 ? '#d9b45c' : '#c79d45'}" stroke="#7b5a1e" stroke-width=".25"/><path d="M49 ${88.5 + i * 2.35}v2M60 ${88.5 + i * 2.35}v2M70 ${88.5 + i * 2.35}v2M80 ${88.5 + i * 2.35}v2M88 ${88.5 + i * 2.35}v2" stroke="#8f6a26" stroke-width=".35"/>`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><radialGradient id="s"><stop offset=".45" stop-color="#5cc3e4"/><stop offset=".78" stop-color="#2b93cf"/><stop offset="1" stop-color="#1a72b6"/></radialGradient><linearGradient id="m" x2="1" y2="1"><stop stop-color="#c9cbd0"/><stop offset="1" stop-color="#74777f"/></linearGradient></defs>
      <rect width="100" height="100" fill="url(#s)"/><g fill="none" stroke-width=".45" stroke-linecap="round">${wave.join('')}</g>
      <path d="${edge(35.5, 31.5, .07, 3)}" fill="#bfeaf2" opacity=".75"/><path d="${edge(33.5, 29.5, .07, 3)}" fill="#f5dfa0" stroke="#e3c577" stroke-width=".5"/><path d="${edge(29.5, 25.5, .1, 5)}" fill="#3a8a3a"/>
      ${bush.join('')}<path d="M56 27Q60 18 65 16.500Q69 14.500 73 19Q78 22 79 29Q74 33 69 31Q62 32 56 27Z" fill="url(#m)" stroke="#5e6169" stroke-width=".4"/><path d="M64 19L62 26M69 17.500L70 27M74 21L73 28M66 22L67 29" stroke="#5e6169" stroke-width=".5" fill="none"/><path d="M62 18.500Q61 15 65 15Q66 12.500 69 14Q73 12.500 74 16Q77 17 75 19.500Q71 21 69 19.500Q65 21 62 18.500Z" fill="#fff" opacity=".94"/>
      ${palm.join('')}<ellipse cx="${ARENA.x}" cy="${ARENA.y + .5}" rx="${ARENA.a + 1.2}" ry="${ARENA.b + 1.2}" fill="#b98f3f" opacity=".55"/><ellipse cx="${ARENA.x}" cy="${ARENA.y}" rx="${ARENA.a + .6}" ry="${ARENA.b + .6}" fill="#f3dc9c" stroke="#d6b566" stroke-width=".7"/><g fill="#dcbf78">${Array.from({ length: 60 }, () => { const a = R() * 6.2832, k = Math.sqrt(R()) * .95; return `<circle cx="${f1(50 + Math.cos(a) * ARENA.a * k)}" cy="${f1(ARENA.y + Math.sin(a) * ARENA.b * k)}" r="${f1(.15 + R() * .25)}"/>`; }).join('')}</g>
      ${Array.from({ length: 20 }, (_, i) => swim(i + 1)).join('')}<g font-family="Pretendard Variable,Pretendard,sans-serif" font-weight="800" font-size="4.500" text-anchor="middle">${Array.from({ length: 21 }, (_, i) => num(i + 1)).join('')}</g>
      <path d="M38 87Q35 93 39 99.500H98.500V87Z" fill="#d8f3fa" opacity=".4"/>${[0, 1, 2, 3, 4].map(log).join('')}<rect x=".6" y=".6" width="98.800" height="98.800" rx="1.500" fill="none" stroke="#0f5d99" stroke-width="1.200"/></svg>`;
    return 'data:image/svg+xml,' + encodeURIComponent(svg);
  })();

  /* ---------- 거북이 말 (나무 조각을 옆에서 본 모양) ---------- */
  const COL = ['#d9352f', '#2a7fd4', '#2f9b45', '#c08445', '#7d43b4', '#e8639c', '#4b4e58'];
  const turtle = (c, t = '', flip = 0, soot = 0) => `<svg viewBox="0 0 38 19" aria-hidden="true"><g ${flip ? 'transform="matrix(-1 0 0 1 38 0)"' : ''}><path d="M2 18Q1.500 5 15 3.500Q24 3 27.500 8.500Q29 4.500 33 5Q37 6 36.500 10Q36 13.500 30 13.500L29.500 18H22Q20 14 15 14.200Q10 14 8.500 18Z" fill="${c}" stroke="rgba(0,0,0,.5)" stroke-width="1" stroke-linejoin="round"/><path d="M4.500 11Q7 5.500 15 5.200Q21 5 24.500 7.600" fill="none" stroke="#fff" stroke-width="1.500" stroke-linecap="round" opacity=".5"/><circle cx="33.200" cy="8.300" r="1" fill="#fff"/>${soot ? '<g fill="#1d1a18"><path d="M6 14q1-7 7-6q2 4-1 7q-4 2-6-1z" opacity=".62"/><path d="M19 5.500q5 0 5.500 4q-3 3-6 1q-2-3 .5-5z" opacity=".7"/><path d="M30.500 6q3-1.500 4.500 .6q-1 2-3.500 1.700z" opacity=".55"/><circle cx="16.500" cy="12" r="1.500" opacity=".5"/><circle cx="9.500" cy="6.200" r="1.200" opacity=".6"/><circle cx="26" cy="13" r="1.400" opacity=".55"/></g><g fill="none" stroke="#4a4541" stroke-width="1.100" stroke-linecap="round" opacity=".75"><path d="M10 2.500q-1.500-1 0-2.200M20 2.200q1.500-1 .2-2.100"/></g>' : ''}</g>${t ? `<text x="${flip ? 22.8 : 15.2}" y="13.900" text-anchor="middle" font-size="${[9.5, 9.5, 9.5, 8.8, 6.9][[...t].length] || 6.9}" letter-spacing="-.4" font-weight="800" fill="#fff" stroke="#15171f" stroke-width="2" stroke-linejoin="round" paint-order="stroke">${t}</text>` : ''}</svg>`;

  /* ---------- 주사위: 벽과 다른 주사위에 부딪히며 구르다 멈춤. 같은 씨앗이면 모든 기기에서 똑같이 구름 ---------- */
  const SZ = 8.2, HZ = 60, mul = (A, B) => A.map(r => [0, 1, 2].map(j => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
  const rot = (x, y, z, t) => { const c = Math.cos(t), s = Math.sin(t), k = 1 - c; return [[c + x * x * k, x * y * k - z * s, x * z * k + y * s], [y * x * k + z * s, c + y * y * k, y * z * k - x * s], [z * x * k - y * s, z * y * k + x * s, c + z * z * k]]; };
  const Q = Math.PI / 2, FACE = { 1: ['Y', 0], 6: ['Y', 2], 3: ['Y', 1], 4: ['Y', -1], 2: ['X', 1], 5: ['X', -1] };
  const up = v => { const [ax, n] = FACE[v]; return ax === 'X' ? rot(1, 0, 0, -n * Q) : rot(0, 1, 0, -n * Q); };
  const cache = new Map();
  function path(d, others) {                               // d = { v 눈, s 씨앗 }. 겹치거나 너무 빨리 멈추면 다음 씨앗으로
    const key = d.s + ':' + d.v; if (cache.has(key)) return cache.get(key); let r = null, best = -99;
    for (let k = 0; k < 250; k++) { const q = toss({ v: d.v, s: d.s + k * 7919 }, others), free = others.every(o => Math.hypot(q.x - o.x, q.y - o.y) > SZ * 1.25), g = (free ? 0 : -9) + Math.min(q.T, 2); if (g > best) { best = g; r = q; } if (free && q.T > 1.55 && q.T < 2.6) { r = q; break; } }
    cache.set(key, r); if (cache.size > 40) cache.delete(cache.keys().next().value); return r;
  }
  function toss(d, others) {
    const R = rnd(d.s), a = ARENA.a - SZ * .62, b = ARENA.b - SZ * .62, th = R() * 6.2832; let x = Math.cos(th) * a * .96, y = Math.sin(th) * b * .96, dir = Math.atan2(-y, -x) + (R() - .5) * 1.1, v = 112 + R() * 28, vx = Math.cos(dir) * v, vy = Math.sin(dir) * v;
    const P = [[x, y]], hit = [0];
    for (let i = 0; i < 260; i++) {
      v = Math.hypot(vx, vy); const nv = v - (15 + .85 * v) / HZ; if (nv <= 1.5) break; vx *= nv / v; vy *= nv / v; x += vx / HZ; y += vy / HZ; let nx = 0, ny = 0, m = 0;
      const e = (x / a) ** 2 + (y / b) ** 2; if (e > 1) { nx = -x / (a * a); ny = -y / (b * b); m = Math.hypot(nx, ny); const k = 1 / Math.sqrt(e); x *= k; y *= k; }
      else for (const o of others) { const dx = x - o.x, dy = y - o.y, r = Math.hypot(dx, dy) || .01; if (r < SZ * 1.32) { nx = dx; ny = dy; m = r; x = o.x + dx / r * SZ * 1.32; y = o.y + dy / r * SZ * 1.32; break; } }
      if (m) { nx /= m; ny /= m; const dot = vx * nx + vy * ny; if (dot < 0) { vx -= 1.78 * dot * nx; vy -= 1.78 * dot * ny; hit.push(P.length / HZ); } }
      P.push([x, y]);
    }
    let M = mul(rot(0, 0, 1, R() * 6.2832), up(d.v)); const F = Array(P.length); F[P.length - 1] = M;   // 끝 모양에서 거꾸로 굴려서, 멈추면 정해진 눈이 위로 옴
    for (let i = P.length - 1; i > 0; i--) { const dx = P[i][0] - P[i - 1][0], dy = P[i][1] - P[i - 1][1], l = Math.hypot(dx, dy); if (l > 1e-4) M = mul(rot(-dy / l, dx / l, 0, -l / (SZ / 2)), M); F[i - 1] = M; }
    const T = (P.length - 1) / HZ, Z = t => { let s = 0, w = .34, h = 7; while (h > .4) { if (t < s + w) { const q = (t - s) / w; return 4 * h * q * (1 - q); } s += w; w *= .74; h *= .5; } return 0; };
    { let s = 0, w = .34; while (s < T * .7 && w > .06) { s += w; hit.push(s); w *= .74; } }
    return { P, F, T, Z, hit: hit.sort((p, q) => p - q), x: P.at(-1)[0], y: P.at(-1)[1] };
  }
  const all = L => { const done = []; return L.map(d => { const p = path(d, done); done.push(p); return p; }); };
  const PIP = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
  const cube = i => `<div class="ma-die" data-d="${i}"><i class="sh"></i><div class="cb">${[1, 2, 3, 4, 5, 6].map(v => `<div style="transform:rotate${FACE[v][0]}(${FACE[v][1] * 90}deg) translateZ(calc(var(--z)/2))">${Array.from({ length: 9 }, (_, k) => `<b${PIP[v].includes(k) ? ' class="p"' : ''}></b>`).join('')}</div>`).join('')}</div></div>`;
  function pose(el, p, t) {
    const i = Math.min(p.P.length - 1, Math.max(0, t * HZ)), k = Math.floor(i), n = Math.min(p.P.length - 1, k + 1), f = i - k, x = p.P[k][0] + (p.P[n][0] - p.P[k][0]) * f, y = p.P[k][1] + (p.P[n][1] - p.P[k][1]) * f, z = t >= p.T ? 0 : p.Z(t), M = p.F[f < .5 ? k : n];
    el.style.left = ARENA.x + x + '%'; el.style.top = ARENA.y + y + '%';
    el.lastElementChild.style.transform = `translateY(${-z * 9}%) scale(${1 + z * .035}) rotateX(24deg) matrix3d(${[0, 1, 2].map(c => [M[0][c], M[1][c], M[2][c], 0].map(q => q.toFixed(4)).join()).join()},0,0,0,1)`;
    el.firstElementChild.style.transform = `translate(${z * 5}%,${z * 7}%) scale(${1 + z * .03})`; el.firstElementChild.style.opacity = .42 - z * .03;
  }

  /* ---------- 소리 ---------- */
  let ac = null; const wake = () => { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch { } };
  addEventListener('pointerdown', wake, true);
  function score(x, kind, t, hits = []) {
    const out = x.createDynamicsCompressor(), vol = x.createGain(); vol.gain.value = .85; out.connect(vol); vol.connect(x.destination);
    const tone = (f, at, len, o = {}) => { const s = x.createOscillator(), g = x.createGain(); s.type = o.w || 'sine'; s.frequency.setValueAtTime(f, t + at); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + at + len); g.gain.setValueAtTime(.0001, t + at); g.gain.exponentialRampToValueAtTime(o.v || .3, t + at + (o.a || .004)); g.gain.exponentialRampToValueAtTime(.0001, t + at + len); s.connect(g); g.connect(out); s.start(t + at); s.stop(t + at + len + .05); };
    const noise = (at, len, f, v, type = 'bandpass', q = 1, pw = 2) => { const n = Math.ceil(x.sampleRate * len), b = x.createBuffer(1, n, x.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** pw; const s = x.createBufferSource(), k = x.createBiquadFilter(), g = x.createGain(); s.buffer = b; k.type = type; k.frequency.value = f; k.Q.value = q; g.gain.value = v; s.connect(k); k.connect(g); g.connect(out); s.start(t + at); };
    if (kind === 'roll') { const T = hits.at(-1) || 1.5; hits.slice(0, -1).forEach((h, i) => { const v = Math.max(.12, .85 * (1 - h / T)); noise(h, .05, 2300 + (i * 397 % 900), v * 1.5, 'bandpass', 3); tone(620 + (i * 211 % 300), h, .05, { v: v * .4, w: 'triangle', to: 300 }); });
      for (let s = .1, g = .055; s < T; s += g, g *= 1.085) noise(s, .028, 1500 + (s * 7919 % 900), .5 * (1 - s / T) + .1, 'bandpass', 4);   // 모서리가 톡톡 닿는 소리: 점점 느려짐
      noise(T, .06, 1300, .7, 'bandpass', 2); tone(260, T, .09, { v: .35, to: 150, w: 'triangle' }); }
    if (kind === 'boom') { noise(0, .06, 5000, 1.2, 'highpass'); noise(0, 1.3, 420, 1.6, 'lowpass', .7, 3); noise(.03, .7, 1300, .8, 'bandpass', .6, 3); tone(150, 0, 1.1, { to: 28, v: .95 }); tone(92, .05, .9, { to: 30, v: .5, w: 'sawtooth' }); [.32, .45, .56, .71, .9].forEach((a, i) => noise(a, .09, 900 + i * 420, .32)); [[392, .75], [370, .97], [349, 1.19]].forEach(([f, a]) => tone(f, a, .2, { w: 'triangle', v: .22 })); tone(262, 1.41, .5, { w: 'triangle', to: 196, v: .24 }); }
    if (kind === 'hop') hits.forEach((h, i) => tone(300 + i % 2 * 60, h, .08, { v: .2, to: 460 }));
    if (kind === 'egg') { [784, 988, 1175, 1568].forEach((f, i) => tone(f, i * .09, .3, { v: .22, w: 'triangle' })); tone(2349, .4, .5, { v: .08 }); }
  }
  const on = () => BG.load('bg.sound', true) !== false; const last = {};
  function play(kind, hits) {
    if (!on()) return; const w = (() => { try { return parent !== window && location.hash.startsWith('#sim-') && parent.MA || null; } catch { return null; } })(); if (w) return w.play(kind, hits);   // 화면 나누기에서는 바깥에서 한 번만
    const now = Date.now(); if (now - (last[kind] || 0) < 500) return; last[kind] = now; wake(); if (ac && ac.state !== 'closed') try { score(ac, kind, ac.currentTime + .03, hits); } catch { }
  }
  return { board, spot, raft, STEP, stack, turtle, COL, ARENA, SZ, all, cube, pose, RM, play, score, on, toggle: () => BG.save('bg.sound', !on()) };
})();
window.MA = MA;
