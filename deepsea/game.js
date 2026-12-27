/* 해저탐험: 잠수함의 공기를 함께 쓰며 보물을 가지고 돌아오기 */
{
const LV = [[0, 0, 1, 1, 2, 2, 3, 3], [4, 4, 5, 5, 6, 6, 7, 7], [8, 8, 9, 9, 10, 10, 11, 11], [12, 12, 13, 13, 14, 14, 15, 15]], AIR = 25, C = ['#f2c12e', '#e5533d', '#58c26a', '#c58bf0', '#ff9ec4', '#f28a2a'];
let AK = 0;                                              // 방울이 사라지는 모습을 이미 보여 준 굴림
const deal = (G, first) => { G.D.forEach(d => Object.assign(d, { pos: -1, up: false, safe: false, bag: [], out: false })); G.air = AIR; G.roll = null; G.t = first; begin(G); };
const others = (G, i) => G.D.filter((d, j) => j !== i && d.pos >= 0 && !d.safe).map(d => d.pos);
function begin(G) { const d = G.D[G.t]; G.stage = d.pos >= 0 && !d.up ? 'dir' : 'go'; }
function after(G) {                                       // 차례가 끝남
  if (G.air <= 0 || G.D.every(d => d.safe)) return finish(G); G.t = K.next(G, G.t, j => !G.D[j].safe); begin(G);
}
function finish(G) {                                      // 라운드 끝: 못 돌아온 사람은 보물을 떨어뜨림
  const sunk = G.D.map((d, i) => [d.pos, i]).filter(([, i]) => !G.D[i].safe).sort((a, b) => b[0] - a[0]); G.far = sunk.length ? sunk[0][1] : K.next(G, G.t);
  G.rec = G.D.map(d => ({ safe: d.safe, got: d.safe ? d.bag.flat() : [], lost: d.safe ? 0 : d.bag.length })); G.D.forEach(d => { if (d.safe) d.won.push(...d.bag.flat()); });
  G.drop = sunk.flatMap(([, i]) => G.D[i].bag.flat()); G.D.forEach(d => { d.out = !d.safe; }); G.stage = 'end';
}
kit({
  lib: { others },
  key: 'deepsea', ring: true, title: '해저탐험', min: 2, max: 6, open: true, logs: 3,
  rules: ['모두 같은 잠수함에서 출발해 바닷속 보물을 찾으러 가요. 공기 25칸을 함께 나눠 써요.', '차례가 되면 ① 계속 내려갈지 돌아갈지 정해요. 돌아가기는 한 번만 할 수 있고, 다시 내려갈 수 없어요.', '② 차례를 시작할 때 들고 있는 보물 수만큼 공기가 줄어요. 보물이 없으면 하나도 줄지 않고, 보물을 하나라도 들면 내려갈 때나 돌아올 때나 차례마다 줄어요. 보물이 3개면 차례마다 3칸이에요.', '③ 1~3이 적힌 주사위 2개를 굴려, 나온 수에서 가진 보물 수를 뺀 만큼 움직여요. 5가 나왔고 보물이 2개면 3칸이에요. 다른 탐험가가 있는 칸은 세지 않고 뛰어넘어요.', '④ 도착한 칸에 유적 칩이 있으면 가져올 수 있어요. 빈칸이면 가진 보물을 하나 내려놓을 수 있어요. 아무것도 안 해도 돼요.', '잠수함으로 돌아오면 보물이 내 것이 돼요. 공기가 다 떨어지면 라운드가 끝나고, 못 돌아온 사람은 보물을 모두 떨어뜨려요.', '떨어뜨린 보물은 사라지지 않아요. 다음 라운드가 시작될 때 3개씩 한 묶음이 되어 바닷길의 맨 끝, 가장 깊은 곳에 가라앉아요. 누구든 가져올 수 있고, 한 묶음은 보물 1개로 쳐서 공기도 1칸만 줄어요. 가져간 자리의 빈칸은 없어져서 길이 짧아져요. 다음 라운드는 가장 깊이 있던 사람부터 시작해요.', '3라운드 뒤 보물 점수의 합이 가장 큰 사람이 이겨요. 깊은 곳의 보물일수록 점수가 높아요.'],
  setup(G) { G.path = LV.flatMap((L, l) => shuffle(L).map(v => [{ l, v }])); G.D.forEach(d => d.won = []); deal(G, K.R(G.N)); },
  next(G) { if (G.rd >= 3) return K.finish(G, G.D.map(d => K.sum(d.won.map(x => x.v))), { tie: G.D.map(d => Math.max(0, ...d.won.map(x => x.v))) }); G.rd++; G.path = G.path.filter(Boolean); const L = G.drop; for (let k = 0; k < L.length; k += 3) G.path.push(L.slice(k, k + 3)); G.drop = []; deal(G, G.far); },
  todo: G => [G.t], moves(G, i) { const d = G.D[i]; if (G.stage === 'dir') return [{ do: 'go', up: !!d.bag.length && !!K.R(2) }]; if (G.stage === 'go') return [{ do: 'go' }]; return G.path[d.pos] ? [{ do: 'take' }, { do: 'pass' }] : [{ do: 'pass' }]; },
  act(G, i, a) {
    const d = G.D[i], nm = K.nm(G, i);
    if ((G.stage === 'dir' || G.stage === 'go') && a.do === 'go') {
      if (G.stage === 'dir' && a.up) { d.up = true; K.say(G, `${nm} 님이 잠수함으로 돌아가기 시작했어요.`); }
      G.air = Math.max(0, G.air - d.bag.length); const r = [1 + K.R(3), 1 + K.R(3)]; let n = Math.max(0, r[0] + r[1] - d.bag.length); G.roll = { r, n, w: d.bag.length, k: K.rk(), i }; const occ = others(G, i), was = d.pos;
      if (d.up) { while (n > 0) { let p = d.pos - 1; while (occ.includes(p)) p--; d.pos = p; n--; if (p < 0) { d.pos = -1; d.safe = true; break; } } }
      else while (n > 0) { let p = d.pos + 1; while (occ.includes(p)) p++; if (p >= G.path.length) break; d.pos = p; n--; }
      if (d.safe) { K.say(G, `${nm} 님이 보물 ${d.bag.length}개를 가지고 돌아왔어요!`); after(G); return true; }
      if (d.pos < 0 || d.pos === was && !G.path[d.pos] && !d.bag.length) { after(G); return true; } G.stage = 'land'; return true;
    }
    if (G.stage === 'land') {
      const c = G.path[d.pos]; if (a.do === 'take' && c) { d.bag.push(c); G.path[d.pos] = null; K.say(G, `${nm} 님이 ${c.length > 1 ? '보물 묶음을' : `${c[0].l + 1}단계 보물을`} 가졌어요.`); after(G); return true; }
      if (a.do === 'drop' && !c && d.bag[a.k]) { G.path[d.pos] = d.bag.splice(a.k, 1)[0]; K.say(G, `${nm} 님이 보물을 내려놓았어요.`); after(G); return true; } if (a.do === 'pass') { after(G); return true; }
    }
  },
  score: G => ({ label: `${G.rd}/3라운드`, each: [['남은 공기', G.air]] }),
  view: G => ({ path: G.path.map(c => c && c.map(x => x.l)), air: G.air, roll: G.roll, D: G.D.map(d => ({ p: d.pos, up: d.up, s: d.safe, b: d.bag.map(c => c.map(x => x.l)), w: d.won.map(x => x.l) })), rec: G.stage === 'end' ? G.rec.map(r => ({ safe: r.safe, lost: r.lost, got: r.got.map(x => [x.l, x.v]) })) : null, fin: G.stage === 'over' ? G.D.map(d => d.won.map(x => [x.l, x.v])) : null, go: G.rd >= 3 ? '최종 결과 보기' : '다음 라운드' }),
  after(el, V) { if (V.roll) AK = V.roll.k; },
  html(V, u) {
    const chip = (L, v) => { const l = L[0], S = ['M50 8L92 84H8z', 'M12 14h76v72H12z', 'M50 6l44 32-17 52H23L6 38z', 'M28 8h44l22 42-22 42H28L6 50z'][l], F = ['#8fd3f0', '#4a9fd8', '#2c6cb0', '#173e78'][l]; return `<span class="ds-c" role="img" aria-label="${L.length > 1 ? `보물 묶음 ${L.length}개` : `${l + 1}단계 유적`}${v != null ? ` ${v}점` : ''}"><svg viewBox="0 0 100 100" aria-hidden="true">${L.length > 1 ? `<path d="${S}" fill="${F}" stroke="#fff" stroke-width="5" transform="translate(9 -7)" opacity=".7"/>` : ''}<path d="${S}" fill="${F}" stroke="#fff" stroke-width="6" stroke-linejoin="round"/>${v != null ? `<text x="50" y="${l ? 64 : 74}" font-size="${l ? 40 : 32}" font-weight="900" text-anchor="middle" fill="#fff">${v}</text>` : K.times(l + 1, k => `<circle cx="${50 + (k - l / 2) * 15}" cy="${l ? 50 : 60}" r="5.500" fill="#fff"/>`).join('')}</svg>${L.length > 1 ? `<b>${L.length}</b>` : ''}</span>`; };
    const st = V.stage, now = V.D[V.t], diver = (i, x = '') => `<svg class="ds-d ${x}" viewBox="0 0 60 60" role="img" aria-label="${u.nm(i)}"><g ${V.D[i].up ? '' : 'transform="translate(60 0) scale(-1 1)"'}><path d="M14 44q-10 6-12 13 12 2 20-6z" fill="${C[i]}"/><ellipse cx="32" cy="42" rx="17" ry="12" fill="${C[i]}"/><rect x="34" y="27" width="16" height="9" rx="4" fill="#6b7785"/><circle cx="24" cy="22" r="14" fill="${C[i]}" stroke="#fff" stroke-width="2.500"/><circle cx="20" cy="22" r="8" fill="#cfefff" stroke="#23405a" stroke-width="2.500"/><circle cx="18" cy="21" r="1.800" fill="#222"/><circle cx="23" cy="21" r="1.800" fill="#222"/></g></svg>`;
    const seat = (i, me) => { const d = V.D[i], r = V.rec && V.rec[i], f = V.fin && V.fin[i]; return [`<i class="ds-k" style="background:${C[i]}"></i>${f ? `<em>${K.sum(f.map(x => x[1]))}점</em>` : ''}<small>${V.over ? '' : d.s ? '잠수함 도착!' : d.p < 0 ? '잠수함' : `${d.p + 1}칸 ${d.up ? '돌아가는 중' : '내려가는 중'}`}</small>`, `<div class="ds-b">${f ? f.map(([l, v]) => chip([l], v)).join('') : r ? r.safe ? r.got.map(([l, v]) => chip([l], v)).join('') || '<small>빈손으로 돌아왔어요</small>' : `<small>보물 ${r.lost}개를 놓쳤어요</small>` : d.b.map(L => chip(L)).join('') || '<small>가진 보물 없음</small>'}</div>${!f && d.w.length ? `<small>지킨 보물 ${d.w.length}개</small>` : ''}`, d.s ? '' : '']; };
    // 바닷길: 한 줄에 여덟 칸씩 구불구불
    const per = 8, rows = Math.ceil(V.path.length / per), at = n => { const r = Math.floor(n / per), c = n % per; return [(r % 2 ? per - 1 - c : c) * 12.500 + 6.250, (r + .5) / rows * 100]; };
    const sub = `<div class="ds-s"><svg viewBox="0 0 220 90" aria-hidden="true"><path d="M92 22h40v-9q0-5 5-5h12" stroke="#f0b72e" stroke-width="7" fill="none"/><rect x="84" y="18" width="52" height="24" rx="8" fill="#d99a16"/><ellipse cx="110" cy="56" rx="92" ry="29" fill="#ffc93c"/><path d="M20 62q90 30 180 0-20 23-90 23T20 62z" fill="#d99a16"/><circle cx="66" cy="54" r="12" fill="#bfeaff" stroke="#a86f00" stroke-width="4"/><circle cx="106" cy="54" r="12" fill="#bfeaff" stroke="#a86f00" stroke-width="4"/><circle cx="146" cy="54" r="12" fill="#bfeaff" stroke="#a86f00" stroke-width="4"/><path d="M200 40l16-12v54l-16-12z" fill="#a86f00"/></svg><div class="ds-in" data-cell="-1">${V.D.map((d, i) => d.p < 0 ? K.wk(diver(i, 'sm'), i, -1) : '').join('')}</div></div>`;
    const used = V.roll && V.roll.k !== AK ? V.roll.w : 0, air = `<div class="ds-a ${V.air < 9 ? 'low' : ''}" role="img" aria-label="남은 공기 ${V.air}칸"><span class="n"><small>공기</small><b>${V.air}</b></span><span class="t">${K.times(AIR, k => `<i class="${k >= V.air ? 'off' : ''} ${k >= V.air && k < V.air + used ? 'pop' : ''}" style="--d:${(V.air + used - 1 - k) * .16}s"></i>`).join('')}</span>${V.roll?.w && st !== 'end' ? `<span class="m">${u.nm(V.roll.i)} 님 -${V.roll.w}</span>` : ''}</div>`;
    const map = `<div class="ds-m" style="aspect-ratio:${per}/${(rows * 1.12).toFixed(2)}">${V.path.map((c, n) => { const [x, y] = at(n); return `<span class="ds-p" data-cell="${n}" style="left:${x}%;top:${y}%">${c ? chip(c) : '<i class="ds-x"></i>'}</span>`; }).join('')}${V.D.map((d, i) => { if (d.p < 0) return ''; const [x, y] = at(d.p); return `<span class="ds-v" data-w="${i}" data-at="${d.p}" data-skip="${V.D.flatMap((q, j) => j !== i && q.p >= 0 ? [q.p] : [])}" style="left:${x}%;top:${y}%">${diver(i, V.t === i && !V.over ? 'now' : '')}</span>`; }).join('')}</div>`;
    const dice = V.roll ? `<div class="ds-r" data-top="3" data-dice="${V.roll.k}" data-by="${V.roll.i}">${V.roll.r.map(n => u.die(n)).join('')}<b>${u.nm(V.roll.i)} 님 ${V.roll.r[0] + V.roll.r[1]}${V.roll.w ? ` - 보물 ${V.roll.w}` : ''} = ${V.roll.n}칸</b></div>` : '';
    if (V.over) return u.table({ k: 'ds', seat, mid: '', now: [] });
    const say = st === 'end' ? u.msg(`${V.rd}라운드 끝`, V.air <= 0 ? '공기가 모두 떨어졌어요!' : '모두 잠수함으로 돌아왔어요.') : u.msg(u.mineT(), st === 'land' ? V.path[now.p] ? '유적을 가져올까요?' : now.b.length ? '빈칸이에요. 보물을 내려놓을 수 있어요.' : '빈칸이에요.' : now.b.length ? `움직이면 보물 ${now.b.length}개만큼 공기가 줄고, 주사위에서도 ${now.b.length}을 빼요.` : '보물이 없어서 공기가 줄지 않아요. 나온 수만큼 그대로 움직여요.');
    const act = !V.mine || st === 'end' ? '' : st === 'dir' ? `<div class="act">${u.btn('계속 내려가기', { do: 'go', up: false }, { k: '' })}${u.btn('돌아가기', { do: 'go', up: true })}</div>` : st === 'go' ? u.btn(now.up ? '주사위 굴려 돌아가기' : '주사위 굴리기', { do: 'go' }, { k: 'go wide' }) : dice + `<div class="act">${V.path[now.p] ? u.btn('유적 가져오기', { do: 'take' }) : now.b.map((L, k) => `<button class="ds-o" data-a="${K.J({ do: 'drop', k })}">${chip(L)}내려놓기</button>`).join('')}${u.btn('아무것도 안 하기', { do: 'pass' }, { k: 'sub' })}</div>`;
    return u.table({ k: 'ds', seat, mid: sub + air + map + (V.mine && st === 'land' ? '' : dice) + say, act, now: st === 'end' ? [] : [V.t] });
  },
});
}
