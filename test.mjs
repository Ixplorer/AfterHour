import assert from 'node:assert/strict';
import {duration,makeRun,step,readyToDeliver,onRoad} from './dist/sim.mjs';
import {parked,kiosk,market,trafficPlan,zOfTraffic,junctions,medians} from './dist/roads.mjs';
const no={up:false,down:false,left:false,right:false,space:false}, dt=.016;
function go(s,x,z,traffic,limit=5000){
  const log=[];let low=1e5;
  for(let i=0;i<limit;i++){
    const dx=x-s.x,dz=z-s.z,left=Math.hypot(dx,dz);low=Math.min(low,left);
    if(left<1.6)return;
    const target=Math.atan2(dx,-dz),ang=Math.atan2(Math.sin(target-s.yaw),Math.cos(target-s.yaw));
    const v=Math.min(17,Math.max(1.4,Math.sqrt(left*7)),Math.max(1.1,13-16*Math.abs(ang)));
    const turning=Math.abs(ang)>.028;
    const vehicles=typeof traffic==='function'?traffic(s.t):traffic;
    step(s,dt,{...no,up:s.vel<v,space:s.vel>v+1.2,left:turning&&ang<0,right:turning&&ang>0},vehicles);
    if(i%500===0)log.push([s.x,s.z,s.vel,s.yaw,left]);
  }
  throw Error(JSON.stringify({target:[x,z],log,low,end:[s.x,s.z,s.yaw,s.vel]}));
}
const live=t=>trafficPlan.map(([x,z,v])=>({x,z:zOfTraffic(z,x,v,t)}));
function run(route){
 const s=makeRun();Object.assign(s,{mode:'drive',x:parked.x,z:parked.z});
 const stops=route==='bypass'?[[8.65,-65],[-73,-67],[-73,-242],[8.65,-246],[8.65,-288]]:[[8.65,-60],[12.5,-78],[12.5,-165],[12.5,-248],[8.65,-287]];
 for(const [x,z] of stops)go(s,x,z,live);
 while(s.vel>3)step(s,dt,{...no,space:true},live(s.t));
 assert(readyToDeliver(s),JSON.stringify(s));
 assert.equal(s.route,route);assert.equal(s.condition,100);assert(s.t<duration);
 console.log(route, s.t.toFixed(1)+'s',s.condition+'% cargo');
}
for(const [a,b] of medians)assert(!onRoad(0,(a+b)/2),'median blocks driving');
for(const z of junctions)for(let x=-74;x<=13;x++)assert(onRoad(x,z),'junction must connect both routes');
for(const [x,z,v] of trafficPlan)for(let t=0;t<130;t+=.19)assert(onRoad(x,zOfTraffic(z,x,v,t)),'traffic remains on drivable surface');
const walk=makeRun();while(walk.z>kiosk.z)step(walk,dt,{...no,up:true},[]);assert(Math.hypot(walk.x-kiosk.x,walk.z-kiosk.z)<2.5);
assert(onRoad(parked.x,parked.z)&&onRoad(market.x,market.z));
run('avenue');run('bypass');
const s=makeRun();Object.assign(s,{mode:'drive',x:8.65,z:-89,vel:10});
for(let i=0;i<60;i++)step(s,dt,{...no,up:true},[{x:8.65,z:-94}]);
assert.equal(s.condition,86);assert.equal(s.hits,1);
for(let i=0;i<80;i++)step(s,dt,{...no,down:true},[{x:8.65,z:-94}]);
assert(s.z>-90);assert(s.vel<0);console.log('Collision damage, braking and reversing passed');

const {screenLean,tiltAxis,stickVector,controlsFor}=await import('./dist/input.mjs');
const close=(x,y)=>assert(Math.abs(x-y)<1e-9,`expected ${x} = ${y}`);
close(screenLean(0,18,0),18);
close(screenLean(18,0,90),18); // right edge down in one landscape direction
close(screenLean(-18,0,270),18); // same gesture with the phone flipped
close(screenLean(-18,0,90),-18);
assert.equal(screenLean(null,0,90),null);
assert.equal(tiltAxis(13,10),0);assert.equal(tiltAxis(37,10),1);assert.equal(tiltAxis(-17,10),-1);
assert.equal(stickVector(2,1,40).x,0);
const edge=stickVector(60,80,40);close(edge.x,.6);close(edge.y,.8);close(Math.hypot(edge.px,edge.py),40);
assert.equal(controlsFor(no,{up:true},{x:0,y:0},.43,true).turn,.43);
assert.equal(controlsFor(no,{up:true},{x:-.8,y:0},.43,true).turn,-.8);
assert.equal(controlsFor({...no,left:true},{up:true},{x:.8,y:0},.43,true).turn,-1);
assert.equal(controlsFor(no,{}, {x:0,y:-.5},1,false).turn,0);
assert.equal(controlsFor(no,{}, {x:0,y:-.5},1,false).straight,.5);
const walker=makeRun(), zBefore=walker.z;
step(walker,.1,controlsFor(no,{},{x:0,y:-.5},0,false),[]); close(walker.z,zBefore-.12);
const tilted=makeRun();Object.assign(tilted,{mode:'drive',x:parked.x,z:parked.z,vel:6});
step(tilted,.05,controlsFor(no,{up:true},{x:0,y:0},.8,true),[]);assert(tilted.yaw>0&&tilted.x>parked.x);
console.log('Analog stick, input override and tilt in both landscape orientations passed');
const {lens,horizontalFov,followRig}=await import('./dist/view.mjs');
for(const aspect of [1.33,16/9,2,2.17,2.40,2.8]){
  const limits={intro:82,drive:86,walk:77};
  for(const mode of Object.keys(limits))assert(horizontalFov(lens(aspect,mode,25),aspect)<=limits[mode]+1e-8);
}
for(const speed of [0,12,25]){
  const r=followRig('drive',speed);
  for(const aspect of [16/9,2.17,2.4,2.8]){
    const a=Math.atan2(r.height-.7,r.distance)-Math.atan2(r.height-r.aimHeight,r.distance+r.lead);
    const carCenter=.5+.5*Math.tan(a)/Math.tan(lens(aspect,'drive',speed)*Math.PI/360);
    assert(carCenter>.55&&carCenter<.84,'car should stay below center and clear of lower HUD');
  }
}
console.log('Widescreen lens and car framing passed from 16:9 to ultrawide');

const {chapters,spots,cast,sceneFor,makeChapter,nextMode}=await import('./dist/story.mjs');
for(const name of Object.keys(chapters)){
 const run=makeChapter(name,makeRun);
 if(name==='lights')assert.deepEqual(run.walkBounds,[15.5,23.3,-306,-273]);
 const scenes=({arrival:['luggage','parkGate'],parcel:['ppa','phoneHustle','pickup','recipient'],lights:['foreman','supply','stall','closing'],pop:['destiny']})[name];
 for(const key of scenes){assert(nextMode[key]&&(spots[key].actor?cast[spots[key].actor]:true));assert(sceneFor(key,run).length>=2);}
 assert.equal(nextMode[scenes.at(-1)],'win');
}
const choices=sceneFor('pickup',makeRun()).find(l=>l.choices).choices;
assert.deepEqual(choices.map(o=>o.key),['avenue','bypass']);
assert.notEqual(sceneFor('recipient',{hits:0,route:'avenue'})[0].text,sceneFor('recipient',{hits:1,route:'bypass'})[0].text);
console.log('Chapter dialogue routing and alternate delivery lines passed');

const {newProfile,chooseCampaign,leads,campaignScene}=await import('./dist/campaign.mjs');
for(const home of ['mpape','maitama','solo'])for(const roll of [()=>0,()=>.99]){
  const p=newProfile();const cash=p.cash;assert(chooseCampaign('porter',p).length);assert.equal(p.cash,cash-1000);
  assert(chooseCampaign(home,p,roll).length>=2);assert(p.housing&&p.flags.length);
  chooseCampaign('repost',p,roll);assert(leads.civil.test(p));
  for(const [job,track] of [['cds','politician'],['trader','business'],['driver','logistics']]){
    const q=structuredClone(p);chooseCampaign(job,q,roll);assert(leads[track].test(q));
    const options=campaignScene('destiny',q).find(x=>x.choices).choices;assert(options.some(x=>x.key==='dest:'+track));
    assert(chooseCampaign('dest:'+track,q,roll).length);assert.equal(q.destiny,track);
  }
}
const tech=newProfile();chooseCampaign('mpape',tech,()=>.99);assert(leads.executive.test(tech));chooseCampaign('network',tech,()=>0);assert.equal(tech.ppa,'CBD placement');
console.log('Jabi luck branches, PPA outcomes and the five destiny gates passed');
