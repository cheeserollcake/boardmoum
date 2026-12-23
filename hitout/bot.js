/* 컴퓨터 상대 - 히트&아웃: 자주 고르는 곳을 섞어 상대가 읽기 어렵게 함. 최근에 숨긴 곳도 살핌 */
BOT.hitout = {
  delay: () => 1700 + B.R(1300),
  see(G, i, M) { const h = M.h ||= []; if (G.stage === 'hide' && M.b && M.hf === G.half) { h.push(M.b); if (h.length > 6) h.shift(); } M.b = G.stage === 'bat' && G.t === i ? 0 : M.b; },
  act(G, i, M) { if (G.stage === 'hide') return { do: 'hide', b: B.odds([1, 2, 3, 4], b => [3.2, 2.7, 2.2, 1.9][b - 1]) }; const two = G.outs === 2; return { do: 'open', b: B.odds([1, 2, 3, 4].filter(b => !G.open.includes(b)), b => two ? [3, 2.6, 2.3, 2.2][b - 1] : [2.4, 2.4, 2.4, 2.6][b - 1]) }; },
};
