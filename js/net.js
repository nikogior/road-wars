// Cyprus Quest networking: public MQTT over secure websockets.
// Topics (prefix cyq/v1/): on/<pid> online presence, lb/<pid> leaderboard (retained),
// dm/<pid> direct messages (duels), room/<code>/p/<pid> room presence, room/<code>/ev room events.
const BROKERS = { h: 'wss://broker.hivemq.com:8884/mqtt', e: 'wss://broker.emqx.io:8084/mqtt' };
const BASE = 'cyq/v1/';

export const okId = s => typeof s === 'string' && /^[a-z0-9]{4,16}$/.test(s) ? s : null;

export class Net {
  constructor(pid, broker = 'h') {
    this.pid = pid; this.broker = BROKERS[broker] ? broker : 'h'; this.cli = null; this.room = null;
    this.handlers = {}; this.online = new Map(); this.lb = new Map(); this.roomPeers = new Map(); this.status = 'off';
    this.seen = new Set();
  }
  on(t, fn) { (this.handlers[t] ||= []).push(fn); }
  emit(t, ...a) { for (const f of this.handlers[t] || []) { try { f(...a); } catch (e) { console.error(e); } } }
  setStatus(s) { if (s !== this.status) { this.status = s; this.emit('status', s); } }
  get live() { return !!(this.cli && this.cli.connected); }
  connect() {
    if (!window.mqtt) { this.setStatus('off'); return; }
    if (this.cli) try { this.cli.end(true); } catch (e) {}
    this.setStatus('conn');
    try {
      this.cli = mqtt.connect(BROKERS[this.broker], { clientId: 'cq_' + this.pid + '_' + Math.random().toString(36).slice(2, 6), clean: true, reconnectPeriod: 3000, connectTimeout: 10000, keepalive: 30, will: { topic: BASE + 'on/' + this.pid, payload: JSON.stringify({ pid: this.pid, off: 1 }), qos: 0, retain: false } });
    } catch (e) { this.setStatus('off'); return; }
    this.cli.on('connect', () => {
      this.setStatus('live');
      this.cli.subscribe([BASE + 'on/+', BASE + 'lb/+', BASE + 'dm/' + this.pid]);
      if (this.room) this.cli.subscribe(BASE + 'room/' + this.room + '/#');
      this.emit('connect');
    });
    this.cli.on('reconnect', () => this.setStatus('conn'));
    this.cli.on('offline', () => this.setStatus('off'));
    this.cli.on('close', () => this.setStatus(this.cli && this.cli.reconnecting ? 'conn' : 'off'));
    this.cli.on('error', () => {});
    this.cli.on('message', (topic, buf) => {
      if (buf.length > 6000) return;
      let m; try { m = JSON.parse(buf.toString()); } catch (e) { return; }
      if (!m || typeof m !== 'object') return;
      const t = topic.slice(BASE.length);
      if (t.startsWith('on/')) { const pid = okId(t.slice(3)); if (!pid || pid === this.pid) return; if (m.off) this.online.delete(pid); else this.online.set(pid, { ...m, pid, seen: Date.now() }); this.emit('online'); }
      else if (t.startsWith('lb/')) { const pid = okId(t.slice(3)); if (!pid) return; this.lb.set(pid, { ...m, pid }); this.emit('lb'); }
      else if (t.startsWith('dm/')) { if (!this.dedupe(m)) return; this.emit('dm', m); }
      else if (this.room && t.startsWith('room/' + this.room + '/')) {
        const sub = t.slice(('room/' + this.room + '/').length);
        if (sub.startsWith('p/')) { const pid = okId(sub.slice(2)); if (!pid) return; if (m.off) this.roomPeers.delete(pid); else this.roomPeers.set(pid, { ...m, pid, seen: Date.now() }); this.emit('roompeers'); }
        else if (sub === 'ev') { if (!this.dedupe(m)) return; this.emit('room', m); }
      }
    });
  }
  dedupe(m) { const id = okId(m.id); if (!id || this.seen.has(id)) return false; this.seen.add(id); if (this.seen.size > 2000) this.seen.delete(this.seen.values().next().value); return true; }
  pub(sub, o, retain = false) { if (!this.live) return false; try { this.cli.publish(BASE + sub, JSON.stringify(o), { qos: 0, retain }); return true; } catch (e) { return false; } }
  presence(o) { return this.pub('on/' + this.pid, { ...o, pid: this.pid, t: Date.now() }); }
  board(o) { return this.pub('lb/' + this.pid, { ...o, pid: this.pid, t: Date.now() }, true); }
  dm(pid, o) { o.id ||= rid(); o.from = this.pid; this.seen.add(o.id); return this.pub('dm/' + pid, o); }
  joinRoom(code) {
    if (this.room === code) return; this.leaveRoom(); this.room = code; this.roomPeers.clear();
    if (this.live) this.cli.subscribe(BASE + 'room/' + code + '/#');
    this.emit('roompeers');
  }
  leaveRoom() {
    if (!this.room) return; const r = this.room;
    this.pub('room/' + r + '/p/' + this.pid, { off: 1 });
    if (this.live) this.cli.unsubscribe(BASE + 'room/' + r + '/#');
    this.room = null; this.roomPeers.clear(); this.emit('roompeers');
  }
  roomState(o) { if (this.room) return this.pub('room/' + this.room + '/p/' + this.pid, { ...o, pid: this.pid, t: Date.now() }); }
  roomEv(o) { if (!this.room) return null; o.id ||= rid(); o.from = this.pid; this.seen.add(o.id); this.pub('room/' + this.room + '/ev', o); return o; }
}
export function rid(n = 10) { return Array.from(crypto.getRandomValues(new Uint8Array(n)), b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join(''); }
