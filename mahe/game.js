/* 마헤: 거북이를 타고 섬을 돌며 알 모으기 */
{
const END = 21, pips = G => K.sum(G.dice.map(d => d.v));
/* 화면의 움직임. 판은 다시 그려져도 여기 적힌 때부터 이어서 움직임 */
const roll = {}, was = {}; let move = null;
const star = (R, r) => 'M' + K.times(28, i => { const a = i / 28 * Math.PI * 2, q = i % 2 ? r : R * (i % 4 ? .88 : 1); return `${(50 + Math.cos(a) * q).toFixed(1)} ${(50 + Math.sin(a) * q).toFixed(1)}`; }).join('L') + 'Z';
/* 업힌 거북이 안내: 이번 차례 거북이가 쌓여 있을 때, 누가 정하고 누가 함께 가는지와 내 거북이의 처지 */
function guide(V, u) {
  const s = V.S.find(z => z.includes(V.x)); if (!s || s.length < 2) return '';
  const at = s.indexOf(V.x), mv = s.slice(at), low = s.slice(0, at), own = x => V.T[x].o, top = own(mv.at(-1)), ow = own(V.x), me = u.local ? -1 : V.me, nm = i => i === me ? '나' : `${u.nm(i)} 님`, L = a => [...new Set(a.map(own))].map(nm).join(', ');
  const mine = mv.filter(x => own(x) === me), sub = low.some(x => own(x) === me); let say = '';
  if (mv.length > 1) {
    if (me === top) say = me === ow ? '맨 위도 내 거북이라서, 더 굴릴지도 내가 정해요.' : `내가 맨 위에 타고 있어요. ${u.nm(ow)} 님이 첫 주사위를 굴리면, <b>더 굴릴지는 내가 정해요.</b>`;
    else if (me === ow) say = `내 차례지만 위에 ${L(mv.slice(1).filter(x => own(x) !== me))}이 타고 있어요. 첫 주사위는 내가 굴리고, <b>더 굴릴지는 맨 위의 ${nm(top)}이 정해요.</b>`;
    else if (mine.length) say = `내 거북이는 중간에 타고 있어요. 함께 움직이지만 <b>더 굴릴지는 맨 위의 ${nm(top)}이 정해요.</b>`;
    else say = `첫 주사위는 ${nm(ow)}이 굴리고, <b>더 굴릴지는 맨 위의 ${nm(top)}이 정해요.</b>`;
    say += ` 이동은 거북이 ${mv.length}마리가 다 함께 하고, 알을 얻으면 ${top === me ? '내가' : nm(top) + '이'} 받아요.`;
  } else say = me === ow ? '내 거북이가 맨 위에 있어서 나 혼자 움직여요.' : `맨 위의 ${nm(ow)} 거북이만 혼자 움직여요.`;
  if (low.length) say += sub && !mine.length ? ' <b>내 거북이는 아래에 있어서 이번에는 그대로 있어요.</b>' : ` 아래에 있는 ${L(low)} 거북이는 그대로 있어요.`;
  const tag = x => low.includes(x) ? ['그대로 있어요', 'stay'] : x === mv.at(-1) && mv.length > 1 ? [x === V.x ? '' : '더 굴릴지 정해요', 'boss'] : x === V.x ? ['이번 차례', 'turn'] : ['함께 가요', 'ride'];
  return `<div class="ma-g"><h3>거북이가 업혀 있어요</h3><div><ol>${[...s].reverse().map(x => { const [t, k] = tag(x); return `<li class="${k}${own(x) === me ? ' me' : ''}">${MA.turtle(MA.COL[own(x)], u.esc([...V.P[own(x)]].slice(0, 4).join('')))}<span>${t}</span></li>`; }).join('')}</ol><p>${say}</p></div></div>`;
}
function land(V, api, ms) { const s = () => api.send({ do: 'land', n: V.n }); roll.timer = setTimeout(s, Math.max(0, ms) + (api.host ? 0 : 2500)); }   // 방장 기기가 알리고, 응답이 없으면 다른 기기가 대신함
const under = (G, x) => { const s = G.S.find(s => s.includes(x)); return s.slice(s.indexOf(x)); };
const begin = G => { G.x = (G.x + 1) % G.T.length; G.dice = []; G.t = G.T[G.x].o; G.stage = 'roll'; };
const must = G => pips(G) > 7 || G.dice.length === 3;   // 더 고를 것 없이 움직이거나 터짐
function done(G) {
  const mv = under(G, G.x), s = G.S.find(s => s.includes(G.x)), a = G.T[G.x].p, sum = pips(G), top = G.T[mv.at(-1)].o;
  const drop = () => { s.splice(s.indexOf(G.x)); G.S = G.S.filter(z => z.length); };
  if (sum > 7) { drop(); mv.forEach(x => { G.T[x].p = 0; G.T[x].so = 1; G.S.push([x]); }); K.say(G, `합이 ${sum}! 7을 넘어서 처음 자리로 돌아가요.`); return begin(G); }
  const d = sum * G.dice.length; let p = a + d; const lap = Math.floor(p / END) > Math.floor(a / END); while (p > END) p -= END; drop();
  const to = G.S.find(z => G.T[z[0]].p === p); mv.forEach(x => { G.T[x].p = p; delete G.T[x].so; }); if (to) to.push(...mv); else G.S.push(mv);
  K.say(G, `${K.nm(G, G.T[G.x].o)} 님의 거북이가 ${d}칸 갔어요.${mv.length > 1 ? ` 위에 탄 거북이 ${mv.length - 1}마리도 함께!` : ''}`);
  if (lap) { const e = G.eggs.length ? G.eggs.shift() : 7; G.D[top].e += e; G.D[top].c.push(e); G.D[top].n++; G.got = { n: G.n, i: top, e }; K.say(G, `${K.nm(G, top)} 님이 알 ${e}개를 얻었어요!`); if (e === 7) return K.finish(G, G.D.map(x => x.e), { unit: '개', tie: G.D.map(x => x.n) }); }
  begin(G);
}
kit({
  lib: { pips, under },
  key: 'mahe', title: '마헤', min: 2, max: 7, open: true,
  rules: ['거북이를 움직여 21칸짜리 섬을 한 바퀴 돌 때마다 알을 얻어요.', '주사위를 1개부터 3개까지 하나씩 굴려요. 합이 7을 넘으면 펑! 출발 자리로 돌아가요.', '1개 굴리면 나온 수만큼, 2개면 합의 2배, 3개면 합의 3배를 가요.', '다른 거북이가 있는 칸에 멈추면 그 위에 올라타요. 아래 거북이가 움직이면 위에 탄 거북이도 함께 가요.', '더 굴릴지는 맨 위에 탄 거북이의 주인이 정해요. 알도 맨 위 거북이의 주인이 받아요.', '알 카드가 모두 없어진 뒤, 마지막으로 도착한 거북이가 알 7개를 얻고 끝나요. 두세 명이면 거북이를 2마리씩 움직여요.'],
  options: [{ key: 'eggs', label: '알 카드', values: [[10, '10장'], [15, '15장'], [20, '20장']], def: 15 }],
  setup(G) { G.T = K.times(G.N * (G.N < 4 ? 2 : 1), i => ({ o: i % G.N, p: 0 })); G.S = G.T.map((_, i) => [i]); G.eggs = shuffle(K.range(1, 6).flatMap(n => [n, n, n, n])).slice(0, G.cfg.eggs); G.D.forEach(d => { d.e = 0; d.n = 0; d.c = []; }); G.x = -1; G.got = null; begin(G); },
  /* roll 처음 굴리기 → fly 구르는 중 → more 더 굴릴지 고르기, 또는 show 결과 보여 주기 → 다음 거북이
     fly와 show는 화면의 움직임이 끝나면 기기가 스스로 land를 보내서 넘어감 */
  todo: G => [G.t], moves: G => G.stage === 'roll' ? [{ do: 'roll' }] : G.stage === 'more' ? [{ do: 'roll' }, { do: 'go' }] : [{ do: 'land', n: G.n }],
  free: (G, i, a) => a.do === 'land',
  act(G, i, a) {
    if (a.do === 'roll' && (G.stage === 'roll' || G.stage === 'more')) { G.dice.push({ v: 1 + K.R(6), s: K.R(1e9) }); G.stage = 'fly'; return true; }
    if (a.do === 'land' && a.n === G.n) {
      if (G.stage === 'fly') { if (must(G)) G.stage = 'show'; else { G.stage = 'more'; G.t = G.T[under(G, G.x).at(-1)].o; } return true; }
      if (G.stage === 'show') { done(G); return true; }
    }
    if (a.do === 'go' && G.stage === 'more') { done(G); return true; }
    return false;
  },
  fin: G => ({ wait: 1900, sub: `알 ${Math.max(...G.D.map(d => d.e))}개를 모았어요!` }),
  score: G => ({ label: '알', each: G.players.map((p, i) => [p.name, G.D[i].e]) }),
  view: (G, i) => ({ c: G.cfg.local ? G.D.map(d => d.c) : G.D.map((d, j) => j === i ? d.c : null), k: 'mahe', T: G.T, S: G.S, x: G.x, dice: G.dice, egg: G.eggs[0] ?? 7, left: G.eggs.length, got: G.got }),   // k가 그대로여서 화면이 위로 튀지 않음
  html(V, u) {
    const L = V.dice, fly = V.stage === 'fly', known = fly ? L.slice(0, -1) : L, sum = K.sum(known.map(d => d.v)), bust = V.stage === 'show' && sum > 7, ow = V.T[V.x].o, can = V.mine && (V.stage === 'roll' || V.stage === 'more');
    const men = V.S.flatMap(s => s.map((x, k) => { const p = V.T[x].p, [cx, cy] = p ? MA.spot(p) : MA.raft(x), y = p ? MA.stack(cy, k, s.length) : cy; return `<div class="ma-t${x === V.x && !V.over ? ' now' : ''}" data-x="${x}" style="left:${cx}%;top:${y}%;z-index:${Math.round(cy) + k * 2 + 5}">${MA.turtle(MA.COL[V.T[x].o], u.esc([...V.P[V.T[x].o]].slice(0, 4).join('')), p > 5 && p < 16, V.T[x].so)}</div>`; })).join('');
    // 지금 멈추면 도착할 자리: 바닥에 그려진 거북이가 은은하게 빛남
    const aim = !V.over && known.length && !bust && (V.stage === 'more' || V.stage === 'show' || fly) ? (V.T[V.x].p + sum * known.length - 1) % END + 1 : 0, glow = aim ? (([x, y]) => `<i class="ma-aim" style="left:${x}%;top:${y}%" role="img" aria-label="도착할 자리"></i>`)(MA.spot(aim)) : '';
    const map = `<div class="ma-b${bust ? ' bust' : ''}"><img src="${MA.board}" alt="거북이 21칸이 둘러싼 섬"><div class="ma-egg" role="img" aria-label="다음 알 카드 ${V.egg}개, 남은 카드 ${V.left}장"><i></i><b>${V.egg}</b></div><div class="ma-dice">${L.map((_, i) => MA.cube(i)).join('')}</div>${glow}${men}${bust ? `<div class="ma-boom" role="alert">${MA.RM ? '' : K.times(22, i => `<i style="--a:${i * 16.4 + i % 3 * 5}deg;--d:${26 + i * 7 % 24}cqw;--c:${['#ffd23f', '#ff7a1a', '#e8322b', '#fff'][i % 4]};--s:${1.4 + i % 3}cqw"></i>`).join('')}<svg viewBox="0 0 100 100" aria-hidden="true"><path fill="#e8322b" d="${star(50, 33)}"/><path fill="#ff9d1e" d="${star(41, 27)}"/><path fill="#ffe45c" d="${star(31, 21)}"/></svg><b>펑!<small>합 ${sum}</small></b></div>` : ''}</div>`;
    /* 얻은 알 카드: 겹쳐서 차곡차곡 */
    const eggs = V.c.map((c, i) => c && (!u.local || c.length) && `<div class="ma-my"><p><b>${u.local ? u.nm(i) + ' 님의' : '내'} 알 카드</b>${c.length ? ` ${c.length}장, 알 ${K.sum(c)}개` : ' 아직 없어요'}</p>${c.length ? `<div class="ma-pile">${c.map((n, k) => `<span class="${k === c.length - 1 && V.got?.i === i && V.got.n !== was.card ? 'new' : ''}" role="img" aria-label="알 ${n}개 카드"><i></i><b>${n}</b></span>`).join('')}</div>` : ''}</div>`).filter(Boolean).join('');
    if (V.over) return `<div class="ma">${map}<div class="ma-p">${eggs}</div></div>`;
    const say = fly ? `데굴데굴…${known.length ? ` 지금까지 합 ${sum}` : ''}` : V.stage === 'roll' ? '주사위를 1개부터 3개까지 하나씩 굴려요. 합이 7을 넘으면 터져요!' : bust ? `합이 <b>${sum}</b>! 출발 자리로 돌아가요.` : `합 ${sum}${L.length > 1 ? ` × ${L.length}개` : ''} = <b>${sum * L.length}칸</b>${V.stage === 'show' ? ' 가요!' : V.t !== ow ? `. 맨 위에 탄 ${u.nm(V.t)} 님이 정해요.` : ' 갈 수 있어요.'}`;
    return `<div class="ma">${map}<div class="ma-p"><h2>${MA.turtle(MA.COL[ow])}${u.nm(ow)} 님의 거북이</h2><p class="ma-say" role="status">${say}</p>
      <div class="act">${u.btn(known.length ? '더 굴리기' : '주사위 굴리기', { do: 'roll' }, { dis: !can })}${u.btn('이만큼 가기', { do: 'go' }, { k: '', dis: !can || V.stage !== 'more' })}</div>
      ${guide(V, u)}${eggs}<ul class="ma-who">${V.P.map((_, i) => `<li>${MA.turtle(MA.COL[i])}${u.nm(i)}</li>`).join('')}</ul><p class="mute">다음 알 카드 ${V.egg}개 · 남은 카드 ${V.left}장</p></div></div>`;
  },
  after(el, V, api) {
    const $ = q => el.querySelector(q);
    was.card = V.got?.n;
    /* 주사위 */
    const P = MA.all(V.dice), D = [...el.querySelectorAll('.ma-die')], fly = V.stage === 'fly', key = V.dice.at(-1)?.s, fresh = roll.key !== key; clearTimeout(roll.timer); cancelAnimationFrame(roll.raf);
    D.forEach((d, i) => MA.pose(d, P[i], fly && i === D.length - 1 ? 0 : 99));
    if (fly) {
      const p = P.at(-1), T = MA.RM ? .3 : p.T; if (fresh) { roll.key = key; roll.t0 = performance.now(); SND.play('dice', [...p.hit.filter(h => h < p.T - .1), p.T]); }
      const el1 = D.at(-1), step = () => { const t = (performance.now() - roll.t0) / 1000; MA.pose(el1, p, MA.RM ? 99 : t); if (t < T && el1.isConnected) roll.raf = requestAnimationFrame(step); }; step();
      land(V, api, roll.t0 + T * 1000 + 350 - performance.now());
    } else if (V.stage === 'show') { const b = K.sum(V.dice.map(d => d.v)) > 7; if (roll.show !== key) { roll.show = key; roll.t1 = performance.now(); if (b) MA.play('boom'); } else $('.ma-b').classList.add('old'); land(V, api, roll.t1 + (b ? 2300 : 1300) - performance.now()); }
    /* 거북이가 칸을 따라 폴짝폴짝 감 */
    const now = V.T.map(t => t.p), S = JSON.stringify([V.T.length, V.P]); if (was.S !== S) { was.S = S; was.p = now; was.got = V.got?.n; }
    const mv = now.map((p, x) => p !== was.p[x] ? x : -1).filter(x => x >= 0); if (mv.length) move = { t0: performance.now(), from: was.p, to: now, mv }; was.p = now;
    if (move && !MA.RM) {
      const back = move.to[move.mv[0]] === 0, a = move.from[move.mv[0]], b = move.to[move.mv[0]], n = back ? 1 : (b - a + END - 1) % END + 1, dur = back ? 700 : Math.min(2400, 240 + n * 130), gone = performance.now() - move.t0; if (gone > dur) move = null; else {
        if (mv.length && !back) MA.play('hop', K.times(n, i => dur / 1000 * (i + .5) / n));
        for (const x of move.mv) { const e = $(`[data-x="${x}"]`); if (!e) continue; const L1 = parseFloat(e.style.left), T1 = parseFloat(e.style.top), lv = V.S.find(s => s.includes(x)), base = V.S.find(s => s.includes(move.mv[0])), k = back ? 0 : lv.indexOf(x) - base.indexOf(move.mv[0]);
          const at = q => { const [x0, y0] = q ? MA.spot((q - 1) % END + 1) : MA.raft(x); return [x0, q ? MA.stack(y0, k, move.mv.length) : y0]; }, F = back ? [at(a), [L1, T1]] : [a ? at(a) : MA.raft(x), ...K.times(n - 1, i => at(a + i + 1)), [L1, T1]];
          const KF = F.flatMap(([l, t], i) => { const o = [{ left: l + '%', top: t + '%', offset: i / (F.length - 1), easing: 'ease-out' }]; if (i < F.length - 1) o.push({ left: (l + F[i + 1][0]) / 2 + '%', top: (t + F[i + 1][1]) / 2 - (back ? 12 : 3.2) + '%', offset: (i + .5) / (F.length - 1), easing: 'ease-in' }); return o; });
          e.style.zIndex = 130 + k; const an = e.animate(KF, { duration: dur }); an.currentTime = gone; an.onfinish = () => { e.style.zIndex = ''; }; }
      }
    }
    if (V.got && V.got.n !== was.got) { was.got = V.got.n; setTimeout(() => { const b = document.querySelector('.ma-b'); if (!b) return; const d = document.createElement('div'); d.className = 'ma-got'; d.setAttribute('role', 'status'); d.innerHTML = `<i></i><b>${api.esc(V.P[V.got.i])} 님 알 ${+V.got.e}개!</b>`; b.append(d); setTimeout(() => d.remove(), 2200); MA.play('egg'); }, MA.RM ? 0 : 900); }
  },
});
}
