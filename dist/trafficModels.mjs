import {TAXI_LIVERY} from './taxiDispatch.mjs';
import * as T from './three.mjs';
import {indexedFaces,loftBody,glassShape} from './vehicle.mjs';
const box=new T.BoxGeometry(1,1,1),wheel=new T.CylinderGeometry(1,1,1,14),beamCone=new T.ConeGeometry(.86,4.0,8,1,true);
const colors=new Map();
const blue=0x1e3846, rubber=0x1f2227, chrome=0xc2cccf, darkTrim=0x23282e;
const sedanBody=loftBody([
  [-2.16,.76,.41,.70],[-1.98,.89,.35,.82],[-1.58,.93,.34,.90],[-1.02,.94,.33,.97],
  [-.52,.94,.33,.99],[.22,.94,.33,1.00],[.88,.94,.34,1.01],[1.42,.92,.35,.96],
  [1.92,.89,.38,.92],[2.16,.79,.41,.80]
],.68);
const sedanRoof=indexedFaces([
  [-.65,1.40,-.54],[.65,1.40,-.54],[.60,1.49,-.46],[-.60,1.49,-.46],
  [-.64,1.42,.16],[.64,1.42,.16],[.59,1.50,.16],[-.59,1.50,.16],
  [-.61,1.37,.70],[.61,1.37,.70],[.56,1.45,.62],[-.56,1.45,.62]
],[
  [0,1,2,3],[1,5,6,2],[5,9,10,6],[9,8,11,10],[8,4,7,11],[4,0,3,7],
  [3,2,6,7],[7,6,10,11],[0,4,5,1],[4,8,9,5]
],1.42);
const suvBody=loftBody([
  [-2.44,.86,.44,.79],[-2.22,1.02,.37,.95],[-1.78,1.07,.36,1.05],[-1.12,1.08,.35,1.11],
  [.10,1.08,.35,1.13],[1.32,1.08,.36,1.14],[2.06,1.04,.38,1.10],[2.42,.92,.43,.96]
],.78);
const suvGlass=indexedFaces([
  [-.95,1.11,-1.18],[.95,1.11,-1.18],[.78,1.92,-.54],[-.78,1.92,-.54],
  [-.94,1.12,.30],[.94,1.12,.30],[.78,1.94,.30],[-.78,1.94,.30],
  [-.91,1.10,2.08],[.91,1.10,2.08],[.75,1.89,1.90],[-.75,1.89,1.90]
],[
  [0,1,2,3],[1,5,6,2],[5,9,10,6],[9,8,11,10],[8,4,7,11],[4,0,3,7],
  [3,2,6,7],[7,6,10,11],[0,4,5,1],[4,8,9,5]
],1.48);
const suvRoof=indexedFaces([
  [-.79,1.90,-.54],[.79,1.90,-.54],[.73,1.99,-.45],[-.73,1.99,-.45],
  [-.79,1.92,.30],[.79,1.92,.30],[.73,2.00,.30],[-.73,2.00,.30],
  [-.76,1.87,1.90],[.76,1.87,1.90],[.70,1.96,1.76],[-.70,1.96,1.76]
],[
  [0,1,2,3],[1,5,6,2],[5,9,10,6],[9,8,11,10],[8,4,7,11],[4,0,3,7],
  [3,2,6,7],[7,6,10,11],[0,4,5,1],[4,8,9,5]
],1.92);
const pickupCab=loftBody([
  [-2.32,.80,.43,.75],[-2.08,.94,.36,.89],[-1.62,.98,.35,.96],[-1.00,.98,.35,1.02],
  [-.35,.98,.35,1.04],[.34,.98,.36,1.04],[1.80,.96,.38,1.01],[2.31,.88,.42,.92]
],.74);
const pickupGlass=indexedFaces([
  [-.84,1.02,-1.08],[.84,1.02,-1.08],[.69,1.64,-.52],[-.69,1.64,-.52],
  [-.83,1.03,.24],[.83,1.03,.24],[.68,1.65,.18],[-.68,1.65,.18]
],[[0,1,2,3],[1,5,6,2],[5,4,7,6],[4,0,3,7],[3,2,6,7],[0,4,5,1]],1.32);
const busHull=loftBody([
  [-2.46,.78,.42,.92],[-2.34,.96,.35,1.18],[-2.14,1.01,.34,1.38],[-1.78,1.02,.34,2.02],
  [-.60,1.02,.34,2.14],[.88,1.02,.34,2.14],[2.06,1.01,.35,2.11],[2.46,.94,.39,2.01]
],1.15);
const beamMat=new T.MeshBasicMaterial({color:0xfff1c4,transparent:true,opacity:.13,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending});
const mat=(color,lit=false)=>{
  const key=color+':'+lit;
  if(!colors.has(key)){
    colors.set(key,
      lit?new T.MeshBasicMaterial({color,toneMapped:false}):
      color===blue?new T.MeshPhysicalMaterial({color,roughness:.05,metalness:.16,clearcoat:.98,clearcoatRoughness:.04,envMapIntensity:1.65}):
      color===rubber?new T.MeshStandardMaterial({color,roughness:.92,metalness:0}):
      color===chrome?new T.MeshStandardMaterial({color,roughness:.22,metalness:.80,envMapIntensity:1.35}):
      color===darkTrim?new T.MeshStandardMaterial({color,roughness:.74,metalness:.12}):
      new T.MeshPhysicalMaterial({color,roughness:.28,metalness:.30,clearcoat:.78,clearcoatRoughness:.12,envMapIntensity:1.25})
    );
  }
  return colors.get(key);
};
export function trafficVehicle(kind,color,shadow){
  if(kind==='taxi')color=TAXI_LIVERY.body;
  const g=new T.Group();g.name='traffic-'+kind;
  const wheels=[],tails=[],heads=[],blinkL=[],blinkR=[],beams=[],crowns=[];
  let blinkPhase=0;
  const make=(w,h,d,x,y,z,c,geo=box,lit=false,target=g)=>{
    const o=new T.Mesh(geo,mat(c,lit));o.position.set(x,y,z);o.scale.set(w,h,d);
    o.castShadow=geo!==wheel&&!lit&&(geo!==box||(w>.78&&d>1.25));o.receiveShadow=!lit;target.add(o);return o;
  };
  const tyres=(xs,z,r,y)=>{
    for(const x of xs){
      const parent=new T.Group();parent.position.set(x,y,z);g.add(parent);wheels.push({parent,r});
      make(r,.18,r,0,0,0,rubber,wheel,false,parent).rotation.z=Math.PI/2;
      make(r*.58,.192,r*.58,0,0,0,chrome,wheel,false,parent).rotation.z=Math.PI/2;
      make(r*.24,.202,r*.24,0,0,0,darkTrim,wheel,false,parent).rotation.z=Math.PI/2;
    }
  };
  if(kind==='bike'){
    shadow?.(0,.02,0,.47,1.11,.39,g);
    tyres([0],-.68,.27,.27);tyres([0],.75,.27,.27);
    make(.17,.30,1.04,0,.52,.04,0x494d52);
    make(.22,.22,.34,0,.42,-.04,chrome);
    make(.06,.06,.78,.11,.36,.34,chrome).rotation.x=-.08;
    make(.32,.25,.52,0,.81,-.15,color);
    make(.28,.11,.50,0,.94,.28,rubber);
    make(.06,.61,.08,0,.66,-.62,chrome).rotation.x=-.26;
    make(.21,.05,.24,0,.56,-.64,color);
    make(.62,.042,.067,0,1.00,-.51,rubber);
    heads.push(make(.22,.13,.08,0,.86,-.68,0xffe8bf,box,true));
    tails.push(make(.22,.11,.09,0,.83,.77,0xc35248,box,true));
    blinkL.push(make(.07,.06,.07,-.19,.84,.72,0x4c3b20,box,true));
    blinkR.push(make(.07,.06,.07,.19,.84,.72,0x4c3b20,box,true));
    make(.31,.30,.22,0,1.00,.11,0x314d5b);make(.4,.46,.29,0,1.31,-.11,0x826848).rotation.x=-.38;
    make(.38,.12,.31,0,1.32,-.09,0xd59f47);
    make(.29,.30,.27,0,1.66,-.23,0x263c47);make(.24,.10,.048,0,1.67,-.378,blue);
    for(const side of [-1,1]){
      make(.095,.40,.105,side*.16,1.23,-.32,0x826848).rotation.x=-.74;
      make(.11,.34,.125,side*.151,.82,.10,0x314d5b).rotation.x=-.83;
    }
  }else{
    const bus=kind==='minibus',van=kind==='van',truck=kind==='pickup',taxi=kind==='taxi',suv=kind==='prado';
    const tall=bus||van,w=suv?2.16:tall?2.04:truck?1.95:1.86,length=suv?4.90:tall?4.96:truck?4.67:4.36;
    shadow?.(0,.016,0,w*.61,length*.54,.40,g);
    const bodyGeo=suv?suvBody:tall?busHull:truck?pickupCab:sedanBody;
    make(1,1,1,0,0,0,color,bodyGeo);
    make(w*.96,.12,length+.06,0,.38,0,darkTrim);
    make(w*.56,.20,.06,0,.62,-length*.5-.02,0x15191e);
    make(w*.52,.032,.07,0,.68,-length*.5-.03,chrome);
    make(.42,.12,.03,0,.61,length*.5+.035,0xe8efe4);
    make(.42,.032,.034,0,.655,length*.5+.036,0x1e5c45);
    make(.42,.11,.03,0,.53,-length*.5-.032,0xe8efe4);
    make(.07,.07,.18,-w*.31,.33,length*.5-.04,chrome);
    const base=suv?1.56:tall?1.68:1.25, h=suv?.78:tall?.91:.52,z=tall?.01:truck?-.70:.06,L=suv?3.56:tall?4.50:truck?1.70:2.20;
    if(suv){
      make(1,1,1,0,0,0,blue,suvGlass);
      make(1,1,1,0,0,0,color,suvRoof);
    }else if(tall){
      make(w*.82,.60,.05,0,1.68,-2.08,blue).rotation.x=.30;
      make(w*.78,.54,.05,0,1.70,2.47,blue);
      for(const f of [-1,1]){
        const n=bus?4:1;
        for(let i=0;i<n;i++){
          const at=van?-1.50:-.95+i*1.02;
          make(.045,.50,(van?1.02:.86),f*1.00,1.70,at,blue);
        }
      }
    }else if(truck){
      make(1,1,1,0,0,0,blue,pickupGlass);
      make(1.38,.08,.82,0,1.67,-.20,color);
    }else{
      make(1,1,1,0,0,0,blue,glassShape);
      make(1,1,1,0,0,0,color,sedanRoof);
    }
    for(const f of [-1,1]){
      make(.022,.025,.16,f*(w*.492),.88,z-.25,chrome);
      make(.020,.048,length*.72,f*(w*.496),.54,0,darkTrim);
      if(bus||taxi){
        make(.032,.17,length*.94,f*(w*.505),.80,0,taxi?TAXI_LIVERY.stripe:0x286049);
        make(.032,.05,length*.91,f*(w*.505),.91,0,0x134a35);
      }
      const hy=tall?.84:.76;
      heads.push(make(.26,.11,.06,f*w*.34,hy,-length*.5-.026,0xffe7b8,box,true));
      make(.24,.024,.065,f*w*.34,hy-.07,-length*.5-.030,0xfff8e2,box,true);
      const bBucket=f<0?blinkL:blinkR;
      bBucket.push(make(.11,.075,.06,f*w*.44,hy-.01,-length*.5-.022,0x4c3b20,box,true));
      bBucket.push(make(.10,.095,.058,f*w*.45,.79,length*.5+.028,0x4c3b20,box,true));
      tails.push(make(.24,.105,.056,f*w*.32,.79,length*.5+.030,0xc35248,box,true));
      make(.15,.10,.20,f*w*.51,base-.04,z-L/2+.28,darkTrim);
      const beam=new T.Mesh(beamCone,beamMat);
      beam.position.set(f*w*.33,.36,-length*.5-1.88);beam.rotation.x=-Math.PI/2-.06;beam.visible=false;
      g.add(beam);beams.push(beam);
    }
    if(taxi){
      crowns.push(make(.58,.18,.27,0,base+h*.5+.14,.04,0xffdf85,box,true));
      make(.50,.022,1.06,0,.92,-1.52,TAXI_LIVERY.stripe).rotation.x=.08;
      for(const f of [-1,1])make(w*.84,.12,.03,0,.78,f*(length*.5+.008),TAXI_LIVERY.stripe);
    }
    if(truck){
      for(const x of [-.83,.83])make(.13,.24,1.72,x,1.01,1.28,color);
      make(1.63,.19,.115,0,1.01,2.23,color);
      for(const x of [-.37,.37])make(.51,.36,.55,x,1.11,1.24,x>0?0xb99b6e:0x8f735b);
    }
    let suvDriverDoor=null, suvPaxDoor=null;
    if(suv){
      make(1.12,.07,1.02,0,1.12,-1.58,color);
      make(.36,.24,.15,0,.86,length*.5+.07,color,wheel).rotation.x=Math.PI/2;
      make(.22,.22,.16,0,.86,length*.5+.08,darkTrim,wheel).rotation.x=Math.PI/2;
      for(const side of [-1,1]){make(.067,.11,2.67,side*.72,2.05,.35,0xa3adb1);make(.13,.09,2.8,side*1.03,.38,.15,darkTrim);}
      suvDriverDoor=new T.Group();suvDriverDoor.position.set(-1.06,.86,-.82);g.add(suvDriverDoor);
      make(.035,.52,.94,0,.06,.47,color,box,false,suvDriverDoor);
      make(.024,.028,.17,-.02,.24,.72,chrome,box,false,suvDriverDoor);
      make(.024,.38,.74,.05,.52,.50,blue,box,false,suvDriverDoor);
      suvDriverDoor.visible=false;
      suvPaxDoor=new T.Group();suvPaxDoor.position.set(1.06,.86,.08);g.add(suvPaxDoor);
      make(.035,.52,.88,0,.06,.44,color,box,false,suvPaxDoor);
      make(.024,.38,.70,-.05,.52,.44,blue,box,false,suvPaxDoor);
      suvPaxDoor.visible=false;
    }
    if(van)for(const f of [-1,1])make(.043,.20,1.82,f*1.00,1.70,.81,0x879d9d);
    for(const zPos of [-length*.31,length*.31])tyres([-w*.46,w*.46],zPos,.365,.365);
    if(suv){
      g.userData.setDoorOpen=(open=0,driverOpen=0)=>{
        const k=Math.max(0,Math.min(1,open)),kd=Math.max(0,Math.min(1,driverOpen));
        suvPaxDoor.visible=k>.03;suvPaxDoor.rotation.y=k*.62;
        suvDriverDoor.visible=kd>.03;suvDriverDoor.rotation.y=-kd*.78;
      };
    }
  }
  g.userData.animate=(dt,speed=0,braking=false,night=false,blinkDir=null,alert=0)=>{
    blinkPhase=(blinkPhase+dt*5.2)%1;
    const blinkOn=blinkPhase<.55, flashAlert=alert>.05&&Math.floor(alert*14)%2===0;
    const headCol=flashAlert?0xffffff:night?0xfff3c8:0xe8dec2;
    const tailCol=braking?0xff6c50:night?0xd44940:0x9b3e38;
    const leftOn=(blinkDir==='left'||alert>.22)&&blinkOn, rightOn=(blinkDir==='right'||alert>.22)&&blinkOn;
    for(const {parent,r} of wheels)parent.rotation.x-=dt*speed/r;
    for(const m of tails)m.material=mat(tailCol,true);
    for(const m of heads)m.material=mat(headCol,true);
    for(const m of blinkL)m.material=mat(leftOn?0xffb32b:0x4c3b20,true);
    for(const m of blinkR)m.material=mat(rightOn?0xffb32b:0x4c3b20,true);
    for(const m of crowns)m.material=mat(night?0xffec9c:0xf2ce6a,true);
    for(const b of beams)b.visible=Boolean(night||alert>.05);
  };
  return g;
}
