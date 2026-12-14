import assert from 'node:assert/strict';
import {streets,roadway} from './dist/cityMap.mjs';
import {signalPhase,wuseTours} from './dist/wuseMap.mjs';
import {makeStreetCar,routeFromNodes,updateStreetTraffic,carPosition,pavementBeat,vehicleTypes,gridSignals,timePace} from './dist/streetLife.mjs';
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
 model.userData.animate(.016,8,true);model.userData.animate(.016,8,false,true,'left',0);model.userData.animate(.016,8,true,true,'right',.9);
 assert.equal(model.name,'traffic-'+type);
}
// Grid signals, time-of-day pace, wide-road overtaking, turn blinkers & cutoff alerts.
assert(gridSignals.has(6)&&timePace(480)<1&&timePace(720)===1&&timePace(1410)>1);
const gridRoute=routeFromNodes(streets,[10,11,16]);
const gLeg=gridRoute[0].edge,gRed=Array.from({length:28},(_,i)=>i).find(t=>signalPhase(11,t,gLeg.axis)==='red');
const gGreen=Array.from({length:28},(_,i)=>i).find(t=>signalPhase(11,t,gLeg.axis)==='green');
const gCar=makeStreetCar(gridRoute,'car',0,3);
gCar.along=gLeg.length-gLeg.w-4-gCar.half;Object.assign(gCar,carPosition(gCar));
for(let i=0;i<50;i++)updateStreetTraffic([gCar],.02,gRed,null);
assert.equal(gCar.currentSpeed,0);
for(let i=0;i<35;i++)updateStreetTraffic([gCar],.02,gGreen,null);
assert(gCar.currentSpeed>0);
const wideRoute=routeFromNodes(streets,[10,11,12]);
const blocker=makeStreetCar(wideRoute,'minibus',0,4),passer=makeStreetCar(wideRoute,'car',0,5);
blocker.speed=.2;blocker.along=48;passer.along=39;passer.currentSpeed=9;
Object.assign(blocker,carPosition(blocker));Object.assign(passer,carPosition(passer));
for(let i=0;i<60;i++){updateStreetTraffic([blocker,passer],.04,gGreen,null,{minute:720});assert(roadway(passer.x,passer.z));}
assert(Math.abs(passer.lane-passer.baseLane)>.4);
const turnCar=makeStreetCar(gridRoute,'taxi',0,6);
turnCar.along=gLeg.length-14;Object.assign(turnCar,carPosition(turnCar));
updateStreetTraffic([turnCar],.02,gGreen,null);
assert.equal(turnCar.blinkDir,'right');
let alerts=0;
turnCar.along=40;turnCar.currentSpeed=9;Object.assign(turnCar,carPosition(turnCar));
const aheadPos=carPosition({...turnCar,along:48});
updateStreetTraffic([turnCar],.02,gGreen,{x:aheadPos.x,z:aheadPos.z},{onAlert:()=>alerts++});
assert(alerts>=1&&turnCar.alert>.5);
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
