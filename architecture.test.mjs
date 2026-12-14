import assert from 'node:assert/strict';
import {Scene} from './dist/three.mjs';
import {abujaBuilding,cityBuildingKind} from './dist/abujaArchitecture.mjs';
const noop=()=>{};
globalThis.document={createElement:()=>({getContext:()=>({
 fillRect:noop,putImageData:noop,createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
 createLinearGradient:()=>({addColorStop:noop})
})})};
const build=(kind,extras={})=>{
 const scene=new Scene(), tracked=[], parts=[];
 const body=abujaBuilding({scene,tracked,box:(...a)=>parts.push(a)},
   {x:100,z:30,w:18,d:12,kind,seed:6,...extras});
 return {body,tracked,parts};
};
const house=build('compound'), rooms=build('rooms');
assert.equal(house.body.scale.y,6);
assert.equal(rooms.body.scale.y,3);
assert.equal(house.tracked.length,3);
for(const r of house.tracked.slice(1)){
 assert.ok(r.geometry.userData.courierFaces.fs.length>=5&&r.castShadow&&r.userData.archRoof);
 assert.ok(r.geometry.attributes.normal.getY(0)>0,'upward-facing roof slope');
}
assert.equal(build('compound').body.material,house.body.material,'reuse wall textures');
assert.ok(house.body.userData.facade.base[0]>205);
const civic=build('civic'), apt=build('midrise'), shop=build('retail',{shops:true});
assert.equal(civic.tracked.length,1);
assert.equal(apt.parts.filter(r=>r[2]===1.23).length,6,'one balcony slab on each upper floor');
assert.equal(shop.parts.filter(r=>r[2]===1.06).length,3,'awnings break up the sidewalk frontage');
assert.equal(cityBuildingKind(325,-480,3),'compound');
assert.equal(cityBuildingKind(-346,-90,2),'rooms');
assert.equal(cityBuildingKind(155,-80,0),'glass');
assert.ok(Array.from({length:21},(_,i)=>cityBuildingKind(155,-80,i)).filter(k=>k==='glass').length<5);
console.log('Abuja house and roof geometry, compound variants, balcony/storefront details, shared textures, and district mix passed.');
