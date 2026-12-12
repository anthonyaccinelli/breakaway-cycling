// The explore screen's seven readouts along the bottom. Each slot can show any readout below;
// the rider picks by clicking a box. The choice is saved with the character (s.readouts), so it
// follows the save to other devices through cloud save and save codes.
//
// width: the box's share of the row (grid fr), sized to what the readout usually holds.

export const READOUTS = Object.freeze({
  time: { label: 'TIME', width: 1.75 },
  distance: { label: 'DISTANCE', width: 1.2 },
  ascent: { label: 'ASCENT', width: 1.15 },
  grade: { label: 'GRADE', width: 1.05 },
  gear: { label: 'GEAR', width: 0.65 },
  power: { label: 'POWER', width: 1.35 },
  hr: { label: 'HEART RATE', width: 1.4 },
  cadence: { label: 'CADENCE', width: 1.2 },
  speed: { label: 'SPEED', width: 1.25 },
  avgpower: { label: 'AVG POWER', width: 1.4 },
  avghr: { label: 'AVG HR', width: 1.15 },
  wkg: { label: 'W/KG', width: 1.3 },
  kj: { label: 'ENERGY', width: 1.25 },
  ftp: { label: '% FTP', width: 1.0 }
});

export const READOUT_SLOTS = 7;
export const DEFAULT_READOUTS = Object.freeze(['time', 'distance', 'ascent', 'grade', 'gear', 'power', 'hr']);

// The saved choice, or the defaults when there is none (or it is damaged): seven known,
// different readouts.
export function readoutsFor(state) {
  const list = state?.readouts;
  const ok =
    Array.isArray(list) &&
    list.length === READOUT_SLOTS &&
    list.every(id => Object.hasOwn(READOUTS, id)) &&
    new Set(list).size === list.length;
  return ok ? [...list] : [...DEFAULT_READOUTS];
}

// Put a readout in a slot. If it already shows elsewhere, the two boxes trade places.
export function setReadout(state, slot, id) {
  if (!Object.hasOwn(READOUTS, id) || !(slot >= 0 && slot < READOUT_SLOTS)) return readoutsFor(state);
  const list = readoutsFor(state),
    from = list.indexOf(id);
  if (from >= 0) list[from] = list[slot];
  list[slot] = id;
  state.readouts = list;
  return list;
}

export function resetReadouts(state) {
  delete state.readouts;
  return [...DEFAULT_READOUTS];
}

export function readoutColumns(list) {
  return list.map(id => (READOUTS[id]?.width || 1) + 'fr').join(' ');
}
