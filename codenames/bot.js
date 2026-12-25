/* 컴퓨터 상대 - 코드네임: 팀장은 여러 단어를 묶는 힌트를, 팀원은 자기만의 느낌으로 단어를 고름 */
/* 팀장과 팀원은 서로의 생각을 모름. 팀원은 힌트 말만 보고, 저마다 다른 느낌(feel)으로 고름. 지난 힌트도 기억함 */
BOT.codenames = {
  words: 1,
  delay: G => G.stage === 'team' ? 900 : G.stage === 'clue' ? 4500 + B.R(3500) : 2300 + B.R(2200),
  feel: (h, w) => Math.sqrt(W.sim(h, w)) * (B.my('잇' + h + w) < B.sk(.5, .86) ? 1 : .3) + Math.pow(B.my('딴' + h + w), 2.2) * B.sk(.72, .34),
  act(G, i, M, { id, g }) {
    const L = g.lib, my = G.team[id], me = BOT.codenames; if (G.stage === 'team') return { do: 'go', v: L.plan(G) }; const nm = G.words.map(w => answersOf(w)[0]), on = B.range(0, 24).filter(k => !G.open[k]);
    if (G.stage === 'clue') {
      const mine = on.filter(k => G.role[k] === my), rest = on.filter(k => G.role[k] !== my), ban = on.flatMap(k => answersOf(G.words[k])), used = G.log.filter(l => l[0] === my).map(l => l[1]), foe = on.filter(k => G.role[k] === L.other(my)).length, bold = B.my('배짱') * .5 + (mine.length > foe + 1 ? .35 : 0) + B.r() * .25;
      // 이번에 몇 개를 묶어 볼지: 사람마다, 때마다 다름. 지고 있으면 더 크게
      const aim = B.odds([1, 2, 3, 4], n => [0, .8 - bold, 2.3, .55 + bold * 1.5, .1 + bold * .7][n]), cand = []; for (const h of W.hintsAll(mine.map(k => nm[k]))) {
        if (used.includes(h) || h.length > 7 || /\s/.test(h) || !mine.some(k => W.sim(h, nm[k]) > .1) || ban.some(w => W.bad(h, w))) continue; const v = k => W.sim(h, nm[k]) * (1 + (B.my('봄' + h + nm[k]) - .5) * B.sk(.9, .15)), S = mine.map(v).sort((a, b) => b - a), x = Math.max(0, ...rest.filter(k => G.role[k] === 'x').map(v)), r = Math.max(0, ...rest.map(k => v(k) * (G.role[k] === 'n' ? bold > .55 ? .35 : .7 : 1))), line = Math.max(.05, r * (1.12 - bold * .4) + .012, x * 1.5 + .02), n = S.filter(z => z > line).length; if (!n) continue;
        cand.push({ h, n, s: -Math.abs(aim - Math.min(n, 4)) * (n < aim ? 1.4 : .5) + S[Math.min(n, aim) - 1] - r * .7 - x });
      }
      const b = B.best(cand, c => c.s, .07); if (b) return { do: 'clue', t: b.h, n: Math.min(b.n, Math.max(aim, Math.min(b.n, 2))) }; const k = B.one(mine), h = W.hints(nm[k], ban).find(x => !used.includes(x)) || W.fill.find(f => !used.includes(f) && !ban.some(w => W.bad(f, w))); return { do: 'clue', t: h, n: 1 };
    }
    if (G.stage !== 'guess' || G.cap[my] === id) return null;
    const T = G.log.length, mates = G.players.filter(p => G.team[p.id] === my && G.cap[my] !== p.id), human = mates.some(p => !p.id.startsWith('com')), bots = mates.filter(p => p.id.startsWith('com')), lead = bots[0].id === id;
    if (M.T !== T) {   // 새 힌트를 들으면 다시 생각함. 지난번 표시는 지움
      M.T = T; M.mk = (M.my || []).filter(k => !G.open[k] && G.mark[my][k] === 1); M.my = []; M.did = 0;
      // 지난 힌트 가운데 덜 맞힌 것: 그 차례에 맞힌 우리 팀 단어 수만큼은 썼다고 여김(틀릴 수도 있음)
      M.old = G.log.slice(0, -1).filter(l => l[0] === my && l[2]).map(l => ({ h: l[1], left: l[2] - l[3].filter(p => p[1] === my).length })).filter(o => o.left > 0);
    }
    if (M.mk.length) { const k = M.mk.shift(); return G.mark[my][k] === 1 ? { do: 'mark', i: k, s: 0 } : null; }
    const vote = k => mates.filter(p => p.id !== id).length && G.mark[my][k] === 1 ? .16 : 0, R = on.map(k => [k, me.feel(G.clue.t, nm[k]) + vote(k)]).sort((a, b) => b[1] - a[1]), O = M.old.length ? on.map(k => [k, Math.max(...M.old.map(o => me.feel(o.h, nm[k])))]).sort((a, b) => b[1] - a[1]) : [], goal = Math.max(1, G.clue.n || 2), want = goal - G.hit;
    // 이번 힌트를 먼저, 다 했으면 지난번에 남은 힌트를 떠올림. 자신 없으면 넘기자고 함
    const gut = B.sk(.34, .44) - B.my('모험') * .16; let pick = null; if (!G.hit) pick = R[0][0]; else if (want > 0 && (R[0][1] > gut || B.my('질러' + T + G.hit) < .3)) pick = R[0][0]; else if (O.length && O[0][1] > gut + .12) pick = O[0][0];
    if (human || !lead) {
      const ks = [...R.filter(x => x[1] > gut).slice(0, Math.max(1, want)).map(x => x[0]), ...(want < 1 && O[0]?.[1] > gut + .12 ? [O[0][0]] : [])], key = T + ':' + G.hit; if (M.key !== key) { M.key = key; M.q = ks; } const k = M.q.shift(); if (k != null && !G.mark[my][k] && !G.open[k]) { (M.my ||= []).push(k); return { do: 'mark', i: k, s: 1 }; }
      if (!G.hit || G.halt.includes(id)) return null; const boss = human ? mates.filter(p => !p.id.startsWith('com')) : [bots[0]]; return boss.every(p => G.halt.includes(p.id)) ? { do: 'stop', on: 1 } : null;   // 사람(또는 이끄는 컴퓨터)이 넘기자고 하면 따름
    }
    if (pick == null) return G.halt.includes(id) ? null : { do: 'stop', on: 1 }; if (bots.length > 1 && !M.did && !G.hit) { M.did = 1; return null; }
    if (G.mark[my][pick] !== 2) return { do: 'mark', i: pick, s: 2 }; return { do: 'pick', i: pick };
  },
};
