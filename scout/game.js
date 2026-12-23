/* 스카우트: 손패 순서를 바꾸지 않고 더 센 묶음 내기 */
{
const flip = c => [c[1], c[0]], kind = L => { const v = L.map(c => c[0]); if (!v.length) return -1; if (v.every(x => x === v[0])) return 2; const s = v[1] - v[0]; return Math.abs(s) === 1 && v.every((x, i) => !i || x - v[i - 1] === s) ? 1 : -1; };
const beats = (L, S) => { const k = kind(L); if (k < 0) return false; if (!S.length) return true; if (L.length !== S.length) return L.length > S.length; const q = kind(S); if (L.length > 1 && k !== q) return k > q; return Math.min(...L.map(c => c[0])) > Math.min(...S.map(c => c[0])); };
const shows = (h, S) => { const r = []; for (let a = 0; a < h.length; a++) for (let b = a; b < h.length; b++) if (beats(h.slice(a, b + 1), S)) r.push([a, b]); return r; };
function deal(G) { let c = []; for (let a = 1; a <= 10; a++) for (let b = a + 1; b <= 10; b++) if (!(G.N === 3 && b === 10) && !(G.N === 4 && a === 9 && b === 10)) c.push(K.R(2) ? [a, b] : [b, a]); c = shuffle(c); const n = c.length / G.N; G.D.forEach((d, i) => { d.h = c.slice(i * n, i * n + n); d.ok = false; d.p = 0; d.both = true; }); G.S = []; G.by = -1; G.pass = 0; G.must = false; G.t = (G.rd - 1) % G.N; G.stage = 'side'; }
const end = (G, free) => { G.D.forEach((d, i) => { d.got = d.p - (i === free ? 0 : d.h.length); d.pts += d.got; }); G.stage = 'end'; };
const rounds = G => G.cfg.rounds || G.N;
kit({
  lib: { shows, flip },
  key: 'scout', title: '스카우트', min: 3, max: 5,
  rules: ['카드에는 위아래에 다른 숫자가 있어요. 받은 순서를 절대 바꿀 수 없어요!', '시작할 때 손패 전체를 위아래로 뒤집을지 한 번만 정해요.', '차례가 되면 공연하기 또는 스카우트하기를 해요.', '공연하기: 손에서 이웃한 카드를 내요. 같은 숫자이거나 이어진 숫자여야 하고, 지금 공연보다 세야 해요. 이긴 공연의 카드는 한 장에 1점이에요.', '세기: 장수가 많을수록, 장수가 같으면 같은 숫자가 이어진 숫자보다, 그다음은 숫자가 클수록 세요.', '스카우트하기: 지금 공연의 양 끝 중 한 장을 가져와 손패 아무 곳에나 끼워요. 뒤집어도 돼요. 공연한 사람은 1점을 받아요.', '라운드마다 한 번, 스카우트하고 바로 공연할 수 있어요.', '손패를 다 내거나, 내 공연을 아무도 못 이기고 모두 스카우트하면 라운드가 끝나요. 남은 손패는 한 장에 -1점이에요. (모두 스카우트하게 만든 사람은 빼지 않아요.)'],
  options: [{ key: 'rounds', label: '라운드', values: [[1, '1번'], [2, '2번'], [0, '사람 수만큼']], def: 0 }],
  setup(G) { G.D.forEach(d => d.pts = 0); deal(G); }, next(G) { if (G.rd >= rounds(G)) return K.finish(G, G.D.map(d => d.pts)); G.rd++; deal(G); },
  todo: G => G.stage === 'side' ? G.D.flatMap((d, i) => d.ok ? [] : [i]) : [G.t],
  moves(G, i) { const d = G.D[i]; if (G.stage === 'side') return [{ do: 'side', f: !!K.R(2) }]; const s = shows(d.h, G.S).map(([a, b]) => ({ do: 'show', a, b })); if (G.must) return s; const o = G.S.length ? [{ do: 'scout', e: K.R(2), f: !!K.R(2), p: K.R(d.h.length + 1), go: false }] : []; return [...s, ...s, ...o]; },
  act(G, i, a) {
    const d = G.D[i], nm = K.nm(G, i);
    if (G.stage === 'side') { if (a.do !== 'side') return false; if (a.f) d.h = d.h.map(flip); d.ok = true; if (G.D.every(x => x.ok)) G.stage = 'play'; return true; }
    if (a.do === 'show') { const L = d.h.slice(a.a, a.b + 1); if (!(a.a >= 0 && a.b >= a.a) || !beats(L, G.S)) return '지금 공연보다 세지 않아요.'; d.p += G.S.length; G.S = L; G.by = i; G.pass = 0; G.must = false; d.h.splice(a.a, L.length); K.say(G, `${nm} 님 공연: ${L.map(c => c[0]).join('-')}`); if (!d.h.length) end(G, -1); else G.t = (i + 1) % G.N; return true; }
    if (a.do === 'scout' && G.S.length && !G.must) {
      const e = a.e ? G.S.length - 1 : 0, c = a.f ? flip(G.S[e]) : G.S[e], h = [...d.h]; h.splice(Math.max(0, Math.min(h.length, a.p | 0)), 0, c); const S = G.S.filter((_, k) => k !== e);
      if (a.go) { if (!d.both) return '이번 라운드에는 이미 썼어요.'; if (!shows(h, S).length) return '이렇게 가져오면 낼 수 있는 카드가 없어요.'; }
      d.h = h; G.S = S; G.D[G.by].p++; K.say(G, `${nm} 님이 ${G.by >= 0 ? K.nm(G, G.by) + ' 님의 ' : ''}카드를 스카우트!`); if (a.go) { d.both = false; G.must = true; return true; } G.pass++; G.t = (i + 1) % G.N; if (S.length && G.t === G.by) end(G, G.by); return true;
    }
  },
  score: G => ({ label: `${G.rd}/${rounds(G)}라운드`, each: G.players.map((p, i) => [p.name, G.D[i].pts]) }),
  view: (G, i) => ({ h: G.D[i].h, ok: G.D[i].ok, S: G.S, by: G.by, both: G.D[i].both, must: G.must, D: G.D.map(d => [d.h.length, d.p, d.got]), sim: G.stage === 'side', go: G.rd >= rounds(G) ? '최종 결과 보기' : '다음 라운드' }),
  html(V, u) {
    const m = u.m, cd = (c, o = {}) => u.c(c[0], { u: c[1], c: ['', 'w', 'b', 'b', 't', 'g', 'g', 'y', 'o', 'r', 'r'][c[0]], ...o });
    if (V.over) return ''; if (V.stage === 'side') return `<h2>어느 쪽으로 할까요?</h2><p>카드 순서는 바꿀 수 없어요. 큰 숫자가 쓰이는 숫자예요.</p>${V.ok ? '<p><b>정했어요.</b></p>' + u.row(V.h.map(c => cd(c))) : u.box('이대로', u.row(V.h.map(c => cd(c, { k: 'sm' }))) + u.btn('이대로 하기', { do: 'side', f: false }, { k: 'sub wide' })) + u.box('뒤집으면', u.row(V.h.map(c => cd(flip(c), { k: 'sm' }))) + u.btn('뒤집기', { do: 'side', f: true }, { k: 'sub wide' }))}`;
    if (V.stage === 'end') return `<h2>${V.rd}라운드 끝</h2>` + u.ppl(i => `<span>모은 점수 ${V.D[i][1]} · 이번 라운드 <b>${V.D[i][2]}점</b></span>`, []);
    const my = V.mine, sc = my && !V.must, L = V.S.length, a = m.a, b = m.b ?? a, x = Math.min(a, b), y = Math.max(a, b), sel = a == null ? [] : V.h.slice(x, y + 1), good = a != null && beats(sel, V.S), mode = m.e != null;
    const stage = u.box(L ? `지금 공연: ${u.nm(V.by)}` : '지금 공연', L ? u.row(V.S.map((c, k) => cd(m.e != null && k === (m.e ? L - 1 : 0) && m.f ? flip(c) : c, { s: sc && (k === 0 || k === L - 1) ? { e: k ? 1 : 0, a: null, b: null } : null, on: mode && k === (m.e ? L - 1 : 0) }))) + (sc ? '<p class="mini">양 끝 카드를 누르면 스카우트할 수 있어요.</p>' : '') : '<p>아직 없어요. 무엇이든 낼 수 있어요.</p>');
    const gap = p => `<button class="gap" data-s="${K.J({ p })}" aria-pressed="${m.p === p}" aria-label="${p + 1}번째 자리">＋</button>`;
    const hand = u.box('내 손패', `<div class="kr">${mode ? gap(0) : ''}${V.h.map((c, k) => cd(c, { s: my && !mode ? (a == null || m.b != null ? { a: k, b: null } : { b: k }) : null, on: a != null && k >= x && k <= y }) + (mode ? gap(k + 1) : '')).join('')}</div>`);
    const doing = !my ? '' : mode ? `<p>${m.p == null ? '끼울 자리(＋)를 골라요.' : '자리를 골랐어요.'}</p><div class="act">${u.sel(m.f ? '뒤집었어요' : '뒤집기', { f: !m.f }, m.f)}${u.sel('취소', { e: null, p: null }, false)}${u.btn('스카우트', { do: 'scout', e: m.e, f: !!m.f, p: m.p, go: false }, { k: '', dis: m.p == null })}${V.both ? u.btn('스카우트하고 바로 공연', { do: 'scout', e: m.e, f: !!m.f, p: m.p, go: true }, { dis: m.p == null }) : ''}</div>` : `<p class="mini">낼 카드의 처음과 끝을 차례로 눌러요. 한 장이면 하나만 눌러요.</p>${u.btn('공연하기', { do: 'show', a: x, b: y }, { k: 'go wide', dis: !good })}`;
    return u.turn(V.must ? '이제 공연해요!' : '') + stage + hand + doing + u.ppl(i => `<span class="mini">손패 ${V.D[i][0]}장 · 모은 점수 ${V.D[i][1]}</span>`);
  },
});
}
