import * as T from './three.mjs';
import {makeCanvasTex,radialPad} from './visuals.mjs';
import {tactileMaterial} from './tactileMaterials.mjs';

export const installations=Object.freeze({
 lake:{x:-584.2,z:-39.8,scale:1,title:'THE CITY IN THE LEDGER',kind:'ledger'},
 market:{x:22.4,z:-299.2,scale:.63,title:'NIGHT MARKET WINDING BOX',kind:'clock'}
});
const box=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(.5,.5,1,8),cone=new T.ConeGeometry(.5,1,7);
const mix=(a,b,t)=>a+(b-a)*t;
const saturate=x=>Math.min(1,Math.max(0,x));
const Y=new T.Vector3(0,1,0);
const sheetGeo=(()=>{
 const outline=[[-.5,-.47],[-.1,-.50],[.29,-.47],[.49,-.39],[.52,.07],[.41,.49],[.07,.53],[-.49,.48]];
 const vs=[[0,.055,0],...outline.map(([x,z])=>[x,.18*x*x+.065*z*z+.14*Math.max(0,x-.25),z]),...outline.map(([x,z])=>[x,-.054+.18*x*x+.065*z*z+.14*Math.max(0,x-.25),z])];
 const fs=[];
 for(let i=0;i<8;i++){const a=1+i,b=1+(i+1)%8;fs.push([0,b,a],[a,b,b+8],[a,b+8,a+8]);}
 for(let i=1;i<7;i++)fs.push([9,9+i,10+i]);
 const p=[],uv=[];
 for(const face of fs)for(const i of face){p.push(...vs[i]);uv.push(vs[i][0]+.5,vs[i][2]+.5);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.computeVertexNormals();g.userData.courierFaces={vs,fs};return g;
})();
const palettes={
 stone:0x998573,timber:0xb27551,brass:0xcf9b62,paper:0xe0c69c,zinc:0x597075,weave:0x6b9d89,
 darkWood:0x78533d,roof:0x9d543c,foliage:0x70855a
};
export function hoverPose(seconds,phase,strength=1){
 return {rise:Math.sin(seconds*.91+phase)*.23*strength,bend:Math.sin(seconds*.54+phase)*.085*strength,
   yaw:Math.cos(seconds*.68+phase)*.105*strength};
}
export function slidePastFootprint(fromX,fromZ,x,z,p){
 const hits=(x,z)=>((x-p.x)/p.rx)**2+((z-p.z)/p.rz)**2<1;
 if(!hits(x,z)||hits(fromX,fromZ))return {x,z}; // A migrated pose inside can still walk out.
 if(!hits(x,fromZ))return {x,z:fromZ};
 if(!hits(fromX,z))return {x:fromX,z};
 return {x:fromX,z:fromZ};
}
function plaque(parent,text,size){
 const texture=makeCanvasTex('miniature:plate:'+text,256,48,(c,w,h)=>{
   c.fillStyle='#76573b';c.fillRect(0,0,w,h);
   c.fillStyle='#aa8152';c.fillRect(2,2,w-4,h-4);
   c.fillStyle='#392920';c.font='700 20px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(text,w/2,h/2,w-20);
 },{repeat:false});
 const m=new T.Mesh(new T.PlaneGeometry(size,size*.19),new T.MeshBasicMaterial({map:texture,side:T.DoubleSide}));
 m.position.set(1.48,.33,0);m.rotation.y=Math.PI/2;parent.add(m);
}
export function createSurrealInstallation(scene,key,{webGL=false}={}){
 const spec=installations[key];if(!spec)throw new RangeError(key);
 const root=new T.Group(),parts=[],ribs=[],localMats=new Map();
 root.position.set(spec.x,.08,spec.z);root.scale.setScalar(spec.scale);scene.add(root);
 const pad=radialPad(spec.x,.083,spec.z,4.1*spec.scale,3.7*spec.scale,0x45332d,.34);scene.add(pad);
 const contact=radialPad(spec.x+.38,.087,spec.z+.42,2.6*spec.scale,2.1*spec.scale,0x413e37,.21);scene.add(contact);
 function part(parent,geometry,kind,tone,x,y,z,sx,sy,sz){
  const id=kind+':'+tone;
  if(!localMats.has(id)){
   const color=palettes[tone]??tone;
   localMats.set(id,webGL?tactileMaterial(kind,color):new T.MeshStandardMaterial({color,roughness:.85}));
  }
  const o=new T.Mesh(geometry,localMats.get(id));o.position.set(x,y,z);o.scale.set(sx,sy,sz);
  o.castShadow=true;o.receiveShadow=true;o.userData.tactileTint=kind;parent.add(o);return o;
 }
 part(root,box,'stone','stone',0,.13,0,3.16,.26,2.28);
 part(root,box,'timber','darkWood',0,.31,0,2.87,.12,2.05);plaque(root,spec.title,1.97);
 part(root,box,'brass','brass',0,.43,0,2.62,.06,1.89);
 for(const x of [-1.03,1.03])for(const z of [-.68,.68])part(root,cyl,'brass','brass',x,.49,z,.13,.09,.13);
 if(spec.kind==='ledger'){
  part(root,box,'timber','timber',0,.55,0,2.47,.14,1.83);
  part(root,box,'weave','weave',0,.66,0,.10,.11,1.84);
  for(let i=0;i<5;i++){
   const g=new T.Group();root.add(g);parts.push({g,x:(i%2?1:-1)*(.38+i*.075),y:.83+i*.20,z:(i-2)*.17,phase:i*1.33});
   part(g,sheetGeo,'paper',i%2?'paper':0xe3d2b4,0,0,0,1.4,1,1.48);
   if(i>1){
    for(let k=0;k<2;k++){
     const x=(k-.5)*.47,z=(i%2-.5)*.46;
     part(g,box,'plaster',0xceba98,x,.18,z,.27,.28,.25);
     part(g,cone,'zinc','roof',x,.38,z,.40,.20,.37).rotation.y=Math.PI*.25;
    }
    part(g,cyl,'timber','darkWood',.28,.17,.32,.05,.27,.05);
    part(g,cone,'weave','foliage',.28,.35,.32,.20,.37,.21);
   }
  }
 }else{
  part(root,box,'timber','timber',0,.57,0,2.6,.23,1.78);
  part(root,box,'zinc','zinc',0,.70,0,2.52,.07,1.69);
  for(let i=0;i<4;i++){
   const g=new T.Group();root.add(g);parts.push({g,x:(i-1.5)*.57,y:.99+i*.15,z:(i%2-.5)*.44,phase:i*1.45});
   part(g,cyl,'brass','brass',0,0,0,.48,.095,.48);
   part(g,cyl,'zinc','zinc',0,.04,0,.18,.16,.18);
   for(let k=0;k<8;k++){
    const a=k*Math.PI*.25;
    part(g,box,'brass','brass',.255*Math.cos(a),0,.255*Math.sin(a),.15,.085,.14).rotation.y=-a;
   }
  }
 }
 for(let i=0;i<11;i++)ribs.push(part(root,cyl,spec.kind==='ledger'?'timber':'brass',spec.kind==='ledger'?'timber':'brass',0,0,0,.061,.1,.061));
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion:reduce)').matches??false;
 const a=new T.Vector3(),b=new T.Vector3(),direction=new T.Vector3();
 const footprint={x:spec.x,z:spec.z,rx:1.69*spec.scale,rz:1.27*spec.scale};
 let smooth=0;
 function line(o,begin,end){
   direction.subVectors(end,begin);o.position.copy(begin).addScaledVector(direction,.5);
   const l=direction.length();o.scale.y=l;if(l>1e-5)o.quaternion.setFromUnitVectors(Y,direction.multiplyScalar(1/l));
 }
 function update(seconds,x,z,progress=0,dt=1/60){
  root.visible=pad.visible=contact.visible=Math.hypot(x-spec.x,z-spec.z)<86;
  if(!root.visible)return;
  const prev=smooth;smooth=reduced?progress:mix(prev,progress,1-Math.exp(-dt*2.45));
  const t=reduced?0:seconds;
  for(const {g,x,y,z,phase} of parts){
    const p=hoverPose(t,phase,reduced?0:1);
    g.position.set(x*(1+smooth*.60),y+p.rise+smooth*(phase*.31+.18),z*(1+smooth*1.18));
    g.rotation.set(p.bend+z*(.28+smooth*.18),p.yaw+phase*.035,p.bend-x*.14);
  }
  // The same moving fragments become one connected sculpture: slats in the ledger, escapement in the winding box.
  const opening=saturate((smooth-.18)/.75);
  for(let i=0;i<ribs.length;i++){
    const o=ribs[i],j=Math.min(parts.length-2,Math.floor(i*(parts.length-1)/ribs.length));
    const q=(i*.618)%1,start=parts[j].g.position,end=parts[j+1].g.position;
    o.visible=opening>(i+1)/16;
    if(!o.visible)continue;
    a.copy(start).lerp(end,q);b.copy(start).lerp(end,Math.min(1,q+.28));
    a.z-=.14+Math.sin(q*Math.PI)*.26;b.z+=.16+Math.sin(q*Math.PI)*.20;
    a.y-=.08;b.y-=.08;
    line(o,a,b);
  }
 }
 update(0,spec.x,spec.z,0);
 return {root,footprint,update};
}
