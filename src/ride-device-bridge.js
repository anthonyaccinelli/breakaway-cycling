/* Ride Breakaway device bridge: connect once, ride every game.
 *
 * Ride Breakaway (the home page) connects the trainer, heart-rate strap and shifters once and
 * keeps them. Spindlkin and Wattbound open inside it (same origin, an iframe) and use those
 * same connections, so the rider never pairs again when switching games.
 *
 * Two halves in one plain script. Keep the copies in every repo identical.
 *
 *  Home page:  RideDeviceHub.register(role, device)   role: 'trainer' | 'hr' | 'click' | 'csc'
 *              RideDeviceHub.unregister(device)
 *              RideDeviceHub.releaseWindow(win)        when a game frame closes
 *              RideDeviceHub.trainerLeased()           true while a game drives the trainer
 *              RideDeviceHub.onChange(fn)
 *
 *  Game frame: navigator.bluetooth is replaced by a thin stand-in. requestDevice() answers at
 *              once with the home page's device when one matches the request (no picker), and
 *              falls back to the browser's own picker when none does. Everything the game does
 *              with the device (services, characteristics, notifications, writes and the FTMS
 *              acknowledgements it waits for) goes to the real device unchanged, so each game's
 *              own trainer-safety rules still apply exactly as before.
 *              RideDeviceBridge.embedded       true inside Ride Breakaway with the hub present
 *              RideDeviceBridge.roles()        e.g. ['trainer','hr'] already connected at home
 *
 * The bridge never disconnects the real devices: a game's gatt.disconnect() only lets go of
 * them, and closing a game removes every listener it added.
 */
(function () {
  'use strict';
  if (typeof window === 'undefined') return; // imported by tests in Node
  const BASE = '-0000-1000-8000-00805f9b34fb';
  const NAMES = {
    heart_rate: 0x180d, cycling_power: 0x1818, cycling_speed_and_cadence: 0x1816, fitness_machine: 0x1826,
    device_information: 0x180a, battery_service: 0x180f, heart_rate_measurement: 0x2a37,
    cycling_power_measurement: 0x2a63, csc_measurement: 0x2a5b, indoor_bike_data: 0x2ad2,
    fitness_machine_control_point: 0x2ad9, fitness_machine_feature: 0x2acc, fitness_machine_status: 0x2ada
  };
  // Lower-case 128-bit form of any Web Bluetooth service/characteristic name.
  function uuid(x) {
    if (typeof x === 'number') return (x >>> 0).toString(16).padStart(8, '0') + BASE;
    const s = String(x).toLowerCase();
    if (NAMES[s] !== undefined) return uuid(NAMES[s]);
    if (/^0x[0-9a-f]{1,8}$/.test(s)) return uuid(parseInt(s, 16));
    if (/^[0-9a-f]{4}$/.test(s)) return uuid(parseInt(s, 16));
    return s;
  }
  // Services the hub looks for on each device so it can answer requestDevice() filters.
  const PROBE = [0x1826, 0x1818, 0x180d, 0x1816, 0xfc82, '00000001-19ca-4651-86e5-fa29dcdd09d1'];

  // ---------------------------------------------------------------- home page: the hub
  function createHub() {
    const devices = new Map(); // real device -> {role, services:Set<uuid>, ready:Promise}
    const leases = new Map(); // game window -> lease
    const listeners = new Set();
    const changed = () => {
      for (const fn of listeners) try { fn(); } catch (e) { console.warn('[device bridge]', e); }
    };
    async function probe(entry, real) {
      try {
        const server = real.gatt.connected ? real.gatt : await real.gatt.connect();
        for (const id of PROBE) {
          try { await server.getPrimaryService(id); entry.services.add(uuid(id)); } catch { /* not on this device */ }
        }
      } catch (e) { console.warn('[device bridge] could not list services', e); }
      changed();
    }
    const hub = {
      available: true,
      register(role, real) {
        if (!real || !real.gatt) return;
        const entry = devices.get(real) || { role, services: new Set() };
        entry.role = role;
        if (!devices.has(real)) {
          devices.set(real, entry);
          real.addEventListener('gattserverdisconnected', () => changed());
          entry.ready = probe(entry, real);
        }
        changed();
      },
      unregister(real) {
        if (devices.delete(real)) changed();
      },
      list() {
        const out = [];
        for (const [real, e] of devices)
          if (real.gatt && real.gatt.connected) out.push({ id: real.id, name: real.name || '', role: e.role, services: [...e.services] });
        return out;
      },
      roles() { return [...new Set(hub.list().map(d => d.role))]; },
      onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
      trainerLeased() {
        for (const lease of leases.values()) if (lease.drivesTrainer) return true;
        return false;
      },
      lease(win) {
        let lease = leases.get(win);
        if (!lease) { lease = createLease(win); leases.set(win, lease); changed(); }
        return lease;
      },
      releaseWindow(win) {
        const lease = leases.get(win);
        if (lease) { lease.release(); leases.delete(win); changed(); }
      },
      releaseAll() { for (const win of [...leases.keys()]) hub.releaseWindow(win); }
    };

    // Picks the home page's device for a requestDevice() call, or null to use the real picker.
    function match(options) {
      options = options || {};
      const want = (options.optionalServices || []).map(uuid);
      const fits = (real, e) => {
        if (!real.gatt || !real.gatt.connected) return false;
        if (options.acceptAllDevices) return !want.length || want.some(u => e.services.has(u));
        return (options.filters || []).some(f => {
          if (f.services && !f.services.map(uuid).every(u => e.services.has(u))) return false;
          if (f.name && real.name !== f.name) return false;
          if (f.namePrefix && !(real.name || '').startsWith(f.namePrefix)) return false;
          return !!(f.services || f.name || f.namePrefix);
        });
      };
      const found = [...devices].filter(([real, e]) => fits(real, e));
      // A trainer request (FTMS or power) prefers the trainer over a power pedal or strap.
      found.sort((a, b) => (b[1].role === 'trainer') - (a[1].role === 'trainer'));
      return found.length ? found[0][0] : null;
    }

    function createLease(win) {
      const undo = []; // [target, type, handler]
      const lease = {
        drivesTrainer: false,
        match,
        wrap: real => wrapDevice(real),
        release() {
          for (const [t, type, h] of undo.splice(0)) try { t.removeEventListener(type, h); } catch { /* gone */ }
          lease.drivesTrainer = false;
        },
        // One device only (a game's gatt.disconnect()): its other devices keep working.
        releaseDevice(real) {
          for (let i = undo.length - 1; i >= 0; i--)
            if (undo[i][4] === real) { const [t, type, h] = undo.splice(i, 1)[0]; try { t.removeEventListener(type, h); } catch { /* gone */ } }
          if ((devices.get(real) || {}).role === 'trainer') lease.drivesTrainer = false;
        }
      };
      const listen = (target, type, fn, self, owner) => {
        const h = event => {
          try { fn.call(self, { type, target: self, currentTarget: self, timeStamp: event.timeStamp }); }
          catch (e) { console.warn('[device bridge] game listener failed', e); }
        };
        target.addEventListener(type, h);
        undo.push([target, type, h, fn, owner]);
      };
      const unlisten = (target, type, fn) => {
        const i = undo.findIndex(u => u[0] === target && u[1] === type && u[3] === fn);
        if (i >= 0) { const [t, ty, h] = undo.splice(i, 1)[0]; t.removeEventListener(ty, h); }
      };
      function wrapCharacteristic(real, service, owner) {
        const isControl = uuid(real.uuid) === uuid(0x2ad9);
        const write = method => async data => {
          if (isControl) lease.drivesTrainer = true;
          const fn = real[method] ? method : 'writeValue';
          return real[fn](data);
        };
        const c = {
          get uuid() { return real.uuid; },
          get properties() { return real.properties; },
          get value() { return real.value; },
          service,
          async startNotifications() { await real.startNotifications(); return c; },
          // Other games and the home page may still be listening: only this game's listeners go.
          async stopNotifications() { return c; },
          readValue: () => real.readValue(),
          writeValue: write('writeValue'),
          writeValueWithResponse: write('writeValueWithResponse'),
          writeValueWithoutResponse: write('writeValueWithoutResponse'),
          addEventListener(type, fn) { listen(real, type, fn, c, owner); },
          removeEventListener(type, fn) { unlisten(real, type, fn); },
          getDescriptor: id => real.getDescriptor(id),
          getDescriptors: id => real.getDescriptors(id)
        };
        return c;
      }
      function wrapService(real, device, owner) {
        const s = {
          get uuid() { return real.uuid; },
          get isPrimary() { return real.isPrimary; },
          device,
          getCharacteristic: async id => wrapCharacteristic(await real.getCharacteristic(id), s, owner),
          getCharacteristics: async id => (await real.getCharacteristics(id)).map(ch => wrapCharacteristic(ch, s, owner))
        };
        return s;
      }
      function wrapDevice(real) {
        const d = {
          get id() { return real.id; },
          get name() { return real.name; },
          rideBreakawayShared: true,
          gatt: null,
          addEventListener(type, fn) { listen(real, type, fn, d, real); },
          removeEventListener(type, fn) { unlisten(real, type, fn); },
          watchAdvertisements: async () => undefined,
          forget: async () => undefined
        };
        const gatt = {
          device: d,
          get connected() { return !!(real.gatt && real.gatt.connected); },
          async connect() { if (!real.gatt.connected) await real.gatt.connect(); return gatt; },
          // Lets go of the device for this game only: the home page keeps the connection.
          disconnect() { lease.releaseDevice(real); },
          getPrimaryService: async id => wrapService(await real.gatt.getPrimaryService(id), d, real),
          getPrimaryServices: async id => (await real.gatt.getPrimaryServices(id)).map(s => wrapService(s, d, real))
        };
        d.gatt = gatt;
        return d;
      }
      return lease;
    }
    return hub;
  }

  // ---------------------------------------------------------------- game frame: the stand-in
  function installInFrame() {
    let parentHub = null;
    try {
      if (window.parent !== window && window.parent.location.origin === location.origin)
        parentHub = window.parent.RideDeviceHub || null;
    } catch { /* cross-origin parent: run on our own */ }
    const bridge = { embedded: !!(parentHub && parentHub.available), roles: () => (parentHub ? parentHub.roles() : []) };
    window.RideDeviceBridge = bridge;
    if (!bridge.embedded) return;
    const lease = parentHub.lease(window);
    const real = navigator.bluetooth;
    const shim = {
      rideBreakawayShared: true,
      getAvailability: async () => true,
      // Answers synchronously from the home page's devices, so a game's click never waits.
      requestDevice(options) {
        const found = lease.match(options);
        if (found) return Promise.resolve(lease.wrap(found));
        if (real && real.requestDevice) return real.requestDevice(options);
        return Promise.reject(new DOMException('Connect this device on the Ride Breakaway devices screen first.', 'NotFoundError'));
      },
      // The home page's devices come through requestDevice(); this lists only the game's own.
      getDevices: () => (real && real.getDevices ? real.getDevices() : Promise.resolve([])),
      addEventListener: (...a) => real && real.addEventListener && real.addEventListener(...a),
      removeEventListener: (...a) => real && real.removeEventListener && real.removeEventListener(...a)
    };
    try {
      Object.defineProperty(navigator, 'bluetooth', { configurable: true, get: () => shim });
    } catch (e) {
      console.warn('[device bridge] could not share the home page devices', e);
      bridge.embedded = false;
      return;
    }
    window.addEventListener('pagehide', () => { try { parentHub.releaseWindow(window); } catch { /* home closed */ } });
  }

  if (!window.RideDeviceHub) window.RideDeviceHub = createHub();
  installInFrame();
})();
