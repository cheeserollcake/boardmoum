/* 컴퓨터 상대 - 라온: 아는 낱말 가운데 타일로 만들 수 있는 것을 찾음. 서툴수록 아는 낱말이 적음 */
{
const NO = /[다기]$|^(둘이|끈적|참잘했어요|김연아|마리오|소닉|스파이더맨|유재석|손흥민|일곱|여덟|다섯)$/;
const words = L => W.raon ||= [...new Set([...Object.values(ASSOC).map(e => e.w), ...CATS.flatMap(c => c.a), ...Object.values(ASSOC).flatMap(e => e.h).filter(w => w.length > 1 && !NO.test(w))])].filter(w => /^[가-힣]{1,6}$/.test(w)).map(w => { const f = L.split(w), c = L.count(f); return { w, f, c, n: f.length }; });
const know = (L, a = .3) => words(L).filter(x => B.my('라' + x.w) < B.sk(a, 1.02)), fits = (c, m) => { for (const k in c) if (c[k] > (m[k] || 0)) return false; return true; }, minus = (m, c) => { const o = { ...m }; for (const k in c) o[k] = (o[k] || 0) - c[k]; return o; }, size = m => { let n = 0; for (const k in m) if (m[k] > 0) n += m[k]; return n; };
/* 재결합: 내 타일만으로, 또는 가운데 낱말 하나를 쪼개 낱말 한두 개로 다시 만들기 */
function mix(G, i, L) {
  const d = G.D[i], hand = L.count(d.J), K0 = know(L, .12).filter(x => x.w.length > 1), out = [];
  K0.filter(x => fits(x.c, hand)).forEach(x => out.push({ P: [], W: [x], n: x.n }));
  if (d.reg) shuffle(G.C.map((_, k) => k)).slice(0, Math.round(B.sk(1, 7))).forEach(k => {
    const old = L.count(G.C[k].B), all = { ...hand }; for (const b in old) all[b] = (all[b] || 0) + old[b]; const on = G.C[k].B.length, A = K0.filter(x => x.w !== G.C[k].w && fits(x.c, all)), some = A.filter(x => Object.keys(x.c).some(b => old[b]));
    for (const x of some) { const rest = minus(old, x.c); if (!size(rest)) { if (x.n > on) out.push({ P: [k], W: [x], n: x.n - on }); continue; } if (B.q < .35) continue; const pool = minus(all, x.c); for (const y of A) if (y.w > x.w && fits(y.c, pool) && fits(Object.fromEntries(Object.entries(rest).filter(([, v]) => v > 0)), y.c) && x.n + y.n > on) out.push({ P: [k], W: [x, y], n: x.n + y.n - on }); }
  });
  const x = B.best(out, o => o.n + (o.n === d.J.length ? 50 : 0), 1); return x ? { do: 'mix', P: x.P, W: x.W.map(o => ({ w: o.w, B: o.f })) } : { do: 'draw', v: d.J.filter(c => 'ㅏㅑㅣ'.includes(c)).length < d.J.length * .42 ? 1 : 0 };
}
/* 가로세로: 놓인 글자에 걸치거나 떨어뜨려 놓으면서 점수가 가장 높은 낱말을 한 글자씩 놓음 */
function cross(G, i, L) {
  const d = G.D[i], g = {}, J = L.count(d.J), O = [], at = (x, y) => g[x + ',' + y]; for (const p in d.g) g[p] = d.g[p].c; const _ = 0;
  for (const x of shuffle(know(L, .15)).slice(0, Math.round(B.sk(120, 1600)))) {
    if (Object.keys(x.c).filter(b => x.c[b] > (J[b] || 0)).length > 2) continue; const C = [...x.w], n = C.length; if (d.used?.includes(x.w)) continue;
    if (n > B.sk(2, 7)) continue; const H = Object.keys(d.g), Q = []; for (const p of H) { const o = C.indexOf(g[p]), [a, b] = p.split(',').map(Number); if (o >= 0 && n > 1) Q.push([a - o, b, 1, 0], [a, b - o, 0, 1]); } if (fits(x.c, J)) for (let k = 0; k < (H.length ? 5 : 1); k++) Q.push(H.length ? [B.R(L.GW), B.R(L.GH), ...(B.r() < .5 ? [1, 0] : [0, 1])] : [2, 2, 1, 0]);
    for (const [X, Y, dx, dy] of Q) { if (X < 0 || Y < 0 || X + dx * (n - 1) >= L.GW || Y + dy * (n - 1) >= L.GH) continue;
      if (at(X - dx, Y - dy) || at(X + dx * n, Y + dy * n)) continue; let bad = 0, hit = 0; const S = []; for (let k = 0; k < n && !bad; k++) { const a = X + dx * k, b = Y + dy * k, c = at(a, b); if (c) { if (c !== C[k]) bad = 1; hit++; continue; } if (at(a - dy, b - dx) || at(a + dy, b + dx)) bad = 1; S.push([C[k], a + ',' + b]); }
      if (bad || !S.length || n < 2 && hit) continue; const f = S.flatMap(s => L.split(s[0])); if (!fits(L.count(f), J)) continue; O.push({ S, v: L.pt(n) - f.length * .55 + hit * .5 + (f.length === d.J.length ? 10 : 0) });
    }
  }
  const o = B.best(O, y => y.v, 1.5); return o ? o.S.map(([c, p]) => ({ do: 'set', B: L.split(c), p })) : null;
}
BOT.raon = {
  race: 1,
  delay: G => G.stage === 'free' ? B.sk(26000, 9000) * (.7 + B.r() * .6) : G.stage === 'make' ? 3000 + B.R(3500) : G.stage === 'cho' ? 3500 + B.R(5000) : G.stage === 'call' ? 6000 + B.R(8000) : G.stage === 'word' || G.stage === 'turn' ? 4500 + B.R(4000) : 1300 + B.R(1300),
  act(G, i, M, { g }) {
    const L = g.lib, d = G.D[i], s = G.stage; if (s === 'free') { const x = B.odds(shuffle(know(L, .3)).slice(0, 40), y => 9 - Math.min(8, y.n)); return x && !d.said.some(o => o.w === x.w) && DICT.has(x.w) ? { do: 'put', w: x.w, B: x.f } : null; } if (s === 'topic') return { do: 'topic', c: B.one(G.tp) }; if (s === 'judge') return { do: 'judge', bad: G.L.flatMap((L, j) => j === i ? [] : L.flatMap((o, k) => o.dic ? [] : [[j, k]])) }; if (s === 'vote') return { do: 'v', y: G.try.W.every(o => DICT.has(o.w)) };   // 사전에 없는 말은 인정하지 않음
    if (s === 'turn') return mix(G, i, L);
    if (s === 'make') { if (M.rd !== G.rd) { M.rd = G.rd; M.S = []; M.k = 0; } if (!M.S.length) { if (M.k++ >= B.sk(1.5, 14)) return { do: 'fin' }; M.S = cross(G, i, L) || []; if (!M.S.length) return { do: 'fin' }; } return M.S.shift(); }
    if (s === 'cho') { const O = CATS[G.tc].a.filter(w => /^[가-힣]+$/.test(w) && !G.all.includes(w) && B.my('초' + w) < B.sk(.45, 1.05)).map(w => { const C = L.cho(w), a = L.take(d.J, C) ? C.length : L.take(d.J, C.slice(0, 1)) && C[0] !== C[1] ? 1 : 0; return { w, a }; }).filter(x => x.a); return O.length ? { do: 'cho', w: B.best(O, x => x.a, .6).w } : { do: 'fin' }; }
    const J = L.count(G.J), C = know(L, .2).filter(x => fits(x.c, J)); if (s === 'word') { const n = G.bids.at(-1).n, x = C.find(y => y.w === M.w && y.n >= n) || C.find(y => y.n >= n); return x ? { do: 'add', B: x.f, w: x.w } : { do: 'no' }; }
    if (M.rd !== G.rd) { M.rd = G.rd; M.b = shuffle(C).slice(0, Math.round(B.sk(4, 60))).sort((a, b) => a.n - b.n).at(-1); M.w = M.b?.w; } const top = G.bids.at(-1)?.n || 1; return M.b && M.b.n > top && G.bids.at(-1)?.i !== i ? { do: 'bid', n: Math.min(M.b.n, Math.max(top + 1, M.b.n - B.R(3))) } : { do: 'fin' };
  },
};
}
