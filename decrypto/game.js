/* 디크립토: 우리만 아는 단어 네 개로 숫자 암호를 보내고, 상대 암호를 가로채기 */
{
const TN = ['하양', '검정'], tm = (G, i) => G.team[i], mates = (G, t) => G.players.map((_, i) => i).filter(i => G.team[i] === t), enc = (G, t) => { const L = mates(G, t); return L[(G.rd - 1) % L.length]; };
const same = (a, b) => a && b && a.every((x, k) => x === b[k]), code = () => shuffle([1, 2, 3, 4]).slice(0, 3), clean = t => String(t ?? '').trim().slice(0, 24);
const words = () => { const L = shuffle(typeof ASSOC !== 'undefined' ? Object.values(ASSOC).map(e => e.w).filter(w => w.length <= 4) : []); return [L.slice(0, 4), L.slice(4, 8)]; };
function round(G) { G.code = [code(), code()]; G.clue = [null, null]; G.stage = 'clue'; G.tt = 0; G.own = null; G.cut = null; }
function guess(G, t) { G.tt = t; G.own = null; G.cut = G.rd === 1 ? 'skip' : null; G.stage = 'guess'; }
const who = G => { const t = G.tt, L = []; if (!G.own) L.push(...mates(G, t).filter(i => i !== enc(G, t))); if (!G.cut) L.push(...mates(G, 1 - t)); return L; };
function reveal(G) {
  const t = G.tt, c = G.code[t], ok = same(G.own, c), hit = G.cut !== 'skip' && same(G.cut, c); if (hit) G.S[1 - t].cut++; if (!ok) G.S[t].miss++; G.H[t].push({ c, clue: G.clue[t], own: G.own, cut: G.cut === 'skip' ? null : G.cut, ok, hit }); G.stage = 'look'; G.seen = [];
  K.say(G, `${TN[t]} 팀: ${ok ? '짝끼리 통했어요' : '짝끼리 못 통했어요'}${G.cut === 'skip' ? '' : hit ? ', 상대가 가로챘어요!' : ', 가로채기는 실패'}.`);
}
function finish(G) {                                      // 두 팀 암호를 다 본 뒤 승부 확인
  const S = G.S, w = t => S[t].cut >= 2 || S[1 - t].miss >= 2, a = w(0), b = w(1), v = t => S[t].cut - S[t].miss; if (!a && !b && G.rd < 8) { G.stage = 'end'; return; }
  const t = a !== b ? a ? 0 : 1 : v(0) !== v(1) ? v(0) > v(1) ? 0 : 1 : -1, R = G.players.map((_, i) => [i, `${TN[tm(G, i)]} 팀 · 가로채기 ${S[tm(G, i)].cut} · 실수 ${S[tm(G, i)].miss}`]).sort((x, y) => (tm(G, x[0]) !== t) - (tm(G, y[0]) !== t)); K.win(G, t < 0 ? '비겼어요!' : `${TN[t]} 팀 승리!`, R);
}
kit({
  lib: { enc, mates, who },
  key: 'decrypto', ownEnd: true, title: '디크립토', min: 4, max: 8, logs: 2, noLocal: true,
  rules: ['두 팀으로 나뉘어요. 팀마다 1~4번 비밀 단어 4개가 있고, 우리 팀만 볼 수 있어요.', '라운드마다 한 사람이 암호원이에요. 암호원만 3자리 암호(예: 4-1-3)를 보고, 그 번호의 단어를 떠올리게 하는 힌트를 순서대로 써요.', '짝들은 힌트를 보고 암호를 맞혀요. ', '가로채기는 상대 팀의 세 자리 암호를 우리가 알아맞히는 거예요. 상대의 비밀 단어는 볼 수 없지만, 상대가 말한 힌트는 우리도 들어요. 힌트는 번호마다 쌓이니까, 새 힌트가 몇 번의 지난 힌트와 비슷한지 견줘서 번호를 짐작해요. 세 자리를 모두 맞혀야 성공이에요. 모인 힌트가 없는 첫 라운드에는 가로채기가 없어요.', '짝이 암호를 틀리면 실수 토큰(검정), 상대 암호를 맞히면 가로채기 토큰(하양)을 받아요.', '가로채기 토큰을 2개 모으면 이기고, 실수 토큰을 2개 받으면 져요. 8라운드까지 안 끝나거나 두 팀이 함께 끝나면 가로채기에서 실수를 뺀 점수로 정해요.', '힌트는 단어의 뜻으로 내요. 번호나 글자 수를 알려 주면 안 되고, 한 번 쓴 힌트는 다시 쓸 수 없어요.'],
  options: [{ key: 'team', label: '팀 나누기', values: [['alt', '번갈아'], ['rnd', '무작위']], def: 'alt' }],
  setup(G) { const L = G.cfg.team === 'rnd' ? shuffle(K.range(0, G.N - 1)) : K.range(0, G.N - 1); G.team = []; L.forEach((i, k) => G.team[i] = k % 2); G.W = words(); G.S = [{ cut: 0, miss: 0 }, { cut: 0, miss: 0 }]; G.H = [[], []]; round(G); },
  next(G) { G.rd++; round(G); },
  todo: G => G.stage === 'clue' ? [0, 1].filter(t => !G.clue[t]).map(t => enc(G, t)) : G.stage === 'guess' ? who(G) : G.players.map((_, i) => i).filter(i => !G.seen.includes(i)),
  moves(G, i) { if (G.stage === 'look') return [{ do: 'seen' }]; if (G.stage === 'guess') return [{ do: 'guess', c: code() }]; const k = '가나다라마바사아'[G.rd - 1]; return [{ do: 'clue', a: '모르겠어요 ' + k, b: '어려워요 ' + k, c: '생각이 안 나요 ' + k }]; },
  act(G, i, a) {
    const t = tm(G, i);
    if (G.stage === 'clue') {
      if (a.do !== 'clue') return false; const L = [a.a, a.b, a.c].map(clean); if (L.some(x => !x)) return '힌트 세 개를 모두 써 주세요.'; const n = x => x.replace(/\s/g, '').toLowerCase(), used = G.H[t].flatMap(h => h.clue.map(n)); if (new Set(L.map(n)).size < 3 || L.some(x => used.includes(n(x)))) return '같은 힌트는 한 번만 쓸 수 있어요.'; if (L.some(x => G.W[t].some(w => n(x).includes(n(w))))) return '비밀 단어를 그대로 쓰면 안 돼요.'; if (L.some(x => /\d/.test(x))) return '숫자는 쓸 수 없어요.';
      G.clue[t] = L; if (G.clue[0] && G.clue[1]) guess(G, 0); return true;
    }
    if (G.stage === 'guess') { const c = a.c; if (a.do !== 'guess' || !Array.isArray(c) || c.length !== 3 || new Set(c).size !== 3 || c.some(x => !(x >= 1 && x <= 4))) return '서로 다른 번호 세 개를 골라요.'; if (t === G.tt) { if (G.own) return false; G.own = [...c]; } else { if (G.cut) return false; G.cut = [...c]; } if (G.own && G.cut) reveal(G); return true; }
    if (a.do !== 'seen') return false; G.seen.push(i); if (G.seen.length === G.N) { if (G.tt === 0) guess(G, 1); else finish(G); } return true;
  },
  score: G => ({ label: `${G.rd}/8라운드`, each: [0, 1].map(t => [`${TN[t]} 팀`, `가로채기 ${G.S[t].cut} · 실수 ${G.S[t].miss}`]) }),
  view(G, i) { const t = tm(G, i), e = [enc(G, 0), enc(G, 1)], open = G.stage === 'over', sh = G.stage === 'look' || G.stage === 'end' || open; return { team: G.team, my: t, e, W: open ? G.W : t === 0 ? [G.W[0], null] : [null, G.W[1]], code: G.stage === 'clue' && e[t] === i || G.stage === 'guess' && G.tt === t && e[t] === i ? G.code[t] : null, did: G.clue.map(Boolean), clue: G.stage === 'guess' ? G.clue[G.tt] : null, tt: G.tt, S: G.S, H: G.H.map((h, k) => h.map(x => ({ ...x }))), ownD: !!G.own, cutD: G.cut === 'skip' ? 'skip' : !!G.cut, res: G.stage === 'look' ? G.H[G.tt].at(-1) : null, seen: G.stage === 'look' ? G.seen : [], sim: G.stage === 'clue' || G.stage === 'look', mk: [i, G.rd, G.stage, G.tt].join('|') }; },
  html(V, u) {
    const m = u.m, st = V.stage, me = V.my, op = 1 - me, isE = V.e[me] === V.me, G = m.g || [];
    /* 두 팀의 구역을 반으로 갈라 놓음. 우리 팀은 늘 왼쪽(폰에서는 아래), 상대 팀은 늘 오른쪽(폰에서는 위). 할 일은 맨 아래 */
    const cards = L => `<div class="dc-c">${L.map(n => `<b>${n}</b>`).join('<i>-</i>')}</div>`, tk = (n, c, t) => `<span class="dc-tk">${t} ${K.times(2, k => `<i class="${c} ${k < n ? 'on' : ''}"></i>`).join('')}</span>`;
    const board = t => `<div class="dc-w t${t}"><div class="dc-g">${[1, 2, 3, 4].map(n => `<div><b class="dc-no">${n}</b><strong class="${V.W[t] ? 'lit' : ''}">${V.W[t] ? u.esc(V.W[t][n - 1]) : '？'}</strong><ul>${V.H[t].map(h => { const k = h.c.indexOf(n); return k < 0 ? '' : `<li>${u.esc(h.clue[k])}</li>`; }).join('')}</ul></div>`).join('')}</div></div>`;
    const r = V.res || V.H[V.tt].at(-1), slot = t => {      // 구역 가운데 칸: 지금 이 팀에게 벌어지는 일
      if (V.over) return ''; const line = (a, b = '') => `<div class="dc-n t${t} s"><p>${a}</p>${b ? `<small>${b}</small>` : ''}</div>`;
      if (st === 'clue') return line(V.did[t] ? '힌트를 다 썼어요' : `${u.nm(V.e[t])} 님이 힌트를 쓰고 있어요`);
      if (t === V.tt) return st === 'guess' ? `<div class="dc-n t${t}"><small>${u.nm(V.e[t])} 님의 힌트 · ${V.ownD ? '짝이 답을 정했어요' : '짝이 맞히는 중'}</small>${V.clue.map((c, k) => `<p><b>${'①②③'[k]}</b> ${u.esc(c)}</p>`).join('')}</div>` : `<div class="dc-n t${t}"><small>${TN[t]} 팀의 암호</small>${cards(r.c)}<p>짝의 답 ${r.own.join('-')} ${r.ok ? '○ 통했어요' : '✕ 실수 토큰'}</p></div>`;
      if (st === 'guess') return V.cutD === 'skip' ? line('이번에는 듣기만 해요', '첫 라운드에는 가로채기가 없어요.') : line(V.cutD ? '가로챌 암호를 정했어요' : '가로채기에 도전하는 중', `${TN[V.tt]} 팀의 암호를 맞히면 성공!`);
      return r.cut ? `<div class="dc-n t${t}"><small>${TN[t]} 팀이 고른 암호</small>${cards(r.cut)}<p>${r.hit ? '○ 가로챘어요!' : '✕ 못 가로챘어요'}</p></div>` : line('이번에는 듣기만 했어요');
    };
    const zone = t => `<section class="dc-z t${t} ${!V.over && st !== 'clue' && V.tt === t ? 'on' : ''}"><header><b>${TN[t]} 팀</b><em>${t === me ? '우리 팀' : '상대 팀'}</em>${tk(V.S[t].cut, 'w', '가로채기')}${tk(V.S[t].miss, 'b', '실수')}</header><ul class="dc-m">${V.team.map((x, i) => x !== t ? '' : `<li data-p="${i}" class="${i === V.me ? 'me' : ''}">${u.nm(i)}${i === V.me && !V.over && !u.local ? ME : ''}${V.e[t] === i && !V.over ? '<small class="dc-e">암호원</small>' : ''}${st === 'look' && V.seen.includes(i) ? '<small>확인</small>' : ''}</li>`).join('')}</ul><div class="dc-slot">${slot(t)}</div>${board(t)}</section>`;
    let top = '', act = '';
    if (V.over) top = u.msg('두 팀의 비밀 단어를 공개해요');
    else if (st === 'clue') { top = u.msg(V.mine ? '암호를 보고 힌트를 써요' : V.did[me] ? '힌트를 보냈어요' : `${u.nm(V.e[me])} 님이 힌트를 쓰고 있어요`, V.mine ? '우리 팀만 알 수 있고, 상대는 모르게!' : '두 팀의 암호원이 모두 쓰면 넘어가요.'); if (V.mine) act = `<div class="dc-cl">${cards(V.code)}<form data-f="${K.J({ do: 'clue', a: '$a', b: '$b', c: '$c' })}">${['a', 'b', 'c'].map((k, j) => u.input(k, `<b class="dc-no">${V.code[j]}</b> ${u.esc(V.W[me][V.code[j] - 1])}`, { max: 20 })).join('')}<button class="btn go wide">힌트 보내기</button></form></div>`; }
    else if (st === 'guess') {
      const our = V.tt === me; top = u.msg(our ? isE ? '짝이 맞히는 중이에요' : V.mine ? '우리 암호를 맞혀요' : '답을 정했어요' : V.cutD === 'skip' ? '상대 팀이 암호를 맞히는 중이에요' : V.mine ? '상대 암호를 가로채요!' : '가로채기를 정했어요', isE && our ? '표정을 들키지 않게 조심해요!' : V.mine ? '팀끼리 이야기해서 정하고, 한 사람이 눌러요.' : '두 팀이 모두 정하면 공개해요.'); if (isE && our) act = `<div class="dc-see"><span>내가 낸 암호</span>${cards(V.code)}</div>`;
      if (V.mine) act = `<div class="dc-p ${our ? '' : 'cut'}">${V.clue.map((c, k) => `<div><span>${'①②③'[k]} ${u.esc(c)}</span>${[1, 2, 3, 4].map(n => { const g = [0, 1, 2].map(j => G[j] ?? null); const z = g.map((x, j) => j === k ? x === n ? null : n : x === n ? null : x); return `<button class="pill" aria-pressed="${g[k] === n}" data-s="${K.J({ g: z })}"><b>${n}</b>${our ? `<small>${u.esc(V.W[me][n - 1])}</small>` : ''}</button>`; }).join('')}</div>`).join('')}</div>${u.btn(our ? '이 암호로 정하기' : '이 암호로 가로채기', { do: 'guess', c: G }, { k: 'go wide', dis: G.length !== 3 || G.some(x => !x) })}`;
    } else { top = u.msg(`${TN[V.tt]} 팀의 암호를 공개했어요`, '모두 확인하면 넘어가요.'); if (st === 'look' && V.mine) act = u.btn('확인했어요', { do: 'seen' }, { k: 'go wide' }); }
    return `<div class="tb dc dcx"><div class="dc-top">${top}</div>${zone(me)}<i class="dc-vs" aria-hidden="true"></i>${zone(op)}${V.over ? '' : `<div class="dc-act">${act || '<p class="mute">지금은 기다리는 시간이에요.</p>'}</div>`}</div>`;
  },
});
}
