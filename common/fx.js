/* 소리와 종이 꽃가루. 게임마다 SND.def({ 이름: (도구, 값) => … })로 소리를 만들어 둠 */
const SND = (() => {
  let ac = null; const map = {}, last = {}; const wake = () => { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch { } };
  addEventListener('pointerdown', wake, true); addEventListener('keydown', wake, true);
  function kit(x, t) {
    const out = x.createDynamicsCompressor(), vol = x.createGain(); vol.gain.value = .8; out.connect(vol); vol.connect(x.destination);
    return {
      tone(f, at, len, o = {}) { const s = x.createOscillator(), g = x.createGain(), q = x.createBiquadFilter(); s.type = o.w || 'sine'; s.frequency.setValueAtTime(f, t + at); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + at + len); q.type = 'lowpass'; q.frequency.value = o.cut || 8000; g.gain.setValueAtTime(.0001, t + at); g.gain.exponentialRampToValueAtTime(o.v || .3, t + at + (o.a || .005)); if (o.hold) g.gain.setValueAtTime(o.v || .3, t + at + len * o.hold); g.gain.exponentialRampToValueAtTime(.0001, t + at + len); s.connect(q); q.connect(g); g.connect(out); s.start(t + at); s.stop(t + at + len + .05); },
      noise(at, len, f, v, o = {}) { const n = Math.ceil(x.sampleRate * len), b = x.createBuffer(1, n, x.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (o.swell ? Math.sin(Math.PI * i / n) : (1 - i / n) ** (o.p || 2)); const s = x.createBufferSource(), k = x.createBiquadFilter(), g = x.createGain(); s.buffer = b; k.type = o.w || 'bandpass'; k.frequency.setValueAtTime(f, t + at); if (o.to) k.frequency.exponentialRampToValueAtTime(o.to, t + at + len); k.Q.value = o.q || 1; g.gain.value = v; s.connect(k); k.connect(g); g.connect(out); s.start(t + at); },
    };
  }
  const on = () => BG.load('bg.sound', true) !== false;
  function play(name, arg, gap = 300) {
    if (!on()) return; const w = (() => { try { return parent !== window && location.hash.startsWith('#sim-') && parent.SND || null; } catch { return null; } })(); if (w) return w.play(name, arg, gap);   // 화면 나누기에서는 바깥에서 한 번만
    const now = Date.now(); if (now - (last[name] || 0) < gap) return; last[name] = now; wake(); if (ac && map[name]) try { map[name](kit(ac, ac.currentTime + .02), arg); } catch { }
  }
  return {
    def: m => Object.assign(map, m), play, on, kit, map, toggle: () => BG.save('bg.sound', !on()),
    btn: () => `<button type="button" class="txt fx-snd" data-snd>${on() ? '소리 끄기' : '소리 켜기'}</button>`,
    wire(el) { el.querySelectorAll('[data-snd]').forEach(b => b.onclick = () => { SND.toggle(); b.textContent = on() ? '소리 끄기' : '소리 켜기'; }); },
    paper: (n = 46) => matchMedia('(prefers-reduced-motion: reduce)').matches ? '' : `<div class="fx-paper" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i style="left:${(i * 37.7) % 100}%;--c:${['#ff4f7b', '#ffd23f', '#3ec9ff', '#7be05a', '#b77bff', '#fff'][i % 6]};--d:${(i * 13 % 17) / 12}s;--x:${(i * 29 % 40) - 20}vw;--r:${i % 2 ? 1 : -1}"></i>`).join('')}</div>`,
  };
})();
window.SND = SND;
