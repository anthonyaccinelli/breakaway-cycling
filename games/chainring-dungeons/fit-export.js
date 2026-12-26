/* The Chainrings ride file: encodes 1-second samples as a Garmin .FIT activity (virtual cycling).
   WBFIT.encode(samples, {start}) -> Uint8Array
   samples: [{t: unix seconds, w: watts|null, c: rpm|null, hr: bpm|null, d: meters so far}] */
(function (root) {
  const FIT_EPOCH = 631065600; // 1989-12-31T00:00:00Z
  const CRC_T = [0x0000, 0xCC01, 0xD801, 0x1400, 0xF001, 0x3C00, 0x2800, 0xE401, 0xA001, 0x6C00, 0x7800, 0xB401, 0x5000, 0x9C01, 0x8801, 0x4400];
  function crc16(bytes, crc = 0) {
    for (const b of bytes) {
      let t = CRC_T[crc & 0xF]; crc = (crc >> 4) & 0x0FFF; crc = crc ^ t ^ CRC_T[b & 0xF];
      t = CRC_T[crc & 0xF]; crc = (crc >> 4) & 0x0FFF; crc = crc ^ t ^ CRC_T[(b >> 4) & 0xF];
    }
    return crc;
  }
  // base types: [id, size, invalid]
  const T = { enum: [0x00, 1, 0xFF], u8: [0x02, 1, 0xFF], u16: [0x84, 2, 0xFFFF], u32: [0x86, 4, 0xFFFFFFFF], u32z: [0x8C, 4, 0] };
  function encode(samples, meta) {
    meta = meta || {};
    const out = [];
    const put = (n, size) => { for (let i = 0; i < size; i++) out.push((n / Math.pow(256, i)) & 0xFF); };
    const defs = {}; let nextLocal = 0;
    // write a definition (once per message layout) and a data message
    function msg(globalNum, key, fields) {
      if (!(key in defs)) {
        const local = nextLocal++ & 0x0F; defs[key] = local;
        out.push(0x40 | local, 0, 0); put(globalNum, 2); out.push(fields.length);
        for (const [num, type] of fields) out.push(num, T[type][1], T[type][0]);
      }
      out.push(defs[key] & 0x0F);
      for (const [, type, val] of fields) {
        const v = (val == null || !isFinite(val)) ? T[type][2] : Math.max(0, Math.round(val));
        put(Math.min(v, T[type][2] || 0xFFFFFFFF), T[type][1]);
      }
    }
    const s = samples.filter(x => x && isFinite(x.t));
    if (!s.length) throw new Error('No ride data');
    const fit = t => Math.round(t) - FIT_EPOCH;
    const t0 = s[0].t, t1 = s[s.length - 1].t, dur = Math.max(1, t1 - t0 + 1);
    const W = s.map(x => x.w).filter(v => v != null), C = s.map(x => x.c).filter(v => v != null && v > 0), H = s.map(x => x.hr).filter(v => v != null && v > 0);
    const avg = a => a.length ? a.reduce((p, q) => p + q, 0) / a.length : null, max = a => a.length ? Math.max(...a) : null;
    // normalized power: 30 s rolling average, ^4, mean, ^0.25
    let np = null;
    if (W.length >= 30) { const r = []; let sum = 0; for (let i = 0; i < W.length; i++) { sum += W[i]; if (i >= 30) sum -= W[i - 30]; if (i >= 29) r.push(Math.pow(sum / 30, 4)); } np = Math.pow(avg(r), 0.25); }
    const work = W.reduce((p, q) => p + q, 0); // joules at 1 s samples
    msg(0, 'file_id', [[0, 'enum', 4], [1, 'u16', 255], [2, 'u16', 0], [3, 'u32z', Math.floor(t0) % 4294967295 || 1], [4, 'u32', fit(t0)]]);
    msg(21, 'event', [[253, 'u32', fit(t0)], [0, 'enum', 0], [1, 'enum', 0]]);
    for (const x of s) msg(20, 'record', [[253, 'u32', fit(x.t)], [3, 'u8', x.hr], [4, 'u8', x.c], [5, 'u32', x.d == null ? null : x.d * 100], [7, 'u16', x.w]]);
    msg(21, 'event', [[253, 'u32', fit(t1)], [0, 'enum', 0], [1, 'enum', 4]]);
    const dist = s[s.length - 1].d == null ? null : s[s.length - 1].d * 100; // centimeters
    const sums = [[9, 'u32', dist], [19, 'u16', avg(W)], [20, 'u16', max(W)], [15, 'u8', avg(H)], [16, 'u8', max(H)], [17, 'u8', avg(C)]];
    msg(19, 'lap', [[253, 'u32', fit(t1)], [2, 'u32', fit(t0)], [7, 'u32', dur * 1000], [8, 'u32', dur * 1000], [0, 'enum', 9], [1, 'enum', 1], [25, 'enum', 2], [39, 'enum', 58]].concat(sums));
    msg(18, 'session', [[253, 'u32', fit(t1)], [2, 'u32', fit(t0)], [7, 'u32', dur * 1000], [8, 'u32', dur * 1000], [0, 'enum', 8], [1, 'enum', 1], [5, 'enum', 2], [6, 'enum', 58], [9, 'u32', dist],
      [20, 'u16', avg(W)], [21, 'u16', max(W)], [16, 'u8', avg(H)], [17, 'u8', max(H)], [18, 'u8', avg(C)], [34, 'u16', np], [48, 'u32', work], [25, 'u16', 0], [26, 'u16', 1]]);
    const tzOff = meta.tzOffsetSec != null ? meta.tzOffsetSec : -new Date(t1 * 1000).getTimezoneOffset() * 60;
    msg(34, 'activity', [[253, 'u32', fit(t1)], [0, 'u32', dur * 1000], [1, 'u16', 1], [2, 'enum', 0], [3, 'enum', 26], [4, 'enum', 1], [5, 'u32', fit(t1) + tzOff]]);
    const data = out;
    const hdr = [14, 0x20]; const h = []; const pushLE = (n, z) => { for (let i = 0; i < z; i++) h.push((n / Math.pow(256, i)) & 0xFF); };
    pushLE(2132, 2); pushLE(data.length, 4); const head = hdr.concat(h, [46, 70, 73, 84]);
    const hc = crc16(head); head.push(hc & 0xFF, hc >> 8);
    const body = head.concat(data); const c = crc16(body); body.push(c & 0xFF, c >> 8);
    return { bytes: new Uint8Array(body), summary: { dur, avgW: avg(W), maxW: max(W), np, avgHr: avg(H), maxHr: max(H), avgCad: avg(C), kj: work / 1000 } };
  }
  root.WBFIT = { encode };
  if (typeof module !== 'undefined') module.exports = { encode };
})(typeof window !== 'undefined' ? window : globalThis);
