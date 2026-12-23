/* 내 마음의 주파수: 힌트를 듣고 두 낱말 사이의 위치 맞히기 */
{
const Q = '차갑다|뜨겁다,작다|크다,느리다|빠르다,싸다|비싸다,조용하다|시끄럽다,쉽다|어렵다,못생긴 동물|귀여운 동물,맛없는 급식|맛있는 급식,안 무섭다|무섭다,가볍다|무겁다,부드럽다|딱딱하다,옛날 것|요즘 것,슬픈 일|기쁜 일,필요 없는 물건|꼭 필요한 물건,건강에 나쁜 음식|건강에 좋은 음식,혼자 하기 좋은 일|여럿이 하기 좋은 일,약한 동물|강한 동물,지루한 과목|재미있는 과목,평범한 이름|특이한 이름,안 매운 음식|아주 매운 음식,냄새가 좋다|냄새가 고약하다,여름에 어울린다|겨울에 어울린다,아침에 하는 일|밤에 하는 일,금방 끝나는 일|오래 걸리는 일,어린이용|어른용,안전하다|위험하다,쓸모없는 능력|갖고 싶은 능력,아무나 할 수 있다|아무도 못 한다,땅에 가깝다|하늘에 가깝다,받기 싫은 선물|받고 싶은 선물,덜 유명한 사람|아주 유명한 사람,안 웃기다|아주 웃기다,단맛|짠맛,둥글다|뾰족하다,깨끗하다|더럽다,집에서 가깝다|집에서 멀다,잘 잊어버린다|평생 기억한다,작은 거짓말|큰 거짓말,재미없는 놀이|신나는 놀이,나쁜 습관|좋은 습관'.split(',').map(x => x.split('|'));
const deal = G => { if (!G.bag.length) G.bag = shuffle(K.range(0, Q.length - 1)); G.q = Q[G.bag.pop()]; G.aim = 8 + K.R(85); G.t = (G.rd - 1) % G.N; G.clue = ''; G.D.forEach(d => d.v = null); G.stage = 'clue'; };
const pt = d => d <= 4 ? 4 : d <= 9 ? 3 : d <= 14 ? 2 : 0;
kit({
  key: 'wavelength', title: '내 마음의 주파수', min: 2, max: 10,
  rules: ['모두 한마음이 되어 점수를 모으는 협력 게임이에요.', '한 사람(송신자)만 과녁의 위치를 봐요. 양 끝에는 "차갑다 – 뜨겁다"처럼 반대되는 말이 있어요.', '송신자는 과녁의 위치에 딱 맞는 힌트를 하나 써요. 예: 과녁이 뜨거운 쪽 끝이면 "용암"', '다른 사람들은 의논하면서 각자 바늘을 움직여 과녁이 있을 곳을 정해요.', '모두의 바늘을 평균 낸 곳이 우리 팀의 답이에요. 과녁 가운데면 4점, 조금 벗어나면 3점, 2점이에요.', '모두 송신자를 한 번(또는 두 번)씩 하면 끝나요.'],
  options: [{ key: 'turns', label: '송신자', values: [[1, '한 번씩'], [2, '두 번씩']], def: 1 }],
  setup(G) { G.bag = []; G.pts = 0; deal(G); }, next(G) { const n = G.N * G.cfg.turns; if (G.rd >= n) return K.win(G, `${n}번 동안 ${G.pts}점! ${G.pts >= n * 3 ? '텔레파시가 통했어요' : G.pts >= n * 1.5 ? '마음이 꽤 잘 맞아요' : '다음엔 더 잘 맞을 거예요'}`); G.rd++; deal(G); },
  todo: G => G.stage === 'clue' ? [G.t] : G.D.flatMap((d, i) => i !== G.t && d.v == null ? [i] : []), moves: G => G.stage === 'clue' ? [{ do: 'clue', t: '힌트' }] : [{ do: 'v', v: K.R(101) }],
  act(G, i, a) {
    if (G.stage === 'clue' && a.do === 'clue') { const t = cut(a.t, 24); if (!t) return '힌트를 써 주세요.'; if (G.q.some(q => normText(t).includes(normText(q)))) return '양 끝에 있는 말은 쓸 수 없어요.'; G.clue = t; G.stage = 'dial'; return true; }
    if (G.stage === 'dial' && a.do === 'v') { const v = Math.round(+a.v); if (!(v >= 0 && v <= 100)) return false; G.D[i].v = v; if (!this.todo(G).length) { const L = G.D.filter(d => d.v != null).map(d => d.v); G.avg = Math.round(K.sum(L) / L.length); G.got = pt(Math.abs(G.avg - G.aim)); G.pts += G.got; G.stage = 'end'; } return true; }
  },
  score: G => ({ label: '우리 점수', total: G.pts, each: [['라운드', `${Math.min(G.rd, G.N * G.cfg.turns)}/${G.N * G.cfg.turns}`]] }),
  view: (G, i) => ({ q: G.q, clue: G.clue, aim: G.stage === 'end' || i === G.t && G.stage !== 'over' ? G.aim : -1, v: G.D[i].v, all: G.stage === 'end' ? G.D.map(d => d.v) : null, avg: G.avg, got: G.got, sim: G.stage === 'dial', go: G.rd >= G.N * G.cfg.turns ? '최종 결과 보기' : '다음 라운드' }),
  html(V, u) {
    if (V.over) return ''; const xy = (v, r) => { const a = Math.PI * (1 - v / 100); return [200 + r * Math.cos(a), 205 - r * Math.sin(a)].map(x => x.toFixed(1)).join(' '); };
    const arc = (a, b, c) => { a = Math.max(0, a); b = Math.min(100, b); return `<path d="M200 205L${xy(a, 180)}A180 180 0 0 1 ${xy(b, 180)}Z" fill="${c}"/>`; }, nd = (v, c, w = 7, id = '') => `<line ${id} x1="200" y1="205" x2="${xy(v, 172).split(' ')[0]}" y2="${xy(v, 172).split(' ')[1]}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
    const my = V.v ?? +(u.m.v ?? 50), dial = `<div class="dial"><svg viewBox="0 0 400 222" role="img" aria-label="주파수 판">${arc(0, 100, 'var(--cover)')}${V.aim >= 0 ? arc(V.aim - 14, V.aim + 14, '#e8b04a') + arc(V.aim - 9, V.aim + 9, '#e07a3c') + arc(V.aim - 4, V.aim + 4, '#c43a56') : ''}${V.all ? V.all.map(v => v == null ? '' : nd(v, 'rgba(60,70,100,.35)', 4)).join('') + nd(V.avg, 'var(--ink)') : V.stage === 'dial' && V.me !== V.t ? nd(my, 'var(--ink)', 7, 'id="nd"') : ''}<circle cx="200" cy="205" r="15" fill="var(--ink)"/></svg><div><b>${u.esc(V.q[0])}</b><b>${u.esc(V.q[1])}</b></div></div>`, clue = V.clue ? `<p class="big" style="text-align:center">${u.esc(V.clue)}</p>` : '';
    if (V.stage === 'clue') return (V.mine ? '<h2>과녁에 맞는 힌트를 써요</h2>' : `<h2>${u.nm(V.t)} 님이 힌트를 생각하고 있어요</h2>`) + dial + (V.mine ? u.form({ do: 'clue', t: '$t' }, u.input('t', '힌트', { max: 24 }), '힌트 보내기') : '');
    if (V.stage === 'dial') return `<h2>${V.me === V.t ? '친구들이 바늘을 맞추고 있어요' : '과녁은 어디일까요?'}</h2>` + clue + dial + (V.mine ? u.form({ do: 'v', v: '$v' }, `<input type="range" class="rng" id="v" data-in="v" min="0" max="100" value="${my}" aria-label="바늘 위치">`, '여기로 정하기') : V.me === V.t ? '' : '<p>정했어요. 다른 친구를 기다려요.</p>');
    return `<h2>${V.got ? `${V.got}점!` : '아쉬워요, 0점'}</h2>` + clue + dial + '<p class="mini">진한 바늘이 우리 팀의 평균이에요.</p>';
  },
  after(el) { const r = el.querySelector('#v'), n = el.querySelector('#nd'); if (r && n) r.addEventListener('input', () => { const a = Math.PI * (1 - r.value / 100); n.setAttribute('x2', 200 + 172 * Math.cos(a)); n.setAttribute('y2', 205 - 172 * Math.sin(a)); }); },
});
}
