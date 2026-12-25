/* 컴퓨터 상대 - 사보타지: 광부는 금 쪽으로 길을 잇고 도구를 고침. 방해꾼은 슬쩍 막다른 길을 놓고 도구를 망가뜨림 */
BOT.saboteur = {
  delay: () => 1900 + B.R(1200),
  see(G, i, M) { const L = G.log.slice(M.ln > G.log.length ? 0 : M.ln || 0); M.ln = G.log.length; M.sus ||= {}; if (M.rd !== G.rd) { M.rd = G.rd; M.sus = {}; } if (M.last === G.log.join('|')) return; M.last = G.log.join('|'); G.D.forEach((d, j) => { const nm = K.nm(G, j) + ' 님이'; const t = G.log.at(-1) || ''; if (!t.startsWith(nm)) return; if (t.includes('망가뜨렸')) M.sus[j] = (M.sus[j] || 0) + 1; if (t.includes('고쳤')) M.sus[j] = (M.sus[j] || 0) - .7; if (t.includes('무너뜨렸')) M.sus[j] = (M.sus[j] || 0) + .5; }); const dd = Object.values(G.B).filter(c => c.o && !c.o[4]).length; if (dd > (M.dd || 0)) { const j = G.D.findIndex((_, q) => (G.log.at(-1) || '').startsWith(K.nm(G, q) + ' 님이 길')); if (j >= 0) M.sus[j] = (M.sus[j] || 0) + 1.2; } M.dd = dd; },
  act(G, i, M, { g }) {
    const X = g.lib, d = G.D[i], BB = X.cover(G.B), note = Object.fromEntries(d.note), gold = [-2, 0, 2].filter(y => BB['8,' + y]?.hide && note['8,' + y] !== 0), sure = [-2, 0, 2].find(y => note['8,' + y] === 1), aim = sure != null ? [sure] : gold.length ? gold : [0], far = Bd => { const { open } = X.reach(Bd); let m = 99; open.forEach(k => { const [x, y] = k.split(',').map(Number); aim.forEach(a => m = Math.min(m, Math.abs(8 - x) + Math.abs(a - y) * .9)); }); return m; }, base = far(BB), bad = d.r === 1, near = base <= 4, sus = j => M.sus?.[j] || 0, m = [];
    d.h.forEach((c, k) => {
      if (c.k === 'path' && !d.bad.length) for (const f of [0, 1]) { const o = f ? X.turn(c.o) : c.o; for (const p of X.spots(BB, o, G.cfg.wide)) { const v = far({ ...BB, [p]: { o } }), gain = base - v; m.push([{ do: 'path', k, f, p }, bad ? (near ? (o[4] ? -gain * 2 : 6 + (gain < 0 ? 2 : 0)) : o[4] ? 1.4 - Math.abs(gain) * .7 : 1) : o[4] ? gain * 3 + .8 : gain < 0 ? -8 : -3]); } }
      if (c.k === 'break') G.D.forEach((e, j) => { if (j !== i && !e.bad.includes(c.t)) m.push([{ do: 'tool', k, j }, bad ? (e.bad.length ? 1 : near ? 6 : 3) - sus(j) : sus(j) >= 1 ? 3.4 + sus(j) - e.bad.length * 2 : -2]); });
      if (c.k === 'fix') G.D.forEach((e, j) => { if (c.f.some(t => e.bad.includes(t))) m.push([{ do: 'tool', k, j }, j === i ? 7 : bad ? -1 : 3 - sus(j) * 2]); });
      if (c.k === 'map' && sure == null) [-2, 0, 2].filter(y => BB['8,' + y]?.hide && note['8,' + y] == null).forEach(y => m.push([{ do: 'map', k, p: '8,' + y }, bad ? 1.6 : 4]));
      if (c.k === 'rock') Object.keys(BB).forEach(p => { const b = BB[p]; if (b.st || b.hide || p.startsWith('8,') && [-2, 0, 2].includes(+p.split(',')[1])) return; const Q = { ...BB }; delete Q[p]; const v = far(Q); m.push([{ do: 'rock', k, p }, bad ? (v - base) * 1.6 + (near ? 1 : -1) : !b.o[4] ? 1.5 + (base - v) * 2 : -9]); });
      m.push([{ do: 'drop', k }, c.k === 'rock' ? (bad ? -3 : -.4) : c.k === 'map' && sure != null ? 0 : c.k === 'break' ? (bad ? -3 : -.3) : c.k === 'path' ? (c.o[4] === (bad ? 0 : 1) ? -1.4 : -.1) : -1]);
    }); return B.best(m, x => x[1], .5)[0];
  },
};
