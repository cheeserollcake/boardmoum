/* 컴퓨터 상대 - 스트라이크: 경기장에 맞힐 눈이 많을 때만 더 던짐 */
BOT.strike = { delay: () => 1100 + B.R(500), act(G, i) { if (G.all) return { do: 'all' }; if (!G.threw) return { do: 'throw' }; const k = new Set(G.A).size, n = G.D[i].n; return { do: k / 6 * (1 + G.A.length / Math.max(1, k)) > 1.05 + (n < 3 ? .5 : 0) + (B.r() - .5) * .3 ? 'throw' : 'stop' }; } };
