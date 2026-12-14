import assert from 'node:assert/strict';
import * as T from './dist/three.mjs';
import {floorMaterial,facadeMesh,makeCanvasTex,groundBatch,installLighting,radialPad} from './dist/visuals.mjs';

const counters={canvases:0,noise:0};
globalThis.document={createElement(name){
  assert.equal(name,'canvas');counters.canvases++;
  const c={fillStyle:'',fillRect(){},clearRect(){},createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)};},
    putImageData(){counters.noise++;},createLinearGradient(){return {addColorStop(){}};},createRadialGradient(){return {addColorStop(){}};}};
  return {width:0,height:0,getContext(kind){assert.equal(kind,'2d');return c;}};
}};
for(const kind of ['asphalt','concrete','zinc']){
  const material=floorMaterial(kind);
  assert.equal(material,floorMaterial(kind));
  assert.equal(material.map.image.width,128);
  assert.equal(material.map.image.height,128);
  assert.equal(material.map.colorSpace,T.SRGBColorSpace);
  assert.equal(material.map.wrapS,T.RepeatWrapping);
}
const g=groundBatch('asphalt',[[10,.5,10,0,0,0,0,0],[8,.5,10,11,0,0,0,0]]);
assert(g.receiveShadow);assert.equal(g.geometry.index.count,12);assert.equal(g.geometry.getAttribute('uv').count,8);
const f=facadeMesh(21,28,20,2);
assert(f.castShadow&&f.receiveShadow);assert.equal(f.material.map.image.height,256);assert.equal(f.material.map.image.width,128);
assert(f.material.emissiveMap&&f.material.emissiveIntensity>0);assert.equal(f.material,facadeMesh(14,18,19,2).material);
const light=installLighting(new T.Scene(),{shadowMap:{}});
light.follow(20,-42);
assert.deepEqual(light.sun.position.toArray(),[-18,58,-94]);assert.deepEqual(light.sun.target.position.toArray(),[20,0,-42]);
assert.deepEqual(light.sun.shadow.mapSize.toArray(),[1024,1024]);assert.equal(light.sun.shadow.camera.left,-55);assert.equal(light.sun.shadow.camera.right,55);assert.equal(light.sun.shadow.bias,-.0005);
const fallback=installLighting(new T.Scene(),{});fallback.follow(100,200);assert.equal(fallback.sun.castShadow,false);
const pad=radialPad(1,2,3,4,5,0xffcc99,.2);assert(pad.material.transparent&&!pad.material.depthWrite);
const tex=makeCanvasTex('repeat-test',16,16,()=>{});assert.equal(tex,makeCanvasTex('repeat-test',16,16,()=>{throw Error('must be cached');}));
console.log('Procedural texture caches, facade emission, surface geometry, following 1024² shadows and fallback guard passed');
