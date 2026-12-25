/* 컴퓨터 상대 - 셈셈 스피드 사칙연산: 실력에 따라 빠르고 정확하게 계산함 */
BOT.semcalc = { race: 1, delay: G => 5500 + B.R(7000) + (G.Q.o > 1 ? 1500 : 0), act: (G, i, M, { g }) => ({ do: 'ans', v: g.lib.ans(G.Q) + (B.ok(.87) ? 0 : 1 + B.R(2)) }) };
