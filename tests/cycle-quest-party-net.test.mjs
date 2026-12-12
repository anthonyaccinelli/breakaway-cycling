import test from 'node:test';
import assert from 'node:assert/strict';
import * as transport from '../cycle-quest/party-transport.js';
import * as pn from '../cycle-quest/party-net.js';

// A fake network: every opener shares one bus, like BroadcastChannel tabs.
function fakeNet() {
  const channels = new Map();
  const opener = (name, handlers) => {
    const list = channels.get(name) || new Set();
    channels.set(name, list);
    const me = { handlers, meta: null };
    list.add(me);
    const report = () => {
      const metas = [...list].map(x => x.meta).filter(Boolean);
      for (const x of list) x.handlers.members(metas);
    };
    return {
      track(meta) {
        me.meta = meta;
        report();
      },
      send(kind, data) {
        for (const x of list) if (x !== me) x.handlers.message(me.meta.id, kind, data);
      },
      close() {
        list.delete(me);
        report();
      }
    };
  };
  return opener;
}

test('party codes are 4 easy letters', () => {
  const code = transport.partyCode();
  assert.match(code, /^[A-HJ-NP-Z]{4}$/);
  assert.equal(transport.normalizePartyCode(' ab-cd '), 'ABCD');
  assert.equal(transport.normalizePartyCode('ABIO'), null);
  assert.equal(transport.normalizePartyCode('ABC'), null);
});

test('host, join, messages, a full party and the host leaving', async () => {
  const opener = fakeNet(),
    got = { h: [], g: [], g2: [], g3: [] };
  const hub = k => transport.createPartyHub(opener, m => got[k].push(m));
  const host = hub('h');
  host.handle({ op: 'create', id: 'H', name: 'Host' });
  const code = got.h.at(-1).code;
  assert.equal(got.h.at(-1).role, 'host');
  const g = hub('g');
  g.handle({ op: 'join', code, id: 'G', name: 'Guest' });
  const st = got.g.find(m => m.op === 'status');
  assert.equal(st.role, 'guest');
  assert.equal(st.host, 'H');
  assert.deepEqual(st.members.map(m => m.id), ['H', 'G']);
  host.handle({ op: 'send', kind: 'place', data: { miles: 3 } });
  assert.deepEqual(got.g.at(-1), { op: 'message', from: 'H', kind: 'place', data: { miles: 3 } });
  const g2 = hub('g2');
  g2.handle({ op: 'join', code, id: 'G2', name: 'Two' });
  const g3 = hub('g3');
  g3.handle({ op: 'join', code, id: 'G3', name: 'Three' });
  assert.equal(got.g3.at(-1).op, 'error');
  assert.match(got.g3.at(-1).error, /full/);
  host.handle({ op: 'leave' });
  assert.deepEqual(got.g.at(-1), { op: 'ended', reason: 'host-left' });
});

test('joining a code nobody hosts fails after a wait', async () => {
  const got = [];
  const hub = transport.createPartyHub(fakeNet(), m => got.push(m));
  hub.handle({ op: 'join', code: 'QQQQ', id: 'G', name: 'G' });
  await new Promise(r => setTimeout(r, 4200));
  assert.equal(got.at(-1).op, 'error');
  assert.equal(hub.active, false);
});

test("a guest's own story place is kept out of the party ride", () => {
  const own = { xp: 10, chapter: 3, miles: 12, route: { name: 'Mine' }, story: { seen: { a: true } }, coins: 5 };
  const place = pn.pickPlace(own);
  const riding = { ...own, chapter: 1, miles: 4, route: { name: 'Host' }, story: { seen: {} }, xp: 99, coins: 40 };
  const saved = pn.withPlace(riding, place);
  assert.equal(saved.chapter, 3);
  assert.equal(saved.miles, 12);
  assert.equal(saved.route.name, 'Mine');
  assert.deepEqual(saved.story.seen, { a: true });
  // What the guest earned stays.
  assert.equal(saved.xp, 99);
  assert.equal(saved.coins, 40);
});

test('teammate reports are bounded; the band helps the rider behind', () => {
  const r = pn.cleanRider({ name: '<b>x</b>', watts: 99999, ftp: -5, routeM: 100, speed: 10, running: true }, 0);
  assert.equal(r.name, 'bx/b');
  assert.equal(r.watts, 3000);
  assert.equal(r.ftp, 50);
  assert.equal(pn.riderMeters(r, 1000), 110);
  assert.equal(pn.riderMeters(r, 9000), 120);
  assert.equal(pn.riderFresh(r, 7000), false);
  const band = { free: 150, stretch: 600, per10m: 0.01, maxBoost: 0.3 };
  assert.deepEqual(pn.bandFor(100, band), { factor: 1, bridge: false });
  assert.equal(pn.bandFor(250, band).factor, 1.1);
  assert.equal(pn.bandFor(560, band).factor, 1.3);
  assert.deepEqual(pn.bandFor(700, band), { factor: 1, bridge: true });
  assert.equal(pn.bandFor(400, band, { segment: true }).factor, 1);
  const msg = pn.fightMessage({ hp: 5, tech: { x: 1 } }, { a: 1 }, { a: false });
  assert.equal(msg.battle.tech, undefined);
});
