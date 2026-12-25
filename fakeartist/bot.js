/* 컴퓨터 상대 - 가짜 예술가: 아는 사람은 제목 그림의 윤곽을 한 획씩, 가짜는 이미 그린 것에 덧붙임 */
BOT.fakeartist = {
  words: 1,
  delay: G => G.stage === 'draw' ? 2600 + B.R(1800) : G.stage === 'vote' ? 3000 + B.R(3000) : 1500 + B.R(1200),
  act(G, i, M, { id, g }) {
    const T = g.lib.TITLES, dist = (p, Q) => { let s = 0, n = 0; for (let k = 0; k < p.length; k += 8) { let m = 1e9; for (const q of Q) for (let j = 0; j < q.p.length; j += 6) m = Math.min(m, Math.hypot(p[k] - q.p[j], p[k + 1] - q.p[j + 1])); s += m; n++; } return s / Math.max(1, n); };
    if (G.stage === 'word') { const c = B.one(Object.keys(T)); return { do: 'word', g: c, t: B.one(T[c].split(' ')) }; } if (G.stage === 'look') return { do: 'seen' };
    if (G.stage === 'draw') {
      const n = G.ink.length; let p; if (id !== G.fake) { const K1 = INK.of(G.title).filter(k => k.p.length > 11).slice(0, 12), T1 = K1.filter(k => !G.ink.length || dist(k.p, G.ink) > 45), k = B.r() < B.sk(.72, .96) ? B.odds(T1.length ? T1 : K1, x => 6 - Math.min(5, K1.indexOf(x)) + B.my('f' + G.title + K1.indexOf(x)) * 6) : null;   // 이미 그린 데는 피하고, 저마다 먼저 눈에 띄는 데를 제 손버릇으로 그림
        if (k) { const m = k.p.length / 2, a = Math.floor(m * B.r() * .5), z = Math.min(m, a + Math.max(6, Math.floor(m * (.4 + B.r() * .6)))); p = INK.rough([{ ...k, p: k.p.slice(a * 2, z * 2) }], 1000, 750, B.sd + n, 1, true)[0]?.p; } }
      if (!p) { const q = n ? B.one(G.ink) : null, cx = q ? q.p[0] : 500, cy = q ? q.p[1] : 375, a = 50 + B.R(90), b = 40 + B.R(80), s = B.r() * 6, e = 2 + B.r() * 4; p = []; for (let t = 0; t <= 18; t++) p.push(Math.round(B.clamp(cx + Math.cos(s + e * t / 18) * a, 30, 970)), Math.round(B.clamp(cy + Math.sin(s + e * t / 18) * b, 30, 720))); } return { do: 'line', n, p };
    }
    if (G.stage === 'vote') { const A = g.lib.artists(G), o = A.filter(x => x !== id); if (id === G.fake) return { do: 'vote', who: B.one(o) }; const Q = INK.of(G.title), D = o.map(x => B.avg(G.ink.filter((_, k) => A[k % A.length] === x).map(k => dist(k.p, Q))) + B.nz(22)); return { do: 'vote', who: B.best(o, (x, k) => (x.startsWith('com') ? D[k] : Math.min(D[k], 35) * .7), 22) }; }
    if (G.stage === 'guess') { const L = (T[G.genre] || '').split(' ').filter(Boolean); return { do: 'guess', t: B.r() < B.sk(.06, .55) ? G.title : L.length ? B.one(L) : '모르겠어요' }; }   // 그림을 볼 수 없어 갈래 안에서 짐작함
    if (G.stage === 'judge') return { do: 'judge', yes: W.same(G.guess, G.title) }; return null;
  },
};
