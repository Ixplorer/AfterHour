// Pure taxi dispatch and recovery rules. Stage values stay compatible with older saves.
export const RidePhase=Object.freeze({AWAITING_PICKUP:'pickup',IN_TRANSIT:'drop'});
export const TAXI_LIVERY=Object.freeze({body:0x187651,stripe:0xf3f3e8});
export const STOP_RADIUS=6.5, STOP_SPEED=1.4, STOP_HOLD=.65;
export const MEDICAL_RATE=.20;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const health=(n,fallback=100)=>Number.isFinite(n)?clamp(n,0,100):fallback;
export function isAfterHoursMinute(minute){
  if(!Number.isFinite(minute))return false;
  const m=((Math.floor(minute)%1440)+1440)%1440;
  return m>=1080||m<330;
}
export function quoteFare(meters,destination,opts={}){
 const surge=opts.surge??(isAfterHoursMinute(opts.minute)?1.2:1);
 const tier=['studio','benson'].includes(destination)?'Premium':meters>=800?'Cross-city':surge>1?'After Hours':'Standard';
 const surcharge=tier==='Premium'?350:tier==='Cross-city'?200:0;
 const fare=Math.round(((600+meters*3.1+surcharge)*surge)/50)*50;
 return {tier,fare,surge};
}
export function curbZone(place,roadway){
 if(!place)return null;
 const x=place.x+(place.nx??(place.axis==='v'?place.side:0))*5.6;
 const z=place.z+(place.nz??(place.axis==='h'?place.side:0))*5.6;
 return {...place,...(roadway(x,z)?{x,z}:{}),radius:STOP_RADIUS};
}
export function stopProgress(previous,actor,zone,dt){
 if(!zone||!Number.isFinite(actor.vel))return 0;
 return Math.abs(actor.vel)<=STOP_SPEED&&Math.hypot(actor.x-zone.x,actor.z-zone.z)<=zone.radius
   ?Math.min(STOP_HOLD,previous+Math.max(0,dt)):0;
}
export function crashImpact(integrity,driver,impact){
 const force=Math.max(0,Number.isFinite(impact)?impact:0);
 const vehicleHealth=health(health(integrity)-force*2.25);
 const exploded=integrity>0&&vehicleHealth===0;
 const driverDamage=Math.max(0,force-9)*1.35+(exploded?44:0);
 const driverHealth=health(health(driver)-driverDamage);
 return {vehicleHealth,driverHealth,exploded,hospitalized:driverHealth===0};
}
export function medicalBill(cash){
 const available=Math.max(0,Number.isFinite(cash)?cash:0);
 const paid=Math.min(available,Math.round(available*MEDICAL_RATE));
 return {cash:Math.max(0,available-paid),paid};
}
export function harshWear(dt,speed,turn){
 return Math.max(0,Math.abs(speed)*Math.abs(turn)-13)*Math.max(0,dt)*.23;
}
const nonTaxis=['car','minibus','van','bike','pickup','car','prado','bike'];
export function streetVehicleType(id){
 return id%5===2?'taxi':nonTaxis[(id-Math.floor((id+2)/5))%nonTaxis.length];
}
export function eligibleStreetTaxi(actor,vehicles){
 return vehicles.filter(v=>!v.taken&&v.type==='taxi'&&v.currentSpeed<=2.1&&Math.hypot(v.x-actor.x,v.z-actor.z)<=7.2)
  .sort((a,b)=>Math.hypot(a.x-actor.x,a.z-actor.z)-Math.hypot(b.x-actor.x,b.z-actor.z))[0]??null;
}
export function roadChevrons(points,{spacing=9,maxDistance=105,max=12}={}){
 const marks=[];let covered=0,at=7;
 for(let i=1;i<points.length&&marks.length<max&&covered<maxDistance;i++){
  const a=points[i-1],b=points[i],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
  if(len<.1)continue;
  while(at<=covered+len&&at<=maxDistance&&marks.length<max){
   const f=(at-covered)/len;
   marks.push({x:a.x+dx*f,z:a.z+dz*f,yaw:Math.atan2(-dx,-dz)});
   at+=spacing;
  }
  covered+=len;
 }
 return marks;
}
