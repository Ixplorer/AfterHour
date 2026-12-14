import {avenue, kiosk, market, onRoad} from './roads.mjs';
import {WALK_SPEED} from './gait.mjs';
export {onRoad};
export const duration=130;
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const near=(x,z,tx,tz,r)=>Math.hypot(x-tx,z-tz)<=r;
export function makeRun(){return {mode:'pickup',x:kiosk.x-2,z:-1,yaw:0,vel:0,t:0,condition:100,hits:0,cool:0,route:'',pedal:0};}
export function step(s,dt,k,traffic){
  s.t+=dt;s.cool=Math.max(0,s.cool-dt);
  const straight=k.straight??(+k.up-+k.down),turn=k.turn??(+k.right-+k.left);
  if(s.mode!=='drive'){
    if(!turn&&!straight)return;
    const n=Math.max(1,Math.hypot(turn,straight));
    const [xmin,xmax,zmin,zmax]=s.walkBounds??[4,21,-32,3];
    const nx=clamp(s.x+turn/n*WALK_SPEED*dt,xmin,xmax),nz=clamp(s.z-straight/n*WALK_SPEED*dt,zmin,zmax);
    s.x=nx;s.z=nz;s.yaw=Math.atan2(turn,straight);return;
  }
  const old=s.vel;
  if(!k.down||k.up)s.brakeLock=false;
  if(k.space)s.vel*=Math.pow(.052,dt);
  else if(k.down&&(old>.02||s.brakeLock)){s.brakeLock=true;s.vel=Math.max(0,s.vel-21*dt);}
  else if(k.down&&!k.up)s.vel=Math.max(-5.7,s.vel-7.0*dt);
  else if(k.up)s.vel=Math.min(25,s.vel+(old<0?17:11.8-6.5*Math.abs(old)/25)*dt);
  else s.vel*=Math.pow(.35,dt);
  if(turn&&Math.abs(s.vel)>.11){const gain=Math.min(1,Math.abs(s.vel)/2.4)*((k.space?1.18:1)*(1.72-.70*Math.min(1,Math.abs(s.vel)/25)));s.yaw+=turn*gain*dt*Math.sign(s.vel);}
  if(Math.abs(s.vel)<.04){s.vel=0;return;}
  const pr=s.vel*dt, nx=s.x+Math.sin(s.yaw)*pr,nz=s.z-Math.cos(s.yaw)*pr;
  if(!onRoad(nx,nz)){
    const impact=Math.abs(s.vel)>6.7;
    if(impact&&s.cool===0){s.cool=.7;s.hits++;s.condition=Math.max(0,s.condition-6);s.lastImpact='Kerb hit · parcel −6%';}
    // Allow a shallow glancing slide along the kerb; reverse remains available.
    if(onRoad(nx,s.z)){s.x=nx;s.vel*=.60;}
    else if(onRoad(s.x,nz)){s.z=nz;s.vel*=.60;}
    else s.vel=0;
    return;
  }
  const w=.98+.40*Math.abs(Math.sin(s.yaw)),l=1.25+.72*Math.abs(Math.cos(s.yaw));
  const obs=traffic.find(v=>Math.abs(v.x-nx)<w+1.02&&Math.abs(v.z-nz)<l+1.65 &&
    Math.hypot(v.x-nx,(v.z-nz)*.62)<Math.hypot(v.x-s.x,(v.z-s.z)*.62));
  if(obs){
    if(s.cool===0&&Math.abs(s.vel)>2.4){s.cool=.85;s.hits++;s.condition=Math.max(0,s.condition-14);s.lastImpact='Bump · parcel −14%';}
    s.vel=0;return;
  }
  s.x=nx;s.z=nz;
  if(s.x<-30&&s.z<-52&&s.z>-262)s.route=s.route==='avenue'?'mixed':'bypass';
  if(Math.abs(s.x)<avenue.half&&s.z<-86&&s.z>-232)s.route=s.route==='bypass'?'mixed':s.route||'avenue';
}
export const readyToDeliver=s=>s.mode==='drive'&&near(s.x,s.z,market.x,market.z,5.4)&&Math.abs(s.vel)<3.3;

