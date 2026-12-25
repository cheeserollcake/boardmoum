/* 설명 보기의 장면. 뜻은 common/how.js 위쪽에 있음 */
const HOW = hw('*달무티*는 신분을 겨루는 카드 게임이에요. 숫자가 *작을수록 높은* 카드이고, 숫자만큼 카드가 있어요.', { n: 5 }, [
  ['pick@pick', '처음에는 펼쳐진 카드에서 *한 장씩* 뽑아요.', '모두 뽑으면 한꺼번에 공개해요.'],
  ['ok@open', '숫자가 *가장 작은 사람*부터 순서가 정해져요. 같은 숫자끼리는 다시 뽑아서 앞뒤를 가려요.', '', { v: 'any', c: (a, G) => G.grp.every(g => g.length < 2) }],
  ['play@play', '새로 시작하는 사람은 *같은 숫자 카드*를 몇 장이든 내요.', '다음 사람은 같은 장수로 더 작은 숫자를 내야 해요.', { v: 'any', c: (a, G) => a.L.length > 1, p: (a, G, i) => { const L = [], h = G.D[i].h; for (const v of a.L) { const k = h.findIndex((x, q) => x === v && !L.includes(q)); if (k >= 0) L.push(k); } return [...L.map(k => `[data-t^='["L",${k},']`), `[data-a*='"do":"${a.do}"']`]; } }],
  ['play@play', '앞 사람보다 *작은 숫자*를 같은 장수로 내요.', '', { v: 'any', p: (a, G, i) => { const L = [], h = G.D[i].h; for (const v of a.L) { const k = h.findIndex((x, q) => x === v && !L.includes(q)); if (k >= 0) L.push(k); } return [...L.map(k => `[data-t^='["L",${k},']`), `[data-a*='"do":"${a.do}"']`]; } }],
  ['pass@play', '낼 수 없거나 아껴 두고 싶으면 *넘겨요*. 다시 차례가 오면 낼 수 있어요.', '모두 넘기면 마지막에 낸 사람이 새로 시작해요.', { v: 'any' }],
  ['back@tax', '2라운드부터는 *세금*이 있어요. 농노는 가장 작은 숫자 2장을, 달무티는 아무 카드나 2장을 줘요. 고르면 한꺼번에 바꿔요.', '처음 받은 카드로만 골라요. 소작농과 총리대신은 1장씩 바꿔요.', { v: 'any', p: (a, G, i) => { const L = [], h = G.D[i].h; for (const v of a.L) { const k = h.findIndex((x, q) => x === v && !L.includes(q)); if (k >= 0) L.push(k); } return [...L.map(k => `[data-t^='["L",${k},']`), `[data-a*='"do":"${a.do}"']`]; } }],
], '카드를 먼저 다 낸 순서대로 *다음 신분*이 정해져요. 점수가 가장 높은 사람이 이겨요!');
