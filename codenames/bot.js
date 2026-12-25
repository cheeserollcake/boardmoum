/* 컴퓨터 상대 - 코드네임: 팀장은 우리 단어만 묶는 힌트를, 팀원은 힌트와 가장 가까운 단어를 고름 */
BOT.codenames = {
  words: 1,
  delay: G => G.stage === 'team' ? 900 : G.stage === 'clue' ? 4500 + B.R(3000) : 2000 + B.R(1200),
  act(G, i, M, { id, g }) {
    const L = g.lib, my = G.team[id]; if (G.stage === 'team') return { do: 'go', v: L.plan(G) }; const nm = G.words.map(w => answersOf(w)[0]), on = B.range(0, 24).filter(k => !G.open[k]);
    if (G.stage === 'clue') {
      const mine = on.filter(k => G.role[k] === my), rest = on.filter(k => G.role[k] !== my), ban = on.flatMap(k => answersOf(G.words[k])), H = [...new Set(mine.flatMap(k => W.hints(nm[k], ban)))], used = G.log.filter(l => l[0] === my).map(l => l[1]);
      let best = null; for (const h of H) { if (used.includes(h)) continue; const hit = mine.filter(k => W.rel(h, nm[k]) >= .7), bad = rest.reduce((m, k) => Math.max(m, W.rel(h, nm[k]) * (G.role[k] === 'x' ? 1.6 : 1)), 0); if (bad >= .5) continue; const s = Math.min(hit.length, 3) + B.sum(hit.map(k => W.rel(h, nm[k]))) * .2 - bad + B.r() * .3; if (!best || s > best.s) best = { h, n: hit.length, s }; }
      if (best) return { do: 'clue', t: best.h, n: Math.max(1, Math.min(3, best.n)) }; const h = W.fill.find(f => !used.includes(f) && !ban.some(w => W.bad(f, w))); return { do: 'clue', t: h, n: 1 };
    }
    if (G.stage !== 'guess' || G.cap[my] === id) return null; const R = W.rank([G.clue.t], on.map(k => nm[k])).map(([w, s]) => [on.find(k => nm[k] === w), s]), key = G.log.length + ':' + G.hit, want = Math.max(1, G.clue.n) - G.hit, human = G.players.some(p => G.team[p.id] === my && !p.id.startsWith('com') && G.cap[my] !== p.id);
    if (human) { if (M.k !== key) { M.k = key; M.q = R.filter(x => x[1] >= .3).slice(0, Math.max(1, want)).map(x => x[0]); } const k = M.q.shift(); return k != null && !G.mark[my][k] ? { do: 'mark', i: k, s: 1 } : null; }   // 사람이 팀원이면 후보만 표시하고 여는 것은 맡김
    const lead = G.players.filter(p => G.team[p.id] === my && G.cap[my] !== p.id)[0].id; if (lead !== id) return null; const [k, s] = R[0]; if (G.hit && (want <= 0 || s < .3)) return { do: 'stop' }; if (G.mark[my][k] !== 2) return { do: 'mark', i: k, s: 2 }; return { do: 'pick', i: k };
  },
};
