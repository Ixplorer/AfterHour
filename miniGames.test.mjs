import assert from 'node:assert/strict';
import { newCareer, careerAction, preflightAction, siteActivity, availableTaskSites } from './dist/career.mjs';
import { discoverJobs } from './dist/hustles.mjs';
import { miniGameSpec, activityMiniGameSpec, storyMiniGameSpec, renderMiniGame } from './dist/miniGames.mjs';

function makeDomNode(tag) {
  const listeners = {};
  const classes = new Set();
  const children = [];
  return {
    tag,
    type: '',
    min: '',
    max: '',
    value: '',
    textContent: '',
    className: '',
    style: {},
    classList: {
      add: c => classes.add(c),
      remove: c => classes.delete(c),
      toggle: (c, force) => (force === undefined ? (classes.has(c) ? classes.delete(c) : classes.add(c)) : force ? classes.add(c) : classes.delete(c)),
      contains: c => classes.has(c),
    },
    set onclick(fn) { listeners.click = fn; },
    get onclick() { return listeners.click; },
    set oninput(fn) { listeners.input = fn; },
    get oninput() { return listeners.input; },
    click() { listeners.click?.(); },
    input(val) { this.value = String(val); listeners.input?.(); },
    append(...els) { children.push(...els); },
    get children() { return children; },
    findAll(pred) {
      const out = [];
      if (pred(this)) out.push(this);
      for (const ch of children) if (ch?.findAll) out.push(...ch.findAll(pred));
      return out;
    },
  };
}

globalThis.document = { createElement: tag => makeDomNode(tag) };

// 1. Bench multimeter mini-game
const benchSpec = miniGameSpec('phone', 0, 1);
assert.equal(benchSpec.kind, 'bench');
let solved = 0;
let host = makeDomNode('div');
assert.equal(renderMiniGame(host, benchSpec, { onSolve: () => solved++ }), true);
const benchBtns = host.findAll(n => n.tag === 'button');
benchBtns[1].click(); // short rail doesn't solve
assert.equal(solved, 0);
benchBtns[1].click(); // toggle off
benchBtns[0].click(); // 5.0 V bench rail locks target
assert.equal(solved, 1);

// 2. Suya order tray mini-game
const traySpec = miniGameSpec('kitchen', 0, 1);
assert.equal(traySpec.kind, 'tray');
solved = 0;
host = makeDomNode('div');
renderMiniGame(host, traySpec, { onSolve: () => solved++ });
const trayBtns = host.findAll(n => n.tag === 'button');
const verifyBtn = trayBtns.pop();
// Wrong selection with onions fails
trayBtns[0].click(); trayBtns[2].click(); verifyBtn.click();
assert.equal(solved, 0);
// Fix selection: remove onions, add spice & foil
trayBtns[2].click(); trayBtns[1].click(); trayBtns[4].click(); verifyBtn.click();
assert.equal(solved, 1);

// 3. Stock / clinic anomaly inspection
for (const [id, seed] of [['stock', 2], ['clinic', 3]]) {
  const spec = miniGameSpec(id, 0, seed);
  assert.equal(spec.kind, 'inspect');
  solved = 0;
  host = makeDomNode('div');
  renderMiniGame(host, spec, { onSolve: () => solved++ });
  const btns = host.findAll(n => n.tag === 'button');
  const wrong = spec.items.findIndex(x => !x.fault);
  const right = spec.items.findIndex(x => x.fault);
  btns[wrong].click();
  assert.equal(solved, 0);
  btns[right].click();
  assert.equal(solved, 1);
}

// 4. Sound check / audio faders
const faderSpec = miniGameSpec('events', 1, 1);
assert.equal(faderSpec.kind, 'faders');
solved = 0;
host = makeDomNode('div');
renderMiniGame(host, faderSpec, { onSolve: () => solved++ });
const sliders = host.findAll(n => n.tag === 'input');
sliders[0].input(75);
assert.equal(solved, 0);
sliders[1].input(75);
assert.equal(solved, 1);

// 5. Expanded hustle & building activity mini-games (fuel gauge, print layout, office audit, tailor hem, fix_car)
const gaugeSpec = activityMiniGameSpec('fuel', 'fuel', 1);
assert.equal(gaugeSpec.kind, 'gauge');
solved = 0;
host = makeDomNode('div');
renderMiniGame(host, gaugeSpec, { onSolve: () => solved++ });
const [pumpBtn, stopBtn] = host.findAll(n => n.tag === 'button');
for (let i = 0; i < 4; i++) pumpBtn.click(); // 15 + 60 = 75% (inside 72-94%)
stopBtn.click();
assert.equal(solved, 1);

const auditSpec = activityMiniGameSpec('secretariat', 'work:civil', 2);
assert.equal(auditSpec.kind, 'inspect');
solved = 0;
host = makeDomNode('div');
renderMiniGame(host, auditSpec, { onSolve: () => solved++ });
host.findAll(n => n.tag === 'button')[auditSpec.items.findIndex(x => x.fault)].click();
assert.equal(solved, 1);

const tailorSpec = miniGameSpec('tailor', 1, 1);
assert.equal(tailorSpec.kind, 'faders');
solved = 0;
host = makeDomNode('div');
renderMiniGame(host, tailorSpec, { onSolve: () => solved++ });
const hemSliders = host.findAll(n => n.tag === 'input');
hemSliders[0].input(30);
hemSliders[1].input(30);
assert.equal(solved, 1);

// 6. Task signs discovery & clearing after completion
const c = newCareer({}, 'amina');
const sites = availableTaskSites(c);
assert(sites.has('plaza') && sites.has('repair') && sites.has('tailor') && sites.has('dispatch'));
assert.equal(siteActivity(c, 'plaza').kind, 'task');
careerAction(c, 'plaza', 'loading_shift', 0);
discoverJobs(c, 'plaza');
assert.equal(careerAction(c, 'plaza', 'startjob:stock', 0).id, 'jobstart');
for (let step = 0; step < 3; step++) careerAction(c, 'plaza', 'jobanswer:' + [1, 0, 2][step], 10);
assert.equal(siteActivity(c, 'plaza'), null, 'completed daily tasks clear the plaza task sign');

// 7. Bonus action pays once per job step and blocks farming
const c2 = newCareer({}, 'amina');
const cash = c2.cash;
discoverJobs(c2, 'repair');
assert.equal(careerAction(c2, 'repair', 'startjob:phone', 0).id, 'jobstart');
assert.equal(careerAction(c2, 'repair', 'jobbonus', 1).id, 'jobbonus');
assert.equal(c2.cash, cash + 450);
assert.equal(careerAction(c2, 'repair', 'jobbonus', 2).id, 'blocked');
assert.equal(c2.cash, cash + 450);

// 8. Fuel gauge timer cleans up on cancel and displays target band
let failTicks = 0;
let gaugeCleanup = null;
host = makeDomNode('div');
renderMiniGame(host, gaugeSpec, {
  sfx: { playSfx: k => { if (k === 'fail') failTicks++; } },
  onCleanup: fn => { gaugeCleanup = fn; },
});
const targetBand = host.findAll(n => n.className === 'minigame-target');
assert.equal(targetBand.length, 1);
assert.equal(targetBand[0].style.left, '72%');
const [gPump] = host.findAll(n => n.tag === 'button');
gPump.click(); // starts interval
assert.equal(typeof gaugeCleanup, 'function');
gaugeCleanup();
assert.equal(failTicks, 0);

// 9. Preflight catches unaffordable/exhausted actions before mini-games, and exhausted hustles drop task badges
const broke = newCareer({}, 'amina');
broke.cash = 100;
broke.fuel = 40;
assert.equal(preflightAction(broke, 'fuel', 'fuel').id, 'cash');
broke.energy = 10;
assert.equal(siteActivity(broke, 'plaza'), null);

// 10. Story Mode Part 1 interactive mini-games
const lugSpec = storyMiniGameSpec('luggage', 1);
assert.equal(lugSpec.kind, 'inspect');
assert.equal(lugSpec.items.filter(x => x.fault).length, 1);
assert(lugSpec.items.every(x => !x.label.includes('NYSC')), 'luggage check avoids obvious giveaway label');
solved = 0;
host = makeDomNode('div');
renderMiniGame(host, lugSpec, { onSolve: () => solved++ });
const lugMeter = host.findAll(n => n.className === 'minigame-meter')[0];
assert.equal(lugMeter.textContent, 'Select the luggage that matches your claim stub.');
const lugBtns = host.findAll(n => n.tag === 'button');
lugBtns[lugSpec.items.findIndex(x => !x.fault)].click();
assert.equal(lugMeter.textContent, 'Wrong luggage. Check the tag number, colour and lock again.');
lugBtns[lugSpec.items.findIndex(x => x.fault)].click();
assert.equal(solved, 1);
assert.equal(lugMeter.textContent, 'Luggage verified successfully.');
assert.equal(storyMiniGameSpec('pickup', 1).kind, 'tray');
assert.equal(storyMiniGameSpec('stall', 1).kind, 'faders');

console.log('Interactive mini-games (bench, tray, inspect, faders, fuel gauge), task signs, cleanup, preflight, and story specs passed.');
