import assert from 'node:assert/strict';
import {newCareer,restoredCareer} from './dist/career.mjs';
import {startLake,lakeAt} from './dist/lakefront.mjs';
import {asokoroArc,asokoroContacts,asokoroEndings,asokoroWork,asokoroStops} from './dist/asokoroData.mjs';
import {asokoroOpen,asokoroInbox,asokoroOffer,asokoroTarget,asokoroAt,startAsokoro,abandonAsokoro,tickAsokoro,noteAsokoroImpact} from './dist/asokoro.mjs';
import {places,doorFor,roadway,routeBetween,driveStep} from './dist/cityMap.mjs';
import {WALK_SPEED} from './dist/gait.mjs';

const missions=[...asokoroArc,asokoroWork];
assert.equal(new Set(missions.map(x=>x.id)).size,4);
for(const [i,m] of asokoroArc.entries())assert.equal(m.next,asokoroArc[i+1]?.id??null);
for(const m of missions){
 assert(m.pay>0&&m.energy>0);
 const consumed=new Set();
 function visit(id,path=[]){
   const st=m.steps[id];assert(st&&st.line&&st.objective&&asokoroContacts[st.contact]?.site in places);
   assert(!path.includes(id),'no cyclic progression');
   if(consumed.has(id))return;consumed.add(id);
   assert.equal(new Set(st.choices.map(x=>x.id)).size,st.choices.length);
   assert(st.choices.some(x=>!x.feedback),'not a dead end');
   for(const x of st.choices){
     assert(x.id&&x.label);
     if(x.next)visit(x.next,[...path,id]);
     else if(x.ending)assert(asokoroEndings[x.id]?.text&&x.flag);
     else if(!x.feedback)assert.equal(x.next,null);
   }
 }
 for(const from of m.from?[m.from]:['kemi','hannah'])visit(from);
 assert.equal(consumed.size,Object.keys(m.steps).length);
}
for(const a of asokoroStops){
 assert(roadway(a.x,a.z));assert(!roadway(doorFor(a).x,doorFor(a).z));
 for(const b of [...asokoroStops,places.lakeoffice,places.secretariat]){
   const route=routeBetween(a,b);assert(Number.isFinite(route.distance)&&route.distance>=0);
   assert(route.points.every(p=>roadway(p.x,p.z)));
 }
}
function drive(a,b){
 const path=routeBetween(a,b).points.slice(1),car={x:a.x,z:a.z,yaw:Math.atan2(path[0].x-a.x,a.z-path[0].z),vel:0};
 let time=0;
 for(const q of path)for(let i=0;;i++){
   const dx=q.x-car.x,dz=q.z-car.z,dist=Math.hypot(dx,dz);if(dist<=1.55)break;
   assert(i<6500,'drive reached waypoint');
   const yaw=Math.atan2(dx,-dz),error=Math.atan2(Math.sin(yaw-car.yaw),Math.cos(yaw-car.yaw));
   const v=Math.min(20,Math.max(1.3,Math.sqrt(dist*5.4)),Math.max(1.05,17-17*Math.abs(error)));
   assert.equal(driveStep(car,{up:car.vel<v,turn:Math.abs(error)>.023?Math.sign(error):0,space:car.vel>v+1},.016),0);
   time+=.016;assert(roadway(car.x,car.z));
 }
 return time;
}
const leg=drive(places['records-room'],places['hearing-house'])+32/WALK_SPEED;
assert(leg>20&&leg<65,'route leaves time for parking and traffic');
function lakeEnding(ending){
 const c=newCareer({},ending==='meeting'?'amina':'tunde');
 assert(!asokoroOpen(c));assert(!startAsokoro(c).ok);
 for(const stops of [['lakeboard','lakestores','lakeoffice'],['lakestores','lakegate','lakeboard'],['lakeboard','lakeoffice','lakeboard']]){
   assert(startLake(c).ok);
   for(const [i,site] of stops.entries()){const r=lakeAt(c,site,i===2&&site==='lakeboard'&&stops[0]==='lakeboard'?ending:'continue',0);assert(r.ok);}
 }
 const old=JSON.parse(JSON.stringify(c));delete old.asokoro;
 const restored=restoredCareer(old);
 assert.deepEqual(restored.lakefront,c.lakefront);assert.equal(restored.asokoro.next,asokoroArc[0].id);
 return restored;
}
for(const [original,site,source] of [['meeting','estate-desk','hannah'],['public','press-annex','kemi']]){
 for(const ending of ['publish','review']){
  let c=lakeEnding(original);
  assert.equal(asokoroInbox(c).sender,source);
  assert(!startAsokoro(c,true).ok);
  assert.equal(startAsokoro(c).target,site);assert(!startAsokoro(c).ok);
  assert(!asokoroAt(c,'hearing-house','continue',0).ok);
  assert.equal(asokoroAt(c,site,'continue',0).target,'records-room');
  c=restoredCareer(JSON.parse(JSON.stringify(c)));
  assert.equal(asokoroTarget(c.asokoro),'records-room');
  const initial=c.cash;
  assert(asokoroAt(c,'records-room','continue',0).finished);
  assert.equal(c.cash,initial+4300);
  assert.equal(startAsokoro(c).target,'records-room');
  assert.equal(c.asokoro.run.deadline,null);
  assert(!asokoroAt(c,'records-room','continue',0,4).ok);
  assert.equal(asokoroAt(c,'records-room','continue',0).target,'hearing-house');
  assert(tickAsokoro(c,105));assert.equal(c.cash,initial+4300);
  assert.equal(startAsokoro(c).target,'records-room');
  asokoroAt(c,'records-room','continue',110);
  assert(noteAsokoroImpact(c,30).ok);
  assert(!noteAsokoroImpact(c,30).ok);
  assert.equal(c.cash,initial+4300);
  startAsokoro(c);asokoroAt(c,'records-room','continue',200);
  c=restoredCareer(JSON.parse(JSON.stringify(c)));
  assert.equal(c.asokoro.run.deadline,305);
  assert.equal(c.asokoro.run.condition,100);
  assert(asokoroAt(c,'hearing-house','continue',200+leg).finished);
  assert(!asokoroAt(c,'hearing-house','continue',300).ok);
  startAsokoro(c);assert(asokoroAt(c,'hearing-house','21',300).stay);
  assert.equal(c.asokoro.run.step,'read');
  assert(asokoroAt(c,'hearing-house','12',300).ok);
  assert(asokoroAt(c,'hearing-house',ending,300).finished);
  assert.equal(c.cash,initial+18600);
  assert.equal(asokoroInbox(c).text,asokoroEndings[ending].text);
  assert(c.lakefront.unlocked_districts.includes('asokoro'));
  assert(c.lakefront.story_flags.includes('asokoro-'+(ending==='publish'?'public-summary':'committee-review')));
  assert.equal(asokoroOffer(c),asokoroWork);
  startAsokoro(c);assert(abandonAsokoro(c));assert.equal(startAsokoro(c).target,'records-room');
  asokoroAt(c,'records-room','continue',300);
  assert(asokoroAt(c,'hearing-house','continue',300+leg).finished);
  assert.equal(c.asokoro.runs,1);assert.equal(asokoroOffer(c),null);assert(!startAsokoro(c).ok);
  c.day++;assert.equal(asokoroOffer(c),asokoroWork);
 }
}
console.log('Asokoro: two legacy callbacks, both finales, linked scenes, timed drive ('+leg.toFixed(1)+'s / 105s), condition, retries, saved checkpoints and daily payouts passed.');
