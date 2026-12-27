/* 스카우트: 손패 순서를 바꾸지 않고 더 센 묶음 내기 */
{
const flip = c => [c[1], c[0]], kind = L => { const v = L.map(c => c[0]); if (!v.length) return -1; if (v.every(x => x === v[0])) return 2; const s = v[1] - v[0]; return Math.abs(s) === 1 && v.every((x, i) => !i || x - v[i - 1] === s) ? 1 : -1; };
const beats = (L, S) => { const k = kind(L); if (k < 0) return false; if (!S.length) return true; if (L.length !== S.length) return L.length > S.length; const q = kind(S); if (L.length > 1 && k !== q) return k > q; return Math.min(...L.map(c => c[0])) > Math.min(...S.map(c => c[0])); };
const shows = (h, S) => { const r = []; for (let a = 0; a < h.length; a++) for (let b = a; b < h.length; b++) if (beats(h.slice(a, b + 1), S)) r.push([a, b]); return r; };
function deal(G) { let c = []; for (let a = 1; a <= 10; a++) for (let b = a + 1; b <= 10; b++) if (!(G.N === 3 && b === 10) && !(G.N === 4 && a === 9 && b === 10)) c.push(K.R(2) ? [a, b] : [b, a]); c = shuffle(c); const n = c.length / G.N; G.D.forEach((d, i) => { d.h = c.slice(i * n, i * n + n); d.ok = false; d.p = 0; d.both = true; }); G.S = []; G.by = -1; G.last = null; G.pass = 0; G.must = false; G.t = (G.rd - 1) % G.N; G.stage = 'side'; }
const end = (G, free) => { G.D.forEach((d, i) => { d.got = d.p - (i === free ? 0 : d.h.length); d.pts += d.got; }); G.stage = 'end'; };
const rounds = G => G.cfg.rounds || G.N;
/* 카드 그림: 서커스 천막 색. 왼쪽 위가 지금 쓰는 숫자, 오른쪽 아래가 뒤집으면 쓰는 숫자 */
const HU = ['', '#7d8794', '#8e6bbf', '#5a6fd0', '#2f8fd0', '#1ba39a', '#4aa24a', '#b59a16', '#e58a1c', '#dd5a33', '#c92f4e'];
const cd = (c, o = {}) => { const T = o.s ? 'button' : 'span'; return `<${T} class="sc-c ${o.k || ''} ${o.on ? 'on' : ''}" style="--a:${HU[c[0]]};--b:${HU[c[1]]}" ${o.s ? `data-s="${K.J(o.s)}" aria-pressed="${!!o.on}"` : 'role="img"'} aria-label="${c[0]} (뒤집으면 ${c[1]})"><b>${c[0]}</b><i>${c[1]}</i></${T}>`; };
document.body.classList.add('b-scout');
kit({
  lib: { shows, flip },
  key: 'scout', ring: true, title: '스카우트', min: 3, max: 5,
  rules: ['카드에는 위아래에 다른 숫자가 있어요. 받은 순서를 절대 바꿀 수 없어요!', '시작할 때 손패 전체를 위아래로 뒤집을지 한 번만 정해요.', '차례가 되면 공연하기 또는 스카우트하기를 해요.', '공연하기: 손에서 이웃한 카드를 내요. 같은 숫자이거나 이어진 숫자여야 하고, 지금 공연보다 세야 해요. 이긴 공연의 카드는 한 장에 1점이에요.', '세기: 장수가 많을수록, 장수가 같으면 같은 숫자가 이어진 숫자보다, 그다음은 숫자가 클수록 세요.', '스카우트하기: 지금 공연의 양 끝 중 한 장을 가져와 손패 아무 곳에나 끼워요. 뒤집어도 돼요. 공연한 사람은 1점을 받아요.', '라운드마다 한 번, 스카우트하고 바로 공연할 수 있어요.', '손패를 다 내거나, 내 공연을 아무도 못 이기고 모두 스카우트하면 라운드가 끝나요. 남은 손패는 한 장에 -1점이에요. (모두 스카우트하게 만든 사람은 빼지 않아요.)'],
  options: [{ key: 'rounds', label: '라운드', values: [[1, '1번'], [2, '2번'], [0, '사람 수만큼']], def: 0 }],
  setup(G) { G.D.forEach(d => d.pts = 0); deal(G); }, next(G) { if (G.rd >= rounds(G)) return K.finish(G, G.D.map(d => d.pts)); G.rd++; deal(G); },
  todo: G => G.stage === 'side' ? G.D.flatMap((d, i) => d.ok ? [] : [i]) : [G.t],
  moves(G, i) { const d = G.D[i]; if (G.stage === 'side') return [{ do: 'side', f: !!K.R(2) }]; const s = shows(d.h, G.S).map(([a, b]) => ({ do: 'show', a, b })); if (G.must) return s; const o = G.S.length ? [{ do: 'scout', e: K.R(2), f: !!K.R(2), p: K.R(d.h.length + 1), go: false }] : []; return [...s, ...s, ...o]; },
  act(G, i, a) {
    const d = G.D[i], nm = K.nm(G, i);
    if (G.stage === 'side') { if (a.do !== 'side') return false; if (a.f) d.h = d.h.map(flip); d.ok = true; if (G.D.every(x => x.ok)) G.stage = 'play'; return true; }
    if (a.do === 'show') { const L = d.h.slice(a.a, a.b + 1); if (!(a.a >= 0 && a.b >= a.a) || !beats(L, G.S)) return '지금 공연보다 세지 않아요.'; const had = G.S.length > 0; d.p += G.S.length; G.S = L; G.last0 = 0; G.by = i; G.pass = 0; G.must = false; d.h.splice(a.a, L.length); G.last = { i, k: 'show', L }; if (had) K.give(G, i); K.say(G, `${nm} 님 공연: ${L.map(c => c[0]).join('-')}`); if (!d.h.length) end(G, -1); else G.t = (i + 1) % G.N; return true; }
    if (a.do === 'scout' && G.S.length && !G.must) {
      const e = a.e ? G.S.length - 1 : 0, c = a.f ? flip(G.S[e]) : G.S[e], h = [...d.h]; h.splice(Math.max(0, Math.min(h.length, a.p | 0)), 0, c); const S = G.S.filter((_, k) => k !== e);
      if (a.go) { if (!d.both) return '이번 라운드에는 이미 썼어요.'; if (!shows(h, S).length) return '이렇게 가져오면 낼 수 있는 카드가 없어요.'; }
      const c0 = G.S[e]; G.last = { i, k: 'scout', c: c[0], e: a.e ? 1 : 0, by: G.by }; G.own = { l: `${c0[0]} (뒤집으면 ${c0[1]})`, i, n: G.n + 1 }; d.h = h; G.S = S; G.D[G.by].p++; K.say(G, `${nm} 님이 ${G.by >= 0 ? K.nm(G, G.by) + ' 님의 ' : ''}카드를 스카우트!`); if (a.go) { d.both = false; G.must = true; return true; } G.pass++; G.t = (i + 1) % G.N; if (S.length && G.t === G.by) end(G, G.by); return true;
    }
  },
  score: G => ({ label: `${G.rd}/${rounds(G)}라운드`, each: G.players.map((p, i) => [p.name, G.D[i].pts]) }),
  view: (G, i) => ({ h: G.D[i].h, ok: G.D[i].ok, S: G.S, by: G.by, last: G.last, own: G.own?.n === G.n ? { [G.own.l]: G.own.i } : null, both: G.D[i].both, must: G.must, pts: G.D.map(d => d.pts), D: G.D.map(d => [d.h.length, d.p, d.got]), sim: G.stage === 'side', go: G.rd >= rounds(G) ? '최종 결과 보기' : '다음 라운드' }),
  html(V, u) {
    const m = u.m, st = V.stage, my = V.mine && st === 'play', L = V.S.length, a = m.a, b = m.b ?? a, x = Math.min(a, b), y = Math.max(a, b), sel = a == null ? [] : V.h.slice(x, y + 1), good = a != null && beats(sel, V.S), mode = m.e != null, sc = my && !V.must;
    const la = st !== 'side' && !V.over && V.last, TENT = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4L36 18H4z" fill="#ffd23f"/><path d="M6 18h28v17H6z" fill="#fff3d6"/><path d="M6 18h6v17H6zM17 18h6v17h-6zM28 18h6v17h-6z" fill="#d8344f"/><path d="M20 4V0l6 2-6 2" fill="#d8344f"/></svg>', HAND = '<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="19" y="3" width="15" height="21" rx="3" fill="#fff" stroke="#1b5fd6" stroke-width="2.500" transform="rotate(10 26 13)"/><path d="M4 37V24q0-5 5-5h4l9 2q4 1 3 4l-7 1 9-2q5 0 4 4l-10 9z" fill="#f7c79b" stroke="#7a4a22" stroke-width="2" stroke-linejoin="round"/></svg>';
    const seat = (i, me) => { const [n, p, got] = V.D[i]; return [`<em>${V.pts[i]}점</em>${la && la.i === i ? la.k === 'show' ? `<b class="sc-tag show">${TENT}공연!</b>` : `<b class="sc-tag scout">${HAND}스카우트</b>` : ''}`, `${me && !u.local ? '' : `<div class="sc-n">${K.times(Math.min(12, n), () => '<span class="sc-c back"></span>').join('')}</div>`}<small>손패 ${n}장 · 모은 점수 <b>${p}</b>${st === 'end' ? ` · 이번 라운드 <b>${got > 0 ? '+' : ''}${got}점</b>` : ''}</small>`]; };
    if (V.over) return u.table({ k: 'sc', seat, mid: '' });
    if (st === 'side') return u.table({ k: 'sc', seat, now: [], mid: u.msg('손패를 어느 쪽으로 들까요?', '받은 순서는 절대 바꿀 수 없어요. 왼쪽 위의 큰 숫자가 쓰이는 숫자예요.'), act: V.ok ? `<p><b>정했어요.</b> 모두 정하면 시작해요.</p><div class="sc-h">${V.h.map(c => cd(c)).join('')}</div>` : `<div class="sc-two"><div><div class="sc-h">${V.h.map(c => cd(c)).join('')}</div>${u.btn('이대로 들기', { do: 'side', f: false }, { k: 'wide' })}</div><div><div class="sc-h">${V.h.map(c => cd(flip(c))).join('')}</div>${u.btn('위아래로 뒤집어 들기', { do: 'side', f: true }, { k: 'go wide' })}</div></div>` });
    const show = `<div class="sc-now ${la ? la.k : ''}">${la ? la.k === 'show' ? `<p>${TENT}<b>${u.nm(la.i)} 님이 새 공연을 올렸어요!</b></p>` : `<p>${HAND}<b>${u.nm(la.i)} 님이 ${la.c}{을} 스카우트해 갔어요.</b><small>${u.nm(la.by)} 님 +1점</small></p>` : '<p><b>첫 공연을 기다려요</b></p>'}<div class="sc-show">${L ? V.S.map((c, k) => { const e = k === 0 || k === L - 1, on = mode && k === (m.e ? L - 1 : 0); return cd(on && m.f ? flip(c) : c, { s: sc && e ? { e: k ? 1 : 0, a: null, b: null, p: null } : null, on, k: sc && e && !mode ? 'end' : '' }); }).join('') : '아직 공연이 없어요'}</div></div>`;
    const mid = show + (st === 'end' ? u.msg(`${V.rd}라운드 끝`) : u.msg(V.must ? '이제 공연해요!' : u.mineT(), L ? `${u.nm(V.by)} 님의 공연이에요.${sc && !mode ? ' 양 끝 카드를 누르면 스카우트해요.' : ''}` : '무엇이든 공연할 수 있어요.'));
    const gap = p => `<button class="gap" data-s="${K.J({ p })}" aria-pressed="${m.p === p}" aria-label="${p + 1}번째 자리">＋</button>`;
    const hand = `<div class="sc-h">${mode ? gap(0) : ''}${V.h.map((c, k) => cd(c, { s: my && !mode ? (a == null || m.b != null ? { a: k, b: null } : { b: k }) : null, on: a != null && k >= x && k <= y }) + (mode ? gap(k + 1) : '')).join('')}</div>`;
    const doing = !my ? '' : mode ? `<p>${m.p == null ? '손패에 끼울 자리(＋)를 골라요.' : '자리를 골랐어요.'}</p><div class="act">${u.sel(m.f ? '뒤집었어요' : '카드 뒤집기', { f: !m.f }, m.f)}${u.sel('취소', { e: null, p: null }, false)}${u.btn('스카우트', { do: 'scout', e: m.e, f: !!m.f, p: m.p, go: false }, { k: '', dis: m.p == null })}${V.both ? u.btn('스카우트하고 공연', { do: 'scout', e: m.e, f: !!m.f, p: m.p, go: true }, { dis: m.p == null }) : ''}</div>` : u.btn(a == null ? '공연할 카드의 처음과 끝을 눌러요' : good ? `${sel.length}장 공연하기` : '지금 공연보다 약해요', { do: 'show', a: x, b: y }, { k: 'go wide', dis: !good });
    return u.table({ k: 'sc', seat, mid, act: st === 'end' ? '' : hand + doing, now: st === 'play' ? [V.t] : [] });
  },
});
}
