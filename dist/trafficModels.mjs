import {TAXI_LIVERY} from './taxiDispatch.mjs';
import * as T from './three.mjs';
const box=new T.BoxGeometry(1,1,1),wheel=new T.CylinderGeometry(1,1,1,14);
const colors=new Map();
const blue=0x1e3846, rubber=0x1f2227, chrome=0xc2cccf, darkTrim=0x23282e;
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
  const wheels=[],tails=[];
  const make=(w,h,d,x,y,z,c,geo=box,lit=false,target=g)=>{
    const o=new T.Mesh(geo,mat(c,lit));o.position.set(x,y,z);o.scale.set(w,h,d);
    o.castShadow=geo===box&&w>.78&&d>1.25;o.receiveShadow=!lit;target.add(o);return o;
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
    make(.22,.13,.08,0,.86,-.68,0xffe8bf,box,true);
    tails.push(make(.22,.11,.09,0,.83,.77,0xc35248,box,true));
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
    const hoodY=tall?.92:.78;
    make(w,.54,length,0,.67,0,color);
    make(w*.94,.16,length*.32,0,hoodY,-length*.30,color).rotation.x=tall?0:.11;
    make(w*.98,.15,length+.08,0,.38,0,darkTrim);
    make(w*.58,.24,.06,0,.63,-length*.5-.02,0x15191e);
    make(w*.54,.035,.07,0,.69,-length*.5-.03,chrome);
    make(.42,.12,.03,0,.63,length*.5+.035,0xe8efe4);
    make(.42,.032,.034,0,.675,length*.5+.036,0x1e5c45);
    make(.07,.07,.18,-w*.31,.33,length*.5-.04,chrome);
    const base=suv?1.56:tall?1.68:1.25, h=suv?.78:tall?.91:.52,z=tall?.01:truck?-.70:.06,L=suv?3.56:tall?4.50:truck?1.70:2.20;
    make(w*.89,h,L,0,base,z,color);
    make(w*.90,.09,L+.03,0,base+h/2+.042,z,color);
    make(w*.82,h*.64,.05,0,base+.04,z-L/2-.06,blue).rotation.x=tall?.08:.34;
    make(w*.80,h*.62,.048,0,base+.04,z+L/2+.05,blue).rotation.x=tall?0:-.24;
    for(const f of [-1,1]){
      const n=bus?4:van?1:2;
      for(let i=0;i<n;i++){
        const at=van?-1.55:z+(i-(n-1)/2)*L/n;
        make(.045,h*.57,(van?1.01:L/n)*.86,f*w*.448,base+.048,at,blue);
      }
      make(.022,.025,.16,f*(w*.498),.89,z-.25,chrome);
      make(.020,.048,length*.74,f*(w*.502),.54,0,darkTrim);
      if(bus||taxi){
        make(.028,.18,length*.97,f*(w*.509),.82,0,taxi?TAXI_LIVERY.stripe:0x286049);
        make(.028,.055,length*.94,f*(w*.509),.93,0,0x134a35);
      }
      make(.28,.12,.06,f*w*.34,.79,-length*.5-.028,0xffe7b8,box,true);
      make(.26,.024,.065,f*w*.34,.71,-length*.5-.031,0xfff8e2,box,true);
      make(.14,.065,.05,f*w*.36,.49,-length*.5-.032,0xffdea8,box,true);
      tails.push(make(.28,.11,.056,f*w*.35,.81,length*.5+.030,0xc35248,box,true));
      make(.16,.11,.22,f*w*.52,base-.01,z-L/2+.30,darkTrim);
    }
    if(taxi){
      make(.60,.19,.28,0,base+h*.5+.15,z,0xffdf85,box,true);
      make(.50,.018,1.12,0,hoodY+.08,-length*.30,TAXI_LIVERY.stripe).rotation.x=.11;
      for(const f of [-1,1])make(w*.86,.14,.026,0,.85,f*(length*.5+.010),TAXI_LIVERY.stripe);
    }
    if(truck){
      for(const x of [-.83,.83])make(.13,.24,1.72,x,1.01,1.28,color);
      make(1.63,.19,.115,0,1.01,2.23,color);
      for(const x of [-.37,.37])make(.51,.36,.55,x,1.11,1.24,x>0?0xb99b6e:0x8f735b);
    }
    if(suv){
      // Prado hood bulge, roof rails, side running boards, and tailgate spare-wheel carrier.
      make(1.12,.08,1.05,0,1.03,-1.62,color);
      make(.36,.24,.15,0,.86,length*.5+.07,color,wheel).rotation.x=Math.PI/2;
      make(.22,.22,.16,0,.86,length*.5+.08,darkTrim,wheel).rotation.x=Math.PI/2;
      for(const side of [-1,1]){make(.067,.13,2.67,side*.72,2.06,.17,0xa3adb1);make(.13,.092,2.8,side*1.03,.38,.15,darkTrim);}
    }
    if(van)for(const f of [-1,1])make(.043,.20,1.82,f*w*.461,1.62,.81,0x879d9d);
    for(const z of [-length*.31,length*.31])tyres([-w*.47,w*.47],z,.365,.365);
  }
  g.userData.animate=(dt,speed=0,braking=false)=>{
    for(const {parent,r} of wheels)parent.rotation.x-=dt*speed/r;
    for(const m of tails)m.material=mat(braking?0xff7257:0xb64a44,true);
  };
  return g;
}
