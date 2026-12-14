import assert from 'node:assert/strict';
import {makeRun,step,readyToDeliver,onRoad} from './dist/sim.mjs';
import {trafficPlan,zOfTraffic} from './dist/roads.mjs';
import {blackoutLimit,workStops,switches,newBlackoutState,garageCheckpoint,powerOn,nearSwitch,toggleBreaker,payout} from './dist/blackout.mjs';

const dt=.016,zero={up:false,down:false,left:false,right:false,space:false};
const trafficNow=t=>[...trafficPlan.filter(([x])=>!(x>0&&x<11)).map(([x,z,v])=>({x,z:zOfTraffic(z,x,v,t)})),...workStops];
function driveTo(s,x,z){
  for(let i=0;i<5000;i++){
    const dx=x-s.x,dz=z-s.z,d=Math.hypot(dx,dz);
    if(d<1.6)return;
    const yaw=Math.atan2(dx,-dz),angle=Math.atan2(Math.sin(yaw-s.yaw),Math.cos(yaw-s.yaw));
    const v=Math.min(17,Math.max(1.4,Math.sqrt(d*7)),Math.max(1.1,13-16*Math.abs(angle)));
    step(s,dt,{...zero,up:s.vel<v,space:s.vel>v+1.2,left:angle<-.028,right:angle>.028},trafficNow(s.t));
  }
  throw Error(JSON.stringify({s,x,z}));
}
for(const route of ['avenue','bypass']){
  const s=garageCheckpoint(newBlackoutState(makeRun()));
  const points=route==='avenue'?[[8.65,-58],[12.55,-82],[12.55,-128],[8.65,-153],[8.65,-207],[8.65,-286.8]]:[[8.65,-65],[-73,-67],[-73,-242],[8.65,-246],[8.65,-287]];
  for(const [x,z] of points){assert(onRoad(x,z));driveTo(s,x,z);}
  while(s.vel>3)step(s,dt,{...zero,space:true},trafficNow(s.t));
  assert(readyToDeliver(s)&&s.condition===100&&s.t<blackoutLimit,JSON.stringify(s));assert.equal(s.route,route);
  s.parkedAt=s.t;
  const expected=route==='avenue'?['a','b','c']:['b','a','c'];
  assert.equal(powerOn(s),expected.map(id=>switches[id].name).join(' → '));assert.deepEqual(s.sequence,expected);
  const clean=payout(s);
  assert.equal(toggleBreaker(s,'c'),'tripped');assert.equal(s.gridTrips,1);assert.equal(s.gridIndex,0);
  for(const [index,id] of expected.entries()){
    Object.assign(s,switches[id]);assert.equal(nearSwitch(s)?.id,id);
    assert.equal(toggleBreaker(s,id),index===2?'restored':'linked');
  }
  assert.equal(toggleBreaker(s,'a'),'ignored');assert(s.relit&&payout(s)<clean);
  console.log(route,s.parkedAt.toFixed(1)+'s',s.condition+'% cargo; breaker trip and recovery passed');
}
const s=garageCheckpoint(newBlackoutState(makeRun()));
Object.assign(s,{x:8.65,z:-105,vel:10});
for(let i=0;i<60;i++)step(s,dt,{...zero,up:true},workStops);
assert(s.hits>0&&s.condition<100);
const retry=garageCheckpoint(s);assert.equal(retry.t,0);assert.equal(retry.condition,100);
console.log('Roadworks are collidable; the car checkpoint restores time and cargo');
