import {lugbeNodes,lugbeRoads,lugbeStops} from './lugbeData.mjs';
import {asokoroNodes,asokoroRoads,asokoroStops} from './asokoroData.mjs';
import {lakeNodes,lakeRoads,lakeStops} from './lakefrontData.mjs';
import {wuseNodes,wuseLinks,edgePoint,projectEdge} from './wuseMap.mjs';
export const X=[-416,-211,0,229,461], Z=[-516,-252,0,234,489];
export const districts=[
  {id:'home',name:'Corpers’ Lodge',short:'Lodge',area:'Garki · Area 10',x:18,z:234,side:1,axis:'h',color:0x72cfb5},
  {id:'dispatch',name:'Area 10 Dispatch',short:'Area 10',area:'Garki · Area 10',x:229,z:302,side:-1,axis:'v',color:0xffb36d},
  {id:'secretariat',name:'Federal Secretariat',short:'Secretariat',area:'Central Area',x:229,z:-95,side:1,axis:'v',color:0x8cd0f3},
  {id:'office',name:'Unity House Offices',short:'Offices',area:'Central Business District',x:317,z:0,side:1,axis:'h',color:0x9cbef9},
  {id:'market',name:'Wuse Market',short:'Wuse',area:'Wuse · Zone 5',x:-211,z:-136,side:-1,axis:'v',color:0xfad690},
  {id:'print',name:'Utako Print & Copy',short:'Print shop',area:'Utako',x:-320,z:234,side:1,axis:'h',color:0xcab0e9},
  {id:'wholesale',name:'Jabi Wholesale Depot',short:'Wholesale',area:'Jabi',x:-416,z:-355,side:1,axis:'v',color:0xeca88a},
  {id:'fuel',name:'Utako Fuel Stop',short:'Fuel',area:'Utako',x:-211,z:106,side:1,axis:'v',color:0x9cddb7},
  {id:'clinic',name:'Garki Community Clinic',short:'Clinic',area:'Garki',x:-99,z:489,side:-1,axis:'h',color:0x96dbb4},
  {id:'studio',name:'Maitama Events Studio',short:'Studio',area:'Maitama',x:354,z:-516,side:1,axis:'h',color:0xd3b3fb},
  {id:'plaza',name:'Banex Loading Court',short:'Banex',area:'Wuse 2 · Aminu Kano Crescent',link:[32,45,.63,-1],color:0xefd79a},
  {id:'emab',name:'Emab Retail Plaza',short:'Emab',area:'Wuse 2 · Aminu Kano Crescent',link:[41,32,.68,-1],color:0xffc48a,landmark:true},
  {id:'ap',name:'A.P. Plaza',short:'A.P. Plaza',area:'Wuse 2 · Adetokunbo Ademola Crescent',link:[34,37,.63,1],color:0x9be3dd,landmark:true},
  {id:'wusepark',name:'Crescent Green',short:'Green',area:'Wuse 2 · Ahmadu Bello Way',link:[34,35,.63,1],color:0xa9de9a,landmark:true},
  {id:'mpape',name:'Seyi’s House',short:'Mpape',area:'Mpape · Hill Road',x:461,z:-413,side:-1,axis:'v',color:0x85d9ae,landmark:true},
  {id:'mpapePickup',name:'Mpape Junction Taxi Stop',short:'Mpape Taxi Stop',area:'Mpape · Hill Road',x:461,z:-320,side:-1,axis:'v',color:0xedd185,landmark:true,hidden:true},
  {id:'benson',name:'Uncle Benson’s House',short:'Maitama',area:'Maitama',x:400,z:-516,side:-1,axis:'h',color:0xc7c0e8,landmark:true},
  {id:'dakibiyu',name:'Dakibiyu Rooms',short:'Dakibiyu',area:'Dakibiyu · Behind Jabi Park',x:-416,z:-104,side:1,axis:'v',color:0xecb87b,landmark:true},
  {id:'repair',name:'Ifeanyi’s Repairs',short:'Repairs',area:'Wuse 2 · Banex side street',link:[42,32,.36,1],color:0xa4d5e1,landmark:true},
  {id:'tailor',name:'Hauwa’s Alterations',short:'Tailor',area:'Dakibiyu · Service lane',x:-416,z:-47,side:-1,axis:'v',color:0xdbb6cd,landmark:true},
  {id:'cleanupdrop',name:'Recycling Service Yard',short:'Service yard',area:'Wuse 2 · Cairo Crescent',link:[35,38,.70,1],color:0xaddd9a,landmark:true,hidden:true},
];
districts.push(...lakeStops,...asokoroStops,...lugbeStops);
export const places=Object.fromEntries(districts.map(d=>[d.id,d]));
const graph=new Map();
export const streets=[];
const omitted=new Set(['0:0:h','3:0:v','0:3:v','4:2:h','1:3:h']);
const key=(r,c)=>r*5+c;
function add(r,c,t){
  if(omitted.has(r+':'+c+':'+t))return;
  const a=key(r,c),b=key(t==='h'?r:r+1,t==='h'?c+1:c);
  const x=X[c],z=Z[r],u=X[b%5],v=Z[Math.floor(b/5)];
  const w=t==='h'?(r===2?11:8.3):(c===2?11.6:8.3);
  const length=Math.hypot(u-x,v-z);
  const e={a,b,x,z,u,v,w,length,axis:t,dx:(u-x)/length,dz:(v-z)/length};
  streets.push(e);
  (graph.get(a)??graph.set(a,[]).get(a)).push([b,length]);(graph.get(b)??graph.set(b,[]).get(b)).push([a,length]);
}
for(let r=0;r<5;r++)for(let c=0;c<5;c++){if(r<4)add(r,c,'v');if(c<4)add(r,c,'h');}
export const center=id=>id<25?{x:X[id%5],z:Z[Math.floor(id/5)]}:{x:(wuseNodes[id]??lakeNodes[id]??asokoroNodes[id]??lugbeNodes[id])[0],z:(wuseNodes[id]??lakeNodes[id]??asokoroNodes[id]??lugbeNodes[id])[1]};
for(const [a,b,w,name] of wuseLinks){
  const {x,z}=center(a),{x:u,z:v}=center(b),length=Math.hypot(u-x,v-z),dx=(u-x)/length,dz=(v-z)/length;
  streets.push({a,b,x,z,u,v,w,length,dx,dz,axis:'d',signalAxis:Math.abs(dx)>Math.abs(dz)?'h':'v',name,wuse:true});
  (graph.get(a)??graph.set(a,[]).get(a)).push([b,length]);(graph.get(b)??graph.set(b,[]).get(b)).push([a,length]);
}
for(const [a,b,w,name] of [...lakeRoads,...asokoroRoads,...lugbeRoads]){
 const {x,z}=center(a),{x:u,z:v}=center(b),length=Math.hypot(u-x,v-z);
 streets.push({a,b,x,z,u,v,w,length,dx:(u-x)/length,dz:(v-z)/length,axis:z===v?'h':'v',name,...(a>=60||b>=60?{lugbe:true}:a>=53||b>=53?{asokoro:true}:{lake:true})});
 (graph.get(a)??graph.set(a,[]).get(a)).push([b,length]);(graph.get(b)??graph.set(b,[]).get(b)).push([a,length]);
}
for(const p of districts)if(p.link){
  const [a,b,t,side]=p.link,e=streets.find(e=>e.a===a&&e.b===b);
  Object.assign(p,edgePoint(e,t),{nx:-e.dz*side,nz:e.dx*side,side,edge:e,doorOffset:16});
}
export const wuseStreets=streets.filter(e=>e.wuse);
export const districtBounds={minX:-655,maxX:779,minZ:-987,maxZ:765};

export function roadway(x,z){
  for(const e of streets){const rx=x-e.x,rz=z-e.z,along=rx*e.dx+rz*e.dz;if(along>=-e.w&&along<=e.length+e.w&&Math.abs(-rx*e.dz+rz*e.dx)<=e.w)return true;}
  return false;
}
function edgeAt(p){
  let best=Infinity, edge=null, proj=null;
  for(const e of streets){
    const {x,z}=projectEdge(e,p);
    const d=(p.x-x)**2+(p.z-z)**2;
    if(d<best){best=d;edge=e;proj={x,z};}
  }
  return {edge,proj};
}
export const doorFor=p=>p.edge?{x:p.x+p.nx*p.doorOffset,z:p.z+p.nz*p.doorOffset}:p.axis==='h'?{x:p.x,z:p.z+p.side*16}:{x:p.x+p.side*16,z:p.z};
export function routeBetween(from,to){
  const st=edgeAt(from), dst=edgeAt(to), open=new Set(graph.keys());
  const distances=new Map(),parents=new Map(), candidates=[st.edge.a,st.edge.b];
  for(const a of candidates){const p=center(a);distances.set(a,Math.hypot(p.x-st.proj.x,p.z-st.proj.z));}
  while(open.size){
    let id=null,r=Infinity;for(const a of open)if((distances.get(a)??Infinity)<r){r=distances.get(a);id=a;}
    if(id===null)break;open.delete(id);
    for(const [a,w] of graph.get(id)){
      if(r+w<(distances.get(a)??Infinity)){distances.set(a,r+w);parents.set(a,id);}
    }
  }
  let best=Infinity,last=null;
  for(const a of [dst.edge.a,dst.edge.b]){
    const p=center(a), r=distances.get(a)+Math.hypot(p.x-dst.proj.x,p.z-dst.proj.z);
    if(r<best){best=r;last=a;}
  }
  if(st.edge===dst.edge&&Math.hypot(st.proj.x-dst.proj.x,st.proj.z-dst.proj.z)<=best){
    return {points:[st.proj,dst.proj],distance:Math.hypot(st.proj.x-dst.proj.x,st.proj.z-dst.proj.z)};
  }
  const path=[];let j=last;while(j!==undefined&&j!==null){path.unshift(center(j));j=parents.get(j);}
  return {points:[st.proj,...path,dst.proj],distance:best};
}
export function atStop(x,z,r=17){
  let best=null;
  for(const p of districts){const d=Math.hypot(x-p.x,z-p.z);if(d<r){r=d;best=p;}}
  return best;
}
export const roadLength=streets.reduce((sum,e)=>sum+e.length,0);
export function nearJunction(x,z,r=7.5){
  for(const e of streets)if(Math.hypot(e.x-x,e.z-z)<r||Math.hypot(e.u-x,e.v-z)<r)return true;
  return false;
}
export function driveStep(s,k,dt,vehicles=[]){
  const old=s.vel, a=Math.abs(old);
  let slip=Number.isFinite(s.slip)?s.slip:0;
  if(!k.down||k.up)s.brakeLock=false;
  if(k.space)s.vel*=Math.pow(.032,dt);
  else if(k.down&&(old>.02||s.brakeLock||k.stopHold)){s.brakeLock=true;s.vel=Math.max(0,old-24*dt);}
  else if(k.down&&!k.up)s.vel=Math.max(-7,old-6.9*dt);
  else if(k.up)s.vel=Math.min(32,old+(old<0?16:(10.4-.18*a)+(Math.abs(slip)>.4?1.6:0))*dt);
  else s.vel*=Math.pow(.49,dt);

  const yawRate=k.turn&&Math.abs(s.vel)>.10
    ?Math.sign(s.vel)*k.turn*Math.min(1,Math.abs(s.vel)/2.2)*(1.73-.75*Math.min(1,a/32))*(k.space?1.28:1):0;
  s.yaw+=yawRate*dt;

  // Lateral tire slip: crisp grip at normal speeds, progressive drift on handbrake or high-speed cornering.
  const highDrift=Boolean(k.space)||(a>23&&Math.abs(k.turn||0)>.7);
  const grip=k.space?3.2:highDrift?7.2:16;
  const centrifugal=k.space?.64:highDrift?.34:.12;
  slip-=yawRate*a*centrifugal*dt;
  slip*=Math.exp(-grip*dt);
  if(Math.abs(slip)<.02)slip=0;
  s.slip=Math.max(-9,Math.min(9,slip));

  if(Math.abs(s.vel)<.04&&Math.abs(s.slip)<.04){s.vel=0;s.slip=0;return 0;}
  const fx=Math.sin(s.yaw),fz=-Math.cos(s.yaw),rx=Math.cos(s.yaw),rz=Math.sin(s.yaw);
  const x=s.x+(fx*s.vel+rx*s.slip)*dt,z=s.z+(fz*s.vel+rz*s.slip)*dt;
  const hitVehicle=(cx,cz)=>vehicles.find(v=>Math.hypot(v.x-cx,v.z-cz)<(v.half?Math.max(1.33,1.28+v.half*.51):2.32)&&Math.hypot(v.x-s.x,v.z-s.z)>Math.hypot(v.x-cx,v.z-cz));
  const blocked=(cx,cz)=>Boolean(hitVehicle(cx,cz));
  const hit=hitVehicle(x,z);
  if(hit){
    const mx=x-s.x,mz=z-s.z,stepLen=Math.hypot(mx,mz);
    const nx=hit.x-s.x,nz=hit.z-s.z,nLen=Math.hypot(nx,nz)||1;
    const ux=nx/nLen,uz=nz/nLen,tx=-uz,tz=ux;
    const along=mx*tx+mz*tz,cx=s.x+tx*along,cz=s.z+tz*along;
    const align=Math.abs((mx/Math.max(1e-6,stepLen))*ux+(mz/Math.max(1e-6,stepLen))*uz);
    if(align<.62&&Math.abs(along)>stepLen*.32&&roadway(cx,cz)&&!blocked(cx,cz)){
      const normalImpact=Math.hypot(s.vel,s.slip)*align;
      const sign=Math.sign(s.vel)||1;
      const slideYaw=Math.atan2((cx-s.x)*sign,-(cz-s.z)*sign);
      const yawDiff=Math.atan2(Math.sin(slideYaw-s.yaw),Math.cos(slideYaw-s.yaw));
      s.yaw+=yawDiff*Math.min(.26,2.8*dt);
      s.x=cx;s.z=cz;s.vel*=Math.pow(.48,dt*2.4);s.slip*=.45;
      if(normalImpact>4.5){s.vel*=.76;return normalImpact;}
      return 0;
    }
    const impact=Math.hypot(s.vel,s.slip);s.vel=0;s.slip=0;
    return impact>3.5?impact:0;
  }
  if(!roadway(x,z)){
    const mx=x-s.x,mz=z-s.z,stepLen=Math.hypot(mx,mz);
    const {edge}=edgeAt(s);
    const candidates=[];
    if(edge){
      const along=mx*edge.dx+mz*edge.dz;
      candidates.push([s.x+edge.dx*along,s.z+edge.dz*along]);
    }
    candidates.push([x,s.z],[s.x,z]);
    for(const [cx,cz] of candidates){
      if(!roadway(cx,cz)||blocked(cx,cz))continue;
      const slideLen=Math.hypot(cx-s.x,cz-s.z);
      const ratio=slideLen/Math.max(1e-6,stepLen);
      if(ratio<=.28)continue;
      const normalImpact=Math.hypot(s.vel,s.slip)*Math.sqrt(Math.max(0,1-ratio*ratio));
      const sign=Math.sign(s.vel)||1;
      const slideYaw=Math.atan2((cx-s.x)*sign,-(cz-s.z)*sign);
      const yawDiff=Math.atan2(Math.sin(slideYaw-s.yaw),Math.cos(slideYaw-s.yaw));
      s.yaw+=yawDiff*Math.min(.32,3.4*dt);
      s.x=cx;s.z=cz;
      s.vel*=Math.pow(.18+.68*ratio,dt*2.5);
      s.slip*=.4;
      if(normalImpact>5.8){s.vel*=.72;return normalImpact;}
      return 0;
    }
    const impact=Math.hypot(s.vel,s.slip);s.vel=0;s.slip=0;
    return impact>3.5?impact:0;
  }
  s.x=x;s.z=z;return 0;
}
