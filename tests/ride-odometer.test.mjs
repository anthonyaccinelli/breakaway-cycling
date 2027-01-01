import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import ts from 'typescript';
const main = await readFile(new URL('../src/main.ts', import.meta.url), 'utf8');
const transpile = s => ts.transpile(s, { target: ts.ScriptTarget.ES2022 });
function fn(name) {
  const start = main.indexOf('function ' + name + '(');
  assert(start >= 0, name);
  let depth = 0,
    i = main.indexOf('{', start);
  for (; ; i++) {
    if (main[i] === '{') depth++;
    else if (main[i] === '}' && --depth === 0) return main.slice(start, i + 1);
  }
}
const code = transpile(
  [
    fn('advanceRide'),
    fn('setCycleQuestHold'),
    fn('questRouteEnd'),
    fn('questAtRouteEnd'),
    fn('questParked'),
    fn('questParkedRoadGrade'),
    fn('sessionDistanceMeters'),
    fn('checkpointOdometer'),
    fn('sampleOdometer')
  ].join('\n')
);

// A flat-out simple trainer: constant 8 m/s, and a route that climbs at 6%.
function harness() {
  const roads = [];
  const c = {
    Math,
    Number,
    performance: { now: () => 0 },
    running: true,
    connected: true,
    controlGranted: true,
    realTelemetry: true,
    points: [
      { distance: 0, elevation: 0, grade: 6 },
      { distance: 50000, elevation: 3000, grade: 6 }
    ],
    procedural: false,
    endless: true,
    routeLimit: 0,
    distance: 1000,
    speed: 8,
    power: 250,
    cadence: 90,
    last: 0,
    activeRideMs: 0,
    energyKcal: 0,
    avgPowerEnergy: 0,
    avgPowerDuration: 0,
    rideOdometer: 0,
    rideSessionStartDistance: 1000,
    cycleQuestHold: false,
    questHoldFlat: false,
    questBossActive: false,
    finished: 0,
    trainerGrade: 4,
    lastTarget: 0,
    gear: 6,
    trainerMode: 'sim',
    lastGearUpdate: 0,
    lastChartUpdate: 0,
    GROSS_EFFICIENCY: 0.24,
    workoutRuntime: undefined,
    rideExperience: 'cyclequest',
    questBandBoost: 1,
    questStoryChapter: 1,
    questFinalSummitResolved: false,
    telemetryAt: 0,
    TELEMETRY_STALE_MS: 6000,
    weightKg: () => 40,
    num: id => (id === 'difficulty' ? 100 : 1),
    at: d => ({ grade: 6, elevation: d * 0.06 }),
    ensureTerrain() {},
    svg() {},
    checkStationaryRide() {},
    finishRide: () => c.finished++,
    status() {},
    updateSimResistance: async () => {},
    setVirtualGearResistance: async () => {},
    setFixedErgPower: async () => {},
    recordRideSample() {},
    update() {},
    questHighestSummit: () => null,
    simRequestedGrade: () => 6,
    advanceRoadSpeed: (v, w, dt, road) => {
      roads.push(road.gradePercent);
      return v;
    }
  };
  vm.createContext(c);
  vm.runInContext(code, c);
  return { c, roads };
}
const ride = (c, seconds) => {
  for (let i = 0; i < seconds; i++) {
    c.clock = (c.clock || 0) + 1000;
    vm.runInContext('advanceRide(clock)', c);
  }
};

test('outside battles the odometer follows the route exactly', () => {
  const { c } = harness();
  ride(c, 10);
  assert.equal(Math.round(c.distance), 1080);
  assert.equal(Math.round(c.rideOdometer), 80);
  assert.equal(Math.round(vm.runInContext('sessionDistanceMeters()', c)), 80);
});
test('during a Pedalborn battle the rider stops on the route at a locked grade; the odometer counts', () => {
  const { c, roads } = harness();
  ride(c, 5);
  vm.runInContext('setCycleQuestHold(true)', c);
  roads.length = 0;
  ride(c, 30);
  assert.equal(Math.round(c.distance), 1040, 'the route holds during the battle');
  assert.equal(Math.round(c.rideOdometer), 40 + 240, 'pedaling during the fight still counts');
  assert(roads.length > 0 && roads.every(g => g === 6), 'the grade stays locked where the fight began');
  vm.runInContext('setCycleQuestHold(false)', c);
  ride(c, 5);
  assert.equal(Math.round(c.distance), 1080);
  assert.equal(Math.round(c.rideOdometer), 320);
});
test('a summit boss is ridden flat while the rider is stopped on the route', () => {
  const { c, roads } = harness();
  vm.runInContext('setCycleQuestHold(true, true)', c);
  ride(c, 10);
  assert.equal(Math.round(c.distance), 1000);
  assert(roads.length > 0 && roads.every(g => g === 0), 'flat');
  vm.runInContext('setCycleQuestHold(false, true)', c);
  assert.equal(c.questHoldFlat, false, 'flat ends with the hold');
});
test('a fight at the end of the route parks the rider on a flat finish and the ride waits for it', () => {
  const { c, roads } = harness();
  c.endless = false;
  c.questStoryChapter = 0; // Freeroam: the route end normally finishes the ride
  c.points = [
    { distance: 0, elevation: 0, grade: 6 },
    { distance: 1100, elevation: 66, grade: 6 }
  ];
  c.distance = 1100;
  vm.runInContext('setCycleQuestHold(true)', c);
  ride(c, 30);
  assert.equal(Math.round(c.distance), 1100, 'no road past the finish');
  assert.equal(c.finished, 0, 'the ride does not end mid-fight');
  assert.equal(Math.round(c.rideOdometer), 240, 'pedaling at the finish still counts');
  assert.equal(roads.at(-1), 0, 'parked on a flat finish straight');
  vm.runInContext('setCycleQuestHold(false)', c);
  ride(c, 1);
  assert(c.finished >= 1, 'the ride finishes once the fight is over');
});
test('a trainer that goes quiet without disconnecting stops the ride from rolling on its last watts', () => {
  const { c } = harness();
  Object.assign(c, { power: 250, cadence: 90, telemetryAt: 1, avgPowerEnergy: 0, avgPowerDuration: 0 });
  ride(c, 5);
  assert.equal(c.power, 250, 'a short gap in the signal changes nothing');
  ride(c, 3);
  assert.equal(c.power, 0);
  assert.equal(c.cadence, 0);
});
test('ride files and saved rides use the odometer; old samples and checkpoints still work', () => {
  const { c } = harness();
  c.rideSessionStartDistance = 500;
  assert.equal(vm.runInContext('sampleOdometer({distance:900,odometer:1234})', c), 1234);
  assert.equal(vm.runInContext('sampleOdometer({distance:900})', c), 400);
  assert.equal(
    vm.runInContext('checkpointOdometer({distance:900,rideOdometer:2000,rideSamples:[]})', c),
    2000
  );
  assert.equal(
    vm.runInContext('checkpointOdometer({distance:900,rideSessionStartDistance:100,rideSamples:[]})', c),
    800
  );
  assert(main.includes('rideSamples.push({seconds,distance:cm(distance),odometer:cm(rideOdometer),'));
});
