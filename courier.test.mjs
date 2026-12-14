import assert from 'node:assert/strict';
import {courier} from './dist/courier.mjs';
import {npcAppearance} from './dist/portraits.mjs';
import * as T from './dist/three.mjs';

const meshes=(root)=>{const list=[];root.traverse(o=>{if(o.isMesh)list.push(o)});return list};
const menuColors={
  amina:[0x315958,0xba812d,0xeee2cc],
  tunde:[0xdbc6a6,0x86472f,0x8d552e],
};
for(const [name,colors] of Object.entries(menuColors)){
  const hero=courier(name), civilian=courier(name,{}, {civilian:true});
  const detail=meshes(hero.g), light=meshes(civilian.g);
  assert(hero.g.name==='playable-'+name);
  assert(detail.length>light.length&&detail.length<=120);
  assert(colors.every(c=>detail.some(m=>m.material.color.getHex()===c)));
  const bounds=new T.Box3().setFromObject(hero.g);
  assert(bounds.max.y>1.62&&bounds.max.y<1.8);
  const before=detail.map(m=>m.getWorldPosition(new T.Vector3()));
  for(let i=0;i<10;i++)hero.pose(.016,1,true);
  assert(detail.some((m,i)=>m.getWorldPosition(new T.Vector3()).distanceTo(before[i])>.02));
  for(const m of detail)m.matrixWorld.elements.forEach(x=>assert(Number.isFinite(x)));
  assert(detail.some(m=>m.geometry.userData.courierFaces && m.geometry.attributes.uv));
}
for(const site of ['office','print','lakegate','lugbe-hub','emab']){
  const spec=npcAppearance(site), npc=courier(spec.shape,spec.colors,{civilian:true,height:spec.height});
  for(const gesture of [false,'talk','hail','phone']){
    npc.pose(.016,0,gesture);
    assert(npc.g.getObjectByName('right-elbow').rotation.x>.15);
  }
}
console.log('Amina, Tunde, named NPC personas, expressive gestures, and lightweight civilian variants passed.');

// Exercise the CPU fallback without needing a GPU or browser.
const {smoothHeroPass}=await import('./dist/heroRender.mjs');
let pixels;
globalThis.document={createElement:()=>({getContext:()=>({
  createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)}),
  putImageData:f=>{pixels=f.data},
})})};
const pass=smoothHeroPass();
const camera=new T.PerspectiveCamera(51,1.4,.15,80);
camera.position.set(.40,1.3,-4.2);camera.lookAt(0,.9,0);camera.updateMatrixWorld();
for(const label of ['amina','tunde']){
  // The earlier Node model materials are cached without browser fabric textures.
  const lead=courier(label);lead.g.updateMatrixWorld(true);
  const model=meshes(lead.g).filter(m=>m.userData.smoothLead);
  const tile=pass(model,camera.matrixWorldInverse,720,900,640);
  assert(tile&&tile.depth>3&&tile.depth<5);
  let opaque=0;const colors=new Set();
  for(let i=0;i<pixels.length;i+=4)if(pixels[i+3]){opaque++;colors.add((pixels[i]<<16)|(pixels[i+1]<<8)|pixels[i+2]);}
  assert(opaque>7500&&colors.size>150,'Smooth pass shaded silhouette');
}
delete globalThis.document;
console.log('Both leads render opaque, smoothly shaded fallback silhouettes with a depth buffer.');
