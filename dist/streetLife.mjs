import {edgePoint,projectEdge,wuseSignals,signalPhase} from './wuseMap.mjs';

export const gridSignals=new Set([6,7,11,12,13,16,17,18]);

export const vehicleTypes={
  car:{half:2.15,width:.98,speed:11.9},
  taxi:{half:2.15,width:.98,speed:10.8},
  minibus:{half:2.58,width:1.10,speed:9.6},
  van:{half:2.58,width:1.12,speed:10.3},
  pickup:{half:2.44,width:1.04,speed:10.1},
  prado:{half:2.44,width:1.08,speed:10.9},
  bike:{half:1.02,width:.38,speed:11.6},
};

export function timePace(minute){
  if(typeof minute!=='number'||Number.isNaN(minute))return 1;
  const m=((minute%1440)+1440)%1440;
  if((m>=450&&m<=570)||(m>=1020&&m<=1170))return .86;
  if(m>=1320||m<=330)return 1.08;
  return 1;
}

function legHeading(leg){
  const a=leg.reverse?-1:1;
  return -Math.atan2(leg.edge.dx*a,-leg.edge.dz*a);
}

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
  const baseLane=type==='bike'?5.45:3.15;
  const car={route,type,id,leg,along,speed:spec.speed*(.85+(id%5)*.061),half:spec.half,width:spec.width,baseLane,lane:baseLane,targetLane:baseLane,currentSpeed:0,braking:false,blinkDir:null,alert:0,hornWait:0,overtakeTimer:0};
  return Object.assign(car,carPosition(car));
}
export function carPosition(car){
  const {edge,reverse}=car.route[car.leg],active=reverse?-1:1;
  const maxLane=Math.max(1.25,edge.w-1.25);
  const clamped=Math.max(1.25,Math.min(maxLane,car.lane));
  const p=edgePoint(edge,reverse?1-car.along/edge.length:car.along/edge.length,clamped*active);
  return {...p,heading:legHeading(car.route[car.leg])};
}
function leadGapAt(car,vehicles,player,laneValue){
  const l=car.route[car.leg],n=car.route[(car.leg+1)%car.route.length];
  let gap=Infinity,playerGap=Infinity;
  const laneClamped=Math.max(1.25,Math.min(Math.max(1.25,l.edge.w-1.25),laneValue));
  for(const v of vehicles){
    if(v===car||Math.abs(v.lane-laneValue)>1.45)continue;
    const r=v.route[v.leg],diff=(r.edge===l.edge&&r.reverse===l.reverse)?v.along-car.along:
      (r.edge===n.edge&&r.reverse===n.reverse)?l.edge.length-car.along+v.along:Infinity;
    if(diff>=0)gap=Math.min(gap,diff-v.half-car.half-1.5);
  }
  if(player&&Math.hypot(player.x-car.x,player.z-car.z)<37){
    const {edge,reverse}=l,at=projectEdge(edge,player),ax=reverse?-1:1;
    const p=(at.x-edge.x)*edge.dx+(at.z-edge.z)*edge.dz, lead=(reverse?edge.length-p:p)-car.along;
    const lateral=(-edge.dz*(player.x-at.x)+edge.dx*(player.z-at.z))*ax;
    if(lead>=0&&Math.abs(lateral-laneClamped)<car.width+1.02){
      playerGap=lead-car.half-3.30;
      gap=Math.min(gap,playerGap);
    }
  }
  return {gap,playerGap};
}
export function updateStreetTraffic(vehicles,dt,time,player,opts={}){
  if(!dt)return;
  const pace=timePace(opts.minute);
  const travel=vehicles.map(c=>{
    const l=c.route[c.leg],n=c.route[(c.leg+1)%c.route.length],{edge,reverse}=l,end=reverse?edge.a:edge.b;
    const axis=edge.signalAxis??edge.axis;
    const hasSignal=wuseSignals.has(end)||(gridSignals.has(end)&&Boolean(axis));
    const blocked=hasSignal&&signalPhase(end,time,axis)!=='green';
    const line=edge.length-edge.w-4-c.half;
    const signalGap=blocked&&c.along<=line+.001?line-c.along:Infinity;
    const {gap:laneGap,playerGap}=leadGapAt(c,vehicles,player,c.lane);
    const base=c.baseLane??(c.type==='bike'?5.45:3.15);
    c.overtakeTimer=Math.max(0,(c.overtakeTimer||0)-dt);
    c.hornWait=Math.max(0,(c.hornWait||0)-dt);
    c.alert=Math.max(0,(c.alert||0)-dt);
    if(edge.w>8.6&&c.type!=='bike'){
      if(laneGap<10&&signalGap>24&&c.along>10&&edge.length-c.along>22&&c.overtakeTimer<=0){
        const alt=c.lane<4.2?Math.min(edge.w-1.45,5.35):base;
        if(Math.abs(alt-c.lane)>1.5){
          const {gap:altGap}=leadGapAt(c,vehicles,player,alt);
          if(altGap>laneGap+7&&altGap>14){c.targetLane=alt;c.overtakeTimer=3.4;}
        }
      }else if(Math.abs(c.lane-base)>.2&&c.overtakeTimer<=0){
        const {gap:baseGap}=leadGapAt(c,vehicles,player,base);
        if(baseGap>11)c.targetLane=base;
      }
    }else c.targetLane=base;
    if(Math.abs((c.targetLane??base)-c.lane)>.02){
      const maxShift=dt*2.4,diff=(c.targetLane??base)-c.lane;
      c.lane+=Math.max(-maxShift,Math.min(maxShift,diff));
    }
    if(playerGap<8.5&&c.currentSpeed>4.4){
      const fresh=c.alert<.2;
      c.alert=1.1;
      if(fresh&&c.hornWait<=0){c.hornWait=6;opts.onAlert?.(c);}
    }
    const turn=Math.atan2(Math.sin(legHeading(n)-legHeading(l)),Math.cos(legHeading(n)-legHeading(l)));
    c.blinkDir=edge.length-c.along<26&&Math.abs(turn)>.35?(turn<0?'right':'left'):null;
    const allowed=Math.max(0,Math.min(signalGap,laneGap));
    const wanted=Math.min(c.speed*pace,Math.sqrt(8.4*allowed));
    const rate=wanted<c.currentSpeed?9.7:3.5;
    const speed=c.currentSpeed+Math.max(-dt*rate,Math.min(dt*rate,wanted-c.currentSpeed));
    return [Math.min(allowed,speed*dt),wanted];
  });
  vehicles.forEach((car,i)=>{
    const [step,wanted]=travel[i],old=car.currentSpeed;
    const edge=car.route[car.leg].edge;
    car.currentSpeed=step/dt;car.braking=car.currentSpeed<old-.07||wanted<.1;
    car.along+=step;
    if(car.along>=edge.length){car.along-=edge.length;car.leg=(car.leg+1)%car.route.length;car.targetLane=car.baseLane??(car.type==='bike'?5.45:3.15);}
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
