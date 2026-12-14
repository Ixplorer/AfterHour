import assert from 'node:assert/strict';
import {newCareer,restoredCareer,careerAction} from './dist/career.mjs';
import {lakeArc,contacts,lakeFollowup,lakeStops} from './dist/lakefrontData.mjs';
import {startLake,lakeAt,lakeStep,lakeTarget,lakeInbox,noteLakeImpact,abandonLake,tickLake} from './dist/lakefront.mjs';
import {places,roadway,routeBetween,driveStep,doorFor} from './dist/cityMap.mjs';
import {WALK_SPEED} from './dist/gait.mjs';
const known=new Set(lakeArc.map(x=>x.id));
assert.equal(known.size,3);
for(const [i,m] of lakeArc.entries()){
 assert.equal(m.next,lakeArc[i+1]?.id??null);
 assert.ok(contacts[m.sender]&&Number.isSafeInteger(m.pay)&&m.pay>0&&m.energy>0&&m.steps.length>1);
 assert.equal(new Set(m.flags).size,m.flags.length);
 for(const s of m.steps){
   assert.ok(s.objective&&s.line&&s.choices.every(c=>c.id&&c.label));
   assert.equal(new Set(s.choices.map(c=>c.id)).size,s.choices.length);
   const p=places[contacts[s.contact].site];assert(p.lake);
   assert(roadway(p.x,p.z));assert(!roadway(doorFor(p).x,doorFor(p).z));
   assert(routeBetween(places.home,p).distance>0&&routeBetween(p,places.wholesale).distance>0);
   for(const c of s.choices)if(c.standing){
     assert.ok(lakeFollowup[c.id]?.text&&contacts[lakeFollowup[c.id].sender]&&c.flag);
     assert.ok(Object.keys(c.standing).every(k=>['cooperative','taskforce','estate'].includes(k)));
   }
 }
}
function drive(a,b){
 const path=routeBetween(a,b).points.slice(1),car={x:a.x,z:a.z,yaw:Math.atan2(path[0].x-a.x,a.z-path[0].z),vel:0};
 let time=0;
 for(const q of path)for(let i=0;;i++){
   const dx=q.x-car.x,dz=q.z-car.z,dist=Math.hypot(dx,dz); if(dist<=1.55)break;
   assert(i<6500,'drive reached waypoint');
   const yaw=Math.atan2(dx,-dz),error=Math.atan2(Math.sin(yaw-car.yaw),Math.cos(yaw-car.yaw));
   const v=Math.min(20,Math.max(1.3,Math.sqrt(dist*5.4)),Math.max(1.05,17-17*Math.abs(error)));
   driveStep(car,{up:car.vel<v,turn:Math.abs(error)>.023?Math.sign(error):0,space:car.vel>v+1},.016);time+=.016;
   assert(roadway(car.x,car.z));
 }
 return time;
}
assert(drive(places.wholesale,places.lakestores)>0);
assert(drive(places.lakeboard,places.print)>0);
let compared={},timed=0;
for(const ending of ['meeting','public']){
 let c=newCareer({},ending==='meeting'?'amina':'tunde'),cash=c.cash,clock=0;
 const legacy=JSON.parse(JSON.stringify(c));delete legacy.lakefront;
 legacy.cash=19234;legacy.permit=true;
 const migrated=restoredCareer(legacy);
 assert.equal(migrated.cash,19234);assert.equal(migrated.permit,true);assert.equal(migrated.lakefront.next,'white-receipt');
 assert.equal(startLake(c,true).ok,false);
 for(const m of lakeArc){
   const offer=startLake(c);assert.equal(offer.target,contacts[m.steps[0].contact].site);
   assert.equal(startLake(c).ok,false);
   assert.equal(lakeAt(c,'print','continue',clock).ok,false);
   let prev=null,pickup=null;
   for(const [i,step] of m.steps.entries()){
     const site=lakeTarget(c.lakefront);assert.equal(site,contacts[step.contact].site);
     if(prev)clock+=drive(places[prev],places[site])+2*16/WALK_SPEED;
     if(step.startsTimer)pickup=clock;
     assert.deepEqual(lakeStep(c.lakefront),step);
     if(step.requiresStill){
       assert.equal(lakeAt(c,site,'continue',clock,5).ok,false);
       for(let j=0;j<3;j++)noteLakeImpact(c,19);
       assert(c.lakefront.heat_level>=25);
     }
     const r=lakeAt(c,site,i===m.steps.length-1&&m.next===null?ending:'continue',clock);
     assert.ok(r.ok);
     if(step.requiresStill)assert.match(r.text,/twice/);
     if(i===m.steps.length-1){
       const paid=c.cash;assert.equal(lakeAt(c,site,ending,clock).ok,false);
       assert.equal(c.cash,paid);
       if(pickup!=null)timed=clock-pickup;
     }
     c=restoredCareer(JSON.parse(JSON.stringify(c)));prev=site;
   }
 }
 assert.equal(c.cash-cash,13000);
 assert.deepEqual(c.lakefront.done,[...known]);
 assert.equal(c.lakefront.respect,3);
 assert.deepEqual(c.lakefront.unlocked_districts,['jabi-lakefront']);
 assert.equal(c.lakefront.active_contacts.length,4);
 assert.equal(c.lakefront.next,null);
 assert.equal(lakeInbox(c.lakefront).text,lakeFollowup[ending].text);
 compared[ending]=c.lakefront;
}
assert(compared.public.faction_standing.cooperative>compared.meeting.faction_standing.cooperative);
assert(compared.public.faction_standing.estate<compared.meeting.faction_standing.estate);
assert(compared.public.heat_level>compared.meeting.heat_level);
assert(timed>25&&timed<80,'leave room for ordinary steering and traffic');
let c=newCareer();startLake(c);
for(const id of ['lakeboard','lakestores','lakeoffice'])lakeAt(c,id,'continue',0);
startLake(c);lakeAt(c,'lakestores','continue',1);lakeAt(c,'lakegate','continue',20);
assert.equal(c.lakefront.faction_standing.taskforce,0,'no faction farming on retries');
const cash=c.cash;
assert.match(tickLake(c,106).text,/No payout/);assert.equal(c.cash,cash);assert.equal(c.lakefront.failed,'after-closing');
assert.equal(startLake(c).target,'lakestores');assert.equal(c.lakefront.run.deadline,null);
abandonLake(c);assert.equal(startLake(c).target,'lakestores');
assert.equal(careerAction(c,'home','meal').id,'meal','legacy actions still work');
assert.equal(lakeStops.length,4);
console.log('Lakefront: physical route in/out, three missions, both endings, timed stops ('+timed.toFixed(1)+'s / 105s), repeat-safe rewards, failures/retry and legacy saves passed.');
