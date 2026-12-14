import assert from 'node:assert/strict';
import {newCareer, restoredCareer} from './dist/career.mjs';
import {startLake, lakeAt} from './dist/lakefront.mjs';
import {startAsokoro, asokoroAt} from './dist/asokoro.mjs';
import {lugbeArc, lugbeContacts, lugbeEndings, lugbeWork, lugbeStops} from './dist/lugbeData.mjs';
import {lugbeOpen, lugbeInbox, lugbeOffer, lugbeTarget, lugbeAt, startLugbe, abandonLugbe, tickLugbe, noteLugbeImpact} from './dist/lugbe.mjs';
import {places, doorFor, roadway, routeBetween, driveStep} from './dist/cityMap.mjs';
import {WALK_SPEED} from './dist/gait.mjs';

const missions = [...lugbeArc, lugbeWork];
assert.equal(new Set(missions.map(x => x.id)).size, 4);
for (const [i, m] of lugbeArc.entries()) assert.equal(m.next, lugbeArc[i + 1]?.id ?? null);

for (const m of missions) {
  assert(m.pay > 0 && m.energy > 0);
  const consumed = new Set();
  function visit(id, path = []) {
    const st = m.steps[id];
    assert(st && st.line && st.objective && lugbeContacts[st.contact]?.site in places);
    assert(!path.includes(id), 'no cyclic progression');
    if (consumed.has(id)) return;
    consumed.add(id);
    assert.equal(new Set(st.choices.map(x => x.id)).size, st.choices.length);
    assert(st.choices.some(x => !x.feedback), 'not a dead end');
    for (const x of st.choices) {
      assert(x.id && x.label);
      if (x.next) visit(x.next, [...path, id]);
      else if (x.ending) assert(lugbeEndings[x.id]?.text && x.flag);
      else if (!x.feedback) assert.equal(x.next, null);
    }
  }
  for (const from of m.from ? [m.from] : ['sadiq', 'tobi']) visit(from);
  assert.equal(consumed.size, Object.keys(m.steps).length);
}

for (const a of lugbeStops) {
  assert(a.lugbe && a.landmark);
  assert(roadway(a.x, a.z), a.id + ' must be on roadway');
  assert(!roadway(doorFor(a).x, doorFor(a).z), a.id + ' door must be off road');
  for (const b of [...lugbeStops, places.home, places.clinic, places['hearing-house']]) {
    const route = routeBetween(a, b);
    assert(Number.isFinite(route.distance) && route.distance >= 0);
    assert(route.points.every(p => roadway(p.x, p.z)));
  }
}

function drive(a, b) {
  const path = routeBetween(a, b).points.slice(1);
  const car = {x: a.x, z: a.z, yaw: Math.atan2(path[0].x - a.x, a.z - path[0].z), vel: 0};
  let time = 0;
  for (const q of path) {
    for (let i = 0; ; i++) {
      const dx = q.x - car.x;
      const dz = q.z - car.z;
      const dist = Math.hypot(dx, dz);
      if (dist <= 1.55) break;
      assert(i < 6500, 'drive reached waypoint');
      const yaw = Math.atan2(dx, -dz);
      const error = Math.atan2(Math.sin(yaw - car.yaw), Math.cos(yaw - car.yaw));
      const v = Math.min(22, Math.max(1.3, Math.sqrt(dist * 5.6)), Math.max(1.05, 17 - 17 * Math.abs(error)));
      assert.equal(driveStep(car, {up: car.vel < v, turn: Math.abs(error) > 0.023 ? Math.sign(error) : 0, space: car.vel > v + 1}, 0.016), 0);
      time += 0.016;
      assert(roadway(car.x, car.z));
    }
  }
  return time;
}

const leg = drive(places['lugbe-depot'], places['lugbe-park']) + 32 / WALK_SPEED;
assert(leg > 15 && leg < 65, 'Airport Expressway run leaves plenty of time margin');

function finishAsokoro(asokoroEnding) {
  const c = newCareer({}, asokoroEnding === 'publish' ? 'amina' : 'tunde');
  assert(!lugbeOpen(c));
  assert(!startLugbe(c).ok);
  for (const stops of [
    ['lakeboard', 'lakestores', 'lakeoffice'],
    ['lakestores', 'lakegate', 'lakeboard'],
    ['lakeboard', 'lakeoffice', 'lakeboard'],
  ]) {
    assert(startLake(c).ok);
    for (const [i, site] of stops.entries()) {
      assert(lakeAt(c, site, i === 2 && site === 'lakeboard' && stops[0] === 'lakeboard' ? 'public' : 'continue', 0).ok);
    }
  }
  startAsokoro(c);
  asokoroAt(c, 'press-annex', 'continue', 0);
  asokoroAt(c, 'records-room', 'continue', 0);
  startAsokoro(c);
  asokoroAt(c, 'records-room', 'continue', 0);
  asokoroAt(c, 'hearing-house', 'continue', 0);
  startAsokoro(c);
  asokoroAt(c, 'hearing-house', '12', 0);
  asokoroAt(c, 'hearing-house', asokoroEnding, 0);

  const legacy = JSON.parse(JSON.stringify(c));
  delete legacy.lugbe;
  const restored = restoredCareer(legacy);
  assert.equal(restored.asokoro.ending, asokoroEnding);
  assert.equal(restored.lugbe.next, lugbeArc[0].id);
  return restored;
}

for (const [asokoroEnding, site, source] of [
  ['publish', 'lugbe-hub', 'sadiq'],
  ['review', 'lugbe-estate', 'tobi'],
]) {
  for (const ending of ['shared', 'shuttle']) {
    let c = finishAsokoro(asokoroEnding);
    assert(lugbeOpen(c));
    assert.equal(lugbeInbox(c).sender, source);
    assert(!startLugbe(c, true).ok);
    assert.equal(startLugbe(c).target, site);
    assert(!lugbeAt(c, 'lugbe-depot', 'continue', 0).ok);
    assert.equal(lugbeAt(c, site, 'continue', 0).target, 'lugbe-park');
    c = restoredCareer(JSON.parse(JSON.stringify(c)));
    assert.equal(lugbeTarget(c.lugbe), 'lugbe-park');

    const initial = c.cash;
    assert(lugbeAt(c, 'lugbe-park', 'continue', 0).finished);
    assert.equal(c.cash, initial + 4800);
    assert.equal(startLugbe(c).target, 'lugbe-depot');
    assert.equal(c.lugbe.run.deadline, null);
    assert(!lugbeAt(c, 'lugbe-depot', 'continue', 0, 4).ok);
    assert.equal(lugbeAt(c, 'lugbe-depot', 'continue', 0).target, 'lugbe-park');
    assert(tickLugbe(c, 105));
    assert.equal(c.cash, initial + 4800);

    assert.equal(startLugbe(c).target, 'lugbe-depot');
    lugbeAt(c, 'lugbe-depot', 'continue', 110);
    assert(noteLugbeImpact(c, 30).ok);
    assert(!noteLugbeImpact(c, 30).ok);
    assert.equal(c.cash, initial + 4800);

    startLugbe(c);
    lugbeAt(c, 'lugbe-depot', 'continue', 200);
    c = restoredCareer(JSON.parse(JSON.stringify(c)));
    assert.equal(c.lugbe.run.deadline, 305);
    assert.equal(c.lugbe.run.condition, 100);
    assert(lugbeAt(c, 'lugbe-park', 'continue', 200 + leg).finished);
    assert(!lugbeAt(c, 'lugbe-park', 'continue', 300).ok);

    startLugbe(c);
    assert(lugbeAt(c, 'lugbe-hub', '1830', 300).stay);
    assert.equal(c.lugbe.run.step, 'audit');
    assert(lugbeAt(c, 'lugbe-hub', '1930', 300).ok);
    assert(lugbeAt(c, 'lugbe-estate', ending, 300).finished);
    assert.equal(c.cash, initial + 20400);
    assert.equal(lugbeInbox(c).text, lugbeEndings[ending].text);
    assert(c.lakefront.unlocked_districts.includes('lugbe'));
    assert(c.lakefront.story_flags.includes(ending === 'shared' ? 'lugbe-shared-roster' : 'lugbe-night-shuttle'));

    assert.equal(lugbeOffer(c), lugbeWork);
    startLugbe(c);
    assert(abandonLugbe(c));
    assert.equal(startLugbe(c).target, 'lugbe-depot');
    lugbeAt(c, 'lugbe-depot', 'continue', 300);
    assert(lugbeAt(c, 'lugbe-hub', 'continue', 300 + leg).finished);
    assert.equal(c.lugbe.runs, 1);
    assert.equal(lugbeOffer(c), null);
    assert(!startLugbe(c).ok);
    c.day++;
    assert.equal(lugbeOffer(c), lugbeWork);
  }
}

console.log('Lugbe / Airport Road: two Asokoro callbacks, both finales, connected expressway loop, timed drive (' + leg.toFixed(1) + 's / 105s), board condition, retries, saves and daily payouts passed.');
