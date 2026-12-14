import assert from 'node:assert/strict';
import {districts,places,streets,roadLength,routeBetween,roadway,doorFor,nearJunction,driveStep} from './dist/cityMap.mjs';
import {newCareer,careerAction,financeAction,dailyPassiveSummary,streetSpotAction,districtDesk,guildOffers,offerAt,contractVariants,restoredCareer,ABUJA_PROPERTIES,netWorth,careerTitle} from './dist/career.mjs';
import {signalPhase,wuseSignals,wuseTourStart,wuseTours,advanceWuseCar} from './dist/wuseMap.mjs';
import {CAMERA_MODES,cityDriveRig} from './dist/view.mjs';
assert(streets.length>=34&&roadLength>8000);
for(const a of districts)for(const b of districts){
 const r=routeBetween(a,b);assert(r.distance>=0&&Number.isFinite(r.distance));
 assert(r.points.every(p=>roadway(p.x,p.z)));assert(Math.abs(Math.hypot(doorFor(b).x-b.x,doorFor(b).z-b.z)-16)<1e-8);
 for(let i=1;i<r.points.length;i++){const p=r.points[i],q=r.points[i-1];for(const t of [.2,.4,.6,.8])assert(roadway(p.x+(q.x-p.x)*t,p.z+(q.z-p.z)*t));}
}
console.log(streets.length+' road segments / '+roadLength+' m; all '+districts.length+' sites connected');
const path=routeBetween(places.dispatch,places.wholesale);
assert(path.distance>600&&path.points.length>4);
const s={x:places.home.x,z:places.home.z,yaw:Math.PI/2,vel:0};
for(let i=0;i<220;i++)driveStep(s,{up:true},.016);assert(s.x>50&&roadway(s.x,s.z));
const variants=new Set();for(let i=0;i<contractVariants;i++){const g=offerAt(i);assert.notEqual(g.from,g.to);variants.add([g.title,g.from,g.to,g.tag].join());}assert.equal(variants.size,1728);
const a=newCareer({},'amina'),t=newCareer({},'tunde');assert.equal(a.prep,'tech');assert.equal(t.prep,'');
const act=(site,key,time)=>careerAction(a,site,key,time).id;
assert.equal(act('secretariat','apply:civil'),'blocked');
assert.equal(act('print','print_cv'),'cv');assert.equal(act('print','practice_admin'),'prep');
assert.equal(act('secretariat','apply:civil'),'apply');assert.equal(act('secretariat','interview:civil:admin'),'blocked');
act('home','sleep');assert.equal(act('secretariat','interview:civil:admin'),'interview');
assert.equal(act('secretariat','take:civil'),'hired');assert.equal(act('secretariat','work:civil'),'shift');assert.equal(act('secretariat','work:civil'),'blocked');
assert.equal(act('office','apply:corporate'),'apply');act('home','sleep');assert.equal(a.rentDue,6);
assert.equal(act('office','interview:corporate:tech'),'interview');assert.equal(act('office','take:corporate'),'hired');
const g=guildOffers(a)[0];assert.equal(act('dispatch','gig:'+g.id),'accepted');
assert.equal(act(g.from,'pickup_gig',12),'loaded');const cash=a.cash;assert.equal(act(g.to,'drop_gig',40),'delivered');assert.equal(a.cash-cash,g.pay);assert.equal(a.gigs,1);
for(let i=0;i<2;i++){assert.equal(act('market','stock'),'stock');assert.equal(act('wholesale','pickupstock'),'stock');assert.equal(act('market','sell:steady'),'trade');act('home','sleep');}
assert.equal(act('market','rent'),'shop');assert.equal(act('market','trade:steady'),'sale');assert.equal(act('market','trade:steady'),'blocked');
a.energy=21;const before=a.cash;assert.equal(act('home','meal'),'meal');assert.equal(a.cash,before-1200);assert.equal(a.energy,53);
a.fuel=10;assert.equal(act('fuel','fuel'),'fuel');assert.equal(a.fuel,52);assert.deepEqual(restoredCareer(JSON.parse(JSON.stringify(a))),a);

// Phase 8: Abuja banking vault, credit line, real estate deeds, rent waiver & promotions.
const fin=newCareer({},'tunde');fin.cash=90000;
assert.equal(financeAction(fin,'bank_dep:20000').id,'bank');assert.equal(fin.bank,20000);assert.equal(fin.cash,70000);
assert.equal(financeAction(fin,'loan_take:10000').id,'loan');assert.equal(fin.debt,10000);assert.equal(fin.cash,80000);
assert.equal(careerAction(fin,'dakibiyu','buyprop:dakibiyu_flat').id,'property');
assert(fin.properties.includes('dakibiyu_flat'));assert.equal(fin.cash,32000);
const beforeSleep=fin.cash;
assert.equal(careerAction(fin,'home','sleep').id,'sleep');
assert.equal(fin.bank,20160,'0.8% overnight vault interest capped sustainably');
assert(fin.cash>beforeSleep&&fin.debt<10000,'passive yield accrued & auto-serviced debt');
assert.equal(financeAction(fin,'loan_repay').id,'repaid');assert.equal(fin.debt,0);
assert(netWorth(fin)>fin.cash+fin.bank+40000);
fin.office='corporate';const conns=fin.connections;
for(let r=0;r<3;r++){fin.energy=90;careerAction(fin,'office','work:corporate');fin.day++;}
assert.equal(careerTitle(fin.office,fin.rank),'Senior Project Coordinator');
assert.equal(fin.connections,conns+1,'3-shift promotion awards +1 connection');

console.log('Office interview and promotion path, Abuja banking, property deeds, dispatch pay, Wuse stall, rent, meals, fuel, saves, and '+variants.size+' generated contracts passed');
const spin={up:false,down:false,turn:0,space:false},dt=.016;
function followRoads(from,to){
  const car={x:from.x,z:from.z,vel:0,yaw:0};
  const points=routeBetween(from,to).points.slice(1), first=points[0];
  car.yaw=Math.atan2(first.x-car.x,car.z-first.z);
  for(const q of points){
    let reached=false;
    for(let i=0;i<9100;i++){
      const dx=q.x-car.x,dz=q.z-car.z,dist=Math.hypot(dx,dz);
      if(dist<1.55){reached=true;break;}
      const facing=Math.atan2(dx,-dz),off=Math.atan2(Math.sin(facing-car.yaw),Math.cos(facing-car.yaw));
      const speed=Math.min(23,Math.max(1.3,Math.sqrt(dist*5.9)),Math.max(1.0,16-17*Math.abs(off)));
      driveStep(car,{...spin,turn:Math.abs(off)>.023?Math.sign(off):0,up:car.vel<speed,space:car.vel>speed+1.2},dt);
    }
    assert(reached,'Failed to steer to junction '+JSON.stringify(q));
  }
  assert(Math.hypot(car.x-to.x,car.z-to.z)<3);
}
followRoads(places.home,places.secretariat);
followRoads(places.dispatch,places.wholesale);
console.log('Driving with multiple turns verified from Garki to Secretariat and Jabi');

assert(roadway(wuseTourStart.x,wuseTourStart.z));
for(const id of ['plaza','emab','ap','wusepark'])assert(places[id].edge?.wuse);
assert(wuseSignals.size===4);
for(const id of wuseSignals)for(let t=0;t<28;t+=.25)assert(!(signalPhase(id,t,'h')==='green'&&signalPhase(id,t,'v')==='green'));
for(const ids of wuseTours){
 const route=ids.slice(1).map((b,i)=>{const a=ids[i], edge=streets.find(e=>e.a===a&&e.b===b||e.a===b&&e.b===a);assert(edge?.wuse);return {edge,reverse:edge.a!==a};});
 const car={route,leg:0,along:2,speed:8};
 for(let i=0;i<3600;i++){const p=advanceWuseCar(car,.08,i*.08);assert(roadway(p.x,p.z));}
}
const e=streets.find(e=>e.a===42&&e.b===32), car={route:[{edge:e}],leg:0,along:e.length-13,speed:8};
const red=Array.from({length:28},(_,i)=>i).find(t=>signalPhase(e.b,t,e.signalAxis)==='red');
const green=Array.from({length:28},(_,i)=>i).find(t=>signalPhase(e.b,t,e.signalAxis)==='green');
advanceWuseCar(car,.5,red);assert.equal(car.along,e.length-13);
advanceWuseCar(car,.5,green);assert(car.along>e.length-13);
followRoads({...wuseTourStart},places.ap);
followRoads(places.emab,places.plaza);
// Shallow kerb graze slides smoothly along straight and diagonal streets without dead-stopping.
const graze={x:places.home.x,z:places.home.z+8.1,yaw:Math.PI/2+.22,vel:12};
let grazeImpact=0;
for(let i=0;i<30;i++)grazeImpact=Math.max(grazeImpact,driveStep(graze,{up:true},.016));
assert(graze.vel>6&&roadway(graze.x,graze.z),'shallow kerb graze slides cleanly');
const wuseEdge=streets.find(e=>e.wuse&&Math.abs(e.dx)>.2&&Math.abs(e.dz)>.2);
if(wuseEdge){
  const midX=(wuseEdge.x+wuseEdge.u)/2, midZ=(wuseEdge.z+wuseEdge.v)/2;
  const diagYaw=Math.atan2(wuseEdge.dx,-wuseEdge.dz)+.2;
  const diag={x:midX+(-wuseEdge.dz)*(wuseEdge.w-.2),z:midZ+(wuseEdge.dx)*(wuseEdge.w-.2),yaw:diagYaw,vel:11};
  for(let i=0;i<20;i++)driveStep(diag,{up:true},.016);
  assert(diag.vel>5&&roadway(diag.x,diag.z),'diagonal street kerb graze slides cleanly');
}
const headOn={x:places.home.x,z:places.home.z+8.25,yaw:Math.PI,vel:12};
assert(driveStep(headOn,{up:true},.016)>3.5&&headOn.vel===0,'head-on kerb impact stops cleanly');
// Handbrake turn induces controlled lateral drift slip that recovers cleanly on straightaway.
const driftCar={x:places.home.x,z:places.home.z,yaw:Math.PI/2,vel:20,slip:0};
for(let i=0;i<15;i++)driveStep(driftCar,{turn:1,space:true},.016);
assert(Math.abs(driftCar.slip)>0.6,'handbrake turn generates lateral slip');
for(let i=0;i<40;i++)driveStep(driftCar,{up:true,turn:0},.016);
assert(Math.abs(driftCar.slip)<0.05,'lateral slip recovers on straightaway');
// Shallow vehicle sideswipe deflects past traffic instead of freezing to 0 m/s.
const swipe={x:places.home.x-1.2,z:places.home.z+2.2,yaw:Math.PI/2+.22,vel:10,slip:0};
const obstacle=[{x:places.home.x+.7,z:places.home.z+.4,half:1.9}];
for(let i=0;i<10;i++)driveStep(swipe,{up:true},.016,obstacle);
assert(swipe.vel>3&&roadway(swipe.x,swipe.z),'shallow sideswipe glides past traffic');
assert.deepEqual(CAMERA_MODES,['chase','bonnet','cockpit','cinematic']);
assert(cityDriveRig(0,600,'chase').distance<9&&cityDriveRig(0,600,'bonnet').distance<0&&cityDriveRig(0,600,'cockpit').shoulder<0&&cityDriveRig(0,600,'cinematic').distance>12);

// Release-and-repress reverse lock, road junctions, street spots, and sustainable banking yield.
const brk={x:places.home.x,z:places.home.z,yaw:Math.PI/2,vel:20,slip:0};
for(let i=0;i<90;i++)driveStep(brk,{down:true},.016);
assert.equal(brk.vel,0,'holding brake stops cleanly at zero instead of auto-reversing');
assert.equal(brk.brakeLock,true);
driveStep(brk,{down:false},.016);
assert.equal(brk.brakeLock,false);
for(let i=0;i<15;i++)driveStep(brk,{down:true},.016);
assert(brk.vel<0,'re-pressing brake after release engages reverse');
const lowBrk={x:places.home.x,z:places.home.z,yaw:Math.PI/2,vel:.5,slip:0};
for(let i=0;i<25;i++)driveStep(lowBrk,{down:true},.016);
assert.equal(lowBrk.vel,0,'1.8 km/h roll brakes to 0 instead of reversing');
assert.equal(lowBrk.brakeLock,true);
const curbBrk={x:places.home.x,z:places.home.z,yaw:Math.PI/2,vel:0,slip:0};
for(let i=0;i<15;i++)driveStep(curbBrk,{down:true,stopHold:true},.016);
assert.equal(curbBrk.vel,0,'braking inside passenger stop zone keeps car stationary');
assert(nearJunction(streets[0].x,streets[0].z,7.5));

const roamer=newCareer({},'amina');roamer.energy=60;roamer.survival.vehicleHealth=70;roamer.bank=500000;
assert.equal(dailyPassiveSummary(roamer).bankInterest,2000,'daily interest is capped at ₦2,000');
assert.equal(streetSpotAction(roamer,{id:'s1',kind:'suya',name:'Suya Grill'}).id,'suya');
assert.equal(roamer.energy,78);assert.equal(roamer.cash,28000);
assert.equal(streetSpotAction(roamer,{id:'v1',kind:'vulcanizer',name:'Vulcanizer'}).id,'vulcanizer');
assert.equal(roamer.survival.vehicleHealth,82);
assert.equal(streetSpotAction(roamer,{id:'pavilion',kind:'landmark',name:'Cultural Pavilion'}).id,'landmark');
assert.equal(roamer.cash,29100);assert.equal(roamer.connections,2);
assert.equal(streetSpotAction(roamer,{id:'pavilion',kind:'landmark',name:'Cultural Pavilion'}).id,'landmark');
assert.equal(roamer.cash,29100);assert.equal(roamer.energy,86,'second visit grants once/day breather');
assert.equal(streetSpotAction(roamer,{id:'pavilion',kind:'landmark',name:'Cultural Pavilion'}).id,'landmark');
assert.equal(roamer.energy,86,'third same-day visit does not farm free unlimited energy');
console.log('Wuse 2: four signal cycles, red-light stop and release, connected traffic loops, and two driven plaza routes passed.');
