// The market: coins, bike upgrades and items.
//
// Coins come from wins: after each win you pick HEAL (20% for the whole party) or COINS.
// Spend them at the market before or after a ride, or at an inn mid-ride (hold + for 3 s).
//
// Bike upgrades: four parts in five tiers, all for sale from the start. Prices keep silver out
// of reach until about the start of Chapter 2, gold Chapter 3, mithral Chapter 4 and carbon
// dragonbone Chapter 5, unless you grind for coins in Freeroam. Owning a tier equips it; the
// best tier you own is the one you ride. Maren and Dame Tamsin can have frames and tires too.
//
// Items stack without limit. Potions, stamina tonics and revives are used by the party on
// their own (anyone under 30%); the rest you use from the bag.
//
// Saved as s.coins, s.gear = { you: { frame, saddle, wheels, tires }, healer: { frame, tires },
// knight: { frame, tires } } (tier index, -1 = stock) and s.items = { [id]: count }.

export const TIERS = Object.freeze([
  // Every tier is for sale from the start: no chapter gating (Dec 19 patch spec).
  { id: 'bronze', name: 'BRONZE' },
  { id: 'silver', name: 'SILVER' },
  { id: 'gold', name: 'GOLD' },
  { id: 'mithral', name: 'MITHRAL' },
  { id: 'dragonbone', name: 'CARBON DRAGONBONE' }
]);

// What each part does, per tier (percent). Frames and tires also fit the party.
export const PARTS = Object.freeze({
  frame: {
    name: 'FRAME',
    plural: 'FRAMES',
    does: 'max HP',
    sign: '+',
    values: [5, 10, 16, 23, 30],
    party: true
  },
  saddle: {
    name: 'SADDLE',
    plural: 'SADDLES',
    does: 'stamina drain',
    sign: '−',
    values: [5, 10, 16, 23, 30],
    party: false
  },
  wheels: {
    name: 'WHEELS',
    plural: 'WHEELS',
    does: 'damage',
    sign: '+',
    values: [5, 10, 16, 23, 30],
    party: false
  },
  tires: {
    name: 'TIRES',
    plural: 'TIRES',
    does: 'damage taken',
    sign: '−',
    values: [4, 8, 12, 17, 22],
    party: true
  },
  // Helmet: more healing (Pedalborn's regeneration and roadside finds; The Chainrings heals).
  helmet: {
    name: 'HELMET',
    plural: 'HELMETS',
    does: 'healing',
    sign: '+',
    values: [4, 8, 12, 17, 22],
    party: false
  },
  // Handlebars: critical hits. In The Chainrings, +X% crit chance; in Pedalborn, crits above FTP
  // hit 5X% harder (10% handlebars = +50% crit damage).
  handlebars: {
    name: 'HANDLEBARS',
    plural: 'HANDLEBARS',
    does: 'critical hits',
    sign: '+',
    values: [2, 4, 6, 8, 10],
    party: false
  },
  // Kit (owner, Dec 28): smaller perks for KIT_PRICE_SHARE of the price. Gloves: critical hits land
  // harder. Tunic: a little more HP. Shoes: more damage above 120% FTP. Socks: stamina comes back
  // faster in Pedalborn, and in The Chainrings you get back up sooner after a knockdown.
  gloves: {
    name: 'GLOVES',
    plural: 'GLOVES',
    does: 'critical hit damage',
    sign: '+',
    values: [3, 6, 9, 12, 15],
    party: false,
    kit: true
  },
  tunic: {
    name: 'TUNIC',
    plural: 'TUNICS',
    does: 'max HP',
    sign: '+',
    values: [2, 4, 6, 8, 10],
    party: false,
    kit: true
  },
  shoes: {
    name: 'SHOES',
    plural: 'SHOES',
    does: 'sprint damage',
    sign: '+',
    values: [3, 6, 9, 12, 15],
    party: false,
    kit: true
  },
  socks: {
    name: 'SOCKS',
    plural: 'SOCKS',
    does: 'stamina recovery',
    sign: '+',
    values: [5, 10, 15, 20, 25],
    party: false,
    kit: true
  }
});
export const PART_ORDER = Object.freeze([
  'frame',
  'saddle',
  'wheels',
  'tires',
  'helmet',
  'handlebars',
  'gloves',
  'tunic',
  'shoes',
  'socks'
]);
// Riding harder than this counts as a sprint (shoes).
export const SPRINT_EFFORT = 1.2;
export const WHO = Object.freeze({
  you: { name: 'YOU', parts: PART_ORDER },
  healer: { name: 'MAREN', parts: ['frame', 'tires'] },
  knight: { name: 'DAME TAMSIN', parts: ['frame', 'tires'] }
});

// Price of one part per tier for you; a companion's part costs PARTY_PRICE_SHARE of that.
// Tuned with scripts/simulate-balance.mjs: a typical rider (who takes coins whenever HP is
// above 60%) has about 5.5K coins entering Chapter 2, 16K entering 3, 31K entering 4 and 54K
// entering 5, so a part of a tier is affordable around that chapter; every tier is on sale from
// the start for riders who save up (or earn coins in the other Spokebound games).
export const PART_PRICES = Object.freeze([500, 5000, 15000, 30000, 52000]);
export const PARTY_PRICE_SHARE = 0.6;
export const KIT_PRICE_SHARE = 0.4;

// Coins from a win: COINS_PER_XP of the win's XP (bosses pay more because they pay more XP).
export const COINS_PER_XP = 0.6;
export const coinsForWin = xp => Math.max(1, Math.round((Number(xp) || 0) * COINS_PER_XP));

// Items. `kind` says how it works; `auto` ones the party uses by itself.
export const ITEMS = Object.freeze([
  {
    id: 'potion-s',
    name: 'SMALL POTION',
    price: 60,
    kind: 'heal',
    amount: 0.25,
    auto: true,
    does: 'Heals 25% HP.'
  },
  {
    id: 'potion-m',
    name: 'MEDIUM POTION',
    price: 150,
    kind: 'heal',
    amount: 0.5,
    auto: true,
    does: 'Heals 50% HP.'
  },
  {
    id: 'potion-l',
    name: 'LARGE POTION',
    price: 350,
    kind: 'heal',
    amount: 1,
    auto: true,
    does: 'Heals to full HP.'
  },
  {
    id: 'tonic-s',
    name: 'SMALL TONIC',
    price: 40,
    kind: 'stamina',
    amount: 25,
    auto: true,
    does: 'Restores 25% stamina.'
  },
  {
    id: 'tonic-m',
    name: 'MEDIUM TONIC',
    price: 100,
    kind: 'stamina',
    amount: 50,
    auto: true,
    does: 'Restores 50% stamina.'
  },
  {
    id: 'tonic-l',
    name: 'LARGE TONIC',
    price: 250,
    kind: 'stamina',
    amount: 100,
    auto: true,
    does: 'Restores all stamina.'
  },
  {
    id: 'revive',
    name: 'REVIVE POTION',
    price: 400,
    kind: 'revive',
    auto: true,
    does: 'Wakes a fallen companion at 50% HP. The party uses it when one falls.'
  },
  {
    id: 'auto-revive',
    name: 'AUTO REVIVE',
    price: 1200,
    kind: 'auto-revive',
    auto: true,
    does: 'If you fall in a fight, you and your party get up at 50% HP and fight on.'
  },
  {
    id: 'elixir',
    name: 'ELIXIR',
    price: 2500,
    kind: 'elixir',
    does: 'Fully heals and revives the whole party and refills your stamina.'
  },
  {
    id: 'whetstone',
    name: 'WHETSTONE',
    price: 200,
    kind: 'whetstone',
    does: '+25% damage for the rest of this fight.'
  },
  {
    id: 'smoke-bomb',
    name: 'SMOKE BOMB',
    price: 100,
    kind: 'smoke',
    does: 'Escape a random fight (not bosses). No reward.'
  },
  {
    id: 'repel-bell',
    name: 'REPEL BELL',
    price: 120,
    kind: 'repel',
    does: 'No random fights for the next 2 miles.'
  },
  {
    id: 'tent',
    name: 'TENT',
    price: 250,
    kind: 'tent',
    does: 'Camp here: if you fall, you wake here instead of the last inn.'
  }
]);
export const itemById = id => ITEMS.find(i => i.id === id) || null;
export const WHETSTONE_BONUS = 0.25;
export const REPEL_MILES = 2;
export const AUTO_USE_BELOW = 0.3;

// The save's market fields, cleaned (in place).
export function marketFor(state) {
  state.coins = Math.max(0, Math.floor(Number(state.coins) || 0));
  const g = state.gear && typeof state.gear === 'object' ? state.gear : {};
  const tier = v => (Number.isInteger(v) && v >= -1 && v < TIERS.length ? v : -1);
  for (const who of Object.keys(WHO)) {
    const set = g[who] && typeof g[who] === 'object' ? g[who] : {};
    g[who] = Object.fromEntries(WHO[who].parts.map(part => [part, tier(set[part])]));
  }
  state.gear = g;
  const items =
    state.items && typeof state.items === 'object' && !Array.isArray(state.items) ? state.items : {};
  state.items = Object.fromEntries(
    ITEMS.map(i => [i.id, Math.max(0, Math.floor(Number(items[i.id]) || 0))]).filter(([, n]) => n > 0)
  );
  return state;
}

// The percent a part gives someone (0 for stock).
export function partBonus(state, who, part) {
  const t = state.gear?.[who]?.[part];
  return Number.isInteger(t) && t >= 0 ? PARTS[part].values[t] + masterworkBonus(state, who, part) : 0;
}

// ---- Masterworking (after the campaign) ----------------------------------------------------
// Dragonbone Shards from the Spire take a CARBON DRAGONBONE part past its cap: twelve ranks on
// a fixed path, every fourth a bigger step (D4's masterwork milestones, no randomness).
export const MASTERWORK = Object.freeze({
  ranks: 12,
  // Percent per rank, and the extra at ranks 4, 8 and 12.
  perRank: {
    frame: 2,
    saddle: 1,
    wheels: 2,
    tires: 1,
    helmet: 1,
    handlebars: 0.5,
    gloves: 1,
    tunic: 0.5,
    shoes: 1,
    socks: 1
  },
  milestone: {
    frame: 3,
    saddle: 2,
    wheels: 3,
    tires: 2,
    helmet: 2,
    handlebars: 1,
    gloves: 2,
    tunic: 1,
    shoes: 2,
    socks: 2
  },
  // Shards for rank r: 4 + 2r (204 for all twelve); party parts cost 60%.
  cost: r => 4 + 2 * r
});
const TOP_TIER = 4;
export const masterworkRank = (state, who, part) => {
  const r = state.masterwork?.[who]?.[part];
  return Number.isInteger(r) && r > 0 ? Math.min(MASTERWORK.ranks, r) : 0;
};
export function masterworkBonus(state, who, part, rank = masterworkRank(state, who, part)) {
  if (state.gear?.[who]?.[part] !== TOP_TIER || !MASTERWORK.perRank[part]) return 0;
  return MASTERWORK.perRank[part] * rank + MASTERWORK.milestone[part] * Math.floor(rank / 4);
}
export const masterworkCost = (who, rank) =>
  who === 'you' ? MASTERWORK.cost(rank) : Math.ceil(MASTERWORK.cost(rank) * PARTY_PRICE_SHARE);
export function masterworkPart(state, who, part) {
  if (state.gear?.[who]?.[part] !== TOP_TIER)
    return { ok: false, reason: 'Masterwork needs a ' + TIERS[TOP_TIER].name + ' part.' };
  const now = masterworkRank(state, who, part);
  if (now >= MASTERWORK.ranks) return { ok: false, reason: 'Fully masterworked.' };
  const cost = masterworkCost(who, now + 1),
    have = Math.floor(Number(state.shards)) || 0;
  if (have < cost) return { ok: false, reason: 'Not enough Dragonbone Shards.' };
  state.shards = have - cost;
  ((state.masterwork ||= {})[who] ||= {})[part] = now + 1;
  return { ok: true, rank: now + 1, milestone: (now + 1) % 4 === 0 };
}

// `part` matters for you only: kit costs less than bike parts.
export function partPrice(who, tier, part) {
  const base = PART_PRICES[tier] * (PARTS[part]?.kit ? KIT_PRICE_SHARE : 1);
  return who === 'you' ? base : Math.round((base * PARTY_PRICE_SHARE) / 10) * 10;
}

// Buying a part: any tier above the one owned. Returns { ok, reason }.
export function buyPart(state, who, part, tier) {
  marketFor(state);
  if (!WHO[who]?.parts.includes(part) || !TIERS[tier]) return { ok: false, reason: 'Not for sale.' };
  if (state.gear[who][part] >= tier) return { ok: false, reason: 'Already owned.' };
  const price = partPrice(who, tier, part);
  if (state.coins < price) return { ok: false, reason: 'Not enough coins.' };
  state.coins -= price;
  state.gear[who][part] = tier;
  return { ok: true, price };
}

export function buyItem(state, id, count = 1) {
  marketFor(state);
  const item = itemById(id),
    n = Math.max(1, Math.floor(Number(count) || 1));
  if (!item) return { ok: false, reason: 'Not for sale.' };
  const price = item.price * n;
  if (state.coins < price) return { ok: false, reason: 'Not enough coins.' };
  state.coins -= price;
  state.items[id] = (state.items[id] || 0) + n;
  return { ok: true, price, count: n };
}
// The most of an item the coins can buy.
export const affordable = (state, id) => Math.floor((state.coins || 0) / (itemById(id)?.price || Infinity));

export function takeItem(state, id) {
  if (!(state.items?.[id] > 0)) return false;
  state.items[id]--;
  if (!state.items[id]) delete state.items[id];
  return true;
}

// Which potion (or tonic) to use: the smallest that lifts the share to at least 60%, else the
// biggest owned. `share` is HP (0..1) for 'heal' or stamina (0..100) / 100 for 'stamina'.
export function pickRestore(items, kind, share) {
  const owned = ITEMS.filter(i => i.kind === kind && items?.[i.id] > 0);
  if (!owned.length) return null;
  const amount = i => (kind === 'stamina' ? i.amount / 100 : i.amount);
  return owned.find(i => share + amount(i) >= 0.6) || owned.at(-1);
}

// Coin purses on the road: every 3–7 miles between fights (Adventure and Freeroam).
const PURSES = [
  'A coin purse in the ditch',
  'A merchant’s dropped pouch',
  'Coins glinting under a bridge',
  'A lucky find by the milestone',
  'A purse snagged on a fence post'
];
export function coinPurseFind(rider, miles, level = 1, random = Math.random) {
  if (!Number.isFinite(miles) || miles <= 0) return null;
  const roll = () => Math.min(0.999999, Math.max(0, Number(random()) || 0));
  rider.purseRemaining ??= 3 + 4 * roll();
  rider.purseRemaining = Math.max(0, rider.purseRemaining - miles);
  if (rider.purseRemaining > 0) return null;
  rider.purseRemaining = 3 + 4 * roll();
  const coins = Math.round((20 + 4 * Math.max(1, level)) * (1 + roll())),
    place = PURSES[Math.floor(roll() * PURSES.length)];
  return { coins, text: place + ' \xB7 +' + coins + ' coins' };
}

// Workout coins: each finished interval pays for its minutes, how hard it was (its target as
// a share of FTP) and how much of it you held in range; finishing adds a 20% bonus.
export const WORKOUT_COINS = Object.freeze({ perMinute: 20, perLevelPerMinute: 2, finishBonus: 0.2 });
export function intervalCoins(segment, inRangeShare, level = 1) {
  const minutes = Math.max(0, Number(segment?.minutes) || 0),
    intensity = Math.max(0.3, ((segment?.low || 0) + (segment?.high || 0)) / 2),
    share = Math.max(0, Math.min(1, Number(inRangeShare) || 0));
  const rate = WORKOUT_COINS.perMinute + WORKOUT_COINS.perLevelPerMinute * Math.max(1, level);
  return Math.round(minutes * rate * intensity * share);
}

// ---- Menus -----------------------------------------------------------------------------
// The market and the bag are a stack of short lists. Each list: { title, rows: [{ id, label,
// detail, disabled, note }] }. game.js shows them and acts on the chosen row id. Every list
// ends with BACK (or CLOSE at the top), so two buttons are enough: − moves down, + picks.

const coins = n => Math.round(n).toLocaleString('en-US') + 'c';
const back = top => ({ id: top ? 'close' : 'back', label: top ? 'CLOSE' : 'BACK' });

export function marketMenu(state, path, party = {}) {
  marketFor(state);
  const [section, part] = path;
  if (!section)
    return {
      title: 'MARKET',
      rows: [{ id: 'bike', label: 'BIKE UPGRADES' }, { id: 'items', label: 'ITEMS' }, back(true)]
    };
  if (section === 'bike') {
    if (!part)
      return {
        title: 'BIKE UPGRADES',
        rows: [
          ...PART_ORDER.map(p => ({
            id: p,
            label: PARTS[p].plural,
            detail: PARTS[p].sign + ' ' + PARTS[p].does
          })),
          back()
        ]
      };
    const info = PARTS[part],
      who = info.party ? path[2] : 'you',
      pick = info.party ? path[3] : path[2];
    if (info.party && !who)
      return {
        title: info.plural,
        rows: [
          { id: 'you', label: 'FOR YOU' },
          {
            id: 'healer',
            label: 'FOR MAREN',
            disabled: !party.healer,
            note: party.healer ? '' : 'Joins in Chapter 2'
          },
          {
            id: 'knight',
            label: 'FOR DAME TAMSIN',
            disabled: !party.knight,
            note: party.knight ? '' : 'Joins in Chapter 4'
          },
          back()
        ]
      };
    const owner = who,
      owned = state.gear[owner][part];
    if (pick) {
      const tier = Number(String(pick).replace('tier-', '')),
        price = partPrice(owner, tier, part);
      return {
        title:
          'BUY ' +
          TIERS[tier].name +
          ' ' +
          info.name +
          (owner === 'you' ? '' : ' FOR ' + WHO[owner].name) +
          '?',
        rows: [
          {
            id: 'buy',
            label: 'BUY · ' + coins(price),
            detail: info.sign + info.values[tier] + '% ' + info.does,
            disabled: tier <= owned || state.coins < price
          },
          back()
        ]
      };
    }
    return {
      title: info.plural + (owner === 'you' ? '' : ' \xB7 ' + WHO[owner].name),
      rows: [
        ...TIERS.map((t, i) => ({
          id: 'tier-' + i,
          label: t.name + ' ' + info.name,
          detail: info.sign + info.values[i] + '% ' + info.does,
          note: i <= owned ? (i === owned ? 'RIDING' : 'OWNED') : coins(partPrice(owner, i, part)),
          disabled: i <= owned || state.coins < partPrice(owner, i, part)
        })),
        ...(owned === TOP_TIER ? [masterworkRow(state, owner, part)] : []),
        back()
      ]
    };
  }
  if (section === 'items') {
    if (!part)
      return {
        title: 'ITEMS',
        rows: [
          ...ITEMS.map(i => ({
            id: i.id,
            label: i.name,
            detail: i.does,
            note: coins(i.price) + (state.items[i.id] ? ' \xB7 HAVE ' + state.items[i.id] : ''),
            disabled: state.coins < i.price
          })),
          back()
        ]
      };
    const item = itemById(part),
      max = affordable(state, part);
    return {
      title: item.name + ' \xB7 ' + coins(item.price) + ' EACH',
      rows: [
        ...[1, 5, 10].map(n => ({
          id: 'buy-' + n,
          label: 'BUY ' + n,
          note: coins(item.price * n),
          disabled: max < n
        })),
        {
          id: 'buy-max',
          label: 'BUY MAX',
          note: max > 0 ? max + ' \xB7 ' + coins(item.price * max) : '',
          disabled: max < 1
        },
        back()
      ]
    };
  }
  return marketMenu(state, [], party);
}

function masterworkRow(state, who, part) {
  const rank = masterworkRank(state, who, part),
    info = PARTS[part];
  if (rank >= MASTERWORK.ranks)
    return {
      id: 'masterwork',
      label: 'MASTERWORKED +' + rank,
      detail: info.sign + (info.values[TOP_TIER] + masterworkBonus(state, who, part)) + '% ' + info.does,
      disabled: true
    };
  const cost = masterworkCost(who, rank + 1),
    next = info.values[TOP_TIER] + masterworkBonus(state, who, part, rank + 1);
  return {
    id: 'masterwork',
    label: 'MASTERWORK +' + rank + ' → +' + (rank + 1),
    detail: info.sign + next + '% ' + info.does + ((rank + 1) % 4 === 0 ? ' · MILESTONE' : ''),
    note: cost + ' SHARDS',
    disabled: (Math.floor(Number(state.shards)) || 0) < cost
  };
}

// The bag: what you carry, and what can be used right now. `context` says where you are:
// { battle: 'enemy' | 'boss' | 'summit' | null, adventure, whetted, hpFull, staminaFull,
//   down: number of fallen companions }.
export function usable(id, context = {}) {
  const item = itemById(id);
  if (!item) return 'Unknown item.';
  switch (item.kind) {
    case 'heal':
      return context.hpFull ? 'HP is full.' : '';
    case 'stamina':
      return context.staminaFull ? 'Stamina is full.' : '';
    case 'revive':
      return context.down > 0 ? '' : 'No one has fallen.';
    case 'auto-revive':
      return 'Works by itself if you fall.';
    case 'elixir':
      return '';
    case 'whetstone':
      return !context.battle ? 'Only in a fight.' : context.whetted ? 'Already sharpened.' : '';
    case 'smoke':
      return context.battle === 'enemy' ? '' : 'Only in a random fight.';
    case 'repel':
      return context.battle ? 'Not in a fight.' : '';
    case 'tent':
      return context.battle ? 'Not in a fight.' : context.adventure ? '' : 'Only on the story road.';
  }
  return '';
}

export function bagMenu(state, path, context = {}) {
  marketFor(state);
  const [id] = path;
  const held = ITEMS.filter(i => state.items[i.id] > 0);
  if (!id)
    return {
      title: 'BAG \xB7 ' + coins(state.coins),
      rows: [
        ...held.map(i => ({
          id: i.id,
          label: i.name + ' \xD7' + state.items[i.id],
          detail: i.does,
          note: usable(i.id, context),
          disabled: !!usable(i.id, context)
        })),
        ...(held.length
          ? []
          : [{ id: 'empty', label: 'NOTHING YET', detail: 'Buy items at the market.', disabled: true }]),
        back(true)
      ]
    };
  const item = itemById(id);
  return {
    title: item.name + ' \xD7' + (state.items[id] || 0),
    rows: [{ id: 'use', label: 'USE', detail: item.does, disabled: !!usable(id, context) }, back()]
  };
}
