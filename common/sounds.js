/* 누른 일(a.do)에 맞는 소리 이름. 방장 기기가 정해서 모두에게 알림. '가+나'는 이어서 냄. 함수면 (a, G, i, 누르기 전 stage) → 이름
   모자이크와 텔레스트레이션은 소리가 필요하지 않아 넣지 않음 */
const SOUNDS = {
  // 말·그림
  justone: { clue: 'card', guess: (a, G) => G.stage === 'result' ? 'drum' : 'card', pick: 'draw', yn: 'click', judge: 'click', swap: 'draw' },
  chameleon: { clue: 'card', vote: (a, G) => G.stage === 'vote' ? 'place' : 0, seen: 'click' },
  fakeartist: { word: 'card', vote: (a, G) => G.stage === 'vote' ? 'place' : 0, guess: (a, G) => G.stage === 'judge' ? 'card' : 0, judge: (a, G) => G.stage === 'judge' ? 'click' : 0, line: a => ['pen', { t: Math.min(1.4, (a.p?.length || 20) / 90) }] },
  soclover: { put: 'click', take: 'draw', rot: 'whoosh', turn: 'whoosh', swap: 'click', write: 'pen', check: (a, G) => G.stage === 'result' ? (G.good.every(Boolean) ? 'tada' : 'bad') : !G.oks.length ? 'bad' : 'ok' },
  jinxo: { put: 'place', done: (a, G) => G.stage === 'end' ? 'good' : 'ok', join: 'link' },
  eraser: { write: 'pen', judge: 'click', pass: 'whoosh' }, wavelength: { clue: 'card', v: (a, G) => G.stage === 'end' ? 'drum' : 'click' },
  decrypto: { clue: 'card', guess: (a, G) => G.stage === 'look' ? 'drum' : 'place', seen: 'click' }, owlsecret: { roll: 'dice', write: 'card', guess: (a, G) => G.stage === 'end' ? 'good' : 'card', judge: (a, G) => G.stage === 'end' ? G.ok === false ? 'bad' : 'good' : 'click' },
  raon: { set: 'tile', move: 'tile', back: 'draw', draw: 'draw', mix: 'tile', cho: 'tile', bid: 'ding', topic: 'card', add: 'tile', v: (a, G) => G.stage === 'vote' ? 'click' : 'ok', fin: 'click', judge: (a, G) => G.stage === 'end' ? 'good' : 'click' },
  raonline: { write: (a, G) => G.stage === 'judge' ? 'drum' : 'card', judge: (a, G) => G.stage === 'end' ? 'good' : 'click' },
  fivesec: { go: 'ding', swap: 'draw', toss: 'whoosh', v: (a, G) => G.stage === 'end' ? G.res?.ok ? 'good' : 'bad' : G.stage === 'ready' ? 'bad' : 'click', w: 'ok', done: 'bell' },
  blitz: { flip: (a, G) => G.stage === 'duel' ? 'card+dog' : 'card', buzz: 'ding', say: 'good', none: 'bad', ok: (a, G) => G.stage === 'ok' ? 'click' : G.rj ? 'bad+dog' : 'good' },
  // 카드
  nothanks: 0, mahe: 0, codenames: 0, grabmic: 0,
  spacecrew: { play: (a, G) => G.tr.length ? 'card' : 'card+ok', job: 'place', say: 'ding' }, hanabi: { play: 'place', drop: 'draw', hint: 'ding' },
  flip7: { hit: (a, G) => G.stage === 'end' ? 'card+bad' : 'card', stay: 'place', aim: 'whoosh' }, forsale: { bid: 'chip', pass: 'card', put: (a, G) => G.stage === 'end' ? 'chips' : 'card' },
  parade: { play: 'card', pick: 'card' }, scout: { show: 'deal', scout: 'draw', side: 'click' }, pit: { offer: 'card', swap: 'deal', bell: 'bell', stop: 'click' },
  cockroach: { give: 'card', say: (a, G) => G.shown?.right ? 'good' : 'bad', peek: 'draw', on: 'card', pay: 'place' },
  starletter: { play: 'card' }, skull: { put: 'place', bid: 'ding', pass: 'click', open: (a, G) => G.stage === 'lose' || G.stage === 'end' && G.by !== undefined && !G.good ? 'boom' : 'card', lose: 'draw' },
  skullking: { bid: 'click', play: (a, G) => G.tr.length ? 'card' : 'card+ok' }, tichu: { play: 'card', pass: 'click', small: 'bell', grand: a => a.y ? 'bell' : 'click', give: 'card', take: 'deal', dragon: 'whoosh' },
  sweetspicy: { play: 'card', draw: 'draw', ok: 'click', no: (a, G) => G.open?.right ? 'good' : 'bad' }, dalmuti: { pick: (a, G) => G.stage === 'open' ? 'draw+drum' : 'draw', ok: 'click', play: 'card', pass: 'click', back: 'deal', rev: a => a.y ? 'tada' : 'click' },
  themind: { play: (a, G) => G.ev?.ok === false ? 'bad' : 'card', star: 'gem', ok: 'click' }, deepsea: { go: (a, G) => [G.roll?.w ? 'air+dice' : 'dice', { n: G.roll?.w || 0 }], take: 'bubble', drop: 'bubble', pass: 0 },
  // 판과 말
  chickenchacha: { flip: (a, G) => G.up?.hit ? 'card+good' : 'card', ok: 'card' }, tikitopple: { use: 'place' }, saboteur: { path: 'dig', tool: (a, G) => G.lastT === 'break' ? 'mallet' : 'ratchet', rock: 'boom', map: 'draw', drop: 'card' },
  splendor: { take: 'gem', toss: 'chip', keep: (a, G, i) => 'card+coin', buy: 'card+chip', noble: 'tada', rest: 'click' }, citadels: { gold: 'coin', tax: 'coin', cards: 'draw', keep: 'card', build: 'place', pick: 'card', kill: 'sneak', rob: 'sneak', swap: 'whoosh', redo: 'deal', raze: 'boom' },
  dominion: { play: 'card', buy: 'coin', gain: 'card', pick: 'deal' }, rummikub: { play: 'tile', draw: 'tile' }, crossing: { pick: (a, G) => G.stage === 'end' ? 'gem' : 'click' }, streamsmetro: { put: 'pen', star: 'ding' },
  lasvegas: { put: (a, G) => G.stage === 'end' ? 'place+tada' : ['place+dice', { n: 4 }] }, trifacta: { put: (a, G) => G.oops ? 'bad' : 'tile+ok', draw: 'draw' }, schoolclue: { ask: 'card', show: 'draw', go: 'dice', solve: 'drum', mark: 0 },
  // 셈셈
  sem: { ans: (a, G, i) => G.stage === 'end' ? G.ok >= 0 ? 'good' : 'bad' : 'bad', stop: 'click', flip: 'card' },
  semfun: { roll: 'dice', flip: 'card', take: 'card', put: 'card', ten: 'good', say: 'card', ans: (a, G) => G.stage === 'end' ? G.ok >= 0 ? 'good' : 'bad' : 'bad' },
  semcoaster: { make: 'good', pass: 'deal' }, sempizza: { odd: 'dice', ice: 'place', move: 'place', ans: 'card' }, semsled: { up: 'tile', ev: 'draw', ans: (a, G) => G.last?.ok ? 'whoosh' : 'bad' }, semtennis: { ans: 'place', run: 'whoosh' },
};
for (const k of ['semcalc', 'semfrac', 'semcode1', 'semcode2']) SOUNDS[k] = SOUNDS.sem;
const soundOf = (key, a, G, i, st) => { try { let s = SOUNDS[key]?.[a.do]; if (typeof s === 'function') s = s(a, G, i, st); return s ? Array.isArray(s) ? s : [s] : null; } catch { return null; } };
const playSound = ([names, arg]) => names.split('+').filter(n => n !== 'dice' || matchMedia('(prefers-reduced-motion:reduce)').matches || !document.querySelector('[data-dice]')).forEach((n, k) => k ? setTimeout(() => SND.play(n, arg, 120), 320 * k) : SND.play(n, arg, 60));
window.soundOf = soundOf; window.playSound = playSound;
