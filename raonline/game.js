/* 라온 한줄: 주제에 맞는 말을 적어 가나다순으로 한 줄 세우고, 내 순서의 점수 카드를 가져가기 */
{
const CHO = [...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'], CON = [...'ㄱㄱㄴㄷㄹㅁㅂㅂㅅㅅㅇㅇㅈㅈㅊㅋㅌㅍㅎㅎ'], first = w => CHO[Math.floor((w.charCodeAt(0) - 44032) / 588)];
const PTS = [8, 7, 6, 6, 6, 5, 5, 5, 5, 4, 4, 4, 4, 4, 3, 3, 3, 3, 3, 3, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, -1, -1, -1, -1, -2, -2, -2, -3, -3, -4], clock = (G, s) => { G.until = 0; if (!G.cfg.local) { G.total = s; G.until = Date.now() + s * 1000; } }, bonus = (G, w) => G.con.includes(first(w));
const team = G => G.cfg.team === 1 && G.N > 3 && G.N % 2 === 0, tOf = i => i % 2, ROUND = 7;
function round(G) { if (G.deck.length < G.N * G.per) G.deck = shuffle(PTS); if (!G.topics.length) G.topics = shuffle(CATS.map((_, k) => k)); G.V = G.deck.splice(0, G.N * G.per); G.tc = G.topics.pop(); const c = shuffle(CON); G.con = [c[0], c.find(x => x !== c[0])]; G.D.forEach(d => { d.W = null; d.bad = null; d.got = 0; }); G.L = null; G.stage = 'write'; clock(G, G.cfg.sec); }
const reveal = G => { G.until = 0; G.L = G.D.flatMap((d, i) => (d.W || []).map((w, b) => ({ i, b, w }))).filter(o => o.w).sort((a, b) => a.w.localeCompare(b.w, 'ko') || a.i - b.i).map((o, k) => ({ ...o, v: G.V[k], plus: bonus(G, o.w) ? 3 : 0 })); G.L.forEach(o => o.dup = G.L.filter(x => x.w === o.w).length > 1); if (!G.L.length) return tally(G); G.stage = 'judge'; };
function tally(G) { G.L.forEach((o, k) => { const n = G.D.filter((d, j) => j !== o.i && d.bad?.includes(k)).length; o.bn = n; o.no = n * 2 > G.N - 1; o.get = o.no || o.dup ? 0 : o.v + o.plus; }); G.D.forEach((d, i) => { const blank = G.per - (d.W || []).filter(Boolean).length; d.blank = blank; d.got = K.sum(G.L.filter(o => o.i === i).map(o => o.get)) - blank * 10; d.pts += d.got; }); G.stage = 'end'; }
kit({
  lib: { bonus }, key: 'raonline', ring: true, title: '라온 한줄', min: 2, max: 6, quiet: true, logs: 0, noLocal: true,
  rules: ['주제 카드 1장, 자음 카드 2장, 그리고 점수 카드를 판의 수만큼 한 줄로 펼쳐요.', '주제에 맞는 말을 하나 떠올려 내 판에 몰래 적고 덮어요.', '모두 적으면 한꺼번에 뒤집어, 적은 말을 가나다순으로 줄 세워요. 첫 번째 말은 첫 번째 점수 카드, 두 번째 말은 두 번째 점수 카드를 가져가요!', '펼쳐진 자음으로 시작하는 말을 적었다면 3점을 더 받아요. ㅂ이 있을 때 "뱀"이라고 쓰면 +3점!', '다른 판과 똑같은 말이 있으면 둘 다 점수를 얻지 못해요. 시간 안에 적지 못하면 10점을 잃어요.', '점수 카드에는 감점도 있어요. 빨간 숫자가 감점이에요. 다른 사람이 무엇을 적을지 눈치껏 헤아려 좋은 자리를 노려요.', '둘이나 셋이 할 때는 저마다 판을 2개씩 써요. 네 명이나 여섯 명이면 두 팀으로 나눌 수도 있어요.', '7라운드를 해서 점수가 가장 높은 사람이 이겨요.'],
  options: [{ key: 'sec', label: '적는 시간', values: [[30, '30초'], [60, '1분'], [90, '1분 30초']], def: 60 }, { key: 'team', label: '팀 (4명·6명일 때)', values: [[0, '각자'], [1, '두 팀']], def: 0 }],
  setup(G) { G.per = G.N < 4 ? 2 : 1; G.deck = shuffle(PTS); G.topics = []; G.D.forEach(d => d.pts = 0); round(G); },
  next(G) { if (G.rd < ROUND) { G.rd++; return round(G); } const S = G.D.map(d => d.pts); if (!team(G)) return K.finish(G, S); const t = [0, 1].map(x => K.sum(S.filter((_, i) => tOf(i) === x))); K.finish(G, S.map((_, i) => t[tOf(i)])); G.title = t[0] === t[1] ? '두 팀이 비겼어요!' : `${G.players.filter((_, i) => tOf(i) === (t[0] > t[1] ? 0 : 1)).map(p => p.name).join(', ')} 팀 승리!`; },
  todo: G => G.D.flatMap((d, i) => (G.stage === 'write' ? d.W : d.bad) ? [] : [i]), moves: G => [G.stage === 'write' ? { do: 'write', w0: '', w1: '' } : { do: 'judge', bad: [] }],
  timeout(G) { if (G.stage !== 'write') return; G.D.forEach(d => d.W ||= Array(G.per).fill('')); reveal(G); G.n++; },
  expire(V, { send }) { if (V.stage !== 'write' || !V.mine) return; const v = k => (document.querySelector(`[data-in="${k}"]`)?.value || '').replace(/[^가-힣]/g, ''); const a = v('w0'), b = v('w1'); send({ do: 'write', w0: a, w1: b === a ? '' : b, end: 1 }); },
  act(G, i, a) {
    const d = G.D[i]; if (G.stage === 'write') { if (a.do !== 'write') return false; const W = [a.w0, a.w1].slice(0, G.per).map(w => String(w || '').replace(/\s/g, '').slice(0, 12)); if (W.some(w => w && !/^[가-힣]+$/.test(w))) return '한글로 적어요.'; if (W[1] && W[0] === W[1]) return '두 판에 서로 다른 말을 적어요.'; d.W = W; if (G.D.every(x => x.W)) reveal(G); return true; }
    if (a.do !== 'judge') return false; d.bad = (Array.isArray(a.bad) ? a.bad : []).filter(k => G.L[k] && G.L[k].i !== i); if (G.D.every(x => x.bad)) tally(G); return true;
  },
  score: G => ({ label: `${G.rd}/${ROUND}라운드`, each: G.D.map((d, i) => [K.nm(G, i) + (team(G) ? ` (${tOf(i) ? '나무' : '바다'} 팀)` : ''), d.pts]) }),
  view: (G, i) => ({ top: CATS[G.tc].t, con: G.con, V: G.V, per: G.per, my: G.D[i].W, dn: G.D.map(d => !!(G.stage === 'write' ? d.W : d.bad)), S: G.D.map(d => d.pts), gt: G.D.map(d => d.got), bl: G.D.map(d => d.blank || 0), L: G.stage === 'write' ? null : G.L, none: G.stage === 'write' || !G.L ? [] : G.D.flatMap((d, j) => K.times(G.per - G.L.filter(o => o.i === j).length, () => j)), tm: team(G) ? G.D.map((_, j) => tOf(j)) : null, sim: true, mk: [i, G.rd, G.stage, !!G.D[i].W].join('|'), go: G.rd < ROUND ? '다음 라운드' : '최종 결과 보기' }),
  html(V, u) {
    const m = u.m, s = V.stage, bad = m.bad || [], vc = (v, k = '') => `<b class="rl-v ${v < 0 ? 'neg' : ''} ${k}"><span>${v}</span></b>`;
    const seat = (i, me) => { const h = `<em>${V.S[i]}점</em>${V.tm ? `<small>${V.tm[i] ? '나무' : '바다'} 팀</small>` : ''}${s === 'end' ? `<small>${V.gt[i] > 0 ? '+' : ''}${V.gt[i]}${V.bl[i] ? ' (못 적음 -10)' : ''}</small>` : ''}`; return [h, V.over || s !== 'write' ? '' : me ? '' : `<div class="rl-bs">${K.times(V.per, () => `<i class="${V.dn[i] ? 'on' : ''}">${V.dn[i] ? '라온' : '✎'}</i>`).join('')}</div>`, V.tm ? `tm${V.tm[i]}` : '']; };
    if (V.over) return u.table({ k: 'rl', seat, mid: '', now: [] });
    const head = `<div class="rl-t"><b class="tp">${u.esc(V.top)}</b>${V.con.map(c => `<b class="cn">${c}<small>+3</small></b>`).join('')}</div>`;
    let mid = head, act = '';
    if (s === 'write') { mid += `<div class="rl-l">${V.V.map((v, k) => `<div><small>${k + 1}</small>${vc(v)}</div>`).join('')}</div>` + u.msg(V.mine ? '주제에 맞는 말을 몰래 적어요' : '적어서 덮었어요', V.mine ? '가나다순으로 줄을 섰을 때 몇 번째가 될까요?' : '모두 적으면 한꺼번에 뒤집어요.');
      act = V.mine ? u.form({ do: 'write', w0: '$w0', w1: '$w1' }, `<div class="rl-w">${K.times(V.per, k => `<div>${u.input('w' + k, V.per > 1 ? `내 판 ${k + 1}` : '내 판', { max: 12 })}</div>`).join('')}</div>`, '적고 덮기') : `<div class="rl-w done">${V.my.map(w => `<div>${u.esc(w) || '못 적음'}</div>`).join('')}</div>`;
    } else {
      mid += `<div class="rl-l open">${V.L.map((o, k) => { const on = bad.includes(k), can = s === 'judge' && V.mine && o.i !== V.me, X = s === 'end' && (o.no || o.dup), T = can ? 'button' : 'div'; return `<${T} class="${on || o.no ? 'no' : ''} ${o.dup ? 'dup' : ''} ${o.i === V.me ? 'me' : ''}" style="--k:${k}" ${can ? `data-s="${K.J({ bad: on ? bad.filter(x => x !== k) : [...bad, k] })}"` : ''}><small>${k + 1}</small>${vc(o.v, X || o.dup ? 'off' : '')}<span class="bd"><small>${u.nm(o.i)}</small><strong>${u.esc(o.w)}</strong>${o.dup ? '<em>겹쳤어요</em>' : o.no || on ? `<em>주제에 안 맞아요${s === 'end' && o.bn ? ` (${o.bn}명)` : ''}</em>` : o.plus ? '<em class="ok">펼친 자음 +3</em>' : ''}${s === 'end' ? `<u class="${o.get < 0 ? 'neg' : o.get ? '' : 'z'}">${o.get > 0 ? '+' : ''}${o.get}점</u>` : ''}</span></${T}>`; }).join('')}${V.none.map(j => `<div class="none"><small>–</small><b class="rl-v off"><span>✕</span></b><span class="bd"><small>${u.nm(j)}</small><strong>못 적음</strong>${s === 'end' ? '<u class="neg">-10점</u>' : ''}</span></div>`).join('')}</div>` + (s === 'judge' ? u.msg('가나다순으로 줄을 섰어요!', V.mine ? '주제에 맞지 않는 말만 눌러서 표시하고 확인을 눌러요. <b>점수는 모두 확인한 뒤에 받아요.</b>' : `<b>아직 점수를 받기 전이에요.</b> 모두 확인하면 한꺼번에 받아요. (${V.dn.filter(Boolean).length}/${V.P.length}명 확인)`) : u.msg(`${V.rd}라운드 끝`, '내 말 위에 있는 점수 카드를 받아요. 다른 사람의 절반이 넘게 안 맞다고 하면 0점이에요.'));
      if (s === 'judge' && V.mine) act = u.btn('확인했어요', { do: 'judge', bad }, { k: 'go wide' });
    }
    return u.table({ k: 'rl', seat, mid, act, now: [] });
  },
});
}
