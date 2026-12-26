/* 설명 보기의 장면. 뜻은 common/how.js 위쪽에 있음 */
const HW_DM = G => { G.t = 0; const d = G.D[0]; Object.assign(d, { h: ['es'], play: ['cu', 'cu', 'cu', 'cu'], deck: ['es', 'es', 'cu', 'cu', 'cu'], dis: [] }); Object.assign(G, { stage: 'buy', coin: 4, buy: 1, act: 1, mer: 0, Q: [] }); };
const HW_D2 = G => { G.t = 0; const d = G.D[0]; Object.assign(d, { h: ['sm', 'cu', 'cu', 'cu', 'es'], play: [], deck: ['es', 'cu', 'cu', 'ag'], dis: ['cu', 'cu', 'es'] }); Object.assign(G, { stage: 'act', coin: 0, buy: 1, act: 1, mer: 0, Q: [] }); };
const HOW = hw('*도미니언*은 카드를 사서 나만의 카드 뭉치, 곧 덱을 키우는 게임이에요. @{.tb-s.me}모두 *똑같은 카드 10장*으로 시작해요. 동화 7장과 점수 카드 3장이에요.', { n: 3, set: HW_DM }, [
  [null, '@{.dm-m}가운데에는 살 수 있는 카드가 놓여 있어요. 내 덱에서 다섯 장을 뽑아 손에 들고, @{.dm-n.gold}그중 돈 카드로 물건을 사요. 동화 네 장이 나와서 돈이 *4원*이에요.', '', { own: [{}, HW_DM] }],
  [null, '4원으로 @{.dm-p[aria-label^="대장간"]}*대장간*을 사 볼게요. 카드 왼쪽 위의 숫자가 값이에요.', '산 카드는 바로 쓰는 게 아니라 @{.tb-s.me .dm-w}내 *버린 카드 더미*로 가요. 덱이 다 떨어지면 버린 카드를 섞어 다시 쓰니까, 나중에 손에 들어와요!', { own: 'prev', p: () => ['.dm-p[aria-label^="대장간"]', '.dm-i [data-a]', { act: [0, { do: 'buy', c: 'sm' }] }] }],
  [null, '몇 차례가 지나 손에 대장간이 들어왔어요. @{.dm-h}이런 회색 카드를 *행동 카드*라고 해요. 물건을 사기 전에 한 장 쓸 수 있어요.', '', { own: [{}, HW_D2] }],
  [null, '대장간은 카드를 *3장 더* 뽑게 해 줘요.', '동화 두 장과 은화 한 장이 더 들어와서 @{.dm-n.gold}돈이 *7원*이나 됐어요! 돈 카드는 저절로 모두 내요.', { own: 'prev', p: () => ['.dm-h button', '[data-a*="play"]', { act: [0, { do: 'play', c: 'sm' }] }] }],
  [null, '돈이 많으니 이번에는 @{.dm-p[aria-label^="금화"]}6원짜리 *금화*를 사요. 금화는 한 장이 3원이라서, 다음부터 더 비싼 카드를 살 수 있어요.', '차례가 끝나면 손에 든 카드도 모두 버리고 *새로 5장*을 뽑아요. 카드를 아껴 둘 수는 없어요.', { own: 'prev', p: () => ['.dm-p[aria-label^="금화"]', '.dm-i [data-a]', { act: [0, { do: 'buy', c: 'au' }] }] }],
  [null, '이기려면 *초록색 점수 카드*가 있어야 해요. @{.dm-p[aria-label^="속주"]}8원짜리 속주가 6점으로 가장 높아요. 하지만 점수 카드는 손에 들어와도 쓸모가 없어서, *언제부터 살지*가 작전이에요.', '', { own: 'prev', v: 0 }],
], '속주가 다 팔리거나 카드 더미 3개가 없어지면 끝나요. 덱에 든 *점수 카드의 합*이 가장 높은 사람이 이겨요.');
