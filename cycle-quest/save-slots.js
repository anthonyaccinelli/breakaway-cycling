// Three save slots, like Spindlkin's. The game keeps playing from its usual keys
// ('cycle-quest-character-v1' and the cloud save config); the active slot mirrors them.
// Switching slots copies a slot back into those keys and reloads the game.
// Ride history is shared by every slot and is never reset by a new game.
// Pure logic with an injected storage object, so it can be tested without a browser.

export const CHARACTER_KEY = 'cycle-quest-character-v1';
export const CLOUD_KEY = 'cycle-quest-cloud-v1';
export const ACTIVE_KEY = 'cycle-quest-active-slot-v1';
export const NEW_RIDER_KEY = 'cycle-quest-new-rider-v1';
export const SLOT_IDS = Object.freeze([1, 2, 3]);
export const slotKey = id => 'cycle-quest-slot-' + id + '-v1';
const backupKey = id => 'cycle-quest-slot-' + id + '-backup-v1';

const validId = id => SLOT_IDS.includes(Number(id));
function readSlot(storage, id) {
  try {
    const slot = JSON.parse(storage.getItem(slotKey(id)) || 'null');
    return slot && typeof slot.character === 'string' ? slot : null;
  } catch {
    return null;
  }
}

export function activeSlot(storage) {
  const id = Number(storage.getItem(ACTIVE_KEY));
  return validId(id) ? id : null;
}

// First run with slots: the existing character becomes Slot 1 (a backup is kept).
export function migrateToSlots(storage, now = Date.now()) {
  if (activeSlot(storage)) return activeSlot(storage);
  const character = storage.getItem(CHARACTER_KEY);
  if (character) {
    storage.setItem(backupKey(1), character);
    storage.setItem(
      slotKey(1),
      JSON.stringify({ character, cloud: storage.getItem(CLOUD_KEY), savedAt: now, createdAt: now })
    );
  }
  storage.setItem(ACTIVE_KEY, '1');
  return 1;
}

// Copies the game's live keys into the active slot. Called on every save and on page close.
export function mirrorActive(storage, now = Date.now()) {
  const id = activeSlot(storage);
  const character = storage.getItem(CHARACTER_KEY);
  if (!id || !character) return false;
  const old = readSlot(storage, id);
  storage.setItem(
    slotKey(id),
    JSON.stringify({
      character,
      cloud: storage.getItem(CLOUD_KEY),
      savedAt: now,
      createdAt: old?.createdAt ?? now
    })
  );
  return true;
}

// One row per slot for the title screen. `summarize` turns a character into display fields.
export function listSlots(storage, summarize = () => ({})) {
  const active = activeSlot(storage);
  return SLOT_IDS.map(id => {
    const slot = readSlot(storage, id);
    let info = {};
    if (slot) {
      try {
        info = summarize(JSON.parse(slot.character)) || {};
      } catch {
        info = { damaged: true };
      }
    }
    return { id, occupied: !!slot, active: id === active, savedAt: slot?.savedAt ?? null, ...info };
  });
}

function guardRide(riding) {
  if (riding) throw Error('Finish or pause your ride before changing games.');
}

// Starts a new game in a slot. A full slot needs overwrite = true (after the player confirms);
// its old game is backed up first. The game creates a fresh character on its next load.
export function newGame(
  storage,
  id,
  { overwrite = false, rider = null, riding = false, now = Date.now() } = {}
) {
  guardRide(riding);
  if (!validId(id)) throw Error('Choose Slot 1, 2 or 3.');
  mirrorActive(storage, now);
  const existing = readSlot(storage, id);
  if (existing && !overwrite) throw Error('Slot ' + id + ' already has a game. Confirm to replace it.');
  if (existing) storage.setItem(backupKey(id), existing.character);
  storage.removeItem(slotKey(id));
  storage.removeItem(CHARACTER_KEY);
  storage.removeItem(CLOUD_KEY);
  if (rider) storage.setItem(NEW_RIDER_KEY, JSON.stringify(rider));
  storage.setItem(ACTIVE_KEY, String(id));
}

// Loads a saved game into the live keys. Empty slots can't be loaded.
export function loadGame(storage, id, { riding = false, now = Date.now() } = {}) {
  guardRide(riding);
  const slot = readSlot(storage, id);
  if (!slot) throw Error('Slot ' + id + ' is empty.');
  mirrorActive(storage, now);
  storage.setItem(CHARACTER_KEY, slot.character);
  if (slot.cloud) storage.setItem(CLOUD_KEY, slot.cloud);
  else storage.removeItem(CLOUD_KEY);
  storage.setItem(ACTIVE_KEY, String(id));
}

// The rider chosen on the New Game screen, applied once to the fresh character.
export function takeNewRider(storage) {
  const text = storage.getItem(NEW_RIDER_KEY);
  storage.removeItem(NEW_RIDER_KEY);
  try {
    const rider = JSON.parse(text || 'null');
    if (!rider || typeof rider !== 'object') return null;
    const name = String(rider.name || '')
      .replace(/[^\p{L}\p{N} '’-]/gu, '')
      .trim()
      .slice(0, 14);
    return { name: name || 'RIDER', look: rider.look === 'female' ? 'female' : 'male' };
  } catch {
    return null;
  }
}
