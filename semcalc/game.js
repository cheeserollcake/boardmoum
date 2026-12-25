/* 셈셈 스피드 사칙연산: 더미의 기호와 같은 색 숫자 두 개를 찾아 가장 먼저 계산하기 */
{
const OP = ['+', '−', '×', '÷'], CN = ['빨강', '파랑', '초록', '노랑'], cal = (o, a, b) => o === 0 ? a + b : o === 1 ? a - b : o === 2 ? a * b : a / b, CC = ['#d3213d', '#1f5fc4', '#1d8a4e', '#e09b00'];
const num = (n, c, p) => { const F = [`fill="url(#ch)" stroke="${CC[0]}" stroke-width="2"`, `fill="#fff" stroke="${CC[1]}" stroke-width="2.500"`, `fill="url(#cd)" stroke="${CC[2]}" stroke-width="2"`, `fill="${CC[3]}"`][c]; return `<text x="${p[0]}" y="${p[1]}" font-size="${p[2]}" transform="rotate(${p[3]} ${p[0]} ${p[1]})" text-anchor="middle" font-weight="900" ${F}>${n}</text>`; };
const disc = (x, l) => `<svg class="cl-d" viewBox="0 0 200 200" role="img" aria-label="${l}"><defs><pattern id="ch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(20)"><rect width="6" height="6" fill="#fff"/><path d="M0 0v6" stroke="${CC[0]}" stroke-width="5"/></pattern><pattern id="cd" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#d9f2e2"/><circle cx="2" cy="2" r="1.500" fill="${CC[2]}"/></pattern><pattern id="cg" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0v20" fill="none" stroke="#c9dcef"/></pattern></defs><circle cx="100" cy="100" r="97" fill="#fff"/><circle cx="100" cy="100" r="97" fill="url(#cg)" stroke="#d5dde6" stroke-width="3"/>${x}</svg>`;
const PAIR = K.range(1, 5).flatMap(b => K.range(2, 9).filter(m => m * b <= 10).map(m => [m * b, b])).filter(([a, b]) => a !== b);   // 나눗셈도 되는 짝
const POS = [[52, 62, 40, -14], [100, 48, 38, 8], [150, 66, 42, 14], [166, 114, 36, -8], [140, 160, 42, 10], [92, 182, 38, -6], [44, 154, 42, 12], [98, 116, 44, -10]];
speedKit({
  key: 'semcalc', title: '셈셈 스피드 사칙연산', min: 1, max: 6,
  rules: ['둥근 카드의 앞면에는 네 가지 색 숫자가 두 개씩, 뒷면에는 기호가 하나 있어요. 카드를 뒷면으로 쌓아 두어요.', '맨 위 카드를 뒤집어 옆에 펼쳐요. 그러면 더미 맨 위에 새 기호가 보여요!', '펼친 숫자 카드에서 기호와 같은 색 숫자 두 개를 찾아 계산해요. 뺄셈과 나눗셈은 큰 수에서 작은 수를 빼거나 나눠요.', '가장 먼저 답을 맞힌 사람이 숫자 카드를 가져가요. 틀리면 이번 문제는 쉬어요.', '카드를 가장 많이 모은 사람이 이겨요.'],
  options: [{ key: 'op', label: '기호 카드', values: [['01', '덧셈·뺄셈'], ['23', '곱셈·나눗셈'], ['0123', '모두']], def: '01' }],
  make(G) { const o = +K.one([...G.cfg.op]), c = K.R(4), p = K.one(G.cfg.op === '01' ? PAIR.concat(K.range(2, 10).flatMap(a => K.range(1, a - 1).map(b => [a, b]))) : PAIR), all = K.range(0, 3).map(k => k === c ? p : K.one(PAIR)), at = shuffle(POS), F = all.flatMap(([a, b], k) => shuffle([a, b]).map((n, j) => [n, k, at[k * 2 + j]])); return { o, c, a: p[0], b: p[1], F }; },
  ok: (Q, v) => v === cal(Q.o, Q.a, Q.b), ans: Q => cal(Q.o, Q.a, Q.b), say: Q => `${CN[Q.c]}: ${Q.a} ${OP[Q.o]} ${Q.b} = ${cal(Q.o, Q.a, Q.b)}`, hide: ({ o, c, F }) => ({ o, c, F }),
  face: q => `<div class="cl-f two"><div class="cl-s">${disc(num(OP[q.o], q.c, [100, 145, 130, 0]), `더미 맨 위 기호: ${CN[q.c]} ${OP[q.o]}`)}</div>${disc(q.F.map(x => num(...x)).join(''), '펼친 숫자 카드')}</div>`, pad: (q, V, u) => SEM.pad(u, {}),
});
}
