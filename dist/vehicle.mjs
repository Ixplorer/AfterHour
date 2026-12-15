import * as T from './three.mjs';
import {makeCanvasTex} from './visuals.mjs';

const cube=new T.BoxGeometry(1,1,1),wheel=new T.CylinderGeometry(1,1,1,18),round=new T.SphereGeometry(1,12,8);
const palette=new Map(), metal=new Map();
function material(color,roughness=.55,metalness=.1,unlit=false){
  const key=[color,roughness,metalness,unlit].join(':');
  if(!palette.has(key))palette.set(key,unlit?new T.MeshBasicMaterial({color,toneMapped:false}):new T.MeshStandardMaterial({color,roughness,metalness,envMapIntensity:metalness>.3?1.35:.75}));
  return palette.get(key);
}
function paint(color){
  if(!metal.has(color)){
    const brush=makeCanvasTex('body-paint',64,64,(c,w,h)=>{
      c.fillStyle='#e4e8e8';c.fillRect(0,0,w,h);
      let seed=57;
      for(let i=0;i<960;i++){seed=(seed*16807)%2147483647;const x=seed%64,y=(seed>>>9)%64;c.fillStyle=i%5?'#f1f6f530':'#7e84884d';c.fillRect(x,y,i%3+1,1);}
    });
    metal.set(color,new T.MeshPhysicalMaterial({color,map:brush,roughness:.19,metalness:.42,clearcoat:.98,clearcoatRoughness:.06,envMapIntensity:1.55}));
  }
  return metal.get(color);
}
function mesh(g,geo,mat,sx,sy,sz,x,y,z){
  const m=new T.Mesh(geo,mat);m.scale.set(sx,sy,sz);m.position.set(x,y,z);
  m.castShadow=!mat.isMeshBasicMaterial;m.receiveShadow=!mat.isMeshBasicMaterial;
  g.add(m);return m;
}
const box=(g,m,w,h,d,x,y,z)=>mesh(g,cube,m,w,h,d,x,y,z);
export function indexedFaces(vertices,groups,centerY=.71){
  const p=[],uv=[],fs=[];
  for(const face of groups){
    const center=face.reduce((a,i)=>a.map((v,j)=>v+vertices[i][j]/face.length),[0,0,0]);
    const a=vertices[face[0]],b=vertices[face[1]],c=vertices[face[2]];
    const ab=b.map((v,i)=>v-a[i]),ac=c.map((v,i)=>v-a[i]);
    const n=[ab[1]*ac[2]-ab[2]*ac[1],ab[2]*ac[0]-ab[0]*ac[2],ab[0]*ac[1]-ab[1]*ac[0]];
    const outward=center[0]*n[0]+(center[1]-centerY)*n[1]+center[2]*n[2];
    const projected=outward<0?[...face].reverse():face;
    fs.push(projected);
    for(let i=1;i<projected.length-1;i++)for(const j of [projected[0],projected[i],projected[i+1]]){
      const v=vertices[j];p.push(...v);uv.push(v[0]*.41+.5,v[2]*.22+.5);
    }
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();geo.computeBoundingSphere();
  geo.userData.courierFaces={vs:vertices,fs};return geo;
}
export function loftBody(rings,centerY=.71){
  const vertices=rings.flatMap(([z,w,lo,hi])=>{
    const mid=(lo+hi)*.5, sh=lo+(hi-lo)*.72;
    return [
      [-w*.82,lo,z],[w*.82,lo,z],[w*.97,lo+.11,z],[w*1.01,mid,z],[w*.98,sh,z],[w*.84,hi,z],
      [0,hi+.018,z],[-w*.84,hi,z],[-w*.98,sh,z],[-w*1.01,mid,z],[-w*.97,lo+.11,z],
    ];
  });
  const count=11, faces=[];
  for(let i=0;i<rings.length-1;i++)for(let j=0;j<count;j++)faces.push([i*count+j,i*count+(j+1)%count,(i+1)*count+(j+1)%count,(i+1)*count+j]);
  const cap=(base)=>Array.from({length:count},(_,j)=>base+j);
  faces.push(cap(0),cap((rings.length-1)*count));
  return indexedFaces(vertices,faces,centerY);
}
const body=loftBody([
  [-2.18,.78,.42,.72],[-2.02,.92,.36,.84],[-1.68,.97,.35,.93],[-1.08,.99,.34,.97],
  [-.65,.995,.34,.95],[.10,.995,.34,.95],[.82,.995,.35,.95],[1.42,.975,.36,1.00],
  [1.92,.935,.39,.96],[2.16,.84,.43,.84]
]);
export const glassShape=indexedFaces([
  [-.81,.95,-1.14],[.81,.95,-1.14],[.65,1.42,-.54],[-.65,1.42,-.54],
  [-.80,.95,.20],[.80,.95,.20],[.64,1.44,.16],[-.64,1.44,.16],
  [-.78,.96,1.16],[.78,.96,1.16],[.61,1.39,.70],[-.61,1.39,.70]
],[
  [0,1,2,3],[1,5,6,2],[5,9,10,6],[9,8,11,10],[8,4,7,11],[4,0,3,7],
  [3,2,6,7],[7,6,10,11],[0,4,5,1],[4,8,9,5]
]);
const trim=material(0x1f242c,.66,.12), rubber=material(0x181c22,.92), tread=material(0x2c333b,.95), alloys=material(0xaab5bc,.22,.82), chrome=material(0xc7d0ca,.18,.86), darkGrille=material(0x14181e,.78,.22), caliper=material(0xb34f38,.36,.52), interiorMat=material(0x262930,.85,.08), windowTint=new T.MeshPhysicalMaterial({color:0x172d3c,transparent:true,opacity:.44,roughness:.04,metalness:.16,clearcoat:1,clearcoatRoughness:.03,reflectivity:.96,envMapIntensity:1.75});
function plateMaterial(text='ABJ·419AH'){
  const key='plate:'+text;
  if(!palette.has(key)){
    const tex=makeCanvasTex('plate:'+text,128,44,(c,w,h)=>{
      c.fillStyle='#f3f2ea';c.fillRect(0,0,w,h);
      c.fillStyle='#1f4a86';c.fillRect(0,0,w,10);
      c.fillStyle='#e8edf5';c.font='700 8px system-ui';c.textAlign='center';c.fillText('FCT · ABUJA',w/2,8);
      c.fillStyle='#155e43';c.font='900 20px system-ui';c.fillText(text,w/2,32,w-10);
      c.strokeStyle='#243138';c.lineWidth=2;c.strokeRect(1,1,w-2,h-2);
    },{repeat:false});
    palette.set(key,new T.MeshStandardMaterial({map:tex,roughness:.76,metalness:.04}));
  }
  return palette.get(key);
}
function taxiCrownMat(){
  const key='taxicrown';
  if(!palette.has(key)){
    const tex=makeCanvasTex('city:taxicrown',128,40,(c,w,h)=>{
      c.fillStyle='#df9f24';c.fillRect(0,0,w,h);
      c.fillStyle='#165b41';c.fillRect(0,0,w,6);c.fillRect(0,h-6,w,6);
      c.fillStyle='#111a18';c.font='900 22px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText('TAXI',w/2,h/2);
    },{repeat:false});
    palette.set(key,new T.MeshStandardMaterial({map:tex,roughness:.72,emissive:0x4d370b,emissiveIntensity:.22}));
  }
  return palette.get(key);
}
export function sculptedVehicle(color, {player=false,taxi=false,stripe=0x1b5e43,shadow}={}){
  const g=new T.Group();shadow?.(0,.014,0,1.28,2.24,.41,g);
  const col=paint(color);
  const shell=mesh(g,body,col,1,1,1,0,0,0);shell.userData.bodyFinish=player;
  // Interior cabin: seats, hooded dashboard with crisp digital gauges, windscreen header & full circular wheel.
  const cabin=new T.Group();g.add(cabin);
  box(cabin,interiorMat,1.34,.08,1.56,0,.62,-.02);
  box(cabin,interiorMat,1.38,.25,.44,0,.92,-.66);
  box(cabin,trim,.56,.14,.16,-.34,1.07,-.59);
  box(cabin,material(0x132028,.5,0,true),.44,.11,.04,-.34,1.06,-.51);
  box(cabin,material(0x52ebb9,.4,0,true),.15,.065,.02,-.42,1.06,-.49);
  box(cabin,material(0xffcf73,.4,0,true),.15,.065,.02,-.24,1.06,-.49);
  box(cabin,material(0x16242c,.5,0,true),.22,.12,.04,0,1.01,-.52);
  box(cabin,material(0x70d0ff,.4,0,true),.16,.075,.02,0,1.02,-.50);
  box(cabin,chrome,.52,.018,.04,0,.95,-.52);
  const cockpitFrame=new T.Group();cockpitFrame.visible=false;cabin.add(cockpitFrame);
  box(cockpitFrame,trim,1.44,.032,.055,0,1.475,-.55);
  box(cockpitFrame,trim,.016,.028,.02,0,1.452,-.525);
  box(cockpitFrame,trim,.13,.028,.018,0,1.430,-.52);
  for(const side of [-1,1]){
    const dx=side*-.05,dy=.505,dz=.49,len=Math.hypot(dx,dy,dz)+.04;
    const p=new T.Mesh(cube,trim);
    p.scale.set(.042,len,.042);
    p.position.set(side*.71,.97+dy*.5,-1.04+dz*.5);
    p.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(dx,dy,dz).normalize());
    cockpitFrame.add(p);
  }
  const steerPivot=new T.Group();steerPivot.position.set(-.34,1.06,-.42);steerPivot.rotation.x=-.42;cabin.add(steerPivot);
  const wheelMat=material(0x3a434e,.45,.25);
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8,next=Math.cos(a),up=Math.sin(a);
    const seg=box(steerPivot,i===4?material(0xe8b954,.5,.1):wheelMat,.026,.056,.024,next*.135,up*.135,0);
    seg.rotation.z=a;
  }
  box(steerPivot,trim,.25,.024,.020,0,0,0);
  box(steerPivot,trim,.024,.12,.020,0,-.06,0);
  box(steerPivot,alloys,.068,.068,.024,0,0,.006);
  for(const sx of [-.34,.34]){
    box(cabin,interiorMat,.44,.16,.44,sx,.69,-.10);
    box(cabin,interiorMat,.42,.48,.14,sx,.96,.12).rotation.x=.16;
    box(cabin,interiorMat,.22,.16,.10,sx,1.25,.16);
  }
  box(cabin,interiorMat,1.28,.40,.14,0,.94,.88).rotation.x=.12;
  mesh(g,glassShape,windowTint,1,1,1,0,0,0);
  // Contoured hood cowl & trunk damage groups for visible collision deformation.
  const hoodPanel=new T.Group();hoodPanel.position.set(0,.94,-1.36);g.add(hoodPanel);
  box(hoodPanel,col,1.18,.04,.82,0,.02,-.10);
  // Sculpted painted roof cap + panoramic dark trim + shark-fin antenna.
  const roofCap=new T.Group();g.add(roofCap);
  box(roofCap,col,1.28,.072,1.26,0,1.432,.07);
  box(roofCap,darkGrille,1.02,.015,.72,0,1.466,-.03);
  mesh(roofCap,cube,col,.046,.11,.19,0,1.48,.58).rotation.x=-.35;
  const paxDoor=new T.Group();paxDoor.position.set(.99,.68,.08);g.add(paxDoor);
  box(paxDoor,col,.03,.42,.82,0,.06,.42);
  if(taxi)box(paxDoor,material(stripe),.034,.18,.80,0,.08,.42);
  box(paxDoor,chrome,.022,.024,.15,.016,.20,.68);
  box(paxDoor,windowTint,.024,.30,.72,0,.44,.42);
  paxDoor.visible=false;
  const driverDoor=new T.Group();driverDoor.position.set(-.99,.68,-.78);g.add(driverDoor);
  box(driverDoor,col,.032,.43,.88,0,.05,.44);
  if(taxi){
    box(driverDoor,material(stripe),.036,.19,.86,-.003,.07,.44);
    box(driverDoor,material(stripe),.036,.055,.86,-.003,.21,.44);
  }
  box(driverDoor,chrome,.022,.026,.16,-.018,.205,.68);
  box(driverDoor,trim,.022,.024,.88,.006,.27,.44);
  box(driverDoor,trim,.026,.34,.045,.04,.44,.85);
  box(driverDoor,trim,.024,.03,.54,.08,.61,.58);
  box(driverDoor,windowTint,.02,.31,.68,.06,.43,.48);
  mesh(driverDoor,round,col,.09,.055,.08,-.05,.35,.10);
  driverDoor.visible=false;
  for(const side of [-1,1]){
    const x=side*.832;
    box(g,trim,.022,.068,2.24,x,1.022,.01);
    box(g,trim,.028,.31,.075,side*.698,1.22,.08).rotation.z=side*.26;
    box(g,trim,.018,.014,1.88,side*.986,.74,.01);
    box(g,chrome,.022,.028,.19,side*.996,.885,.28);
    box(g,chrome,.021,.026,.17,side*.995,.886,-.28);
    box(g,trim,.052,.095,2.28,side*.940,.435,-.01);
    mesh(g,round,col,.134,.064,.100,side*.965,1.045,-.74);
    box(g,windowTint,.152,.058,.018,side*.968,1.042,-.678);
    if(taxi){
      box(g,material(stripe),.032,.19,2.85,side*1.007,.75,-.02);
      box(g,material(stripe),.032,.055,2.75,side*1.007,.89,-.02);
    }
  }
  const frontBumper=new T.Group();g.add(frontBumper);
  box(frontBumper,darkGrille,1.52,.10,.14,0,.36,-2.16);
  box(frontBumper,darkGrille,1.44,.17,.08,0,.58,-2.145);
  box(frontBumper,chrome,1.38,.026,.09,0,.63,-2.165);
  for(let i=0;i<3;i++)box(frontBumper,alloys,1.24,.012,.09,0,.51+i*.048,-2.168);
  const fPlate=plateMaterial(taxi?'ABJ·712TX':'ABJ·419AH');
  box(frontBumper,fPlate,.42,.12,.03,0,.48,-2.185);
  box(g,darkGrille,1.62,.14,.11,0,.49,2.105);
  box(g,chrome,1.32,.030,.06,0,.65,2.148);
  box(g,fPlate,.44,.128,.028,0,.65,2.172);
  box(g,material(0xa63932,.4,0,true),.88,.028,.032,0,.785,2.135);
  const rear=[],front=[],turns=[],revLights=[];
  for(const side of [-1,1]){
    const x=side*.652;
    box(g,trim,.50,.155,.105,x,.754,-2.095);
    front.push(box(g,material(0xffecc2,.55,0,true),.41,.068,.044,x,.772,-2.165));
    box(g,material(0xfffae6,.4,0,true),.44,.018,.048,x,.722,-2.168);
    turns.push({side,mesh:box(g,material(0xf0ac57,.5,0,true),.105,.058,.034,side*.855,.762,-2.132)});
    box(g,darkGrille,.23,.095,.05,side*.66,.46,-2.155);
    box(g,material(0xffe1ac,.5,0,true),.09,.042,.04,side*.66,.46,-2.172);
    rear.push(box(g,material(0xe85a48,.5,0,true),.425,.084,.046,x,.788,2.126));
    revLights.push(box(g,material(0x9ca5a6,.5,0,true),.13,.040,.040,side*.51,.726,2.145));
    turns.push({side,mesh:box(g,material(0xa86c34,.5,0,true),.11,.040,.040,side*.78,.726,2.145)});
    mesh(g,wheel,chrome,.062,.10,.062,side*.56,.38,2.14).rotation.x=Math.PI/2;
  }
  const wheels=[];
  for(const side of [-1,1])for(const z of [-1.345,1.292]){
    const cradle=new T.Group();cradle.position.set(side*.978,.386,z);g.add(cradle);
    box(cradle,caliper,.048,.11,.08,side*.045,.075,-.065);
    const spin=new T.Group();cradle.add(spin);wheels.push({cradle,spin,steers:z<0});
    mesh(spin,wheel,rubber,.386,.264,.386,0,0,0).rotation.z=Math.PI/2;
    mesh(spin,wheel,tread,.390,.174,.390,0,0,0).rotation.z=Math.PI/2;
    mesh(spin,wheel,chrome,.205,.255,.205,-side*.018,0,0).rotation.z=Math.PI/2;
    mesh(spin,wheel,alloys,.252,.277,.252,0,0,0).rotation.z=Math.PI/2;
    mesh(spin,wheel,trim,.172,.284,.172,0,0,0).rotation.z=Math.PI/2;
    if(player)for(let i=0;i<5;i++)box(spin,alloys,.022,.33,.036,side*.145,0,0).rotation.x=i*Math.PI*2/5;
    mesh(spin,wheel,chrome,.074,.300,.074,0,0,0).rotation.z=Math.PI/2;
  }
  if(taxi){
    mesh(g,cube,taxiCrownMat(),.62,.16,.28,0,1.535,.06);
    for(const sx of [-.52,.52])box(hoodPanel,material(stripe),.06,.012,1.04,sx,.046,-.12).rotation.x=.06;
  }
  if(player&&!taxi){
    const amber=material(0xf2ba6b,.56,.23);
    box(g,amber,.142,.013,.80,-.27,.988,-1.44).rotation.x=.133;
    box(g,amber,.142,.012,1.19,-.27,1.472,.054);
    box(g,amber,.142,.013,.76,-.27,1.016,1.52).rotation.x=-.095;
  }
  let blinkAge=0, damageRatio=1;
  g.userData.setDamage=(hpRatio=1)=>{
    damageRatio=Math.max(0,Math.min(1,hpRatio));
    const dmg=1-damageRatio;
    hoodPanel.rotation.x=dmg>.25?-(dmg-.25)*.14:0;
    hoodPanel.rotation.z=dmg>.25?(dmg-.25)*.05:0;
    frontBumper.position.y=dmg>.3?-(dmg-.3)*.06:0;
    frontBumper.rotation.z=dmg>.3?(dmg-.3)*-.045:0;
  };
  g.userData.setDoorOpen=(open=0,driverOpen=0)=>{
    const k=Math.max(0,Math.min(1,open));
    const kd=Math.max(0,Math.min(1,driverOpen));
    paxDoor.visible=k>.04;
    paxDoor.rotation.y=k*.62;
    driverDoor.visible=kd>.03;
    driverDoor.rotation.y=-kd*.82;
  };
  g.userData.setCabinVisible=(show=true,frame=false)=>{
    cabin.visible=true;
    shell.visible=true;
    roofCap.visible=show;
    cockpitFrame.visible=frame;
  };
  g.userData.animate=(dt,speed,steer=0,braking=false)=>{
    blinkAge+=dt;
    steerPivot.rotation.z=steer*1.35;
    for(const {cradle,spin,steers} of wheels){spin.rotation.x-=speed*dt/.386;if(steers)cradle.rotation.y=-steer*.31;}
    for(const tail of rear)tail.material=material(braking?0xff775a:0xb94842,.5,0,true);
    const rev=speed<-.2;
    for(const rv of revLights)rv.material=material(rev?0xf5fff8:0x9ca5a6,.4,0,true);
    const leftBlink=steer<-.35&&(Math.floor(blinkAge*4)%2===0);
    const rightBlink=steer>.35&&(Math.floor(blinkAge*4)%2===0);
    for(const t of turns){
      const on=t.side<0?leftBlink:rightBlink;
      t.mesh.material=material(on?0xffba3b:0x8a5b2b,.5,0,true);
    }
    if(front[0])front[0].material=material(damageRatio<.55&&Math.floor(blinkAge*9)%5===0?0x454139:0xffecc2,.55,0,true);
  };
  return g;
}
