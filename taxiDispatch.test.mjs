import {makeStreetCar,routeFromNodes} from './dist/streetLife.mjs';
import assert from 'node:assert/strict';
import {newCareer,restoredCareer} from './dist/career.mjs';
import {places,streets,routeBetween,roadway,driveStep} from './dist/cityMap.mjs';
import {quoteNextRide,skipRideOffer,receiveRide,rideAt,takeStreetTaxi,streetDamage,tickSurvival,roughDrivingDamage} from './dist/hustles.mjs';
import {curbZone,STOP_HOLD,STOP_SPEED,stopProgress,quoteFare,roadChevrons,streetVehicleType,eligibleStreetTaxi,medicalBill,crashImpact,RidePhase} from './dist/taxiDispatch.mjs';

const c=newCareer({},'amina');
const p={x:places.mpapePickup.x,z:places.mpapePickup.z+32,yaw:0,vel:0};
const assigned=takeStreetTaxi(c,p,0),r=c.survival.ride;
assert.equal(assigned.id,'rideaccept');
assert.match(assigned.text,/Mpape Taxi Stop → Emab · ₦/);
assert.equal(r.trip.stage,RidePhase.AWAITING_PICKUP);
assert.equal(r.trip.fare,quoteFare(routeBetween(places.mpapePickup,places.emab).distance,'emab').fare);
const pickup=curbZone(places.mpapePickup,roadway),destination=curbZone(places.emab,roadway);
assert(roadway(pickup.x,pickup.z)&&roadway(destination.x,destination.z));
const position={x:pickup.x,z:pickup.z};
assert.equal(stopProgress(.3,{...position,vel:STOP_SPEED+.01},pickup,.2),0);
assert.equal(stopProgress(.3,{...position,vel:-STOP_SPEED-.01},pickup,.2),0);
assert.equal(stopProgress(.3,{x:pickup.x+pickup.radius+.01,z:pickup.z,vel:0},pickup,.2),0);
assert.equal(stopProgress(.3,{...position,vel:STOP_SPEED},pickup,.4),STOP_HOLD);
assert.equal(rideAt(c,'emab',1,true).id,'blocked');

const drive=(car,to)=>{
 const path=[...routeBetween(car,to).points.slice(1),to];
 let dt=0;
 for(const q of path){
  if(Math.hypot(car.x-q.x,car.z-q.z)<.8)continue;
  for(let i=0;;i++){
   assert(i<5600,'could not reach a route leg');
   const dx=q.x-car.x,dz=q.z-car.z,dist=Math.hypot(dx,dz);
   if(dist<1.1)break;
   const desired=Math.atan2(dx,-dz),delta=Math.atan2(Math.sin(desired-car.yaw),Math.cos(desired-car.yaw));
   const speed=Math.min(21,Math.max(.95,Math.sqrt(dist*6)),Math.max(.95,16-16*Math.abs(delta)));
   driveStep(car,{turn:Math.abs(delta)>.021?Math.sign(delta):0,up:car.vel<speed,space:car.vel>speed+.6},.016);
   dt+=.016;
  }
 }
 for(let hold=0;hold<STOP_HOLD;){
  driveStep(car,{space:true,turn:0},.016);dt+=.016;
  hold=stopProgress(hold,car,to,.016);
  assert(dt<350);
 }
 return dt;
};
const firstTime=drive(p,pickup);
assert.equal(rideAt(c,pickup.id,firstTime,true).id,'rideboard');
assert.equal(r.trip.stage,RidePhase.IN_TRANSIT);
const path=routeBetween(p,destination).points,arrows=roadChevrons(path);
assert(arrows.length>2&&arrows.every(a=>roadway(a.x,a.z)));
assert.equal(roadChevrons([{x:0,z:1},{x:0,z:-50}])[0].yaw,-0);
const fare=r.trip.fare,cash=c.cash;const endTime=firstTime+drive(p,destination);
assert.equal(rideAt(c,destination.id,endTime,true).id,'ridepaid');
assert(r.trip===null&&r.report.stars===5&&c.cash===cash+fare+r.report.tip);
assert.equal(rideAt(c,destination.id,endTime,true).id,'blocked');

const recovery=newCareer({},'tunde');
takeStreetTaxi(recovery,p,0);rideAt(recovery,pickup.id,1,true);
recovery.survival.vehicleHealth=29;
assert.equal(streetDamage(recovery,15).id,'exploded');
assert.equal(recovery.survival.ride.failed,1);
assert.equal(recovery.survival.ride.completed,0);
assert.equal(recovery.survival.ride.trip,null);
assert(recovery.survival.driverHealth>0&&recovery.survival.driverHealth<100);
assert.equal(recovery.survival.vehicleHealth,100);
assert.equal(recovery.cash,28500);
assert.equal(receiveRide(recovery,p,3).id,'rideaccept');
recovery.survival.driverHealth=10;recovery.survival.vehicleHealth=20;recovery.cash=300;
const down=streetDamage(recovery,26);
assert.equal(down.id,'hospitalized');assert.equal(down.bill,60);assert.equal(recovery.cash,240);
assert.equal(recovery.survival.driverHealth,100);assert.equal(recovery.survival.ride.trip,null);
assert.equal(recovery.survival.ride.failed,2);
assert.deepEqual(medicalBill(-5),{cash:0,paid:0});
assert.deepEqual(medicalBill(0),{cash:0,paid:0});
assert(crashImpact(100,100,20).vehicleHealth<crashImpact(100,100,10).vehicleHealth);
assert.equal(roughDrivingDamage(recovery,.5,5,.3),null);
assert.equal(roughDrivingDamage(recovery,.5,25,1),null);assert(recovery.survival.vehicleHealth<100);
assert.equal(restoredCareer(JSON.parse(JSON.stringify(recovery))).survival.driverHealth,100);

const swap=newCareer({},'tunde');takeStreetTaxi(swap,p,0);
assert.equal(takeStreetTaxi(swap,p,1).id,'rideaccept');
assert.equal(swap.survival.ride.failed,1);assert.equal(swap.survival.ride.trip.from,'emab');
assert.equal(tickSurvival(swap,1e4).id,'ridefailed');
swap.gig={stage:'pickup'};swap.order={stage:'collect',quote:100};swap.cash=8;
takeStreetTaxi(swap,p,2);
assert.equal(swap.gig,null);assert.equal(swap.order,null);assert.equal(swap.cash,108);
const base={x:p.x,z:p.z,type:'taxi',currentSpeed:1};
assert.deepEqual(eligibleStreetTaxi(p,[{...base,taken:true},{...base,currentSpeed:4},{...base,type:'van'},base]),base);
const spawn=Array.from({length:100},(_,i)=>streetVehicleType(i));
const loop=routeFromNodes(streets,[11,12,13,14,19,18,17,16,11]);
for(const [id,kind] of spawn.entries()){const car=makeStreetCar(loop,kind,id/100,id);assert(Number.isFinite(car.speed)&&roadway(car.x,car.z));}
assert.equal(spawn.filter(t=>t==='taxi').length,20);assert(spawn.includes('van')&&spawn.includes('bike')&&spawn.includes('minibus'));
for(let n=16;n<=60;n++){
 const ratio=spawn.slice(0,n).filter(t=>t==='taxi').length/n;
 assert(Math.abs(ratio-.2)<=.032);
}
const q=newCareer({},'amina');q.survival.ride.enabled=true;
const offer1=quoteNextRide(q,p);
assert.equal(offer1.from.id,'mpapePickup');assert.equal(offer1.to.id,'emab');assert(offer1.etaSec>15&&offer1.fare>2000);
assert.equal(q.survival.ride.serial,0);assert.equal(q.survival.ride.trip,null);
skipRideOffer(q);
assert.equal(quoteNextRide(q,p).from.id,'emab');assert.equal(q.survival.ride.failed,0);
console.log('Taxi dispatch, interactive ride quote/decline, physically driven curb stops, route chevrons, paid fare, takeover, explosion, hospital cash clamp, and 20% taxi allocation passed.');
