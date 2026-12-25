/* 컴퓨터 상대 - 해저탐험: 남은 공기와 거리를 어림해 언제 돌아설지 정함 */
BOT.deepsea = {
  delay: () => 900 + B.R(500),
  act(G, i) {
    const d = G.D[i], w = d.bag.length, load = B.sum(G.D.map(e => e.safe ? 0 : e.bag.length)), out = G.D.filter(e => !e.safe).length;
    const need = p => { const v = Math.max(.7, 4 - w); return p / (v + .8 * out / 3); }, turns = (x = 0) => B.sk(.9, 0) * (B.my('욕심') * 6 - 2) + G.air / Math.max(.7, load + x + out * .22);   // 돌아가는 데 걸리는 차례 수, 남은 차례 수
    if (G.stage === 'dir') return { do: 'go', up: d.pos >= G.path.length - 2 || w > 0 && (need(d.pos + 1) > turns() - 1.6 || w >= 3 || w === 2 && d.pos > 12 && B.r() < .7) }; if (G.stage === 'go') return { do: 'go' };
    const c = G.path[d.pos]; if (!c) { if (w && d.up && (d.pos + 1) / Math.max(.8, 4 - w) > turns() + 1) return { do: 'drop', k: d.bag.map((b, k) => [B.sum(b.map(x => x.l + 1)), k]).sort((a, b) => a[0] - b[0])[0][1] }; return { do: 'pass' }; }
    const lv = Math.max(...c.map(x => x.l)), v2 = Math.max(.6, 3 - w), can = (d.pos + 1) / v2 < turns(1) - .4; if (!can && !(w === 0 && lv >= 1)) return { do: 'pass' }; return d.up ? { do: 'take' } : lv >= 1 || w === 0 && B.r() < .35 ? { do: 'take' } : { do: 'pass' };
  },
};
