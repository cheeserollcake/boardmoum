/* 방 연결. 공개 중계 서버 세 곳에 동시에 붙어서 한 곳이 막혀도 이어짐.
   내용은 방 코드로 암호화하고, 중계 서버에는 저장하지 않음. */
const BROKERS = BG.load('bg.brokers', null) || [
  'wss://mqtt.eclipseprojects.io:443/mqtt',
  'wss://broker.emqx.io:8084/mqtt',
  'wss://broker.hivemq.com:8884/mqtt',
];
async function openNet(code, onMsg, onStatus, ns = 'mosaic') {   // ns: 게임마다 달라서 같은 코드라도 섞이지 않음
  const enc = new TextEncoder(), dec = new TextDecoder();
  const topic = 'bgm/' + (await BG.digest(ns + '-topic:' + code)).slice(0, 24);
  const base = await crypto.subtle.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(ns + '-room'), iterations: 60000 }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  const seen = new Set();
  let closed = false;
  const up = () => cs.filter(c => c.connected).length;
  const cs = BROKERS.map(url => {
    const c = mqtt.connect(url, { clientId: 'bgm' + BG.rid(8), reconnectPeriod: 4000, connectTimeout: 9000, queueQoSZero: false });
    c.on('connect', () => c.subscribe(topic, () => { if (!closed) onStatus(up()); }));
    c.on('close', () => { if (!closed) onStatus(up()); });
    c.on('error', () => {});
    c.on('message', async (t, buf) => {
      try {
        const b = new Uint8Array(buf);
        const m = JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, key, b.slice(12))));
        if (closed || seen.has(m.mid)) return;
        seen.add(m.mid); if (seen.size > 800) seen.delete(seen.values().next().value);
        onMsg(m);
      } catch { /* 다른 데이터는 무시 */ }
    });
    return c;
  });
  return {
    async send(m) {
      m = { ...m, mid: BG.rid(6) }; seen.add(m.mid);
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const body = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(m))));
      const out = new Uint8Array(12 + body.length); out.set(iv); out.set(body, 12);
      cs.forEach(c => c.connected && c.publish(topic, out));
    },
    close() { closed = true; setTimeout(() => cs.forEach(c => c.end(true)), 400); },
  };
}
