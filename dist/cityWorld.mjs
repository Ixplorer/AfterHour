import {roadChevrons,streetVehicleType,TAXI_LIVERY} from './taxiDispatch.mjs';
import {applyTactile} from './tactileMaterials.mjs';
import {furnishLake} from './lakefrontWorld.mjs';
import * as T from './three.mjs';
import {X,Z,streets,districts,places,doorFor,roadway} from './cityMap.mjs';
import {makeCanvasTex,groundBatch,radialPad} from './visuals.mjs';
import {abujaBuilding,cityBuildingKind} from './abujaArchitecture.mjs';
import {softenHeading} from './view.mjs';
import {courier} from './courier.mjs';
import {furnishWuse} from './wuseWorld.mjs';
import {makeStreetCar,updateStreetTraffic,routeFromNodes,carPosition,gridSignals} from './streetLife.mjs';
import {passengerPersona,npcAppearance} from './portraits.mjs';
import {signalPhase} from './wuseMap.mjs';
import {trafficVehicle} from './trafficModels.mjs';
import {buildMarketLife} from './marketLife.mjs';
import {sculptedVehicle} from './vehicle.mjs';
const cube=new T.BoxGeometry(1,1,1), cyl=new T.CylinderGeometry(1,1,1,8),cone=new T.ConeGeometry(1,1,6),ball=new T.SphereGeometry(1,12,7);
const range=(a,b,t)=>a+(b-a)*t;
const mats=new Map();
function mat(color,lit=false){
  const key=color+':'+lit;
  if(!mats.has(key))mats.set(key,lit?new T.MeshBasicMaterial({color,toneMapped:false}):new T.MeshStandardMaterial({color,roughness:.86}));
  return mats.get(key);
}
export function buildCity(scene,gl){
  const props=[],roads=[],pavers=[],fronds=[],foliage=[],cones=[],litBoxes=[],chunks=[],facades=[],walkBlockers=[],axes=new T.Object3D(),col=new T.Color();
  const add=(list,w,h,d,x,y,z,c,rot=0)=>list.push([w,h,d,x,y,z,c,rot]);
  const box=(...x)=>add(props,...x);
  const mesh=(geo,w,h,d,x,y,z,color,{target=scene,lit=false,cast=false}={})=>{
    const o=new T.Mesh(geo,mat(color,lit));o.scale.set(w,h,d);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=!lit;target.add(o);return o;
  };
  function shadow(x,y,z,w,d,opacity,target=scene){
    const o=radialPad(x,y,z,w*2,d*2,0x26242c,Math.min(.58,opacity*1.28));target.add(o);return o;
  }
  function sign(text,w,h,x,y,z,angle=0,bg='#153734'){
    const map=makeCanvasTex('city:sign:'+text,384,96,(c,ww,hh)=>{
      c.fillStyle=bg;c.fillRect(0,0,ww,hh);c.strokeStyle='#efd9aa';c.lineWidth=2;c.strokeRect(5,5,ww-10,hh-10);
      c.fillStyle='#f7e8cd';c.font='800 41px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(text,ww/2,hh/2,ww-22);
    },{repeat:false});
    const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,side:T.DoubleSide,toneMapped:false}));
    o.rotation.y=angle;o.position.set(x,y,z);scene.add(o);
  }
  const eulerTmp=new T.Euler(0,0,0,'YXZ');
  function batchGeo(geo,rows,{kind=null,cast=false,lit=false,rough=.88}={}){
    if(!rows.length)return;
    const cells=new Map();
    for(const r of rows){
      const key=r[0]>450||r[2]>450?'whole':Math.floor(r[3]/170)+':'+Math.floor(r[5]/170);
      if(!cells.has(key))cells.set(key,[]);cells.get(key).push(r);
    }
    for(const cell of cells.values()){
      const m=new T.InstancedMesh(geo,lit?new T.MeshBasicMaterial({toneMapped:false}):new T.MeshStandardMaterial({roughness:rough}),cell.length);
      for(const [i,[w,h,d,x,y,z,c,ry=0,rx=0,rz=0]] of cell.entries()){
        axes.position.set(x,y,z);eulerTmp.set(rx,ry,rz,'YXZ');axes.quaternion.setFromEuler(eulerTmp);
        axes.scale.set(w,h,d);axes.updateMatrix();
        m.setMatrixAt(i,axes.matrix);m.setColorAt(i,col.setHex(c));
      }
      m.receiveShadow=!lit;m.castShadow=cast;if(kind)m.userData.floorKind=kind;m.computeBoundingSphere();scene.add(m);
      const ctr=m.boundingSphere.center;let top=null;
      if(kind&&gl){top=groundBatch(kind,cell);if(top){applyTactile(top.material,kind);scene.add(top);}}
      if(m.boundingSphere.radius<360)chunks.push({m,top,x:ctr.x,z:ctr.z,r:m.boundingSphere.radius});
    }
  }
  const partition=(rows,kind=null,cast=false)=>batchGeo(cube,rows,{kind,cast,rough:.89});
  box(1110,.47,1170,20,-.31,-20,0x626750);
  box(218,.47,640,684,-.31,85,0x626750);
  box(520,.36,560,-445,-.28,505,0x5c634d);
  const drawnJunctions=new Set(),signalLamps=[];
  function lamp(x,z,dir){
    box(.18,5.3,.18,x,2.65,z,0x344252);
    box(.83,.12,.18,x+.37*dir,5.29,z,0x344252);
    litBoxes.push([.52,.08,.29,x+.78*dir,5.24,z,0xffd7a0]);
  }
  for(const e of streets.filter(e=>!e.wuse)){
    const h=e.axis==='h',midX=(e.x+e.u)/2,midZ=(e.z+e.v)/2;
    add(roads,h?e.length+e.w*2:e.w*2,.09,h?e.w*2:e.length+e.w*2,midX,.005,midZ,0x252a34);
    for(let p=32;p<e.length-32;p+=74){
      const px=h?e.x+p:e.x+(p%2?-2.4:2.4),pz=h?e.z+(p%2?-2.4:2.4):e.z+p;
      add(roads,h?7.5:3.1,.015,h?3.1:7.5,px,.045,pz,p%3===0?0x1c212a:0x2b313c);
    }
    for(const s of [-1,1]){
      add(pavers,h?e.length-26:3.1,.18,h?3.1:e.length-26,midX+(h?0:s*(e.w+1.62)),.084,midZ+(h?s*(e.w+1.62):0),0xcfd5df);
      // Recessed storm drainage gutter beside paved roads + double-arm median lamps on wide avenues.
      box(h?e.length-28:.42,.04,h?.42:e.length-28,midX+(h?0:s*(e.w+.08)),.030,midZ+(h?s*(e.w+.08):0),0x1d2329);
      box(h?e.length-25:.13,.02,h?.13:e.length-25,midX+(h?0:s*(e.w-.56)),.057,midZ+(h?s*(e.w-.56):0),0xe7e3ce);
      for(let i=1;i<3;i++){const t=i/3;if(h)lamp(range(e.x,e.u,t),e.z+s*(e.w+2),1);else lamp(e.x+s*(e.w+2),range(e.z,e.v,t),-s);}
    }
    if(e.w>9){
      for(let p=28;p<e.length-28;p+=54){
        const mx=h?e.x+p:e.x,mz=h?e.z:e.z+p;
        box(.20,6.2,.20,mx,3.1,mz,0x344252);
        box(h?1.9:.22,.13,h?.22:1.9,mx,6.18,mz,0x344252);
        for(const d of [-1,1])litBoxes.push([.42,.08,.26,mx+(h?d*.92:0),6.10,mz+(h?0:d*.92),0xffe2ad]);
      }
    }
    for(let p=14;p<e.length-14;p+=10.7){
      box(h?4.6:.16,.015,h?.16:4.6,h?e.x+p:e.x,.059,h?e.z:e.z+p,0xe5bc75);
      if(e.w>9)for(const side of [-1,1])box(h?4.6:.11,.014,h?.11:4.6,h?e.x+p:e.x+side*5.0,.056,h?e.z+side*5.0:e.z+p,0xe4dbc8);
    }
    for(const off of [13,e.length-13])for(let k=0;k<8;k++){
      const t=(k-3.5)*e.w*.219;
      box(h?2.3:.76,.017,h?.76:2.3,h?e.x+off:e.x+t,.064,h?e.z+t:e.z+off,0xf4e8d0);
    }
    for(const [id,x,z] of [[e.a,e.x,e.z],[e.b,e.u,e.v]])if(!drawnJunctions.has(id)){
      drawnJunctions.add(id);
      if([6,7,11,12,13,16,17,18].includes(id)){
        const rRing=new T.Mesh(new T.RingGeometry(2.3,3.1,28),new T.MeshBasicMaterial({color:0xefe5ce,side:T.DoubleSide,transparent:true,opacity:.68,depthWrite:false}));
        rRing.rotation.x=-Math.PI/2;rRing.position.set(x,.058,z);scene.add(rRing);
        const rCore=new T.Mesh(new T.CircleGeometry(2.25,24),new T.MeshStandardMaterial({color:0x4b6a48,roughness:.92}));
        rCore.rotation.x=-Math.PI/2;rCore.position.set(x,.062,z);scene.add(rCore);
      }
      for(const d of [-1,1]){
        box(.23,3.65,.23,x+d*11.2,1.83,z+10.8,0x405160);
        box(.37,.82,.33,x+d*11.2,3.48,z+10.8,0x263541);
        const lite=mesh(ball,.116,.126,.114,x+d*11.2,3.58,z+10.99,d===1?0x82eeb8:0xff845d,{lit:true});lite.userData.signal=true;
        if(gridSignals.has(id))signalLamps.push({id,x,z,lamp:lite,axis:d===1?'v':'h'});
      }
    }
  }
  const architecture={scene,box,tracked:facades,sign};
  const building=(x,z,w,d,kind,seed,options={})=>{
    const a=options.angle??0,dx=Math.cos(a),dz=-Math.sin(a);
    walkBlockers.push({x,z,dx,dz,hw:w*.5,hd:d*.5});
    return abujaBuilding(architecture,{x,z,w,d,kind,seed,...options});
  };
  function rand(seed){return ((Math.imul(1664525,seed)+1013904223)>>>4)%2003/2003;}
  function tree(x,z,h=1){
    const s=Math.max(.75,h);
    box(.28*s,3.1*s,.28*s,x,1.52*s,z,0x5a4636);
    const tones=[0x4d6b43,0x5c7a49,0x6e8550,0x405936];
    for(const [i,dx,dz,y,rx,ry] of [[0,0,0,3.85,1.42,1.02],[1,.74,.38,3.25,1.08,.85],[2,-.68,-.34,3.15,1.05,.82],[3,-.35,.64,3.45,.96,.80]]){
      foliage.push([rx*s,ry*s,rx*s,x+dx*s,y*s,z+dz*s,tones[(Math.abs(Math.round(x+z))+i)%4]]);
    }
  }
  function palm(x,z,h=1,seed=0){
    const s=Math.max(.85,h);
    const bend=(seed%3-1)*.26;
    for(let k=0;k<5;k++){
      const segY=(k+.5)*1.25*s, bx=x+bend*k*.18*s, bz=z+(seed%2?1:-1)*k*.08*s;
      box(.24*(1-k*.09)*s,1.32*s,.24*(1-k*.09)*s,bx,segY,bz,k%2?0x68523f:0x574333);
    }
    const topX=x+bend*.72*s, topZ=z+(seed%2?1:-1)*.32*s, topY=6.25*s;
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3+(seed*.4);
      fronds.push([.38*s,.09*s,2.35*s,topX+Math.sin(a)*1.05*s,topY+.12*s,topZ+Math.cos(a)*1.05*s,i%2?0x4b7743:0x5d894b,a,.38,0]);
    }
  }
  function gardenTree(x,z,s,seed){
    if((seed%4)===0){palm(x,z,s,seed);return;}
    box(.24*s,3*s,.25*s,x,1.48*s,z,0x614d37);
    const shades=[0x536a41,0x617b47,0x758550,0x405937];
    for(const [i,dx,dz,y,r] of [[0,0,0,3.85,1.34],[1,.81,.42,3.18,1.02],[2,-.62,-.38,3.04,.98]]){
      foliage.push([r*s,r*s*.82,r*s,x+dx*s,y*s,z+dz*s,shades[(seed+i+40)%4]]);
    }
  }
  // Avenue palm corridors, Nigerian directional signs & commercial billboards.
  for(let z=-450;z<=420;z+=62)if(!roadway(14.5,z)&&!roadway(-14.5,z)){
    palm(14.8,z,1.05,Math.abs(z));palm(-14.8,z+.8,1.02,Math.abs(z)+1);
  }
  for(const [label,x,z,ang,bg] of [
    ['ABUJA CBD · WUSE II ▲',15.5,-36,0,'#17503f'],['MAITAMA · ASOKORO ▶',-15.5,-248,Math.PI/2,'#17503f'],
    ['GARKI AREA 10 · 60 KM/H',15.5,205,0,'#17503f'],['WUSE MARKET · OPEN DAILY',-194,-118,Math.PI/2,'#263b49'],
    ['ABUJA TECH & SOLAR HUB',208,35,Math.PI/2,'#2e2744'],['JABI LAKE CORRIDOR ▲',-402,-240,0,'#1e4652'],
  ]){
    box(.22,4.4,.22,x,2.2,z,0x3d4752);
    sign(label,5.8,.96,x,4.15,z,ang,bg);
  }
  // Frontage clusters; larger landmark blocks and parks break up the visual grid.
  for(let iz=0;iz<4;iz++)for(let ix=0;ix<4;ix++){
    const a=X[ix],b=X[ix+1],c=Z[iz],d=Z[iz+1],seed=(iz+1)*211+(ix+1)*341;
    for(let k=0;k<10;k++){
      const px=k<5?a+36+(b-a-70)*(k/4):a+37+(b-a-68)*((k-5)/4);
      const pz=k<5?c+25:d-24;
      if(districts.some(p=>Math.hypot(p.x-px,p.z-pz)<48)){tree(px,pz,1.03);continue;}
      const id=iz*37+ix*13+k, kind=cityBuildingKind(px,pz,id);
      if(k%5===2){tree(px-3,pz,1.17);tree(px+10,pz+5,.87);continue;}
      const small=kind==='rooms'||kind==='compound';
      building(px,pz,(small?11:16)+rand(seed+k*41)*7,small?11+rand(id*47)*4:16,kind,id,{
        side:k<5?1:-1,shops:kind==='retail',
        floors:kind==='midrise'?5+id%4:kind==='apartment'?3+id%3:undefined
      });
    }
    // Roofs and leafy compounds behind the shopfronts break up the empty interior blocks.
    for(const [slot,fx,fz] of [[0,.28,.34],[1,.70,.36],[2,.35,.68],[3,.73,.66]]){
      const px=range(a,b,fx),pz=range(c,d,fz);
      if(districts.some(p=>Math.hypot(p.x-px,p.z-pz)<35)||roadway(px,pz))continue;
      const id=iz*21+ix*7+slot, kind=cityBuildingKind(px,pz,id);
      building(px,pz,12+id%6,12+id%4,kind==='glass'?'midrise':kind,id,{side:slot%2?1:-1,angle:slot%2?0:Math.PI/2,lot:false,floors:kind==='midrise'||kind==='glass'?5:undefined});
      if(kind==='compound'||kind==='rooms'){
        const fx2=slot%2?-1:1;
        const nx=px+fx2*(20+id%4),nz=pz+(slot<2?6:-6);
        if(!districts.some(p=>Math.hypot(p.x-nx,p.z-nz)<38)&&!roadway(nx,nz)){
          building(nx,nz,8+id%3,8,kind,id+1,{angle:slot%2?0:Math.PI/2,floors:1,lot:false});
        }
        gardenTree(px+fx2*11,pz-9,1.15,id);
        gardenTree(px-fx2*9,pz+9,1.01,id+1);
      }else tree(px+12,pz+9,.83+slot*.08);
    }
    for(const px of [a+55,b-58])for(const pz of [(c+d)/2-15,(c+d)/2+19])tree(px,pz,1);
  }
  // Maitama edge: close groups of walled homes against a deeper belt of trees.
  for(const [i,x,z] of [[0,285,-545],[1,319,-554],[2,354,-554],[3,440,-549],
                         [4,313,-591],[5,349,-595],[6,387,-600],[7,428,-588],
                         [8,300,-633],[9,361,-635],[10,414,-637]]){
    if(roadway(x,z)||districts.some(p=>Math.hypot(x-p.x,z-p.z)<28))continue;
    building(x,z,13+i%3*2,11+i%4,'compound',i+12,{angle:(i%3-1)*.13,side:-1,lot:i<8});
    gardenTree(x-11,z-7,1.4+i%3*.19,i);
    gardenTree(x+10,z+7,1.12+i%2*.21,i+1);
  }
  for(let i=0;i<17;i++){
    const x=270+i*11.6,z=-644-(i%6)*11;
    gardenTree(x,z,1.24+(i%4)*.26,i);
  }
  // Quiet Asokoro frontages: stone walls, setback houses and a planted courtyard.
  for(const [i,x,z] of [[0,592,-52],[1,672,-46],[2,719,-56],[3,661,52],
     [4,700,100],[5,706,164],[6,648,183],[7,580,152],[8,544,111],[9,778,91]]){
    building(x,z,13+i%3*2,11+i%4,'compound',i+46,{side:z<0?-1:1,lot:true,openGate:true});
    gardenTree(x-11,z+7,1.4,i+18);
  }
  for(let i=0;i<10;i++){
    const x=532+i*25,z=287+(i%3)*13;
    gardenTree(x,z,1.32+i%4*.15,i+30);
  }
  for(const [x,z,h] of [[514,-16,0],[640,16,0],[630,196,0],[712,247,0]]){
    gardenTree(x+5,z+5,1.16,20);
    box(2.9,.22,.82,x+h,.82,z,0xb5a379);box(.18,.8,.18,x-1,.43,z,0x4d504c);box(.18,.8,.18,x+1,.43,z,0x4d504c);
  }
  // Airport Road & Lugbe corridor: expressway gantry, estate compounds, and roadside greenery.
  box(26,.28,.22,-610,6.6,415,0x46515c);
  for(const sx of [-622.5,-597.5])box(.28,6.7,.28,sx,3.35,415,0x404a54);
  sign('AIRPORT RD ▲ · LUGBE',11.6,1.35,-610,6.1,415.2,0,'#214b46');
  for(const [i,x,z] of [[0,-566,315],[1,-564,415],[2,-652,445],[3,-566,555],[4,-652,665],[5,-520,680],[6,-375,768],[7,-255,682]]){
    building(x,z,14+i%3*2,11+i%3,'compound',i+64,{side:z>710?-1:1,lot:true,openGate:true});
    gardenTree(x+11,z-7,1.25,i+42);
  }
  for(let z=275;z<=695;z+=42)gardenTree(-636,z,1.15,z);
  const streetSpots=[];
  // Abuja City Gate Monument spanning Airport Expressway North outside the carriageway.
  for(const side of [-1,1]){
    const px=-610+side*13.6;
    box(3.4,.55,4.0,px,.28,290,0x8f8b80);
    box(2.5,8.6,2.8,px,4.4,290,0xded2b8);
    box(1.5,5.2,1.5,px+side*2.1,3.6,290,0x1a5a44);
    mesh(ball,.52,.38,.52,px,8.95,290,0xffd578,{lit:true});
    walkBlockers.push({x:px,z:290,dx:1,dz:0,hw:1.8,hd:2.1});
  }
  if(!roadway(-591.5,290))streetSpots.push({id:'city-gate',kind:'landmark',name:'Abuja City Gate Overlook',x:-591.5,z:290,radius:3.2});
  box(31.2,1.32,2.0,-610,7.75,290,0x174d3b);
  box(31.6,.24,2.14,-610,8.48,290,0xe8bc5a);
  sign('ABUJA · CITY GATE',11.4,1.38,-610,7.75,291.1,0,'#144736');
  sign('FEDERAL CAPITAL',10.8,1.25,-610,7.75,288.9,Math.PI,'#144736');
  // Central Area Cultural Pavilion & Golden Dome in the open plaza behind Secretariat.
  if(!roadway(345,-126)){
    box(18,.28,18,345,.14,-126,0xbdb7a5);
    box(13.4,.30,13.4,345,.32,-126,0xd6ccb6);
    for(const sx of [-5.2,0,5.2])for(const sz of [-5.2,5.2])mesh(cyl,.34,5.4,.34,345+sx,2.85,-126+sz,0xe3dac6,{cast:true});
    for(const sz of [0])for(const sx of [-5.2,5.2])mesh(cyl,.34,5.4,.34,345+sx,2.85,-126+sz,0xe3dac6,{cast:true});
    box(13.2,.48,13.2,345,5.6,-126,0x1d5948);
    box(13.6,.18,13.6,345,5.9,-126,0xe8bc5a);
    mesh(cyl,3.7,2.5,3.7,345,7.15,-126,0xebe3d3,{cast:true});
    mesh(ball,4.1,3.3,4.1,345,8.25,-126,0xd8a846,{cast:true});
    mesh(cyl,.09,2.4,.09,345,11.5,-126,0xf2d176,{lit:true});
    sign('MILLENNIUM CULTURAL PAVILION',8.0,.96,345,5.6,-119.2,0,'#164538');
    walkBlockers.push({x:345,z:-126,dx:1,dz:0,hw:7.2,hd:7.2});
    streetSpots.push({id:'pavilion',kind:'landmark',name:'Millennium Cultural Pavilion',x:345,z:-115.5,radius:3.4});
    for(const [k,[ox,oz]] of [[-11,-11],[11,-11],[-11,11],[11,11]].entries())palm(345+ox,-126+oz,1.3,k+9);
  }
  // Roadside Abuja suya grills & vulcanizer stands on wide setbacks away from mission doors.
  for(const [kx,kz,rot,kind] of [[-197.5,42,0,'suya'],[-14.5,-138,Math.PI/2,'vulcanizer'],[243.5,140,0,'suya'],[-399,-160,0,'vulcanizer']]){
    if(roadway(kx,kz)||districts.some(d=>Math.hypot(d.x-kx,d.z-kz)<34))continue;
    box(3.2,.12,2.2,kx,.06,kz,0x8b8478,rot);
    if(kind==='suya'){
      box(2.6,1.0,1.2,kx,.56,kz,0x5a3e2e,rot);
      mesh(cube,1.6,.09,.75,kx,1.09,kz,0xff7f36,{lit:true});
      box(2.9,.14,2.1,kx,2.35,kz,0xd9563f,rot);
      for(const dx of [-1.2,1.2])box(.12,2.3,.12,kx+dx,1.15,kz,0x37414a);
    }else{
      box(1.1,.95,.65,kx,.5,kz,0x2b6e58,rot);
      for(let s=0;s<3;s++)mesh(cyl,.42,.22,.42,kx+.95,.22+s*.23,kz,s===1?0xe6b653:0x22262b,{cast:true});
      box(2.4,.12,1.8,kx,2.25,kz,0x274d68,rot);
    }
    walkBlockers.push({x:kx,z:kz,dx:Math.cos(rot),dz:-Math.sin(rot),hw:1.7,hd:1.2});
    const fx=Math.sin(rot),fz=Math.cos(rot),side=[2.6,-2.6].find(d=>!roadway(kx+fx*d,kz+fz*d))??2.6;
    streetSpots.push({id:`${kind}-${streetSpots.length}`,kind,name:kind==='suya'?'Suya Grill Stand':'Roadside Vulcanizer',x:kx+fx*side,z:kz+fz*side,radius:2.8});
  }
  // Abuja granite inselbergs (Aso Rock / Katampe / Mpape rocks) + hillside neighborhood clusters, shelters & utilities.
  for(const [hx,hz,rx,ry,rz,col] of [
    [590,-560,92,78,84,0x5a5659],[535,-510,58,42,54,0x495b42],
    [685,-315,74,56,78,0x645d5a],[-545,-590,88,66,76,0x5a575b],
    [-490,-545,52,36,48,0x4a5d45],[465,565,78,52,72,0x605b58],
    [-750,150,82,62,74,0x585559],
    [526,-452,22,19,20,0x68615d],[548,-392,26,24,22,0x5e5856],[520,-344,18,14,17,0x736b65],
    [542,-285,24,21,21,0x625c58],[575,-358,34,32,30,0x585354]
  ]){
    foliage.push([rx,ry,rz,hx,ry*.42-4,hz,col]);
  }
  for(const [i,mz] of [-482,-448,-378,-352,-286,-260].entries()){
    const mx=492+(i%2)*10;
    if(roadway(mx,mz)||districts.some(d=>Math.hypot(d.x-mx,d.z-mz)<30))continue;
    building(mx,mz,11+(i%3)*2,10+(i%2)*2,i%3===0?'retail':'compound',i+71,{side:-1,angle:0,lot:true,openGate:true});
    box(3.6,.42,1.6,mx-7.5,.21,mz+2.5,0x7e766b);
    gardenTree(mx-7,mz-6,1.18,i+21);
  }
  for(const [bx,bz,rot] of [[-194,-245,Math.PI/2],[194,-42,Math.PI/2],[-194,196,Math.PI/2],[204,-258,Math.PI/2],[-414,-22,Math.PI/2],[17,-418,0],[-17,276,0],[204,236,Math.PI/2]]){
    if(roadway(bx,bz)||districts.some(d=>Math.hypot(d.x-bx,d.z-bz)<30)||streetSpots.some(sp=>Math.hypot(sp.x-bx,sp.z-bz)<10))continue;
    box(3.8,.12,2.1,bx,.06,bz,0x8d887d,rot);
    box(3.5,.14,1.9,bx,2.35,bz,0x1d5e48,rot);
    for(const dx of [-1.45,1.45])box(.12,2.3,.12,bx+Math.cos(rot)*dx,1.15,bz-Math.sin(rot)*dx,0x33404c);
    box(2.5,.38,.55,bx,.42,bz,0xc29258,rot);
    walkBlockers.push({x:bx,z:bz,dx:Math.cos(rot),dz:-Math.sin(rot),hw:2.0,hd:1.15});
  }
  for(const [ux,uz] of [[-195,-145],[195,-165],[-195,95],[195,125],[-414,-118],[-414,142],[18,125],[-18,-360]]){
    if(roadway(ux,uz)||districts.some(d=>Math.hypot(d.x-ux,d.z-uz)<26)||streetSpots.some(sp=>Math.hypot(sp.x-ux,sp.z-uz)<8))continue;
    box(.24,6.4,.24,ux,3.2,uz,0x4c4239);
    box(1.7,.14,.14,ux,6.0,uz,0x383f47);
    box(1.35,1.25,1.1,ux+1.4,.63,uz,0x2e5e4d);
    box(1.4,.12,1.15,ux+1.4,1.28,uz,0xdfb158);
    walkBlockers.push({x:ux+.7,z:uz,dx:1,dz:0,hw:1.5,hd:.8});
  }
  const wuse=furnishWuse({scene,roads,pavers,markings:props,add,box,mesh,cube,ball,cyl,mat,sign,tree,facades,gl});
  const lake=furnishLake({box,mesh,cube,ball,sign,tree,scene,T});
  const taskSignMap=makeCanvasTex('city:task-board',192,64,(c,ww,hh)=>{
    c.fillStyle='#1b2b30';c.fillRect(0,0,ww,hh);
    c.strokeStyle='#ffc76b';c.lineWidth=4;c.strokeRect(4,4,ww-8,hh-8);
    c.fillStyle='#ffc76b';c.font='900 32px system-ui';c.textAlign='center';c.textBaseline='middle';
    c.fillText('! TASK',ww/2,hh/2,ww-16);
  },{repeat:false});
  const taskSignGeo=new T.PlaneGeometry(1.75,.58);
  const taskSignMat=new T.MeshBasicMaterial({map:taskSignMap,side:T.DoubleSide,toneMapped:false});
  const taskDiamondGeo=new T.OctahedronGeometry(.28,0);
  const taskSigns=new Map();
  function makeTaskSign(id,sx,sz){
    const g=new T.Group();g.position.set(sx,0,sz);
    const post=new T.Mesh(cube,mat(0x313d46));post.scale.set(.11,2.2,.11);post.position.y=1.1;g.add(post);
    const board=new T.Mesh(taskSignGeo,taskSignMat);board.position.y=2.02;g.add(board);
    const gem=new T.Mesh(taskDiamondGeo,new T.MeshBasicMaterial({color:0xffc76b,toneMapped:false}));
    gem.position.y=2.68;g.add(gem);
    const halo=radialPad(0,.19,0,2.7,2.7,0xffc76b,.35);g.add(halo);
    g.visible=false;scene.add(g);
    taskSigns.set(id,{g,board,gem,halo});
  }
  const npcs={};
  for(const [i,d] of districts.entries()){
    const door=doorFor(d);
    if(d.edge){
      const name=d.id==='wusepark'?'CRESCENT GREEN':null;
      if(name)sign(name,7,.9,door.x,2.23,door.z,Math.atan2(-d.nx,-d.nz),'#294a35');
      scene.add(radialPad(door.x,.215,door.z,3.9,3.9,d.color,.36));
      makeTaskSign(d.id,door.x-d.edge.dx*2.2,door.z-d.edge.dz*2.2);
      const ap=npcAppearance(d.id);
      const model=courier(ap.shape,ap.colors,{civilian:true,seed:i*2.3,height:ap.height});
      model.g.position.set(door.x+d.edge.dx*1.35,.17,door.z+d.edge.dz*1.35);
      model.g.rotation.y=Math.atan2(d.nx,d.nz);scene.add(model.g);npcs[d.id]=model;
      continue;
    }
    const h=d.axis==='h',nx=h?0:d.side,nz=h?d.side:0;
    const x=door.x+nx*12,z=door.z+nz*12;
    const kind=({secretariat:'civic',office:'midrise',home:'apartment',benson:'compound',mpape:'compound',mpapePickup:'rooms',dakibiyu:'rooms',tailor:'rooms',studio:'compound',lakegate:'rooms',lakeoffice:'civic','estate-desk':'compound','records-room':'civic','hearing-house':'civic','press-annex':'retail','lugbe-park':'rooms','lugbe-depot':'retail','lugbe-estate':'compound','lugbe-hub':'civic'})[d.id]??'retail';
    const residential=['home','benson','mpape','mpapePickup','dakibiyu','tailor','studio','estate-desk','lugbe-estate'].includes(d.id);
    box(h?22:8,.17,h?8:22,door.x+nx*1.8,.102,door.z+nz*1.8,residential?0xb9ab8d:0xaab9be);
    building(x,z,26,16,kind,i,{angle:h?0:Math.PI/2,side:d.side,
      lot:residential,openGate:true,shops:!residential&&d.id!=='fuel'&&!d.lake,floors:d.id==='home'?3:d.lake||d.id==='estate-desk'?1:undefined});
    if(residential){
      const sideX=h?1:0, sideZ=h?0:1;
      for(const a of [-16,15])gardenTree(x+sideX*a+nx*2,z+sideZ*a+nz*2,1.25,i);
      if(d.id==='benson'||d.id==='mpape')gardenTree(x+nx*11,z+nz*11,1.64,i+2);
    }
    if(!residential){
      box(h?12:1.2,.23,h?1.2:12,door.x+nx*2.75,3.85,door.z+nz*2.75,0x6a6657);
      for(const n of [-1,1]){
        box(.27,3.6,.27,door.x+nx*2.3+(h?5.7*n:0),1.85,door.z+nz*2.3+(h?0:5.7*n),0xa69880);
        tree(door.x+nx*4+(h?8*n:0),door.z+nz*4+(h?0:8*n),.82);
      }
    }
    if(d.id==='secretariat'){
      const alongX=h?1:0,alongZ=h?0:1;
      box(h?22:4.0,.35,h?4.0:22,door.x+nx*4.8,4.75,door.z+nz*4.8,0xdad1c0);
      for(const a of [-8,-4,4,8]){
        mesh(cyl,.34,4.65,.34,door.x+nx*3.4+a*alongX,2.33,door.z+nz*3.4+a*alongZ,0xd0c7b7,{cast:true});
        box(.71,.19,.73,door.x+nx*3.4+a*alongX,.22,door.z+nz*3.4+a*alongZ,0x92938f);
      }
      box(h?19:2.6,.26,h?2.6:19,door.x+nx*1.3,.17,door.z+nz*1.3,0xb5b4aa);
    }
    if(d.id==='market'||d.id==='wholesale'){
      for(const [i,a] of [-13,12,17].entries()){
        const u=door.x+nx*2.9+(h?a:0),v=door.z+nz*2.9+(h?0:a);
        box(h?4.5:3.5,2.05,h?3.5:4.5,u,1.09,v,0x786151);
        walkBlockers.push({x:u,z:v,dx:1,dz:0,hw:(h?4.5:3.5)*.5,hd:(h?3.5:4.5)*.5});
        for(let j=0;j<5;j++)box(h?.94:3.9,.12,h?3.9:.94,u+(h?(j-2)*.86:0),2.23,v+(h?0:(j-2)*.86),j%2?0xf3d5a3:[0xb25856,0x4b7e69,0x617591][i]);
      }
    }
    if(d.id==='dispatch')for(const [i,a] of [-6,-8,-9.7,5.5].entries()){
      const xx=door.x+nx*(i===3?3.1:1.3)+(h?a:0),zz=door.z+nz*(i===3?3.1:1.3)+(h?0:a);
      box(.79,.61,.75,xx,.40,zz,i%2?0xc39365:0x6d7d75);box(.49,.033,.06,xx,.71,zz,0xd7c4a1);
    }
    if(d.id==='fuel'){
      const x=door.x+nx*3.5,z=door.z+nz*3.5;
      box(h?15:7,.22,h?7:15,x,3.30,z,0x1d5f47);
      box(h?15.2:7.2,.32,h?7.2:15.2,x,3.55,z,0xebbd5c);
      sign('UTAKO FUEL · PMS ₦680',7.4,.75,x-nx*3.65,3.55,z-nz*3.65,h?0:Math.PI/2,'#154836');
      for(const a of [-5.2,0,5.2]){
        box(.30,3.25,.30,x+(h?a:0),1.62,z+(h?0:a),0xb9b8a2);
        box(.48,1.28,.56,x+(h?a*.66:0),.64,z+(h?0:a*.66),0xd2b774);
        box(.16,.55,.16,x+(h?a*.66+1.2:0),.28,z+(h?0:a*.66+1.2),0xc95342);
      }
      box(.45,5.2,.45,door.x-(h?6.5:0),2.6,door.z-(h?0:6.5),0x213630);
    }
    if(residential){
      const ox=h?4:0,oz=h?0:4,xx=door.x+ox,zz=door.z+oz;
      box(.12,1.9,.13,xx,.95,zz,0x655c4b);
      sign(d.name.toUpperCase(),4.15,.56,xx-nx*.09,1.93,zz-nz*.09,h?0:Math.PI/2,'#3d5147');
    }else sign(d.name.toUpperCase(),11.7,1.26,door.x,4.2,door.z,h?0:Math.PI/2,i===4?'#684e31':'#233e49');
    scene.add(radialPad(door.x,.215,door.z,3.9,3.9,d.color,.32));
    makeTaskSign(d.id,door.x-(h?2.4:nx*2.2),door.z-(h?nz*2.2:2.4));
    for(const n of [-1,1])box(h?4.8:.13,.012,h?.13:4.8,d.x+(h?0:n*6),.08,d.z+(h?n*6:0),d.color);
    const ap=npcAppearance(d.id);
    const model=courier(ap.shape,ap.colors,{civilian:true,seed:i*2.3,height:ap.height});
    model.g.position.set(door.x+(h?1.35:0),.17,door.z+(h?0:1.35));model.g.rotation.y=h?(d.side>0?0:Math.PI):(d.side>0?Math.PI/2:-Math.PI/2);scene.add(model.g);npcs[d.id]=model;
  }
  if(gl)for(const model of facades)applyTactile(model.material,model.userData.archRoof!=null?'zinc':'plaster');
  const life=buildMarketLife({places,scene,box,mesh,cube,ball,sign});
  partition(roads,'asphalt');partition(pavers,'concrete');partition(props.filter(r=>r[1]<.24));partition(props.filter(r=>r[1]>=.24),null,true);
  batchGeo(cube,fronds,{cast:true,rough:.82});batchGeo(cube,litBoxes,{lit:true});batchGeo(ball,foliage,{cast:true,rough:.90});
  for(let i=0;i<14;i++)cones.push([35+rand(i*34)*36,42+rand(i*154)*55,25+rand(i*77)*22,-566+i*86,0,-1170-rand(i*36)*65,0x747381,i*1.74]);
  batchGeo(cone,cones,{rough:.94});
  const sun=mesh(ball,14,14,14,-186,104,-1190,0xffd3a4,{lit:true});sun.material.fog=false;
  const drive=sculptedVehicle(0x284667,{player:true,shadow});scene.add(drive);
  const headbeams=new T.Group();
  const beamMat=new T.MeshBasicMaterial({color:0xffe4ad,transparent:true,opacity:.19,depthWrite:false,side:T.DoubleSide,toneMapped:false});
  for(const side of [-.62,.62]){
    const coneMesh=new T.Mesh(new T.ConeGeometry(2.15,13.5,10,1,true),beamMat);
    coneMesh.rotation.x=Math.PI/2;
    coneMesh.scale.set(1,1,.26);
    coneMesh.position.set(side,.45,-8.8);
    headbeams.add(coneMesh);
  }
  headbeams.visible=false;
  drive.add(headbeams);
  const specialCars={
    seyi:sculptedVehicle(0x527d65,{player:false,shadow}),
    owned:sculptedVehicle(0x1f6e62,{player:true,shadow}),
    prado:trafficVehicle('prado',0x374348,shadow),
    taxi:sculptedVehicle(TAXI_LIVERY.body,{player:true,taxi:true,stripe:TAXI_LIVERY.stripe,shadow}),
    bike:trafficVehicle('bike',0x9b5745,shadow)
  };
  for(const g of Object.values(specialCars)){g.visible=false;scene.add(g);}
  const roamers=[];
  const walkColors=[0x3d6d68,0x945947,0x4b5c7a,0xc29248,0x675678,0x4c7753];
  for(const [i,d] of districts.filter(x=>!x.edge&&!x.lake&&!x.hidden).slice(0,18).entries()){
    const dr=doorFor(d),h=d.axis==='h',tx=h?1:0,tz=h?0:1;
    const fem=i%2===0;
    const ped=courier(fem?'amina':'tunde',{jacket:walkColors[i%walkColors.length],pants:0x363d4a,trim:0xcac4b0,...(fem&&i%4===0?{wrap:0x9c5548}:!fem&&i%3===1?{cap:0x3d4b52}:{}),...(i%5===0?{glasses:true}:{}),...(!fem&&i%6===1?{beard:true}:{}),...(i%3===0?{bag:0x6a4c39}:{})},{civilian:true,seed:i*1.7,height:.95+(i%3)*.03});
    scene.add(ped.g);ped.g.visible=false;
    roamers.push({ped,x:dr.x,z:dr.z,tx,tz,span:7.5+(i%4)*1.6,speed:1.15+(i%3)*.22,phase:i*.95,dir:h?1:-1,walkT:0,pause:0,hailing:false});
  }
  const passengerPool=new Map();
  function passengerModel(name='Nafisa'){
    if(!passengerPool.has(name)){
      const ps=passengerPersona(name);
      const rig=courier(ps.shape,{jacket:ps.jacketHex,pants:0x394555,trim:0xcac4b0,...(ps.wrapHex?{wrap:ps.wrapHex}:{}),...(ps.capHex?{cap:ps.capHex}:{})},{civilian:true,height:ps.height,seed:4.1});
      rig.g.visible=false;scene.add(rig.g);passengerPool.set(name,rig);
    }
    return passengerPool.get(name);
  }
  passengerModel('Nafisa');
  const ring=new T.Mesh(new T.RingGeometry(.89,1,32),new T.MeshBasicMaterial({color:0x88efd8,transparent:true,opacity:.51,side:T.DoubleSide,depthWrite:false}));
  ring.rotation.x=-Math.PI/2;ring.scale.set(1.58,2.64,1);ring.position.y=.08;drive.add(ring);
  const walkers={};for(const key of ['amina','tunde']){walkers[key]=courier(key);scene.add(walkers[key].g);}
  const traffic=[];
  const cityLoops=[
    [5,6,7,12,11,10,5],[11,12,13,14,19,18,17,16,11],
    [12,13,18,23,24,19,14,13,12], [6,11,16,17,12,7,6],
    [15,16,21,20,21,16,15], [5,10,11,6,5], [5,50,51,52,10,5],[14,53,55,56,54,19,14],
    [60,62,63,21,20,60],[15,61,60,20,21,16,15]
  ].map(ids=>routeFromNodes(streets,ids)).filter(Boolean);
  const wuseRoutes=[...wuse.routes,
    routeFromNodes(streets,[41,32,33,39,41]),routeFromNodes(streets,[42,32,45,27,26,25,42]),
    routeFromNodes(streets,[32,33,34,37,46,45,32])
  ].filter(Boolean);
  const palette=[0x6e93a4,0xa76051,0xd1c7ab,0x666d83,0x5f806a,0xbeb6a9,0x994741,0x8d98a2];

  function spawn(route,i,j,commercial){
    const id=traffic.length,kind=streetVehicleType(id);
    const color=kind==='taxi'?0xe6b653:kind==='minibus'?0xd5c9a6:palette[(i*3+j)%palette.length];
    const car=makeStreetCar(route,kind,(j/(commercial?4:2)+i*.183+.11)%1,id);
    car.g=trafficVehicle(kind,color,shadow);car.g.visible=false;scene.add(car.g);traffic.push(car);
  }
  cityLoops.forEach((route,i)=>{for(let j=0;j<2;j++)spawn(route,i,j,false);});
  wuseRoutes.forEach((route,i)=>{for(let j=0;j<4;j++)spawn(route,i,j,true);});
  // Signed approaches are busy right away, not only after a long wait.
  const arrival=routeFromNodes(streets,[41,32,33,39,41]);
  const reverseArrival=routeFromNodes(streets,[32,41,39,33,32]);
  for(const [suggested,color,route,along] of [
    ['minibus',0xd4be8b,arrival,78],['van',0xd0d9d4,reverseArrival,49],['bike',0xa56a49,reverseArrival,28],
  ]){
    const assigned=streetVehicleType(traffic.length);
    const kind=assigned==='taxi'?'taxi':suggested;
    const car=makeStreetCar(route,kind,0,traffic.length);
    car.along=along;Object.assign(car,carPosition(car));
    car.g=trafficVehicle(kind,color,shadow);car.g.visible=false;scene.add(car.g);traffic.push(car);
  }
  for(const p of wuse.parked){
    const g=sculptedVehicle(p.color,{shadow});g.position.set(p.x,0,p.z);g.rotation.y=p.yaw;scene.add(g);p.g=g;
    walkBlockers.push({x:p.x,z:p.z,dx:Math.cos(p.yaw),dz:-Math.sin(p.yaw),hw:1.05,hd:2.1});
  }
  walkBlockers.push(...wuse.blockers);
  const beacon=new T.Group();scene.add(beacon);
  mesh(cyl,.13,3.12,.13,0,1.56,0,0x687785,{target:beacon});
  const glow=mesh(ball,.30,.22,.30,0,3.29,0,0xc2ffe7,{target:beacon,lit:true});
  const stopRing=new T.Mesh(new T.RingGeometry(.80,1,44),new T.MeshBasicMaterial({color:0xffd384,side:T.DoubleSide,transparent:true,opacity:.98,depthWrite:false,toneMapped:false}));
  stopRing.rotation.x=-Math.PI/2;scene.add(stopRing);
  const stopInner=new T.Mesh(new T.RingGeometry(.44,.56,44),new T.MeshBasicMaterial({color:0xfff0c4,side:T.DoubleSide,transparent:true,opacity:.92,depthWrite:false,toneMapped:false}));
  stopInner.rotation.x=-Math.PI/2;scene.add(stopInner);
  const stopFill=new T.Mesh(new T.CircleGeometry(1,44),new T.MeshBasicMaterial({color:0xffd384,side:T.DoubleSide,transparent:true,opacity:.32,depthWrite:false}));
  stopFill.rotation.x=-Math.PI/2;scene.add(stopFill);
  const stopPillar=new T.Mesh(cyl,new T.MeshBasicMaterial({color:0xffd384,transparent:true,opacity:.24,depthWrite:false,toneMapped:false}));
  stopPillar.scale.set(.95,9.5,1);scene.add(stopPillar);
  const stopBeacon=new T.Mesh(new T.OctahedronGeometry(.62,0),new T.MeshBasicMaterial({color:0xffe49c,toneMapped:false}));
  scene.add(stopBeacon);
  const arrowMat=new T.MeshBasicMaterial({color:0x82ffe2,transparent:true,opacity:.88,depthWrite:false});
  const arrows=Array.from({length:12},()=>{
    const o=new T.Group();
    for(const side of [-1,1]){
      const arm=new T.Mesh(cube,arrowMat);arm.scale.set(.30,.014,1.70);
      arm.position.set(side*.58,0,.05);arm.rotation.y=side*.77;o.add(arm);
    }
    o.visible=false;scene.add(o);return o;
  });
  let previousRoute=null,marks=[];
  const burst=new T.Group(),smoke=new T.Group();scene.add(burst,smoke);
  for(let i=0;i<12;i++){
   mesh(ball,1,1,1,0,0,0,i%2?0xffb157:0xe35d37,{target:burst,lit:true});
   mesh(ball,1,1,1,0,0,0,i%2?0x494748:0x62545a,{target:smoke});
  }
  // Surface realism pools: rubber skidmarks, tire dust puffs, and collision sparks.
  const skidMat=new T.MeshBasicMaterial({color:0x11151c,transparent:true,opacity:.36,depthWrite:false});
  const skids=Array.from({length:36},()=>{const m=new T.Mesh(cube,skidMat);m.scale.set(.24,.008,.95);m.visible=false;scene.add(m);return {m,life:0};});
  let skidCursor=0,skidEmit=0;
  const puffs=Array.from({length:18},()=>{const matP=new T.MeshBasicMaterial({color:0xc9bfb0,transparent:true,opacity:.26,depthWrite:false});const m=new T.Mesh(ball,matP);m.visible=false;scene.add(m);return {m,mat:matP,life:0,vx:0,vy:0,vz:0};});
  let puffCursor=0,puffEmit=0;
  const sparks=Array.from({length:14},()=>{const matS=new T.MeshBasicMaterial({color:0xffca6b,transparent:true,opacity:.9,depthWrite:false,toneMapped:false});const m=new T.Mesh(cube,matS);m.scale.set(.09,.09,.32);m.visible=false;scene.add(m);return {m,mat:matS,life:0,vx:0,vy:0,vz:0};});
  let sparkCursor=0;
  // On-foot 3D courtyard task props (crates, cargo bags, and drop-off bay pad).
  const cratePool=Array.from({length:6},()=>{
    const g=new T.Group();
    const boxM=new T.Mesh(cube,new T.MeshStandardMaterial({color:0xd89f5c,roughness:.55}));boxM.scale.set(.74,.62,.74);boxM.position.y=.48;boxM.castShadow=true;g.add(boxM);
    const band=new T.Mesh(cube,new T.MeshBasicMaterial({color:0xffe4a0,toneMapped:false}));band.scale.set(.78,.1,.78);band.position.y=.52;g.add(band);
    const ringM=new T.Mesh(new T.RingGeometry(.68,.84,24),new T.MeshBasicMaterial({color:0xffcf73,side:T.DoubleSide,transparent:true,opacity:.8,depthWrite:false}));
    ringM.rotation.x=-Math.PI/2;ringM.position.y=.12;g.add(ringM);
    g.visible=false;scene.add(g);return {g,boxM};
  });
  const dropZonePad=new T.Mesh(new T.RingGeometry(1.5,1.85,28),new T.MeshBasicMaterial({color:0x7ff5c8,side:T.DoubleSide,transparent:true,opacity:.85,depthWrite:false}));
  dropZonePad.rotation.x=-Math.PI/2;dropZonePad.visible=false;scene.add(dropZonePad);
  const spotRings=streetSpots.map(sp=>{
    const col=sp.kind==='landmark'?0x7af5c9:sp.kind==='vulcanizer'?0x7ac7ff:0xffc76b;
    const rm=new T.Mesh(new T.RingGeometry(1.15,1.42,28),new T.MeshBasicMaterial({color:col,side:T.DoubleSide,transparent:true,opacity:.78,depthWrite:false,toneMapped:false}));
    rm.rotation.x=-Math.PI/2;rm.position.set(sp.x,.135,sp.z);rm.visible=false;scene.add(rm);
    return {sp,rm};
  });
  function spawnSkid(px,pz,yaw){
    const sin=Math.sin(yaw),cos=Math.cos(yaw);
    for(const side of [-.86,.86]){
      const slot=skids[skidCursor];skidCursor=(skidCursor+1)%skids.length;
      slot.m.position.set(px+cos*side-sin*1.25,.058,pz+sin*side+cos*1.25);
      slot.m.rotation.y=-yaw;slot.m.visible=true;slot.life=5.5;
    }
  }
  function spawnPuff(px,pz,vx,vz,size=.34){
    const slot=puffs[puffCursor];puffCursor=(puffCursor+1)%puffs.length;
    slot.m.position.set(px,.22,pz);slot.m.scale.setScalar(size);slot.m.visible=true;
    slot.life=.65;slot.vx=vx;slot.vy=.55;slot.vz=vz;slot.mat.opacity=.26;
  }
  function emitImpactSparks(px,pz,strength=1){
    const count=Math.min(sparks.length,Math.max(4,Math.round(4+strength*4)));
    for(let i=0;i<count;i++){
      const slot=sparks[sparkCursor];sparkCursor=(sparkCursor+1)%sparks.length;
      const a=(i/count)*Math.PI*2+Math.random()*.4,sp=3.5+Math.random()*5;
      slot.m.position.set(px,.55,pz);slot.m.visible=true;slot.life=.38;
      slot.vx=Math.cos(a)*sp;slot.vy=2.2+Math.random()*2.5;slot.vz=Math.sin(a)*sp;
      slot.m.rotation.y=-a;slot.mat.opacity=.95;
    }
  }
  const facadeMats=new Set();
  for(const f of facades)if(f.material)facadeMats.add(f.material);
  let cullX=1e6,cullZ=1e6,cullLod=-1,simTick=0;
  const activeTrafficPool=[];
  return {drive,ring,walkers,npcs,traffic,walkBlockers,streetSpots,beacon,glow,emitSparks:emitImpactSparks,
    night(on,windowGlow){
      lake.update(on);
      sun.visible=!on;
      const glowLevel=typeof windowGlow==='number'?windowGlow:(on?1.02:.22);
      for(const m of facadeMats)if(m.emissiveMap)m.emissiveIntensity=glowLevel;
    },
    update(dt,t,actor,mode,stop,target,controls,guide={}){
      const {zone,pickup,passengerName='Nafisa',board=0,path,crash,headlights=false,taskSites,courtyard,camMode='chase',carHealth=100,minute=720,night=false,honked=false,walkSite=null,taxiHail=false,lodScale=1,onTrafficAlert=null,transition=null}=guide;
      const {x,z,yaw}=actor;simTick++;
      const cullFar=Math.max(.45,lodScale);
      for(const s of signalLamps){
        if(Math.hypot(s.x-x,s.z-z)>210)continue;
        const ph=signalPhase(s.id,t,s.axis);
        s.lamp.material=mat(ph==='green'?0x6cffae:ph==='amber'?0xffcc5e:0xff624b,true);
      }
      for(const [id,s] of taskSigns){
        const info=taskSites?.get(id);
        const show=Boolean(info&&Math.hypot(s.g.position.x-x,s.g.position.z-z)<175);
        s.g.visible=show;
        if(show){
          const hex=info.kind==='active'?0x7af5c9:0xffc76b;
          s.gem.material.color.setHex(hex);
          s.gem.position.y=2.68+Math.sin(t*3.4)*.14;
          s.gem.rotation.y=t*1.5;
          s.board.rotation.y=Math.atan2(x-s.g.position.x,z-s.g.position.z);
        }
      }
      cratePool.forEach((slot,i)=>{
        const item=courtyard?.items?.[i];
        slot.g.visible=Boolean(item&&!item.done);
        if(slot.g.visible){
          slot.g.position.set(item.x,.1,item.z);
          slot.boxM.position.y=.48+Math.sin(t*4+i)*.08;
          slot.boxM.rotation.y=t*1.2+i;
        }
      });
      dropZonePad.visible=Boolean(courtyard?.drop?.active);
      if(dropZonePad.visible){
        dropZonePad.position.set(courtyard.drop.x,.14,courtyard.drop.z);
        const s=1+.08*Math.sin(t*5);dropZonePad.scale.set(s,s,1);
      }
      for(const {sp,rm} of spotRings){
        const d=Math.hypot(sp.x-x,sp.z-z);
        rm.visible=d<70&&!crash&&(mode==='walk'||d<24);
        if(rm.visible){const s=1+.07*Math.sin(t*4+sp.x*.05);rm.scale.set(s,s,1);}
      }
      for(const s of skids)if(s.life>0){s.life-=dt;if(s.life<=0)s.m.visible=false;}
      for(const p of puffs)if(p.life>0){p.life-=dt;if(p.life<=0)p.m.visible=false;else{p.m.position.x+=p.vx*dt;p.m.position.y+=p.vy*dt;p.m.position.z+=p.vz*dt;p.m.scale.addScalar(dt*.85);p.mat.opacity=Math.max(0,p.life*.38);}}
      for(const sp of sparks)if(sp.life>0){sp.life-=dt;if(sp.life<=0)sp.m.visible=false;else{sp.vy-=12*dt;sp.m.position.x+=sp.vx*dt;sp.m.position.y=Math.max(.05,sp.m.position.y+sp.vy*dt);sp.m.position.z+=sp.vz*dt;sp.mat.opacity=Math.max(0,sp.life*2.4);}}
      if(Math.hypot(x-cullX,z-cullZ)>14||Math.abs(cullFar-cullLod)>.05){
        cullX=x;cullZ=z;cullLod=cullFar;
        const cDist=440*cullFar,fDist=420*cullFar;
        for(const c of chunks){c.m.visible=Math.hypot(x-c.x,z-c.z)<cDist+c.r;if(c.top)c.top.visible=c.m.visible;}
        for(const m of facades)m.visible=Math.hypot(x-m.position.x,z-m.position.z)<fDist;
      }
      const w=walkers[actor.character]??walkers.amina;
      const vehicle=specialCars[actor.vehicle]??drive;
      const hasTrans=Boolean(transition);
      for(const g of [drive,...Object.values(specialCars)])g.visible=g===vehicle;
      vehicle.position.set(mode==='drive'?x:actor.parkX,mode==='drive'||hasTrans?(actor.bounce??0):0,mode==='drive'?z:actor.parkZ);
      if(crash)vehicle.visible=false;
      vehicle.rotation.order='YXZ';
      vehicle.rotation.y=-(mode==='drive'&&!hasTrans?yaw:actor.parkYaw);
      vehicle.rotation.x=mode==='drive'||hasTrans?(actor.pitch??0):0;
      vehicle.rotation.z=mode==='drive'||hasTrans?(actor.roll??0):0;
      vehicle.userData.setDamage?.(carHealth/100);
      vehicle.userData.setCabinVisible?.(hasTrans||(camMode!=='cockpit'&&camMode!=='bonnet'),!hasTrans&&camMode==='cockpit');
      vehicle.userData.setDoorOpen?.(hasTrans?Math.max(mode==='drive'&&pickup?board:0,transition.paxDoor??0):(mode==='drive'&&pickup?board:0),hasTrans?(transition.driverDoor??0):0);
      if(mode==='drive'){const braking=controls.down||controls.space;
        if(actor.vehicle==='prado'||actor.vehicle==='bike')vehicle.userData.animate?.(dt,actor.vel,braking);
        else vehicle.userData.animate?.(dt,actor.vel,controls.turn,braking);
        const drifting=(actor.drift??0)>1.2||(controls.space&&Math.abs(actor.vel)>6)||(braking&&Math.abs(actor.vel)>12);
        if(drifting&&dt>0&&!crash){
          skidEmit+=dt;if(skidEmit>.055){skidEmit=0;spawnSkid(x,z,yaw);}
          puffEmit+=dt;if(puffEmit>.07){puffEmit=0;spawnPuff(x-Math.sin(yaw)*1.7,z+Math.cos(yaw)*1.7,(Math.random()-.5)*1.2,(Math.random()-.5)*1.2,.32);}
        }else if((Math.abs(actor.vel)>8||carHealth<45)&&dt>0&&!crash){
          puffEmit+=dt;
          if(carHealth<45&&puffEmit>.22){puffEmit=0;spawnPuff(x+Math.sin(yaw)*1.5,z-Math.cos(yaw)*1.5,(Math.random()-.5)*.4,(Math.random()-.5)*.4,.24);}
          else if(Math.abs(actor.vel)>8&&puffEmit>.16){puffEmit=0;spawnPuff(x-Math.sin(yaw)*2.1-.4*Math.cos(yaw),z+Math.cos(yaw)*2.1-.4*Math.sin(yaw),(Math.random()-.5)*.5,(Math.random()-.5)*.5,.18);}
        }
      }
      if(ring.parent!==vehicle)vehicle.add(ring);
      ring.visible=mode==='drive'||!guide.walkSite;
      if(headbeams.parent!==vehicle)vehicle.add(headbeams);
      headbeams.visible=Boolean(headlights&&mode==='drive'&&!crash);
      const activePax=pickup?passengerModel(passengerName):null;
      for(const rig of passengerPool.values())if(rig!==activePax)rig.g.visible=false;
      if(activePax){
        activePax.g.visible=Boolean(pickup&&Math.hypot(pickup.x-x,pickup.z-z)<125);
        if(activePax.g.visible){
          const b=doorFor(pickup);const wx=pickup.x+(b.x-pickup.x)*.72,wz=pickup.z+(b.z-pickup.z)*.72;
          activePax.g.position.set(range(wx,x,board),.15,range(wz,z,board));
          activePax.g.rotation.y=-Math.atan2(x-activePax.g.position.x,activePax.g.position.z-z);
          if(board>.05)activePax.walk(dt,2.2);else activePax.pose(dt,0,'hail');
        }
      }
      for(const [k,m] of Object.entries(walkers))m.g.visible=(mode==='walk'||hasTrans)&&m===w;
      if(hasTrans){w.g.position.set(transition.x,transition.y,transition.z);w.g.rotation.y=-transition.yaw;w.walk(dt,transition.speed,transition.gesture);}
      else if(mode==='walk'){w.g.position.set(x,.11,z);w.g.rotation.y=softenHeading(w.g.rotation.y,-yaw,dt);w.walk(dt,actor.walkSpeed??0);}
      for(const [k,m] of Object.entries(npcs)){
        const dist=Math.hypot(m.g.position.x-x,m.g.position.z-z);m.g.visible=dist<124;
        if(dist<23){
          const greet=mode==='walk'&&dist<8&&k!==stop;
          m.pose(dt,false,k===stop?'talk':greet?'hail':false);
          if(k===stop||greet)m.g.rotation.y=softenHeading(m.g.rotation.y,-Math.atan2(x-m.g.position.x,m.g.position.z-z),dt);
        }
      }
      wuse.update(t,x,z);
      life.update(dt,t,actor);
      for(const [idx,r] of roamers.entries()){
        const close=Math.hypot(r.x-x,r.z-z)<105*cullFar;
        r.ped.g.visible=close;
        if(!close)continue;
        const ang=(r.walkT??0)*(r.speed/r.span)+r.phase;
        const pos=Math.sin(ang),velSign=Math.cos(ang)>=0?1:-1;
        const rx=r.x+r.tx*pos*r.span,rz=r.z+r.tz*pos*r.span;
        const dist=Math.hypot(rx-x,rz-z),movingCar=mode==='drive'&&Math.abs(actor.vel??0)>2.5&&dist<9.5;
        const hailHere=Boolean(taxiHail)&&dist<36;
        if((honked&&dist<26)||movingCar){r.pause=Math.max(r.pause||0,honked?2.1:1.05);r.hailing=Boolean(honked||hailHere);}
        else if(hailHere){r.pause=Math.max(r.pause||0,.25);r.hailing=true;}
        const checkingPhone=!r.hailing&&idx%4===2&&Math.sin(t*.42+r.phase)>.72&&dist>9;
        const farSkip=dist>34&&((simTick+idx)%2===1);
        r.ped.g.position.set(rx,.17,rz);
        if((r.pause||0)>0){
          r.pause=Math.max(0,r.pause-dt);
          r.ped.g.rotation.y=-Math.atan2(x-rx,rz-z);
          if(!farSkip)r.ped.pose(dt,false,hailHere||honked?'hail':'talk');
        }else if(checkingPhone){
          r.ped.g.rotation.y=-Math.atan2(r.tx*velSign,-r.tz*velSign);
          if(!farSkip)r.ped.pose(dt,0,'phone');
        }else{
          r.hailing=false;
          r.walkT=(r.walkT??0)+dt;
          r.ped.g.rotation.y=-Math.atan2(r.tx*velSign,-r.tz*velSign);
          if(!farSkip)r.ped.walk(dt,r.speed);
        }
      }
      for(const p of wuse.parked)p.g.visible=Math.hypot(p.x-x,p.z-z)<115*cullFar;
      activeTrafficPool.length=0;for(const c of traffic)if(!c.taken)activeTrafficPool.push(c);
      updateStreetTraffic(activeTrafficPool,dt,t,mode==='drive'?actor:null,{minute,onAlert:onTrafficAlert});
      for(const car of traffic){
        const cd=Math.hypot(car.x-x,car.z-z);
        car.g.visible=!car.taken&&cd<175*cullFar;
        if(!car.g.visible)continue;
        car.g.position.set(car.x,0,car.z);car.g.rotation.y=car.heading;
        const targetDive=car.braking&&car.currentSpeed>.8?.024:0;
        car.g.rotation.x+=(targetDive-car.g.rotation.x)*Math.min(1,dt*10);
        if(cd<85||cullFar>.7)car.g.userData.animate(dt,car.currentSpeed,car.braking,night,car.blinkDir,car.alert);
      }
      stopRing.visible=stopInner.visible=stopFill.visible=stopPillar.visible=stopBeacon.visible=Boolean(zone&&!crash);
      if(zone){
       const color=pickup?0xffd384:0x82ffe2;stopRing.material.color.setHex(color);stopInner.material.color.setHex(pickup?0xfff1c9:0xc8ffef);stopFill.material.color.setHex(color);stopPillar.material.color.setHex(color);stopBeacon.material.color.setHex(color);
       stopRing.position.set(zone.x,.14,zone.z);stopInner.position.set(zone.x,.155,zone.z);stopFill.position.set(zone.x,.125,zone.z);stopPillar.position.set(zone.x,4.75,zone.z);
       stopBeacon.position.set(zone.x,4.8+Math.sin(t*3.8)*.35,zone.z);stopBeacon.rotation.y=t*1.8;
       const pulse=1+.06*Math.sin(t*4.5),inPulse=Math.max(.35,1-.32*((t*.9)%1));
       stopRing.scale.set(zone.radius*pulse,zone.radius*pulse,1);stopInner.scale.set(zone.radius*inPulse,zone.radius*inPulse,1);stopFill.scale.set(zone.radius,zone.radius,1);
       stopRing.material.opacity=.82+.18*Math.sin(t*3.8)**2;
      }
      if(previousRoute!==path){previousRoute=path;marks=path?roadChevrons(path).filter(p=>roadway(p.x,p.z)):[];}
      arrows.forEach((o,i)=>{const m=marks[i];o.visible=Boolean(m&&!crash);if(m){o.position.set(m.x,.152,m.z);o.rotation.y=m.yaw;}});
      const f=crash?.age??0;
      burst.visible=Boolean(crash?.exploded&&f<.54);smoke.visible=Boolean(crash?.exploded);
      if(crash){
       burst.position.set(x,.6,z);smoke.position.set(x,1.2,z);
       for(let i=0;i<12;i++){
        const a=i*2.4,r=f*(3.8+i*.37),y=Math.max(0,4.6*f-3*f*f);
        burst.children[i].position.set(Math.cos(a)*r,y+i%3*.31,Math.sin(a)*r);
        burst.children[i].scale.setScalar(Math.max(.065,.87-f*1.3));
        smoke.children[i].position.set(Math.cos(a)*r*.61,y+f*(i%5),Math.sin(a)*r*.61);
        smoke.children[i].scale.setScalar(.28+f*.72);
       }
      }
      beacon.visible=Boolean(target&&!zone&&!crash);if(target){beacon.position.set(target.x,0,target.z);glow.position.y=3.28+Math.sin(t*3.3)*.23;}
    }};
}
