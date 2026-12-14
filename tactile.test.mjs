import assert from 'node:assert/strict';
import * as T from './dist/three.mjs';
import {applyTactile,surfaceSample,tactileMaterial} from './dist/tactileMaterials.mjs';
import {tactileLightingRig,skyState} from './dist/tactileLighting.mjs';
import {createSkyEnvironment} from './dist/environment.mjs';
import {lensVertex,lensFragment,makeMiniatureLens} from './dist/miniatureLens.mjs';
import {createSurrealInstallation,hoverPose,installations,slidePastFootprint} from './dist/surrealWorld.mjs';
import {groundBatch} from './dist/visuals.mjs';
import {roadway,places,doorFor} from './dist/cityMap.mjs';

globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},fillText(){},
 createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)};},putImageData(){},
 createRadialGradient(){return {addColorStop(){}};}})})};
for(const kind of ['stone','paper','brass','timber','weave','zinc','asphalt','concrete','plaster']){
 const sample=surfaceSample(kind,9,6);
 assert.deepEqual(surfaceSample(kind,9,6),sample);
 assert.notDeepEqual(surfaceSample(kind,8,7),sample);
 const m=tactileMaterial(kind,0xe6bd80);
 assert.equal(m,tactileMaterial(kind,0xe6bd80));
 assert.equal(m.bumpMap.colorSpace,T.NoColorSpace);
 assert.equal(m.normalMap.colorSpace,T.NoColorSpace);
 assert.equal(m.roughnessMap.colorSpace,T.NoColorSpace);
 assert.equal(m.map.colorSpace,T.SRGBColorSpace);
 assert(m.bumpScale>0&&m.roughness<=1);
 assert.equal(applyTactile(m,kind),m);
}
// The live WebGL path layers tactile maps on top of the existing road materials.
for(const kind of ['asphalt','concrete','zinc']){
 const ground=groundBatch(kind,[[3,.12,4,0,0,0,0,0]]);
 const base=ground.material.map;
 assert.doesNotThrow(()=>applyTactile(ground.material,kind));
 assert.equal(ground.material.map,base);
 assert.equal(ground.material.userData.tactileSurface,kind);
 assert(ground.material.bumpMap&&ground.material.normalMap&&ground.material.roughnessMap);
}
const base=new T.MeshStandardMaterial();
assert.equal(applyTactile(base,'new-unmapped-street-material'),base);
assert.equal(base.bumpMap,null);
const lights=tactileLightingRig(new T.Scene(),{shadowMap:{}});
assert(lights.sun.castShadow);assert.equal(lights.sun.shadow.mapSize.x,1024);
lights.follow(21,-30);assert.deepEqual(lights.sun.target.position.toArray(),[21,0,-30]);
const full=lights.sun.intensity;lights.moment(true);assert(lights.sun.intensity<full);lights.moment(false);assert.equal(lights.sun.intensity,full);
assert.equal(skyState(6*60).phase,'dawn');
assert.equal(skyState(12*60).phase,'day');
assert.equal(skyState(17.75*60).phase,'dusk');
assert.equal(skyState(21*60).phase,'night');
assert.equal(lights.timeOfDay(12*60,true).headlights,false);assert.equal(lights.headlamp.intensity,0);
assert.equal(lights.timeOfDay(21*60,true).night,true);assert(lights.headlamp.intensity>1);
lights.follow(10,20,0);assert(lights.headlamp.position.z<20);
assert(!tactileLightingRig(new T.Scene(),{}).sun.castShadow);
assert.notDeepEqual(hoverPose(7,1),hoverPose(1,1));
assert(Math.abs(hoverPose(7,1).rise)<=.23);
assert.equal(hoverPose(7,1,0).rise,0);
const scene=new T.Scene();
for(const kind of Object.keys(installations)){
 const inst=createSurrealInstallation(scene,kind);
 const {x,z,rx}=inst.footprint;
 let draws=0;inst.root.traverse(n=>{if(n.isMesh)draws++;});
 assert(draws<72,'feature draw count capped');
 inst.update(4,x,z,1,1);assert(inst.root.visible);
 const after=slidePastFootprint(x+rx+.25,z,x+rx-.15,z,inst.footprint);
 assert(after.x>=x+rx);
 inst.update(1,x+100,z,1);assert(!inst.root.visible);
}
assert(!roadway(installations.lake.x,installations.lake.z));
const door=doorFor(places.lakeboard);assert(Math.hypot(installations.lake.x-door.x,installations.lake.z-door.z)>10);
const host={dataset:{}},calls=[],r={render:(...args)=>calls.push(args)};
const cam=new T.PerspectiveCamera(45,1,.16,600);
makeMiniatureLens(r,host).render(scene,cam,1/60);
assert.equal(host.dataset.renderQuality,'canvas');assert.equal(calls.length,1);
const gpu={...r,isWebGLRenderer:true,capabilities:{isWebGL2:true},getDrawingBufferSize:v=>v.set(800,450),setRenderTarget(){}};
const optical=makeMiniatureLens(gpu,host);
for(let i=0;i<123;i++)optical.render(scene,cam,1/60);
assert.equal(host.dataset.renderQuality,'miniature','light render times permit depth pass');
for(let i=0;i<100;i++)optical.render(scene,cam,1/31);
assert.equal(host.dataset.renderQuality,'direct','sustained slow frames shed the extra pass');
assert(lensVertex.includes('gl_Position')&&lensFragment.includes('sceneDepth')&&lensFragment.includes('glowExtract'));
assert.doesNotThrow(()=>createSkyEnvironment({},scene).apply('dusk'));
console.log('Tactile materials, normal maps, IBL fallback, cache/color space, guarded lighting, bloom/depth pass, bounded hover and solid footpaths passed.');
