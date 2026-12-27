/* 모든 페이지가 함께 쓰는 것: 설정 저장, 비밀번호 확인, 대화상자, 홈으로 나가기 */
const BG = (() => {
  const KEY = 'bg.settings';
  const VERSION = '1227-2130';                           // 화면에 보이는 버전. 새로 올렸는데 그대로면 예전 파일이 열린 것
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const save = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
  /* 하던 게임은 이 탭에만 둠: 새로 고침하면 이어지고, 홈으로 나가거나 탭을 닫으면 사라짐 */
  const keep = (k, v) => { try { v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
  const kept = k => { try { localStorage.removeItem(k); return JSON.parse(sessionStorage.getItem(k)); } catch { return null; } };
  const forget = () => { try { Object.keys(sessionStorage).filter(k => k.startsWith('bg.')).forEach(k => sessionStorage.removeItem(k)); } catch { } };
  const settings = () => ({ lock: false, salt: '', hash: '', design: 'glass', ...load(KEY, {}) });
  /* 디자인: glass(글래스모피즘) 또는 clay(클레이). 색과 질감은 common/style.css에 있음 */
  const applyDesign = d => { document.documentElement.dataset.design = d === 'clay' ? 'clay' : 'glass'; };
  applyDesign(settings().design);
  addEventListener('storage', e => { if (e.key === KEY) applyDesign(settings().design); });
  /* 연타할 때 확대되거나 글이 골라지지 않게 잠금. 글 쓰는 칸은 그대로 */
  /* 입력칸을 옮길 때 자판이 앞 칸의 글자를 기억했다가 새 칸에 붙이는 문제 막기
     1) 다른 칸을 누르는 순간 앞 칸을 먼저 닫아 자판이 새로 시작하게 함  2) 그래도 앞 칸의 끝 글자가 딸려 오면 지우고 자판을 다시 엶 */
  { const TX = e => e?.matches?.('input:not([type=checkbox]):not([type=radio]):not([type=range]),textarea'), stem = c => { const k = c.charCodeAt(0) - 44032; return k >= 0 && k < 11172 ? String.fromCharCode(44032 + k - k % 28) : c; }; let prev = '', fresh = null, heal = null;
    document.addEventListener('pointerdown', e => { const t = e.target.closest?.('input,textarea') || e.target.closest?.('label')?.querySelector('input,textarea'), a = document.activeElement; if (!TX(t)) return; for (const k of ['autocorrect', 'autocapitalize']) t.setAttribute(k, 'off'); t.spellcheck = false; if (TX(a) && a !== t) a.blur(); }, true);
    document.addEventListener('focusout', e => { if (TX(e.target) && e.target.value && e.target !== heal) prev = e.target.value; }, true);
    document.addEventListener('focusin', e => { const t = e.target; if (!TX(t)) return; fresh = t.value ? null : t; if (TX(e.relatedTarget) && matchMedia('(pointer:coarse)').matches) { t.blur(); setTimeout(() => { if (t.isConnected && !TX(document.activeElement)) t.focus({ preventScroll: true }); }, 60); } }, true);
    document.addEventListener('compositionend', e => { if (heal === e.target) setTimeout(() => { if (heal === e.target) e.target.value = ''; }); }, true);
    document.addEventListener('input', e => { const t = e.target, L = prev.slice(-1); if (heal === t) { t.value = ''; return; } if (t !== fresh) return; fresh = null; const c = t.value[0]; if (!c || !/[가-힣]/.test(L) || /Paste|Drop|Replacement/.test(e.inputType || '') || !e.inputType || c !== L && stem(c) !== L && !(prev.length > 1 && t.value.startsWith(prev))) return;
      heal = t; prev = ''; t.value = ''; t.blur(); t.value = ''; setTimeout(() => { t.value = ''; heal = null; if (t.isConnected) { t.focus({ preventScroll: true }); fresh = null; } t.dispatchEvent(new Event('input', { bubbles: true })); }, 90); }, true); }
  const typing = e => e.target?.closest?.('input,textarea'); for (const t of ['dblclick', 'selectstart', 'contextmenu', 'dragstart']) document.addEventListener(t, e => typing(e) || e.preventDefault()); for (const t of ['gesturestart', 'gesturechange']) document.addEventListener(t, e => e.preventDefault(), { passive: false });
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  const digest = async t => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)));
  const rid = (n = 12) => hex(crypto.getRandomValues(new Uint8Array(n)));

  async function setPassword(pw) {
    const s = settings(); s.salt = rid(8); s.hash = await digest(s.salt + pw); return save(KEY, s);
  }
  const verify = async pw => { const s = settings(); return s.hash === await digest(s.salt + pw); };

  /* 대화상자: html을 띄우고 닫힐 때 값을 돌려줌 */
  function dialog(html, wire) {
    return new Promise(done => {
      const d = document.createElement('dialog');
      d.innerHTML = html; document.body.append(d);
      let out = null;
      const close = v => { out = v; d.close(); };
      d.addEventListener('close', () => { d.remove(); done(out); });
      d.querySelectorAll('[data-x]').forEach(b => b.onclick = () => close(null));
      wire?.(d, close); d.showModal();
    });
  }
  const confirm = (title, text, yes = '확인') => dialog(
    `<h2>${esc(title)}</h2><p>${esc(text)}</p><div class="row" style="margin-top:20px"><button class="btn sub" data-x>취소</button><button class="btn go" data-y>${esc(yes)}</button></div>`,
    (d, close) => d.querySelector('[data-y]').onclick = () => close(true));

  const askPassword = (why, title = '비밀번호 입력') => dialog(
    `<form><h2>${esc(title)}</h2><p>${esc(why)}</p><label class="f" style="margin-top:14px">비밀번호<input class="in mask" id="pwAsk" autocomplete="off" autocapitalize="off" spellcheck="false"></label><p class="err" role="alert"></p><div class="row"><button type="button" class="btn sub" data-x>취소</button><button class="btn">확인</button></div></form>`,
    (d, close) => {
      const i = d.querySelector('input');
      d.querySelector('form').onsubmit = async e => {
        e.preventDefault();
        if (await verify(i.value)) return close(true);
        d.querySelector('.err').textContent = '비밀번호가 달라요.'; i.value = ''; i.focus();
      };
    });

  const locked = () => { const s = settings(); return !!(s.lock && s.hash); };

  /* 하위 페이지에서 부름: 홈 버튼과 브라우저 뒤로가기를 잠금 설정에 맞춤.
     playing()이 참이면 먼저 경고하고, 나가면 reset()으로 하던 게임을 지움 */
  function guardHome(btn, { playing = () => false, reset = () => { } } = {}, home = '../index.html') {
    let busy = false, out = false; const LOSE = '지금 나가면 하던 게임이 저장되지 않고 사라져요.';
    const leave = async () => {
      if (busy) return; busy = true;
      const on = playing(), ok = locked() ? await askPassword((on ? LOSE + ' ' : '') + '홈페이지로 나가려면 비밀번호가 필요해요.', on ? '게임을 그만하고 나갈까요?' : undefined) : !on || await confirm('게임을 그만하고 나갈까요?', LOSE, '나가기');
      if (!ok) { busy = false; return; }
      out = true; try { await Promise.race([reset(), new Promise(r => setTimeout(r, 700))]); } catch { } forget(); location.replace(home);
    };
    btn.onclick = leave;
    addEventListener('beforeunload', e => { if (!out && playing()) { e.preventDefault(); e.returnValue = ''; } });   // 새로 고침, 탭 닫기: 브라우저가 묻는 창
    history.pushState({ g: 1 }, '');
    let hash = location.hash;
    addEventListener('popstate', () => {
      const moved = location.hash && location.hash !== hash; hash = location.hash; history.pushState({ g: 1 }, '');
      if (!moved) setTimeout(leave, 60);                     // 같은 탭에서 방 주소(#코드)를 연 것은 뒤로가기가 아님
    });
  }

  async function openSettings() {
    if (settings().hash && !await askPassword('설정을 바꾸려면 지금 비밀번호를 입력하세요.')) return;
    const s = settings(), has = !!s.hash; let design = s.design;
    const saved = await dialog(`<form><h2>설정</h2>
      <b>디자인</b><div class="seg" style="margin-bottom:20px"><button type="button" data-d="glass">글래스모피즘</button><button type="button" data-d="clay">클레이</button></div>
      <label class="f">${has ? '새 비밀번호 (바꿀 때만 입력)' : '비밀번호'}<input class="in mask" id="pw1" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
      <label class="f">비밀번호 한 번 더<input class="in mask" id="pw2" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
      <label class="check"><input type="checkbox" id="lock" ${s.lock ? 'checked' : ''}><span>홈페이지로 돌아가기 막기<small>켜면 게임에서 ‘홈페이지로’를 누를 때 비밀번호를 물어봐요.</small></span></label>
      <p class="err" role="alert"></p>
      <div class="row"><button type="button" class="btn sub" data-x>취소</button><button class="btn">저장</button></div>
      ${has ? '<button type="button" class="txt" id="pwDel">비밀번호 지우기</button>' : ''}
      <p style="font-size:14px;color:var(--mute);margin-top:12px">이 기기의 브라우저에만 저장돼요. 다른 기기는 각각 설정하세요.<br>버전 ${VERSION}</p></form>`,
      (d, close) => {
        const q = x => d.querySelector(x), err = t => q('.err').textContent = t;
        const mark = () => { applyDesign(design); d.querySelectorAll('[data-d]').forEach(b => b.setAttribute('aria-pressed', b.dataset.d === design)); };
        d.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { design = b.dataset.d; mark(); }); mark();
        if (has) q('#pwDel').onclick = () => { save(KEY, { lock: false, salt: '', hash: '', design }); close(true); };
        q('form').onsubmit = async e => {
          e.preventDefault();
          const a = q('#pw1').value, b = q('#pw2').value, lock = q('#lock').checked;
          if (a !== b) return err('두 비밀번호가 서로 달라요.');
          if (lock && !a && !has) return err('막으려면 비밀번호를 먼저 정하세요.');
          let ok = true;
          if (a) ok = await setPassword(a);
          ok = save(KEY, { ...settings(), lock, design }) && ok;
          ok ? close(true) : err('이 브라우저에 저장할 수 없어요. 비공개 창인지 확인하세요.');
        };
      });
    if (!saved) applyDesign(settings().design);          // 취소하면 원래 디자인으로
  }
  return { load, save, keep, kept, forget, esc, rid, digest, dialog, confirm, guardHome, openSettings, applyDesign, version: VERSION };
})();
