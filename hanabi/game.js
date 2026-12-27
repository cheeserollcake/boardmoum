/* 하나비: 내 카드는 못 보고 서로 힌트를 주며 불꽃놀이 완성하기 */
{
const C = [['r', '빨강'], ['y', '노랑'], ['g', '초록'], ['b', '파랑'], ['p', '보라']], ID = i => ({ c: i / 10 | 0, n: [1, 1, 1, 2, 2, 3, 3, 4, 4, 5][i % 10] });
const pull = (G, d) => { if (G.deck.length) d.h.unshift({ ...G.deck.pop(), kc: false, kn: false }); }, pts = G => K.sum(G.F);
function after(G, i) {
  if (G.bad >= 3) return K.win(G, `불꽃이 세 번 터졌어요. ${pts(G)}점까지 갔어요`); if (pts(G) === 25) return K.win(G, '완벽한 불꽃놀이! 25점');
  if (!G.deck.length) { if (G.last < 0) G.last = G.N; else if (!--G.last) return K.win(G, `불꽃놀이 끝! 모두 합쳐 ${pts(G)}점`); } G.t = (i + 1) % G.N;
}
/* 카드 그림: 밤하늘의 불꽃. 숫자만큼 불꽃이 터짐 */
const HB = ['#ff5a5f', '#e0ac12', '#33b56a', '#3f9bff', '#b06cf0'], AT = [[], [[50, 84]], [[36, 66], [64, 104]], [[50, 58], [32, 96], [68, 100]], [[34, 60], [66, 64], [32, 102], [68, 106]], [[50, 54], [27, 76], [73, 80], [36, 110], [66, 112]]];
const burst = (x, y, r, c) => `<g transform="translate(${x} ${y})">${K.times(12, k => `<path d="M0 ${-r * .3}V${-r}" stroke="${k % 2 ? c : '#fff'}" stroke-width="${k % 2 ? 3 : 1.600}" stroke-linecap="round" transform="rotate(${k * 30})"/>`).join('')}<circle r="${r * .17}" fill="#fff"/></g>`;
const fw = (c, n, o = {}) => { const T = o.s ? 'button' : 'span', K0 = c >= 0 ? HB[c] : '#8a93b5'; return `<${T} class="hb-c ${o.on ? 'on' : ''}" ${o.s ? `data-s="${K.J(o.s)}" aria-pressed="${!!o.on}"` : 'role="img"'} aria-label="${c >= 0 ? C[c][1] : '색 모름'} ${n || '숫자 모름'}"><svg viewBox="0 0 100 147"><rect x="2" y="2" width="96" height="143" rx="11" fill="${c >= 0 ? '#101a3d' : '#39446e'}" stroke="${K0}" stroke-width="5"/>${c >= 0 && n ? AT[n].map(([x, y]) => burst(x, y, n > 3 ? 17 : n > 1 ? 21 : 30, K0)).join('') : c >= 0 ? burst(50, 84, 30, K0) : `<path d="M50 34v66M34 60h32M38 78h24" stroke="#6c78a6" stroke-width="3" opacity=".6"/><circle cx="50" cy="76" r="32" fill="none" stroke="#6c78a6" stroke-width="3"/>`}<text x="${n || c >= 0 ? 21 : 50}" y="${n || c >= 0 ? 35 : 90}" font-size="${n || c >= 0 ? 34 : 40}" font-weight="900" fill="${c >= 0 ? K0 : '#fff'}" text-anchor="middle">${n || '?'}</text></svg>${o.mark && (o.kc || o.kn) ? `<span class="hb-k">${o.kc ? '<i>색</i>' : ''}${o.kn ? '<i>수</i>' : ''}</span>` : ''}</${T}>`; };
document.body.classList.add('b-hanabi');
kit({
  key: 'hanabi', ring: true, title: '하나비', min: 2, max: 5,
  rules: ['5가지 색 불꽃을 1부터 5까지 순서대로 쌓는 협력 게임이에요. 색마다 1은 3장, 2·3·4는 2장, 5는 1장이에요.', '내 카드는 나만 볼 수 없어요! 다른 사람 카드는 모두 보여요.', '차례가 되면 힌트 주기, 카드 버리기, 카드 내기 중 하나를 해요.', '힌트 주기: 힌트 토큰 하나를 써서, 한 사람에게 한 가지 색 또는 한 가지 숫자의 카드가 어느 것인지 모두 알려 줘요.', '버리기: 카드 한 장을 버리고 힌트 토큰 하나를 얻어요(최대 8개).', '내기: 순서에 맞으면 불꽃이 쌓여요. 틀리면 폭발! 세 번 터지면 끝이에요. 5를 완성하면 힌트 토큰을 하나 얻어요.', '카드 더미가 떨어지면 모두 한 번씩 더 하고 끝나요. 25점이 만점이에요. 표정이나 말로 알려 주면 안 돼요.'],
  setup(G) { G.deck = shuffle(K.range(0, 49)).map(ID); G.D.forEach(d => { d.h = []; for (let k = 0; k < (G.N < 4 ? 5 : 4); k++) pull(G, d); }); G.F = [0, 0, 0, 0, 0]; G.tok = 8; G.bad = 0; G.last = -1; G.X = []; G.stage = 'play'; },
  todo: G => [G.t], moves(G, i) { const m = [], k = K.R(G.D[i].h.length); if (G.tok < 8) m.push({ do: 'drop', k }); m.push({ do: 'play', k }); if (G.tok) { const j = (i + 1 + K.R(G.N - 1)) % G.N, x = K.one(G.D[j].h); if (x) m.push({ do: 'hint', j, f: 'c', v: x.c }, { do: 'hint', j, f: 'n', v: x.n }); } return m; },
  act(G, i, a) {
    const d = G.D[i], nm = K.nm(G, i);
    if (a.do === 'hint') { const e = G.D[a.j]; if (!G.tok) return '힌트 토큰이 없어요.'; if (!e || a.j === i || !['c', 'n'].includes(a.f)) return false; const hit = e.h.filter(x => x[a.f] === a.v); if (!hit.length) return false; hit.forEach(x => x['k' + a.f] = true); G.tok--; K.say(G, `${nm} → ${K.nm(G, a.j)}: ${a.f === 'c' ? C[a.v][1] : `숫자 ${a.v}`} ${hit.length}장`); after(G, i); return true; }
    const x = d.h[a.k]; if (!x) return false;
    if (a.do === 'drop') { if (G.tok >= 8) return '힌트 토큰이 가득 차서 버릴 수 없어요.'; d.h.splice(a.k, 1); G.X.push([x.c, x.n]); G.tok++; K.say(G, `${nm} 님이 ${C[x.c][1]} ${x.n}{을} 버렸어요.`); }
    else if (a.do === 'play') { d.h.splice(a.k, 1); if (G.F[x.c] === x.n - 1) { G.F[x.c]++; if (x.n === 5 && G.tok < 8) G.tok++; K.say(G, `${nm} 님이 ${C[x.c][1]} ${x.n} 성공!`); } else { G.bad++; G.X.push([x.c, x.n]); K.say(G, `펑! ${nm} 님의 카드는 ${C[x.c][1]} ${x.n}{이었}어요.`); } } else return false;
    pull(G, d); after(G, i); return true;
  },
  score: G => ({ label: '불꽃', total: pts(G) + '점', each: [['힌트', G.tok], ['폭발', `${G.bad}/3`], ['남은 카드', G.deck.length]] }),
  view: (G, i) => ({ bad: G.bad, left: G.deck.length, F: G.F, X: G.X, tok: G.tok, last: G.last, D: G.D.map((d, j) => d.h.map(x => j === i && G.stage !== 'over' ? { c: x.kc ? x.c : -1, n: x.kn ? x.n : 0 } : { c: x.c, n: x.n, kc: x.kc, kn: x.kn })) }),
  html(V, u) {
    const m = u.m, my = V.mine, seat = (i, me) => {
      const now = i === V.t && !V.over, own = me && !u.local && !V.over || u.local && i === V.me && !V.over;
      if (own) return ['<small>나는 뒷면만 보여요</small>', `<div class="hb-h hb-own">${V.D[i].map((x, k) => fw(x.c, x.n, { s: my ? { k: m.k === k && m.j == null ? null : k, j: null } : null, on: m.k === k && m.j == null, kc: x.c >= 0, kn: !!x.n })).join('')}</div>`];
      return ['', `<div class="hb-h">${V.D[i].map(x => fw(x.c, x.n, { s: my && V.tok ? { j: i, c: x.c, n: x.n, k: null } : null, on: m.j === i && x.c === m.c && x.n === m.n, kc: x.kc, kn: x.kn, mark: 1 })).join('')}</div>`]; };
    const fire = `<div class="hb-f">${V.F.map((n, c) => `<div>${n ? K.range(1, n).map(k => fw(c, k)).join('') : `<span class="hb-e" style="color:${HB[c]}">${C[c][1]}</span>`}</div>`).join('')}</div>`;
    const tok = `<div class="hb-tk"><span>힌트 ${K.times(8, k => `<i class="${k < V.tok ? '' : 'no'}"></i>`).join('')}</span><span>폭죽 심지 ${K.times(3, k => `<i class="${k < V.bad ? 'b' : 'no'}"></i>`).join('')}</span></div>`;
    const X = V.X.length ? `<div class="hb-x" role="group" aria-label="버린 카드">${[...V.X].sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(([c, n]) => `<b style="--c:${HB[c]}" title="${C[c][1]}">${n}</b>`).join('')}</div>` : '';
    const mid = fire + tok + (V.over ? '' : u.msg(u.mineT(), V.last > 0 ? `마지막 바퀴! ${V.last}번 남았어요.` : '')) + `<div class="hb-tk">${u.pile(V.left, fw(-1, 0), { per: 5 })}${X ? `<div><small>버린 카드</small>${X}</div>` : ''}</div>`;
    const act = V.over || !my ? '' : m.j != null ? `<p class="hb-p"><b>${u.nm(m.j)}</b> 님에게 무엇을 알려 줄까요?</p><div class="act">${u.btn(`${C[m.c][1]} 카드 모두`, { do: 'hint', j: m.j, f: 'c', v: m.c }, { k: '' })}${u.btn(`숫자 ${m.n} 모두`, { do: 'hint', j: m.j, f: 'n', v: m.n }, { k: '' })}</div>` : m.k != null ? `<p class="hb-p">고른 카드를 어떻게 할까요?</p><div class="act">${u.btn('이 카드 내기', { do: 'play', k: m.k })}${u.btn(V.tok >= 8 ? '힌트가 가득해요' : '버리고 힌트 얻기', { do: 'drop', k: m.k }, { k: 'sub', dis: V.tok >= 8 })}</div>` : `<p class="hb-p">${V.tok ? '친구 카드를 누르면 힌트를 줄 수 있고, ' : '힌트 토큰이 없어요. '}내 카드를 누르면 내거나 버릴 수 있어요.</p><div class="act"></div>`;
    return u.table({ k: 'hb', seat, mid, act });
  },
});
}
