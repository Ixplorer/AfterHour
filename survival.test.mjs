import assert from 'node:assert/strict';
import {newProfile,chooseCampaign} from './dist/campaign.mjs';
import {arrivalRides,arrivalFrame} from './dist/survivalMap.mjs';
import {newCareer,restoredCareer,districtDesk,careerAction} from './dist/career.mjs';
import {places,driveStep,routeBetween,roadway} from './dist/cityMap.mjs';
import {hustles,discoverJobs,receiveRide,rideAt,rideMotion,streetDamage,tickSurvival} from './dist/hustles.mjs';

for(const [key,ride] of Object.entries(arrivalRides)){
 const profile=newProfile();chooseCampaign(key,profile,()=>.01);assert.equal(profile.housing,key);
 assert(roadway(places[ride.place].x,places[ride.place].z));
 const s=newCareer(profile,'amina');s.survival.departure=ride.place;
 assert(districtDesk(s,ride.place).options.some(o=>o.id==='housing'));
 const money=s.cash;assert.equal(careerAction(s,ride.place,'housing',0).id,'housed');
 assert(s.survival.housed);assert.equal(money-s.cash,key==='solo'?12000:0);
}
assert.deepEqual(Object.values(arrivalRides).map(v=>v.vehicle),['prado','taxi','bike']);
assert(arrivalFrame(0).z-arrivalFrame(6).z>19&&arrivalFrame(6).finished);
assert.equal(hustles.length,10);assert.equal(new Set(hustles.map(h=>h.site)).size,10);
for(const h of hustles){
 const c=newCareer({},'tunde');const cash=c.cash;
 assert.equal(careerAction(c,h.site,'startjob:'+h.id,0).id,'blocked');
 assert.equal(discoverJobs(c,h.site)[0].id,h.id);
 assert.equal(careerAction(c,h.site,'startjob:'+h.id,0).id,'jobstart');
 let now=0,last=h.site,result;
 for(const step of h.steps){
   if(last!==step.at)now+=routeBetween(places[last],places[step.at]).distance/11+4;
   const action=step.choices?'jobanswer:'+step.correct:'jobcollect';
   assert(districtDesk(c,step.at).options.some(o=>o.id===action),h.id);
   result=careerAction(c,step.at,action,now);last=step.at;
 }
 assert.equal(result.id,'jobwin',h.id+' with '+now+' seconds');
 assert.equal(c.cash-cash,h.pay);assert.equal(c.survival.progress[h.id].wins,1);
 assert.equal(c.survival.progress[h.id].best,h.steps.length);
 assert.equal(careerAction(c,h.site,'startjob:'+h.id,now+1).id,'blocked');
 const restored=restoredCareer(JSON.parse(JSON.stringify(c)));
 assert.equal(restored.survival.progress[h.id].best,h.steps.length);
}
const rank=newCareer({},'amina');discoverJobs(rank,'repair');careerAction(rank,'repair','startjob:phone',0);
const phone=hustles[0];for(const s of phone.steps)careerAction(rank,'repair','jobanswer:'+((s.correct+1)%3),15);
assert(!rank.survival.lastResult.win);
discoverJobs(rank,'office');careerAction(rank,'office','startjob:it',0);assert.equal(tickSurvival(rank,140).id,'jobfail');
const setup=()=>{const c=newCareer({},'tunde');careerAction(c,'mpape','ride_enable',0);return c;};
const r=setup(),st=r.survival.ride;
assert.equal(receiveRide(r,places.mpape,0).id,'rideaccept');assert.equal(st.trip.from,'mpapePickup');
assert.equal(rideAt(r,'mpapePickup',3,false).id,'blocked');
assert.equal(rideAt(r,'mpapePickup',12,true).id,'rideboard');
const kms=st.trip.meters;
for(let i=0;i<30;i++)rideMotion(r,.1,13,.15);
const rGood=rideAt(r,'emab',37,true);assert.equal(rGood.id,'ridepaid');assert.equal(rGood.report.stars,5);
assert(rGood.report.tip>0&&rGood.report.meters===kms&&r.cash>28500);
const rough=setup();receiveRide(rough,places.mpape,0);rideAt(rough,'mpapePickup',12,true);
for(let i=0;i<40;i++)rideMotion(rough,.1,27,.9);
streetDamage(rough,11);const rRough=rideAt(rough,'emab',37,true);assert(rRough.report.stars<rGood.report.stars&&rRough.report.pay<rGood.report.pay);
const timeout=setup();receiveRide(timeout,places.mpape,0);assert.equal(tickSurvival(timeout,300).id,'ridefailed');assert.equal(timeout.cash,28500);
const wreck=setup();receiveRide(wreck,places.mpape,0);rideAt(wreck,'mpapePickup',12,true);
assert.equal(streetDamage(wreck,26).id,'ridedamage');
assert.equal(streetDamage(wreck,25).id,'ridewreck');assert(wreck.survival.ride.totaled&&!wreck.survival.ride.trip);assert.equal(receiveRide(wreck,places.mpape,0).id,'blocked');
discoverJobs(wreck,'repair');assert.equal(careerAction(wreck,'repair','startjob:phone',0).id,'jobstart');

const steering={up:false,down:false,turn:0,space:false};
function drive(from,to){
 const car={x:from.x,z:from.z,vel:0,yaw:0};
 const path=routeBetween(from,to).points.slice(1);
 car.yaw=Math.atan2(path[0].x-car.x,car.z-path[0].z);
 let time=0;
 for(const q of path){
   let reached=false;
   for(let i=0;i<10000;i++){
     const dx=q.x-car.x,dz=q.z-car.z,dist=Math.hypot(dx,dz);
     if(dist<1.55){reached=true;break;}
     const yaw=Math.atan2(dx,-dz),angle=Math.atan2(Math.sin(yaw-car.yaw),Math.cos(yaw-car.yaw));
     const speed=Math.min(22,Math.max(1.3,Math.sqrt(dist*5.4)),Math.max(1.05,17-17*Math.abs(angle)));
     driveStep(car,{...steering,turn:Math.abs(angle)>.023?Math.sign(angle):0,up:car.vel<speed,space:car.vel>speed+1},.016);
     time+=.016;assert(roadway(car.x,car.z));
   }
   assert(reached);
 }
 assert(Math.hypot(car.x-to.x,car.z-to.z)<3);
 return time;
}
const timed=setup();receiveRide(timed,places.mpape,0);
const pickupSeconds=drive(places.mpape,places.mpapePickup);assert.equal(rideAt(timed,'mpapePickup',pickupSeconds,true).id,'rideboard');
const deliverySeconds=drive(places.mpapePickup,places.emab);
assert.equal(rideAt(timed,'emab',pickupSeconds+deliverySeconds,true).id,'ridepaid');

// Garage repairs, clinic checkup, upgrades, and personal car ownership.
const garage=newCareer({},'amina');garage.cash=120000;
garage.survival.driverHealth=55;garage.energy=40;
assert(districtDesk(garage,'clinic').options.some(o=>o.id==='clinic_checkup'));
assert.equal(careerAction(garage,'clinic','clinic_checkup').id,'clinic_checkup');
assert.equal(garage.survival.driverHealth,100);assert.equal(garage.energy,55);

careerAction(garage,'mpape','ride_enable',0);
streetDamage(garage,15);
assert(garage.survival.ride.health<100);
assert(districtDesk(garage,'repair').options.some(o=>o.id==='fix_car'));
assert.equal(careerAction(garage,'repair','fix_car').id,'repaired');
assert.equal(garage.survival.ride.health,100);

assert.equal(careerAction(garage,'repair','upgrade:suspension').id,'upgraded');
assert.equal(careerAction(garage,'repair','upgrade:ecotune').id,'upgraded');
assert.equal(careerAction(garage,'repair','upgrade:scanner').id,'upgraded');
const plain=newCareer({},'amina');careerAction(plain,'mpape','ride_enable',0);
streetDamage(plain,16);streetDamage(garage,16);
assert(garage.survival.ride.health>plain.survival.ride.health,'suspension reduces collision wear');

assert.equal(careerAction(garage,'repair','buy_car').id,'owned');
assert.equal(garage.survival.carMode,'owned');
assert.equal(garage.upgrades.owncar,true);
assert.equal(restoredCareer(JSON.parse(JSON.stringify(garage))).upgrades.owncar,true);

console.log('Three housing and departure paths; all ten jobs, failure/retry/persistence; smooth and rough fares; timeout and wreck recovery; and physically driven pickup ('+pickupSeconds.toFixed(1)+'s) and drop-off ('+deliverySeconds.toFixed(1)+'s) passed.');
