/* 내 마음의 주파수: 힌트를 듣고 두 낱말 사이의 위치 맞히기 */
{
const Q = '차갑다|뜨겁다,작다|크다,느리다|빠르다,싸다|비싸다,조용하다|시끄럽다,쉽다|어렵다,못생긴 동물|귀여운 동물,맛없는 급식|맛있는 급식,안 무섭다|무섭다,가볍다|무겁다,부드럽다|딱딱하다,옛날 것|요즘 것,슬픈 일|기쁜 일,필요 없는 물건|꼭 필요한 물건,건강에 나쁜 음식|건강에 좋은 음식,혼자 하기 좋은 일|여럿이 하기 좋은 일,약한 동물|강한 동물,지루한 과목|재미있는 과목,평범한 이름|특이한 이름,안 매운 음식|아주 매운 음식,냄새가 좋다|냄새가 고약하다,여름에 어울린다|겨울에 어울린다,아침에 하는 일|밤에 하는 일,금방 끝나는 일|오래 걸리는 일,어린이용|어른용,안전하다|위험하다,쓸모없는 능력|갖고 싶은 능력,아무나 할 수 있다|아무도 못 한다,땅에 가깝다|하늘에 가깝다,받기 싫은 선물|받고 싶은 선물,덜 유명한 사람|아주 유명한 사람,안 웃기다|아주 웃기다,단맛|짠맛,둥글다|뾰족하다,깨끗하다|더럽다,집에서 가깝다|집에서 멀다,잘 잊어버린다|평생 기억한다,작은 거짓말|큰 거짓말,재미없는 놀이|신나는 놀이,나쁜 습관|좋은 습관'.split(',').map(x => x.split('|'));
const deal = G => { if (!G.bag.length) G.bag = shuffle(K.range(0, Q.length - 1)); G.q = Q[G.bag.pop()]; G.aim = 8 + K.R(85); G.t = (G.rd - 1) % G.N; G.clue = ''; G.D.forEach(d => d.v = null); G.stage = 'clue'; };
let drag = false;
const WHEEL = (() => { let d = ''; const N = 44; for (let i = 0; i < N; i++) { const a = i / N * 6.28319, b = (i + .5) / N * 6.28319, c = (i + 1) / N * 6.28319, q = (t, r) => `${(200 + r * Math.cos(t)).toFixed(1)} ${(200 + r * Math.sin(t)).toFixed(1)}`; d += `${i ? '' : `M${q(a, 191)}`}Q${q(b, 206)} ${q(c, 191)}`; } return d + 'Z'; })();
const STARS = Array.from({ length: 90 }, (_, i) => { const a = i * 2.39996, r = 180 * Math.sqrt((i + 1) / 90); return `<circle cx="${(200 + r * Math.cos(a)).toFixed(1)}" cy="${(200 + r * Math.sin(a)).toFixed(1)}" r="${.4 + i % 4 * .22}"/>`; }).join('');
const LOW = STARS.split('/>').filter(x => +(/cy="([\d.]+)/.exec(x)?.[1]) > 216).map(x => x + '/>').join('');
const pt = d => d <= 4 ? 4 : d <= 9 ? 3 : d <= 14 ? 2 : 0;
kit({
  lib: { Q },
  key: 'wavelength', title: '내 마음의 주파수', min: 2, max: 10,
  rules: ['모두 한마음이 되어 점수를 모으는 협력 게임이에요.', '한 사람(송신자)만 과녁의 위치를 봐요. 양 끝에는 "차갑다 – 뜨겁다"처럼 반대되는 말이 있어요.', '과녁에는 4점, 3점, 2점 구역이 있어요. 송신자는 이 점수 구역이 어디쯤에 펼쳐져 있는지 보고, 그 범위에 어울리는 힌트를 하나 써요. 예: 점수 구역이 뜨거운 쪽 끝에 있으면 "용암", 가운데쯤이면 "미지근한 물"', '다른 사람들은 의논하면서 각자 빨간 바늘을 돌려 과녁이 있을 곳을 정해요.', '모두의 바늘을 평균 낸 곳이 우리 팀의 답이에요. 과녁 가운데면 4점, 조금 벗어나면 3점, 2점이에요.', '모두 송신자를 한 번(또는 두 번)씩 하면 끝나요.'],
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
    if (V.over) return ''; const R = 172, X = 200, Y = 200, xy = (v, r) => { const a = Math.PI * (1 - v / 100); return [X + r * Math.cos(a), Y - r * Math.sin(a)].map(x => x.toFixed(1)).join(' '); };
    const arc = (a, b, c) => { a = Math.max(0, a); b = Math.min(100, b); return b <= a ? '' : `<path d="M${X} ${Y}L${xy(a, R)}A${R} ${R} 0 0 1 ${xy(b, R)}Z" fill="${c}"/>`; }, num = (v, n) => v < 1.5 || v > 98.5 ? '' : `<text x="${xy(v, 152).split(' ')[0]}" y="${+xy(v, 152).split(' ')[1] + 5}" transform="rotate(${(v - 50) * 1.8} ${xy(v, 152)})">${n}</text>`;
    const nd = (v, c, w, r = 150) => `<g transform="rotate(${(v - 50) * 1.8} ${X} ${Y})"><path d="M${X - w / 2} ${Y}L${X - w / 3.2} ${Y - r}Q${X} ${Y - r - 5} ${X + w / 3.2} ${Y - r}L${X + w / 2} ${Y}Z" fill="${c}"/></g>`;
    // 흐린 바늘의 이름: 바늘을 따라 세 글자까지. 가까운 바늘끼리는 안쪽으로 옮기거나 조금 비켜 겹치지 않게 함
    const used = [], tag = (v, name) => { const L = [...name].slice(0, 3); let r = 142, a = v; find: for (const d of [0, 4.5, -4.5, 9, -9, 13.5, -13.5]) for (const q of [142, 96]) if (!used.some(([b, p]) => p === q && Math.abs(b - v - d) < (q > 100 ? 7.6 : 11))) { r = q; a = v + d; break find; } used.push([a, r]); a = Math.max(3, Math.min(97, a)); return `<g transform="rotate(${(a - 50) * 1.8} ${X} ${Y})"><rect x="${X - 8.5}" y="${Y - r}" width="17" height="${L.length * 13 + 5}" rx="8.5" fill="#12304a" stroke="#fff" stroke-width="1.2"/>${L.map((c, k) => `<text class="who" x="${X}" y="${Y - r + 13.500 + k * 13}">${u.esc(c)}</text>`).join('')}</g>`; };
    const A = V.aim, open = A >= 0, play = V.stage === 'dial' && V.mine, my = V.v ?? +(u.m.v ??= 50), main = V.all ? V.avg : V.stage === 'dial' && V.me !== V.t ? my : 50;
    const dial = `<div class="wv"><svg viewBox="0 0 400 320" ${play ? `id="wd" class="live" tabindex="0" role="slider" aria-label="바늘 위치. 왼쪽 ${u.esc(V.q[0])}, 오른쪽 ${u.esc(V.q[1])}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${my}"` : 'role="img" aria-label="주파수 판"'}>
      <path d="${WHEEL}" fill="#fbf8ef" stroke="#d9d4c5" stroke-width="1.500"/><circle cx="${X}" cy="${Y}" r="186" fill="#12304a"/><g fill="#fff" opacity=".75">${STARS}</g>
      <g class="tg"><path d="M${X - R} ${Y}A${R} ${R} 0 0 1 ${X + R} ${Y}Z" fill="#fbf4e2"/>${open ? arc(A - 14, A - 9, '#f3b43c') + arc(A - 9, A - 4, '#ee7a35') + arc(A - 4, A + 4, '#3f93b5') + arc(A + 4, A + 9, '#ee7a35') + arc(A + 9, A + 14, '#f3b43c') + `<g class="n">${num(A - 11.5, 2) + num(A - 6.5, 3) + num(A, 4) + num(A + 6.5, 3) + num(A + 11.5, 2)}</g>` : ''}</g>
      ${!open || V.stage === 'end' ? `<g class="lid${open ? ' go' : ''}"><path d="M${X - R} ${Y}A${R} ${R} 0 0 1 ${X + R} ${Y}Z" fill="#a9e3d6"/><path d="M${X - R + 12} ${Y - 8}A${R - 12} ${R - 12} 0 0 1 ${X + R - 12} ${Y - 8}" fill="none" stroke="#c9f0e7" stroke-width="3"/></g>` : ''}
      ${V.all ? V.all.map((v, i) => v == null ? '' : nd(v, 'rgba(20,45,70,.42)', 7, 140)).join('') : ''}
      <path d="M14 ${Y}A186 186 0 0 0 386 ${Y}Z" fill="#12304a"/><g fill="#fff" opacity=".75">${LOW}</g><path d="M14 ${Y}H386L382 ${Y + 14}Q200 ${Y + 6} 18 ${Y + 14}Z" fill="#12304a"/><rect x="0" y="${Y - 8}" width="38" height="13" rx="6.500" fill="#a9e3d6" stroke="#7cc9b9"/>
      <g id="nd" transform="rotate(${(main - 50) * 1.8} ${X} ${Y})"><path d="M${X - 5} ${Y}L${X - 2.6} ${Y - 146}Q${X} ${Y - 151} ${X + 2.6} ${Y - 146}L${X + 5} ${Y}Z" fill="#e0243c" stroke="#a81428" stroke-width=".8"/></g>
      ${V.all ? V.all.map((v, i) => v == null ? '' : tag(v, V.P[i])).join('') : ''}
      <circle cx="${X}" cy="${Y + 4}" r="33" fill="#8f1123"/><circle cx="${X}" cy="${Y}" r="33" fill="#e0243c"/><circle cx="${X}" cy="${Y - 2}" r="25" fill="#ee4358"/><path d="M${X - 17} ${Y - 9}A20 20 0 0 1 ${X + 5} ${Y - 21}" fill="none" stroke="#ff9aa6" stroke-width="4" stroke-linecap="round"/></svg>
      <div class="wv-card"><b><i aria-hidden="true">←</i>${u.esc(V.q[0])}</b><b><i aria-hidden="true">→</i>${u.esc(V.q[1])}</b></div><div class="wv-box" aria-hidden="true"></div></div>`, clue = V.clue ? `<p class="wv-clue"><small>${u.nm(V.t)} 님의 힌트</small>${u.esc(V.clue)}</p>` : '';
    if (V.stage === 'clue') return (V.mine ? '<h2>과녁에 맞는 힌트를 써요</h2>' : `<h2>${u.nm(V.t)} 님이 힌트를 생각하고 있어요</h2>`) + dial + (V.mine ? u.form({ do: 'clue', t: '$t' }, u.input('t', '힌트', { max: 24 }), '힌트 보내기') : '');
    if (V.stage === 'dial') return `<h2>${V.me === V.t ? '친구들이 바늘을 맞추고 있어요' : '과녁은 어디일까요?'}</h2>` + clue + dial + (V.mine ? `<p class="wv-help">빨간 바늘을 손가락으로 돌려요.</p>${u.btn('여기로 정하기', { do: 'v', v: '$v' }, { k: 'go wide' })}` : V.me === V.t ? '' : '<p>정했어요. 다른 친구를 기다려요.</p>');
    return `<h2>${V.got ? `${V.got}점!` : '아쉬워요, 0점'}</h2>` + clue + dial + '<p class="mini">빨간 바늘이 우리 팀의 평균이에요. 흐린 바늘은 각자 고른 곳이에요.</p>';
  },
  patch: (el, V) => drag && V.stage === 'dial' && V.mine && !!el.querySelector('#wd'),   // 돌리는 중에는 화면을 새로 그리지 않음
  after(el, V, api) {
    const d = el.querySelector('#wd'); drag = false; if (!d) return; const n = el.querySelector('#nd'), m = api.mem;
    const set = v => { m.v = Math.max(0, Math.min(100, Math.round(v))); n.setAttribute('transform', `rotate(${(m.v - 50) * 1.8} 200 200)`); d.setAttribute('aria-valuenow', m.v); };
    const at = e => { const r = d.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 400 - 200, y = 200 - (e.clientY - r.top) / r.height * 320; return y <= 0 && Math.hypot(x, y) > 40 ? (x < 0 ? 0 : 100) : Math.hypot(x, y) < 12 ? null : 100 * (1 - Math.max(0, Math.min(Math.PI, Math.atan2(Math.max(0, y), x))) / Math.PI); };
    let id = null; const mv = e => { if (e.pointerId !== id) return; const v = at(e); if (v !== null) set(v); };
    d.onpointerdown = e => { if (id !== null) return; e.preventDefault(); id = e.pointerId; drag = true; d.classList.add('hold'); try { d.setPointerCapture(id); } catch { } mv(e); }; d.onpointermove = mv;
    d.onpointerup = d.onpointercancel = e => { if (e.pointerId !== id) return; id = null; drag = false; d.classList.remove('hold'); api.redraw(); };
    d.onkeydown = e => { const k = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -10, PageUp: 10 }[e.key]; if (k) { e.preventDefault(); set(m.v + k); } };
  },
});
}
