/* 컴퓨터 상대 - 라스베가스: 지금 받을 돈과 남은 주사위를 함께 따져 놓을 곳을 고름 */
{
const pay = (c, n) => { const L = c.d.map((x, i) => [x, i]).filter(([x]) => x && c.d.filter(y => y === x).length === 1).sort((a, b) => b[0] - a[0]), w = Array(n).fill(0); c.b.forEach((v, j) => { if (L[j]) w[L[j][1]] += v; }); return w; };
BOT.lasvegas = {
  act(G, i) {
    return { do: 'put', v: B.best([...new Set(G.dice)], v => { const n = G.dice.filter(x => x === v).length, c = G.C[v - 1], a = pay(c, G.N), z = pay({ b: c.b, d: c.d.map((x, j) => j === i ? x + n : x) }, G.N), others = B.sum(a.map((x, j) => j === i ? 0 : Math.max(0, x - z[j]))), lead = c.d[i] + n - Math.max(0, ...c.d.filter((_, j) => j !== i)); return (z[i] - a[i]) + others * .3 + B.clamp(lead, -2, 3) * .5 + c.b[0] * .12 - (G.D[i].left > n ? (n - 1) * .55 : 0); }, .8) };
  },
};
}
