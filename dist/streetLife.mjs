import {edgePoint,projectEdge,wuseSignals,signalPhase} from './wuseMap.mjs';

export const vehicleTypes={
  car:{half:2.15,width:.98,speed:11.9},
  taxi:{half:2.15,width:.98,speed:10.8},
  minibus:{half:2.58,width:1.10,speed:9.6},
  van:{half:2.58,width:1.12,speed:10.3},
  pickup:{half:2.44,width:1.04,speed:10.1},
  prado:{half:2.44,width:1.08,speed:10.9},
  bike:{half:1.02,width:.38,speed:11.6},
};

export function routeFromNodes(streets,ids){
  const result=ids.slice(1).map((b,i)=>{
    const a=ids[i],edge=streets.find(e=>e.a===a&&e.b===b||e.b===a&&e.a===b);
    return edge?{edge,reverse:edge.a!==a}:null;
  });
  return result.every(Boolean)?result:null;
}
export function makeStreetCar(route,type,fraction,id){
  const spec=vehicleTypes[type];
  const total=route.reduce((n,l)=>n+l.edge.length,0);
  let along=total*((fraction%1+1)%1),leg=0;
  while(along>=route[leg].edge.length&&leg<route.length-1){along-=route[leg].edge.length;leg++;}
  const car={route,type,id,leg,along,speed:spec.speed*(.85+(id%5)*.061),half:spec.half,width:spec.width,lane:type==='bike'?5.45:3.15,currentSpeed:0,braking:false};
  return Object.assign(car,carPosition(car));
}
export function carPosition(car){
  const {edge,reverse}=car.route[car.leg],active=reverse?-1:1;
  const p=edgePoint(edge,reverse?1-car.along/edge.length:car.along/edge.length,Math.min(edge.w-1,car.lane)*active);
  return {...p,heading:-Math.atan2(edge.dx*active,-edge.dz*active)};
}
function leadGap(car,vehicles,player){
  const l=car.route[car.leg],n=car.route[(car.leg+1)%car.route.length];
  let gap=Infinity;
  for(const v of vehicles){
    if(v===car||Math.abs(v.lane-car.lane)>1.45)continue;
    const r=v.route[v.leg],diff=(r.edge===l.edge&&r.reverse===l.reverse)?v.along-car.along:
      (r.edge===n.edge&&r.reverse===n.reverse)?l.edge.length-car.along+v.along:Infinity;
    if(diff>=0)gap=Math.min(gap,diff-v.half-car.half-1.5);
  }
  if(player&&Math.hypot(player.x-car.x,player.z-car.z)<37){
    const {edge,reverse}=l,at=projectEdge(edge,player),ax=reverse?-1:1;
    const p=(at.x-edge.x)*edge.dx+(at.z-edge.z)*edge.dz, lead=(reverse?edge.length-p:p)-car.along;
    const lateral=(-edge.dz*(player.x-at.x)+edge.dx*(player.z-at.z))*ax;
    if(lead>=0&&Math.abs(lateral-Math.min(edge.w-1,car.lane))<car.width+1.02)gap=Math.min(gap,lead-car.half-3.30);
  }
  return gap;
}
export function updateStreetTraffic(vehicles,dt,time,player){
  if(!dt)return;
  const travel=vehicles.map(c=>{
    const l=c.route[c.leg],{edge,reverse}=l,end=reverse?edge.a:edge.b;
    const blocked=wuseSignals.has(end)&&signalPhase(end,time,edge.signalAxis)!=='green';
    const line=edge.length-edge.w-4-c.half;
    const signalGap=blocked&&c.along<=line+.001?line-c.along:Infinity;
    const allowed=Math.max(0,Math.min(signalGap,leadGap(c,vehicles,player)));
    const wanted=Math.min(c.speed,Math.sqrt(8.4*allowed));
    const rate=wanted<c.currentSpeed?9.7:3.5;
    const speed=c.currentSpeed+Math.max(-dt*rate,Math.min(dt*rate,wanted-c.currentSpeed));
    return [Math.min(allowed,speed*dt),wanted];
  });
  vehicles.forEach((car,i)=>{
    const [step,wanted]=travel[i],old=car.currentSpeed;
    const edge=car.route[car.leg].edge;
    car.currentSpeed=step/dt;car.braking=car.currentSpeed<old-.07||wanted<.1;
    car.along+=step;
    if(car.along>=edge.length){car.along-=edge.length;car.leg=(car.leg+1)%car.route.length;}
    const p=carPosition(car),delta=Math.atan2(Math.sin(p.heading-car.heading),Math.cos(p.heading-car.heading));
    car.x=p.x;car.z=p.z;car.heading+=delta*(1-Math.exp(-9*dt));
  });
}

// Foot traffic has a purpose: walking to a stand, waiting, or working the counter.
export function pavementBeat(person,time){
  const span=Math.max(1,Math.hypot(person.b.x-person.a.x,person.b.z-person.a.z));
  if(person.role==='vendor'||person.role==='chat')return {...person.a,blend:0,talk:Math.sin(time*1.27+person.phase)>.15,dir:1};
  const walk=span/(person.role==='loader'?1.15:1.45),dwell=person.role==='queue'?7:person.role==='loader'?2.6:1.7;
  const period=2*(walk+dwell),cycle=((time+person.phase)%period+period)%period;
  const outbound=cycle<walk+dwell;
  const local=outbound?cycle:cycle-walk-dwell;
  const u=Math.min(1,local/walk),k=outbound?u:1-u;
  return {x:person.a.x+(person.b.x-person.a.x)*k,z:person.a.z+(person.b.z-person.a.z)*k,dir:outbound?1:-1,
    blend:local<walk?.56:0,talk:local>=walk&&person.role==='queue'};
}
