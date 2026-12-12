// Party transport (Dec 12): who is in a party, and passing messages between their games.
//
// Shared by the app (src/quest-party.ts, over Supabase Realtime) and the game when it runs on
// its own (over BroadcastChannel, for trying a party in two tabs on one computer). The game
// never sees which one carries its messages. All party rules live in game.js; this file only
// knows codes, members, the host, and "send this to the others".
//
// Game → hub:  { op: 'create', id, name } · { op: 'join', code, id, name } · { op: 'leave' }
//              { op: 'send', kind, data }
// Hub → game:  { op: 'status', code, role, you, host, members: [{ id, name, host }] }
//              { op: 'message', from, kind, data }
//              { op: 'error', error } · { op: 'ended', reason }

export const PARTY_MAX = 3;
export const PARTY_CODE_LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // no I or O: read aloud cleanly
const CODE_LENGTH = 4;
const JOIN_WAIT_MS = 4000;

export function partyCode(random = Math.random) {
  let code = '';
  for (let i = 0; i < CODE_LENGTH; i++)
    code += PARTY_CODE_LETTERS[Math.floor(random() * PARTY_CODE_LETTERS.length)];
  return code;
}
export function normalizePartyCode(text) {
  const code = String(text || '')
    .toUpperCase()
    .replace(/[^A-Z]/g, '');
  return code.length === CODE_LENGTH && [...code].every(c => PARTY_CODE_LETTERS.includes(c)) ? code : null;
}
const channelName = code => 'pedalborne-party-' + code;
const cleanName = name =>
  String(name || 'RIDER')
    .replace(/[<>&"]/g, '')
    .slice(0, 16) || 'RIDER';

// Members from whatever the adapter reports: one per id, oldest first, the host marked.
export function partyMembers(list) {
  const byId = new Map();
  for (const m of list || [])
    if (m && typeof m.id === 'string' && !byId.has(m.id))
      byId.set(m.id, {
        id: m.id,
        name: cleanName(m.name),
        host: !!m.host,
        joinedAt: Number(m.joinedAt) || 0
      });
  return [...byId.values()].sort((a, b) => b.host - a.host || a.joinedAt - b.joinedAt);
}

// The hub: one party at a time. emit(msg) sends to the game; openChannel(name, handlers)
// returns { track(meta), send(kind, data), close() } and reports members and messages.
export function createPartyHub(openChannel, emit) {
  let party = null;
  const status = () =>
    party &&
    emit({
      op: 'status',
      code: party.code,
      role: party.role,
      you: party.id,
      host: party.members.find(m => m.host)?.id || null,
      members: party.members.map(({ id, name, host }) => ({ id, name, host }))
    });
  function close(reason) {
    if (!party) return;
    clearTimeout(party.waiting);
    try {
      party.channel.close();
    } catch {}
    party = null;
    if (reason) emit({ op: 'ended', reason });
  }
  function open(code, id, name, role) {
    close();
    const p = (party = {
      code,
      id,
      name: cleanName(name),
      role,
      members: [],
      ready: role === 'host',
      sawHost: false
    });
    p.channel = openChannel(channelName(code), {
      members(list) {
        if (party !== p) return;
        p.members = partyMembers(list);
        const host = p.members.find(m => m.host);
        if (p.role === 'guest') {
          if (host) p.sawHost = true;
          if (!p.ready && host) {
            // Joining: the party must exist and have room (counting you).
            const others = p.members.filter(m => m.id !== p.id).length;
            if (others >= PARTY_MAX) {
              emit({ op: 'error', error: 'That party is full (' + PARTY_MAX + ' riders).' });
              return close();
            }
            p.ready = true;
            clearTimeout(p.waiting);
          } else if (p.ready && p.sawHost && !host) return close('host-left');
        }
        if (p.ready) status();
      },
      message(from, kind, data) {
        if (party === p && p.ready && from !== p.id) emit({ op: 'message', from, kind, data });
      }
    });
    p.channel.track({ id, name: p.name, host: role === 'host', joinedAt: Date.now() });
    if (role === 'guest')
      p.waiting = setTimeout(() => {
        if (party === p && !p.ready) {
          emit({ op: 'error', error: 'No party with code ' + code + '. Check the code with the host.' });
          close();
        }
      }, JOIN_WAIT_MS);
    else status();
  }
  return {
    handle(msg) {
      if (!msg || typeof msg !== 'object') return;
      if (msg.op === 'create') open(partyCode(), String(msg.id), msg.name, 'host');
      else if (msg.op === 'join') {
        const code = normalizePartyCode(msg.code);
        if (!code) emit({ op: 'error', error: 'A party code is 4 letters.' });
        else open(code, String(msg.id), msg.name, 'guest');
      } else if (msg.op === 'leave') close();
      else if (msg.op === 'send' && party?.ready) party.channel.send(String(msg.kind), msg.data);
    },
    get active() {
      return !!party;
    },
    close
  };
}

// BroadcastChannel: every tab on this computer. Members announce themselves every 1.5 s and
// drop after 5 s of silence (a closed tab), or at once when they say goodbye.
export function broadcastChannelOpener(BC = globalThis.BroadcastChannel) {
  return (name, handlers) => {
    const bc = new BC(name),
      seen = new Map();
    let me = null;
    const report = () => {
      const now = Date.now();
      for (const [id, m] of seen) if (now - m.at > 5000) seen.delete(id);
      handlers.members([...(me ? [me] : []), ...[...seen.values()].map(m => m.meta)]);
    };
    bc.onmessage = e => {
      const d = e.data || {};
      if (d.t === 'here' && d.meta?.id && d.meta.id !== me?.id) {
        const fresh = !seen.has(d.meta.id);
        seen.set(d.meta.id, { meta: d.meta, at: Date.now() });
        if (fresh) {
          report();
          bc.postMessage({ t: 'here', meta: me });
        }
      } else if (d.t === 'bye' && seen.delete(d.id)) report();
      else if (d.t === 'm') handlers.message(d.from, d.kind, d.data);
    };
    const beat = setInterval(() => {
      if (me) bc.postMessage({ t: 'here', meta: me });
      report();
    }, 1500);
    return {
      track(meta) {
        me = meta;
        bc.postMessage({ t: 'here', meta });
        report();
      },
      send(kind, data) {
        if (me) bc.postMessage({ t: 'm', from: me.id, kind, data });
      },
      close() {
        clearInterval(beat);
        if (me) bc.postMessage({ t: 'bye', id: me.id });
        bc.close();
      }
    };
  };
}

// Supabase Realtime: presence for members, broadcast for messages. client is a SupabaseClient.
export function supabaseChannelOpener(client) {
  return (name, handlers) => {
    let me = null,
      subscribed = false;
    const key = globalThis.crypto?.randomUUID?.() || String(Math.random()).slice(2);
    const ch = client.channel(name, { config: { broadcast: { self: false }, presence: { key } } });
    const report = () => handlers.members(Object.values(ch.presenceState()).flat());
    ch.on('presence', { event: 'sync' }, report);
    ch.on(
      'broadcast',
      { event: 'm' },
      ({ payload }) => payload && handlers.message(payload.from, payload.kind, payload.data)
    );
    ch.subscribe(state => {
      subscribed = state === 'SUBSCRIBED';
      if (subscribed && me) ch.track(me);
    });
    return {
      track(meta) {
        me = meta;
        if (subscribed) ch.track(meta);
      },
      send(kind, data) {
        if (subscribed && me)
          ch.send({ type: 'broadcast', event: 'm', payload: { from: me.id, kind, data } });
      },
      close() {
        try {
          ch.untrack();
        } catch {}
        client.removeChannel(ch);
      }
    };
  };
}
