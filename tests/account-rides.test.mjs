// Every signed-in device ends up with every ride (owner, Dec 27).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildSync } from 'esbuild';

const code = buildSync({ entryPoints: [new URL('../src/account-rides.ts', import.meta.url).pathname], bundle: true, format: 'esm', write: false, platform: 'neutral' }).outputFiles[0].text;
let n = 0;
/** A device: its own code, browser storage and ride history. */
async function device() {
  const mem = new Map(), rides = new Map();
  const storage = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: k => mem.delete(k) };
  const api = await import('data:text/javascript;base64,' + Buffer.from(code + '\n//' + n++).toString('base64'));
  const store = { keys: async () => [...rides.keys()], get: async id => rides.get(id), put: async r => void rides.set(r.id, r), remove: async id => void rides.delete(id) };
  const as = f => { globalThis.localStorage = storage; return f(); };
  return {
    rides, mem,
    ride: (id, extra = {}) => { const r = { id, start: '2026-12-27T19:01:29.000Z', mode: 'spindlkin', meters: 8874, elapsed: 1359, tcx: '<tcx>' + 'Watts 140 é '.repeat(5000), ...extra }; rides.set(id, r); as(() => api.rideSaved('alice', id)); },
    del: id => { rides.delete(id); as(() => api.rideDeleted('alice', id)); },
    sync: (cloud, user = 'alice', carryOn = () => true) => as(() => api.syncRides({ client: cloud.client, userId: user, store, carryOn }))
  };
}
/** account_settings, one row per user and key. pageSize is what Supabase returns at most. */
function cloudTable() {
  const rows = new Map(), calls = { write: 0, read: 0 };
  let failAfter = Infinity;
  const hit = () => { if (failAfter-- <= 0) return { error: { message: 'Failed to fetch' }, data: null }; return null; };
  const from = name => {
    assert.equal(name, 'account_settings');
    const query = (cols, tests = []) => {
      const q = {
        eq: (k, v) => query(cols, [...tests, r => r[k] === v]),
        like: (k, p) => query(cols, [...tests, r => r[k].startsWith(p.slice(0, -1))]),
        order: () => q,
        run: () => [...rows.values()].filter(r => tests.every(t => t(r))).sort((a, b) => (a.setting_key < b.setting_key ? -1 : 1)),
        range: async (a, b) => hit() || { error: null, data: q.run().slice(a, b + 1) },
        limit: async x => { calls.read++; return hit() || { error: null, data: q.run().slice(0, x) }; }
      };
      return q;
    };
    return {
      select: cols => query(cols),
      upsert: async batch => { const h = hit(); if (h) return h; for (const r of batch) { calls.write++; assert.ok(r.setting_key.length <= 200 && r.setting_value.length <= 1048576); rows.set(r.user_id + '|' + r.setting_key, r); } return { error: null }; },
      delete: () => ({ eq: (_, user) => ({ in: async (__, keys) => { const h = hit(); if (h) return h; keys.forEach(k => rows.delete(user + '|' + k)); return { error: null }; } }) })
    };
  };
  return { client: { from }, rows, calls, fail: after => (failAfter = after) };
}

test('a ride recorded on the computer reaches the phone whole, and nothing is sent twice', async () => {
  const cloud = cloudTable(), mac = await device(), phone = await device();
  mac.ride('spindlkin:2026-12-27T19:01:29.000Z');
  phone.ride('classic-on-phone', { mode: 'classic' });
  assert.equal((await mac.sync(cloud)).sent, 1);
  const r = await phone.sync(cloud);
  assert.deepEqual([r.sent, r.received], [1, 1]);
  await mac.sync(cloud);
  assert.deepEqual([...mac.rides.keys()].sort(), [...phone.rides.keys()].sort());
  assert.deepEqual(phone.rides.get('spindlkin:2026-12-27T19:01:29.000Z'), mac.rides.get('spindlkin:2026-12-27T19:01:29.000Z'));
  const { write, read } = cloud.calls;
  await mac.sync(cloud); await phone.sync(cloud);
  assert.deepEqual(cloud.calls, { write, read });
});
test('rides saved before syncing existed go up too', async () => {
  const cloud = cloudTable(), mac = await device();
  mac.ride('old'); mac.mem.clear();
  assert.equal((await mac.sync(cloud)).sent, 1);
});
test('a deleted ride is deleted everywhere and never comes back', async () => {
  const cloud = cloudTable(), mac = await device(), phone = await device();
  mac.ride('a'); mac.ride('b');
  await mac.sync(cloud); await phone.sync(cloud);
  mac.del('a');
  await mac.sync(cloud);
  assert.equal((await phone.sync(cloud)).removed, 1);
  await phone.sync(cloud); await mac.sync(cloud);
  assert.deepEqual([[...mac.rides.keys()], [...phone.rides.keys()]], [['b'], ['b']]);
  // Added again on purpose (a GPS file, say): it is a ride like any other.
  mac.ride('a');
  await mac.sync(cloud); await phone.sync(cloud);
  assert.ok(phone.rides.has('a'));
});
test('a connection lost at any point loses nothing', async () => {
  for (let after = 0; after < 12; after++) {
    const cloud = cloudTable(), mac = await device(), phone = await device();
    mac.ride('a'); mac.ride('b'); mac.ride('gone');
    await mac.sync(cloud); await phone.sync(cloud);
    mac.del('gone'); mac.ride('c'); phone.ride('d');
    cloud.fail(after);
    await mac.sync(cloud).catch(() => {});
    await phone.sync(cloud).catch(() => {});
    cloud.fail(Infinity);
    await mac.sync(cloud); await phone.sync(cloud); await mac.sync(cloud);
    for (const d of [mac, phone]) assert.deepEqual([...d.rides.keys()].sort(), ['a', 'b', 'c', 'd'], 'cut after ' + after);
  }
});
test('more rides than one page, another rider’s rides, damaged rows and a ride starting midway', async () => {
  const cloud = cloudTable(), mac = await device(), phone = await device(), other = await device();
  for (let i = 0; i < 1100; i++) mac.rides.set('r' + i, { id: 'r' + i, start: 'x', tcx: 'y' });
  await mac.sync(cloud);
  assert.equal((await other.sync(cloud, 'bob')).received, 0, 'bob sees none of alice’s rides');
  cloud.rows.set('alice|ride:+bad', { user_id: 'alice', setting_key: 'ride:+bad', setting_value: 'not a ride' });
  let left = 3;
  await phone.sync(cloud, 'alice', () => left-- > 0);
  assert.ok(phone.rides.size < 5, 'stops when a ride starts');
  const r = await phone.sync(cloud);
  assert.equal(phone.rides.size, 1100);
  assert.equal(r.failed, 1);
});
test('the page never starts again during a ride, in a game or with devices paired', () => {
  const main = readFileSync(new URL('../src/main.ts', import.meta.url), 'utf8');
  assert.match(main, /const atHome=\(\)=>!modeLanding\.hidden&&gameFrameHost\.hidden&&!running&&!\(rideStart&&!rideEnd\);/);
  assert.match(main, /if\(!deviceHub\(\)\?\.list\(\)\.length&&await pullAccountSettings\(\)&&atHome\(\)\)\{location\.reload\(\);return;\}/);
});
