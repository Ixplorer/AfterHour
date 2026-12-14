import assert from 'node:assert/strict';
import {streets,roadway} from './dist/cityMap.mjs';
import {signalPhase,wuseTours} from './dist/wuseMap.mjs';
import {makeStreetCar,routeFromNodes,updateStreetTraffic,carPosition,pavementBeat,vehicleTypes} from './dist/streetLife.mjs';
import {trafficVehicle} from './dist/trafficModels.mjs';
import {careerAction,newCareer,restoredCareer} from './dist/career.mjs';
import {cityDriveRig} from './dist/view.mjs';

const route=routeFromNodes(streets,[42,32,45,27,26,25,42]);
const car=makeStreetCar(route,'minibus',0,1),taxi=makeStreetCar(route,'taxi',0,2);
const leg=route[0].edge, red=Array.from({length:28},(_,i)=>i).find(t=>signalPhase(32,t,leg.signalAxis)==='red');
const green=Array.from({length:28},(_,i)=>i).find(t=>signalPhase(32,t,leg.signalAxis)==='green');
car.along=leg.length-leg.w-4-car.half;
taxi.along=car.along-9;
Object.assign(car,carPosition(car));Object.assign(taxi,carPosition(taxi));
for(let i=0;i<50;i++)updateStreetTraffic([car,taxi],.02,red,null);
assert.equal(car.currentSpeed,0);assert(car.along-taxi.along>=car.half+taxi.half+1.49);
for(let i=0;i<40;i++)updateStreetTraffic([car,taxi],.02,green,null);
assert(car.currentSpeed>0);
const fleet=wuseTours.flatMap((ids,i)=>[0,1,2,3].map((j)=>makeStreetCar(routeFromNodes(streets,ids),Object.keys(vehicleTypes)[(i*3+j)%6],j*.25+i*.17,i*4+j)));
const original=fleet.map(c=>[c.x,c.z]);
for(let i=0;i<3400;i++){updateStreetTraffic(fleet,.04,i*.04,null);assert(fleet.every(c=>roadway(c.x,c.z)));}
assert(fleet.filter((c,i)=>Math.hypot(c.x-original[i][0],c.z-original[i][1])>10).length>=17);
for(const type of Object.keys(vehicleTypes)){
 const model=trafficVehicle(type,0xe6b653);assert(model.children.length>8);
 model.userData.animate(.016,8,true); assert.equal(model.name,'traffic-'+type);
}
const person={a:{x:0,z:0},b:{x:10,z:0},phase:0,role:'queue'};
assert(pavementBeat(person,3).blend>0&&pavementBeat(person,3).x>0);
assert.equal(pavementBeat(person,9).blend,0);
const save=newCareer({},'amina'),startCash=save.cash;
assert.equal(careerAction(save,'emab','street_food').id,'street_food');
assert.equal(save.cash,startCash-900);assert.equal(save.energy,100);
assert.equal(careerAction(save,'emab','street_food').id,'blocked');
assert.equal(careerAction(save,'plaza','loading_shift').id,'loading_shift');
assert.equal(save.cash,startCash-900+2400);assert.equal(save.energy,82);assert.equal(save.minute,560);
assert.equal(careerAction(save,'plaza','loading_shift').id,'blocked');
assert.equal(restoredCareer(JSON.parse(JSON.stringify(save))).loadingDay,save.day);
assert(cityDriveRig(0,257).distance<cityDriveRig(0,600).distance*.76);
console.log('Six traffic types, signal queues, fleet routes, shop behaviors, activity rewards and compact camera passed.');
