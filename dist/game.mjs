import {TAXI_LIVERY} from './taxiDispatch.mjs';
import {storyMiniGameSpec,renderMiniGame} from './miniGames.mjs';
import {renderPortrait} from './portraits.mjs';
import {createAudioEngine} from './audio.mjs';
import {careerStorage,renderCareerAccount,careerCheckpoint} from './careerStorage.mjs';
import {preferCanvas} from './rendererPreference.mjs';
import {applyTactile} from './tactileMaterials.mjs';
import {tactileLightingRig} from './tactileLighting.mjs';
import {createSkyEnvironment} from './environment.mjs';
import {makeMiniatureLens} from './miniatureLens.mjs';
import {createSurrealInstallation,slidePastFootprint} from './surrealWorld.mjs';
import {serviceOrder,nextServiceMission} from './storyFlow.mjs';
import {arrivalFrame,arrivalRides,arrivalSpot} from './survivalMap.mjs';
import {trafficVehicle} from './trafficModels.mjs';
import {blackout,blackoutLimit,workStops,backupPoints,switches,marketBounds,newBlackoutState,garageCheckpoint,powerOn,nearSwitch,toggleBreaker,payout} from './blackout.mjs';
import {sculptedVehicle} from './vehicle.mjs';
import {groundBatch,radialPad} from './visuals.mjs';
import {abujaBuilding} from './abujaArchitecture.mjs';
import {buildJabi} from './jabiPark.mjs';
import {newProfile,chooseCampaign,leads,housingNames,money,localScenes} from './campaign.mjs';
import {chapters,spots,talkLabels,cast,sceneFor,nextMode,makeChapter} from './story.mjs';
import {buildPeople} from './people.mjs';
import {lens,followRig,walkingRig,softenHeading} from './view.mjs';
import {screenLean,tiltAxis,stickVector,controlsFor} from './input.mjs';
import * as T from './three.mjs';
import {CanvasRenderer} from './canvas.mjs';
import {courier} from './courier.mjs';
import {avenue,bypass,junctions,junctionHalf,medians,channel,kiosk,parked,market,trafficPlan,zOfTraffic} from './roads.mjs';
const $=id=>document.getElementById(id);
const S=new T.Scene();S.fog=new T.FogExp2(0xe7ae94,.0045);
const cam=new T.PerspectiveCamera(49,1,.15,540);
let renderer;
try{renderer=preferCanvas()?new CanvasRenderer():new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});}catch(e){renderer=new CanvasRenderer();}
renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
const webGL=Boolean(renderer.isWebGLRenderer);
renderer.domElement.dataset.renderer=webGL?'webgl':'canvas';
const qaRender=new URLSearchParams(location.search).has('render-check');
let qaAt=0,qaFrames=0,qaPaints=0;


$('world').style.background='linear-gradient(180deg,#605d84 0%,#ba8b99 24%,#ffd29e 53%,#ffddbd 67%,#423c50 100%)';
$('world').append(renderer.domElement);
const world=$('world');
let viewportWidth=0,viewportHeight=0,viewportRatio=0;
const resize=()=>{
  const w=world.clientWidth,h=world.clientHeight,pixelRatio=Math.min(window.devicePixelRatio||1,1.35);
  if(!w||!h||(w===viewportWidth&&h===viewportHeight&&pixelRatio===viewportRatio))return;
  viewportWidth=w;viewportHeight=h;viewportRatio=pixelRatio;
  renderer.setPixelRatio(pixelRatio);renderer.setSize(w,h,false);
  cam.aspect=w/h;cam.fov=lens(cam.aspect,'intro');cam.updateProjectionMatrix();
};
new ResizeObserver(resize).observe(world);
window.addEventListener('resize',resize);
window.visualViewport?.addEventListener('resize',resize);
resize();
const dusk='radial-gradient(ellipse at 27% 64%,#ffd291b2,transparent 55%),linear-gradient(180deg,#303553 0%,#685979 28%,#c1908d 51%,#e2b1a0 68%,#42384b 100%)', dawn='radial-gradient(ellipse at 25% 65%,#ffdfad98,transparent 52%),linear-gradient(180deg,#3f526d 0%,#788ea1 39%,#c7b5a0 67%,#8f8b90 100%)';
const optical=makeMiniatureLens(renderer,world);
const envMap=createSkyEnvironment(renderer,S);envMap.apply('dusk');
const {follow:followShadows}=tactileLightingRig(S,renderer);
const winding=createSurrealInstallation(S,'market',{webGL});
const cbox=new T.BoxGeometry(1,1,1), cy=new T.CylinderGeometry(1,1,1,8), cone=new T.ConeGeometry(1,1,6), ball=new T.SphereGeometry(1,10,7);
const materials=new Map();
function mat(t,glow=false){const key=t+':'+glow;if(!materials.has(key))materials.set(key,glow?new T.MeshBasicMaterial({color:t}):new T.MeshStandardMaterial({color:t,roughness:.82,metalness:0}));return materials.get(key);}
function mesh(geo,w,h,d,x,y,z,color,to=S,glow=false){const m=new T.Mesh(geo,mat(color,glow));m.scale.set(w,h,d);m.position.set(x,y,z);to.add(m);return m;}
const batch=[];function box(w,h,d,x,y,z,color,angle=0){batch.push([w,h,d,x,y,z,color,angle]);}
function db(w,h,d,x,y,z,color,g,glow=false){const o=mesh(cbox,w,h,d,x,y,z,color,g,glow);o.castShadow=!glow&&h>.15;o.receiveShadow=!glow;return o;}
function shadow(x,y,z,w,d,opacity=.23,g=S){const m=radialPad(x,y,z,w*2,d*2,0x292633,Math.min(.58,opacity*1.28));g.add(m);return m;}
let seed=84562;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}const pick=a=>a[Math.floor(rand()*a.length)];
mesh(ball,13,13,13,-75,35,-420,0xffdda0,S,true).material.fog=false;
for(let i=0;i<19;i++){const x=-227+i*25;mesh(cone,18+rand()*20,17+rand()*28,24,x,2,-375-rand()*70,pick([0x775e73,0x7e6579,0x897183])).rotation.y=rand()*8;}
mesh(ball,33,25,20,54,1,-350,0x896878);
box(595,.5,600,-35,-.3,-120,0x77705b);
const asphalt=0x252a34, edge=0x8794a0, sand=0xcfd5df, zinc=0x5c6675, lane=0xf4e7d2;
const tileMaterials=new Map([[asphalt,'asphalt'],[sand,'concrete'],[zinc,'zinc']]);
function shade(x,y,z,w,d,alpha=.44){S.add(radialPad(x,y,z,w,d,0x171f30,alpha));}
const bridgeZ=channel.z;
const crossClear=z=>junctions.every(j=>Math.abs(j-z)>junctionHalf+1);
function bands(a,b,gaps){
  const segments=[];let start=a;
  for(const [from,to] of [...gaps].sort((x,y)=>x[0]-y[0])){if(from>start)segments.push([start,from]);start=Math.max(start,to);}
  if(start<b)segments.push([start,b]);return segments;
}
function kerb(z1,z2,x,w){const z=(z1+z2)/2,l=z2-z1;box(w,.22,l,x+Math.sign(x)*w/2,.09,z,sand);box(.19,.24,l,x,.107,z,edge);}
const crossGaps=junctions.map(j=>[j-junctionHalf,j+junctionHalf]);
const {half,median,start:z0,end:z1}=avenue;
box(half*2,.075,z1-z0,0,.009,(z0+z1)/2,asphalt);
kerb(z0,z1,half,3.25);
for(const [a,b] of bands(z0,z1,crossGaps))kerb(a,b,-half,3.25);
for(const f of [-1,1]){
  const intervals=f>0?[[z0,z1]]:bands(z0,z1,crossGaps);
  for(const [a,b] of intervals){box(.13,.012,b-a,f*(half-.45),.054,(a+b)/2,lane);}
  for(let z=z0+3;z<z1-3;z+=8.8)if(crossClear(z)){
    for(const x of [6.45,10.65])box(.14,.012,3.7,f*x,.055,z,lane);
  }
}
for(const [a,b] of medians){
  const z=(a+b)/2,l=b-a;
  box(median*2,.30,l,0,.14,z,0xb5a994);
  box(median*2-.48,.32,l-.65,0,.178,z,0x68734f);
  for(const side of [-1,1])box(.13,.014,l,side*(median+.18),.06,z,0xffd684);
  for(let t=a+2;t<b-1;t+=2.35)for(const side of [-1,1])if(Math.abs(t-bridgeZ)>10){
    box(.40,.38,1.62,side*.81,.44,t,0x526345);
    if(Math.round(t)%4===0)box(.38,.27,.38,side*1.22,.46,t,0xac8660);
  }
  for(let t=a+9;t<b-5;t+=17)if(Math.abs(t-bridgeZ)>14)tree(0,t,.73);
  for(const tip of [a+1.15,b-1.15]){box(.60,.76,.34,0,.66,tip,0x333a47);box(.57,.18,.36,0,.76,tip,0xe1b45e);}
}
// The narrower bypass joins through full-width openings in the median.
const b0=bypass.x-bypass.half,b1=bypass.x+bypass.half, bz0=bypass.start,bz1=bypass.end;
box(b1-b0,.066,bz1-bz0,bypass.x,.012,(bz0+bz1)/2,asphalt);
for(const [a,b] of bands(bz0,bz1,crossGaps))for(const side of [-1,1]){
  const x=bypass.x+side*bypass.half;box(2,.18,b-a,x+side,.075,(a+b)/2,sand);box(.2,.20,b-a,x,.093,(a+b)/2,edge);
}
for(let z=bz0+4;z<bz1-3;z+=8.8)if(crossClear(z))box(.16,.012,3.9,bypass.x,.054,z,0xeec383);
for(const z of junctions){
  box(-b0+half,.078,junctionHalf*2,(b0+half)/2,.010,z,asphalt);
  for(const side of [-1,1]){
    box(-half-b1, .18,2.0,(b1-half)/2,.076,z+side*(junctionHalf+1),sand);
    for(let i=0;i<17;i++){const x=-13.25+i*1.65;if(Math.abs(x)>2.6)box(.83,.014,2.24,x,.061,z+side*8.2,lane);}
    for(let i=0;i<9;i++)box(2.25,.014,.83,-19.2,.062,z+side*(.62+i*.89),lane);
    box(11.15,.014,.22,side*8.55,.061,z+side*10.15,lane);
    signal(-18.1,z+side*11.2,side);
    signal(18.0,z+side*11.2,side);
  }
}
function signal(x,z,side){
  box(.19,4.24,.19,x,2.14,z,0x3c4249);
  box(.37,1.06,.29,x,4.10,z,0x242a33);
  for(let i=0;i<3;i++)for(const facing of [-1,1])mesh(cbox,.17,.20,.023,x,4.40-i*.28,z+facing*.155,i===0?(side<0?0xf47952:0x593534):i===2?(side>0?0x78e2a6:0x315144):0x655035,S,true);
}
for(let z=3;z>-315;z-=23){for(const x of [-18.0,18.0])if(crossClear(z)&&Math.abs(z-bridgeZ)>9)pole(x,z);}
for(let z=-52;z>-266;z-=27)pole(-83.7,z);
for(const z of [-40,-104,-191,-217]){
  box(.22,6.34,.23,0,3.3,z,0x3b424e);
  box(4.1,.17,.17,0,6.43,z,0x3b424e);
  for(const x of [-2,2])mesh(cbox,.64,.11,.37,x,6.32,z,0xffd498,S,true);
}
// Concrete bridge and a recessed-looking teal drainage channel, with banks and guardrails.
box(97,.044,channel.width+5,-35,-.025,bridgeZ,0x879899);
const water=mesh(cbox,97,.046,channel.width,-35,-.010,bridgeZ,0x2a7b84);
water.material=new T.MeshStandardMaterial({color:0x2a7b84,roughness:.16,metalness:.35});water.receiveShadow=true;
for(const sign of [-1,1]){
  box(97,.13,.61,-35,.025,bridgeZ+sign*(channel.width*.5+.18),0xb0af9f);
  box(97,.055,1.32,-35,.006,bridgeZ+sign*(channel.width*.5+1.05),0x778789);
}
for(const zz of [-4,-1,2,4])for(let i=0;i<6;i++){
  const x=-82+17*i+(zz+5)*.53;if(Math.abs(x)>18)box(4.1,.004,.045,x,.018,bridgeZ+zz,0x6d9c92);
}
for(const x of [-17.9,17.9,-81.9,-64.1]){
  box(.26,.66,channel.width+3,x,.35,bridgeZ,0x868f93);
  box(.15,.12,channel.width+3,x,.89,bridgeZ,0xd4bca3);
  for(let k=-7;k<=7;k+=2)box(.14,.74,.13,x,.48,bridgeZ+k,0x55616a);
}
function pole(x,z){const side=x>0?-1:1;box(.22,5.6,.22,x,2.82,z,0x343644);box(1.8,.14,.16,x+side*.69,5.55,z,0x343644);box(.66,.16,.46,x+side*1.45,5.48,z,0xe6ad69);const l=mesh(cbox,.53,.05,.35,x+side*1.45,5.37,z,0xffcd88,S,true);l.material.fog=true;}
function tree(x,z,scale=1){box(.38*scale,3.9*scale,.37*scale,x,1.95*scale,z,0x674839);box(1.55,.23,1.55,x,.20,z,0x68705b);for(let i=0;i<5;i++){const a=i*Math.PI*2/5;const m=mesh(cone,.72*scale,2.45*scale,.69*scale,x+Math.sin(a)*.68*scale,4.02*scale,z+Math.cos(a)*.68*scale,pick([0x456654,0x537459,0x626f49]));m.rotation.set(0,a,-1.07,'YXZ');m.castShadow=true;}}
for(const [x,z,s] of [[-20,-13,1],[20,-31,1.1],[-20,-46,1],[20,-90,1.1],[-20,-110,1],[20,-131,.88],[-20,-179,1.15],[20,-180,1.25],[-20,-201,.8],[-88,-81,.9],[-86,-129,1.1],[-86,-213,.84],[20,-232,1.12],[-20,-271,.85],[21,-302,1.13]])tree(x,z,s);
function build(x,z,w,d,h){
  // Consume the original seeded layout draws to preserve the existing block positions and silhouettes.
  rand();
  const nx=Math.max(2,Math.floor(w/2.45)),nz=Math.max(2,Math.floor(d/2.55));
  for(let fl=2;fl<h-.65;fl+=2.65)for(let i=0;i<2*(nx+nz);i++)rand();
  const seed=Math.abs(Math.floor(x*1.19+z));
  const kind=Math.abs(x)>105?'midrise':x<-75?'rooms':z>-105?'compound':seed%4===0?'midrise':seed%3===0?'retail':'apartment';
  abujaBuilding({scene:S,box},{x,z,w,d,kind,seed,angle:x>0?Math.PI/2:-Math.PI/2,
    floors:kind==='midrise'?Math.min(8,Math.max(5,Math.round(h/4))):kind==='apartment'?3+seed%2:undefined,shops:kind==='retail'});
  shade(x,.016,z,w+4,d+4,.35);
}
for(let i=0;i<12;i++){const z=-17-i*24;if(Math.abs(z-bridgeZ)<17)continue;build(34+rand()*3,z,19+rand()*8,16+rand()*3,7+rand()*17);if(![2,9,10,11].includes(i))build(-31-rand()*3,z,16+rand()*5,16+rand()*4,6+rand()*12);if(i>1&&i<11){build(-99-rand()*4,z,16+rand()*6,14+rand()*3,5+rand()*12);if(![3,9].includes(i))build(-51,z,16+rand()*5,13+rand()*3,5+rand()*9);}if(i%2===1){build(58,z-7,23,18,15+rand()*25);build(-124,z,21,18,10+rand()*19);}}
const signCache=new Map();function sign(text,w,h,x,y,z,bg='#173d3d',color='#fff2d7',a=0){const key=text+bg+color;let m=signCache.get(key);if(!m){const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,512,128);g.strokeStyle=color;g.lineWidth=4;g.strokeRect(8,8,496,112);g.fillStyle=color;g.font='800 54px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(text,256,62,466);const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;m=new T.MeshBasicMaterial({map:tx,side:T.DoubleSide});signCache.set(key,m);}const v=new T.Mesh(new T.PlaneGeometry(w,h),m);v.rotation.y=a;v.position.set(x,y,z);S.add(v);return v;}
function stall(x,z,name,c){box(5,2.5,3,x,1.26,z,0x735240);box(5.16,.35,3.17,x,.19,z,0x404956);shade(x,.21,z,6.1,4.9,.35);box(5.3,.16,3.45,x,2.61,z,zinc);for(let k=0;k<7;k++)box(.77,.11,.42,x-2.4+k*.79,2.57,z+1.7,k%2?0xf5cc93:c);box(3.75,1.35,.09,x,1.37,z+1.53,0xfec37e);box(4,.16,.65,x,.84,z+1.73,0x795345);for(let k=0;k<6;k++)box(.28,.32,.34,x-1.4+k*.52,1.09,z+1.77,pick([0xbc6d3e,0xe1b068,0x658361]));sign(name,4.85,.9,x,3.27,z+1.48,'#312742');}
stall(20,-11,'KADO KIOSK',0x6b314b);stall(20.5,-280,'SUYA',0x8d4737);stall(22.1,-291,'NIGHT MARKET',0x44766d);stall(-20.1,-294,'FRESH PRODUCE',0x9d5247);stall(-21.1,-282,'ZUMA RADIO',0x517269);stall(23.1,-304,'BISI TAILOR',0x8c5c66);
const marketBulbs=[];
for(let j=0;j<17;j++){const x=-20+j*2.50;for(const z of [-274,-300])marketBulbs.push(mesh(ball,.18,.15,.18,x,4+Math.abs(j-8)*.095,z,j%3===0?0xff916d:0xffca7f,S,true));}
box(37,.20,.18,0,7.1,-52,0x544f60);for(const x of [-18.4,18.4])box(.26,7.25,.27,x,3.6,-52,0x494758);
sign('BYPASS ◀',7.4,1.48,-7.0,6.5,-51.85,'#235453');sign('KADO AVENUE ▲',10.2,1.48,7.5,6.5,-51.85,'#234c57');
sign('MARKET ▲',6.2,1.34,11.5,5,-261,'#274b4d');sign('MARKET ▶',6.2,1.34,-76.5,5,-240,'#274b4d');sign('KADO',4.4,.95,16.6,3,-14,'#36496b');
for(let j=0;j<8;j++){const z=-278-j*2.35;box(.15,.54,.17,14.42,.29,z,0xc08a58);}
const jabi=buildJabi({S,box,mesh,cbox,cy,sign,tree,build,makePad:radialPad,car,shade,asphalt,concrete:sand,zinc});
const travelCase=new T.Group();S.add(travelCase);
db(.45,.56,.29,0,0,0,0xa27953,travelCase);
db(.28,.061,.075,0,.306,0,0x645248,travelCase);
for(const x of [-.147,.147])db(.06,.57,.307,x,0,0,0xb78e62,travelCase);

const o=new T.Object3D(), color=new T.Color();
function batchMeshes(rows, options={}){
  if(!rows.length)return;
  const street=new T.InstancedMesh(cbox,new T.MeshStandardMaterial({roughness:.87}),rows.length);
  street.castShadow=Boolean(options.cast);street.receiveShadow=true;
  if(options.texture)street.userData.floorKind=options.texture;
  rows.forEach(([w,h,d,x,y,z,col,ang],i)=>{
    o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(0,ang,0);o.updateMatrix();
    street.setMatrixAt(i,o.matrix);street.setColorAt(i,color.set(col));
  });
  street.computeBoundingSphere();S.add(street);
}
const plain=batch.filter(row=>!tileMaterials.has(row[6]));
const large=row=>row[1]>=.28&&row[4]>=.32;
batchMeshes(plain.filter(large),{cast:true});batchMeshes(plain.filter(r=>!large(r)));
for(const [col,kind] of tileMaterials){
  const rows=batch.filter(row=>row[6]===col);
  batchMeshes(rows,{cast:kind==='zinc',texture:kind});
  if(webGL){const g=groundBatch(kind,rows);if(g){applyTactile(g.material,kind);S.add(g);}}
}
function car(col,player=false,accessories={}){const g=sculptedVehicle(accessories.taxi?TAXI_LIVERY.body:col,{player,shadow,...accessories,...(accessories.taxi?{stripe:TAXI_LIVERY.stripe}:{})});S.add(g);return g;}
const couriers={amina:courier('amina'),tunde:courier('tunde')};
for(const model of Object.values(couriers)){model.g.visible=false;S.add(model.g);}
function rigShadows(m){m.g.traverse(o=>{if(o.isMesh&&o.material.isMeshStandardMaterial){o.castShadow=true;o.receiveShadow=true;}});}
for(const model of Object.values(couriers))rigShadows(model);
let avatar=couriers.amina;const driver=car(0x304d89,true);
const driverBeams=new T.Group();
const driverBeamMat=new T.MeshBasicMaterial({color:0xffe4ad,transparent:true,opacity:.18,depthWrite:false,side:T.DoubleSide,toneMapped:false});
for(const side of [-.6,.6]){
  const beamCone=new T.Mesh(new T.ConeGeometry(2.05,12.5,10,1,true),driverBeamMat);
  beamCone.rotation.x=Math.PI/2;beamCone.scale.set(1,1,.25);beamCone.position.set(side,.46,-8.2);
  driverBeams.add(beamCone);
}
driverBeams.visible=false;driver.add(driverBeams);
const departureModels=Object.fromEntries(Object.entries(arrivalRides).map(([key,v])=>{
  const g=v.vehicle==='taxi'?sculptedVehicle(TAXI_LIVERY.body,{taxi:true,stripe:TAXI_LIVERY.stripe,shadow}):trafficVehicle(v.vehicle,v.color,shadow);g.visible=false;S.add(g);return [key,g];
}));
const roadOut=new T.Mesh(cbox,mat(0x313641));roadOut.scale.set(8.6,.086,21);roadOut.position.set(122,.009,32.9);roadOut.receiveShadow=true;S.add(roadOut);
const frontageOut=new T.Mesh(cbox,mat(0x313641));frontageOut.scale.set(48,.091,8.2);frontageOut.position.set(124,.009,23.4);frontageOut.receiveShadow=true;S.add(frontageOut);
const pillion=new T.Group();buildPillion();departureModels.solo.add(pillion);
function buildPillion(){
 const j=cbox;
 mesh(ball,.139,.160,.142,0,1.59,.47,0x513728,pillion);
 mesh(ball,.164,.105,.151,0,1.66,.48,0x2d3541,pillion);
 mesh(ball,.244,.289,.173,0,1.26,.51,0x395965,pillion).rotation.x=-.22;
 for(const x of [-.15,.15]){
   mesh(j,.12,.38,.135,x,.94,.46,0x374655,pillion).rotation.x=-.82;
   mesh(j,.11,.27,.125,x,.72,.27,0x374655,pillion).rotation.x=.26;
   mesh(ball,.085,.070,.123,x,.58,.21,0xc6ac82,pillion);
 }
}
const traffic=trafficPlan.map(([x,z,v,col])=>{const g=car(col);g.position.set(x,0,z);g.rotation.y=v>0?Math.PI:0;return {g,x,z,v,origin:z};});
const people=buildPeople(S);
S.traverse(o=>{if(o.isMesh&&o.userData.courierDetail!==undefined&&o.material.isMeshStandardMaterial){o.castShadow=true;o.receiveShadow=true;}});
const selectionRing=new T.Mesh(new T.RingGeometry(.83,1,36),new T.MeshBasicMaterial({color:0x83f2da,transparent:true,opacity:.48,depthWrite:false,side:T.DoubleSide,toneMapped:false}));
selectionRing.rotation.x=-Math.PI/2;selectionRing.position.y=.065;selectionRing.scale.set(1.59,2.54,1);
selectionRing.visible=false;driver.add(selectionRing);

const sewingLamp=new T.Group();sewingLamp.position.set(20.90,1.0,-302.8);S.add(sewingLamp);mesh(cy,.16,.04,.16,0,0,0,0x4c4845,sewingLamp);mesh(cbox,.18,.21,.18,0,.14,0,0xffce83,sewingLamp,true);mesh(cy,.16,.05,.16,0,.26,0,0x454646,sewingLamp);
const pool=radialPad(20.95,.225,-303.1,3.9,2.6,0xffb85a,.22);S.add(pool);pool.visible=false;
sewingLamp.visible=false;
sign('BISI • TAILOR',4.8,1,21.1,3.1,-302.0,'#503643');
const blackWorld=new T.Group();S.add(blackWorld);blackWorld.visible=false;
for(const [i,b] of workStops.entries()){
  db(2.43,.59,.54,b.x,.36,b.z,0x343740,blackWorld);
  db(2.51,.22,.56,b.x,.68,b.z,0xe8ae60,blackWorld);
  for(const x of [-.80,0,.80]){
    db(.24,.25,.035,b.x+x,.68,b.z+.287,0x2b333b,blackWorld).rotation.z=-.52;
  }
  for(const x of [-.85,.85]){
    db(.35,.10,.88,b.x+x,.06,b.z,0x303842,blackWorld);
    mesh(ball,.105,.105,.105,b.x+x,.865,b.z,0xffb45d,blackWorld,true);
  }
  for(let j=1;j<=3;j++)mesh(cone,.18,.38,.18,b.x+(i===2?.67:-.67),.21,b.z+j*2.58,0xf48f56,blackWorld);
}
blackWorld.add(sign('ROADWORKS · FOLLOW ARROWS',9.2,1.14,2.5,4.9,-84,'#64452d','#ffe09b'));
blackWorld.add(sign('KEEP RIGHT  »',4.3,.86,4.6,2.25,-103,'#71462d','#ffe5a9'));
blackWorld.add(sign('«  MERGE LEFT',4.85,.86,11.4,2.25,-151,'#71462d','#ffe5a9'));
const battery=new T.Group();blackWorld.add(battery);battery.position.set(kiosk.x,.20,kiosk.z);
db(.68,.43,.49,0,.21,0,0x546465,battery);
db(.66,.11,.46,0,.44,0,0xd8b36b,battery);
for(const x of [-.22,.22])db(.104,.45,.51,x,.23,.01,0x3c484d,battery);
db(.32,.065,.106,0,.52,0,0xd9d0b0,battery);
const boxAt=backupPoints.diagnose;
db(.28,1.5,.45,boxAt.x+.55,.79,boxAt.z,0x323c44,blackWorld);
db(.53,.43,.58,boxAt.x+.52,1.41,boxAt.z,0x526669,blackWorld);
const panelLight=mesh(ball,.146,.146,.146,boxAt.x+.46,1.69,boxAt.z,0xffb35e,blackWorld,true);
const breakers={};
for(const p of Object.values(switches)){
  const g=new T.Group();g.position.set(p.x,.13,p.z);blackWorld.add(g);
  db(.26,1.19,.31,0,.61,0,0x33414b,g);
  db(.48,.42,.48,0,1.13,0,0x475661,g);
  db(.18,.21,.055,0,1.12,.265,0x98a5a8,g);
  const lamp=mesh(ball,.115,.105,.115,0,1.43,0,p.color,g,true);
  const pad=radialPad(p.x,.222,p.z,1.56,1.56,p.color,.40);blackWorld.add(pad);
  blackWorld.add(sign(p.name,1.22,.31,p.x,1.85,p.z+.08,'#262f3c','#'+p.color.toString(16)));
  breakers[p.id]={lamp,pad};
}
const newLightPools=[...[-5,5,15,21].map((x,i)=>radialPad(x,.224,-278-i*7,7.9,8.2,0xffb66d,.35))];
for(const p of newLightPools){p.visible=false;S.add(p);}
const marker=new T.Group();S.add(marker);
const ring=new T.Mesh(new T.RingGeometry(.83,1,36),new T.MeshBasicMaterial({color:0x69f7cf,transparent:true,opacity:.85,side:T.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=.11;marker.add(ring);
const gem=new T.Mesh(new T.OctahedronGeometry(.34,0),new T.MeshBasicMaterial({color:0x89fce0,toneMapped:false}));gem.position.y=2.1;marker.add(gem);
const taskSignMap=(()=>{const c=document.createElement('canvas');c.width=192;c.height=64;const g=c.getContext('2d');g.fillStyle='#192a30';g.fillRect(0,0,192,64);g.strokeStyle='#7af5c9';g.lineWidth=4;g.strokeRect(4,4,184,56);g.fillStyle='#9ffbe0';g.font='900 32px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText('! TASK',96,32,174);const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;return tx;})();
const taskBoard=new T.Mesh(new T.PlaneGeometry(1.45,.48),new T.MeshBasicMaterial({map:taskSignMap,side:T.DoubleSide,toneMapped:false}));taskBoard.position.y=2.75;marker.add(taskBoard);
const beam=mesh(cy,.75,3.6,.75,0,1.86,0,0x78ffca,marker,true);beam.material=beam.material.clone();beam.material.transparent=true;beam.material.opacity=.10;beam.material.depthWrite=false;
const marketBay=new T.Mesh(new T.PlaneGeometry(9.7,10),new T.MeshBasicMaterial({color:0x5fd9ab,transparent:true,opacity:.21,depthWrite:false}));marketBay.rotation.x=-Math.PI/2;marketBay.position.set(market.x,.083,market.z);S.add(marketBay);
const parcel=db(.64,.45,.55,kiosk.x,.32,kiosk.z,0xd29d60,S);parcel.rotation.y=.2;


import {duration,clamp,near,makeRun,step,readyToDeliver} from './sim.mjs';
const hud=$('hud'), intro=$('intro'), modal=$('modal'), action=$('action');
const storyOrder=serviceOrder;
function quickEarnings(){
  try{return Math.max(0,Number(localStorage.getItem('afterhours-quick-earnings-'+character))||0);}catch{return 0;}
}
const introCopy={...chapters,blackout};
let playMode=null,characterChosen=false,chapter='blackout',dialog=null,crowdClock=0;
function buildRun(id,profile){return id==='blackout'?newBlackoutState({...makeRun(),profile}):makeChapter(id,makeRun,profile);}
const activeTraffic=traffic.filter(c=>!(c.x>0&&c.x<11));
const workTraffic=[...activeTraffic,...workStops];
let campaign=newProfile(),legacyProfile=null;
try{legacyProfile=JSON.parse(careerStorage.getItem('afterhours-nysc-v1'));}catch{}
function loadStoryFor(id){
  campaign=newProfile();
  try{
    const direct=JSON.parse(careerStorage.getItem('afterhours-nysc-v1-'+id));
    const data=direct??(legacyProfile?.storyCharacter===id?legacyProfile:null);
    if(data&&Array.isArray(data.flags)&&Number.isFinite(data.cash))campaign={...campaign,...data};
  }catch{}
}
let chapterBase=structuredClone(campaign),shake=0;
function saveCampaign(){
  campaign=structuredClone(s.profile);
  try{
    careerStorage.setItem('afterhours-nysc-v1-'+character,JSON.stringify(campaign));
    careerStorage.setItem('afterhours-nysc-v1',JSON.stringify(campaign));
  }catch{}
}
function saveStoryCheckpoint(){
  if(playMode!=='story'||!characterChosen||phase==='intro')return;
  s.profile.storyCharacter=character;
  s.profile.storyNext=chapter;
  s.profile.checkpoint={chapter,mode:s.mode,x:s.x,z:s.z,yaw:s.yaw,route:s.route,condition:s.condition,hits:s.hits,relit:Boolean(s.relit),plan:s.plan,parkedAt:s.parkedAt,t:s.t,walkBounds:s.walkBounds};
  saveCampaign();
}
const finishedService=()=>Boolean(campaign.serviceComplete||campaign.destiny&&!storyOrder.includes(campaign.storyNext));
function openWuse(){location.href='city.html?tour=wuse2&courier='+encodeURIComponent(character);}
const firstWeekPending=()=>Boolean(campaign.firstWeekId&&campaign.storyNext==='parcel'&&!campaign.firstWeekReady);
function openSurvival(){location.href='city.html?run=arrival&courier='+encodeURIComponent(character);}
function openCity(){location.href='city.html?courier='+encodeURIComponent(character)+'&run=story';}
function openQuickCity(mode){location.href='city.html?courier='+encodeURIComponent(character)+'&run='+mode;}
let s=buildRun(chapter,newProfile()), phase='intro', character='amina', paused=false, effectTime=0, effect='', camReady=false;
const sfx=createAudioEngine();
const syncGameSound=()=>{const on=sfx.isEnabled();$('sound').textContent=on?'♪ ON':'♪ OFF';$('sound').setAttribute('aria-pressed',String(on));};
syncGameSound();
const wakeGameAudio=()=>{if(sfx.isEnabled())sfx.unlock();};
window.addEventListener('pointerdown',wakeGameAudio,{passive:true});
let best=null;try{best=JSON.parse(localStorage.getItem('afterhours-abj-v2'))||null;}catch{}
const digital={up:false,down:false,left:false,right:false,space:false}, touch={up:false,down:false,space:false};
const stick=$('stick'), knob=$('stickKnob'), thumb={x:0,y:0};let thumbId=null, thumbRect=null;
const keys={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'space'};
const portrait=matchMedia('(orientation:portrait)');
const inputActive=()=>phase==='active'&&!dialog&&!paused&&!document.hidden;
function resetStick(){
  const id=thumbId;thumbId=null;thumb.x=thumb.y=0;stick.classList.remove('active');knob.style.setProperty('--sx','0px');knob.style.setProperty('--sy','0px');
  if(id!==null&&stick.hasPointerCapture(id))stick.releasePointerCapture(id);
}
const release=()=>{for(const k of Object.keys(digital))digital[k]=false;for(const k of Object.keys(touch))touch[k]=false;resetStick();document.querySelectorAll('[data-k]').forEach(b=>b.classList.remove('active'));};
function setButton(k){document.querySelector('[data-k="'+k+'"]')?.classList.toggle('active',Boolean(digital[k]||touch[k]));}
function moveStick(e){
  const r=thumbRect, v=stickVector(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2,r.width*.36);
  thumb.x=v.x;thumb.y=v.y;knob.style.setProperty('--sx',v.px+'px');knob.style.setProperty('--sy',v.py+'px');
}
stick.addEventListener('pointerdown',e=>{if(!inputActive()||thumbId!==null||(e.pointerType==='mouse'&&e.button!==0))return;e.preventDefault();thumbId=e.pointerId;thumbRect=stick.getBoundingClientRect();stick.setPointerCapture(e.pointerId);stick.classList.add('active');moveStick(e);});
stick.addEventListener('pointermove',e=>{if(e.pointerId===thumbId)moveStick(e);});
for(const type of ['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(type,e=>{if(e.pointerId===thumbId)resetStick();});
stick.addEventListener('contextmenu',e=>e.preventDefault());
const tiltButton=$('tilt'), zero=$('zero'), tiltStatus=$('tiltStatus');
const canTilt=Boolean(window.isSecureContext&&window.DeviceOrientationEvent);
let enabled=false, requesting=false, neutral=null, sample=null, sampleAngle=null, smoothTilt=0, tiltTimer=0;
function status(msg){tiltStatus.textContent=msg;tiltStatus.hidden=!msg;}
function renderTilt(){tiltButton.setAttribute('aria-pressed',String(enabled));tiltButton.textContent=enabled?'TILT ON':'TILT OFF';zero.hidden=!enabled||s.mode!=='drive';}
function screenAngle(){
  // Screen Orientation represents the viewport frame; older iOS exposes the same signed angle on window.
  const a=window.screen.orientation?.angle;
  const legacy=window.orientation;
  if(Number.isFinite(legacy)&&legacy!==0&&(!Number.isFinite(a)||a===0)&&innerWidth>innerHeight)return legacy;
  return Number.isFinite(a)?a:Number.isFinite(legacy)?legacy:0;
}
function onTilt(e){
  if(!enabled||document.hidden)return;
  const a=screenAngle();const v=screenLean(e.beta,e.gamma,a);if(v===null)return;
  if(a!==sampleAngle){neutral=null;smoothTilt=0;sampleAngle=a;}
  sample=v;
  if(neutral===null){neutral=v;clearTimeout(tiltTimer);status('Tilt to steer. Touch still works.');}
}
function clearTiltSample(){neutral=null;sample=null;sampleAngle=null;smoothTilt=0;}
function stopTilt(msg=''){
  enabled=false;clearTimeout(tiltTimer);window.removeEventListener('deviceorientation',onTilt);clearTiltSample();renderTilt();status(msg);
}
tiltButton.onclick=async()=>{
  if(enabled){stopTilt();return;}
  if(requesting||!canTilt)return;
  requesting=true;
  try{
    const ask=window.DeviceOrientationEvent.requestPermission;
    if(typeof ask==='function'&&await ask.call(window.DeviceOrientationEvent)!=='granted'){status('Motion access was denied. Use the thumbstick.');return;}
    enabled=true;clearTiltSample();renderTilt();status('Hold your phone in a comfortable position.');
    window.addEventListener('deviceorientation',onTilt);
    tiltTimer=setTimeout(()=>{if(neutral===null&&!document.hidden)stopTilt('No motion signal. Open in Safari or use the thumbstick.');},4000);
  }catch{stopTilt('Motion access is unavailable. Use the thumbstick.');}
  finally{requesting=false;}
};
zero.onclick=()=>{if(enabled){neutral=sample;smoothTilt=0;status(neutral===null?'Hold your phone steady.':'Tilt centered.');}};
function orient(){release();clearTiltSample();resize();}
portrait.addEventListener?.('change',orient);
window.addEventListener('orientationchange',orient);
window.addEventListener('keydown',e=>{wakeGameAudio();if(phase==='active'&&(keys[e.code]||['KeyE','Escape'].includes(e.code)))e.preventDefault();if(keys[e.code]&&inputActive()){digital[keys[e.code]]=true;setButton(keys[e.code]);}if(e.repeat)return;if(e.code==='KeyE'){if(dialog){if(!$('dialogNext').hidden&&!$('dialogNext').disabled)advanceDialog();}else interact();}if(e.code==='Escape'&&phase==='active'&&!dialog)setPause(!paused);});
window.addEventListener('keyup',e=>{if(keys[e.code]){digital[keys[e.code]]=false;setButton(keys[e.code]);}});
window.addEventListener('blur',()=>{release();clearTiltSample();});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&phase==='active'&&!paused&&!dialog)setPause(true);});
document.querySelectorAll('[data-k]').forEach(b=>{const k=b.dataset.k;let pid=null;b.addEventListener('pointerdown',e=>{if(!inputActive()||pid!==null||(e.pointerType==='mouse'&&e.button!==0))return;e.preventDefault();pid=e.pointerId;b.setPointerCapture(e.pointerId);touch[k]=true;setButton(k);});for(const type of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(type,e=>{if(e.pointerId!==pid)return;pid=null;touch[k]=false;setButton(k);});b.addEventListener('contextmenu',e=>e.preventDefault());});
orient();

document.querySelectorAll('[data-char]').forEach(b=>b.onclick=()=>{
  if(!playMode)return;
  characterChosen=true;character=b.dataset.char;loadStoryFor(character);
  document.querySelectorAll('[data-char]').forEach(x=>{const active=x===b;x.classList.toggle('selected',active);x.setAttribute('aria-pressed',String(active));});
  avatar.g.visible=false;avatar=couriers[character];camReady=false;updateMenu();tone(550,.08);
});
const audio=()=>{sfx.unlock();};
function tone(freq,t=.15,vol=.10,wave='triangle'){sfx.tone(freq,t,vol,wave);}
$('sound').onclick=()=>{sfx.toggle();syncGameSound();};
function selectChapter(id){chapter=id;chapterBase=structuredClone(campaign);}
function updateMenu(){
  const hasCheckpoint=Boolean(campaign.checkpoint&&storyOrder.includes(campaign.checkpoint.chapter));
  const resume=playMode==='story'&&characterChosen&&((storyOrder.includes(campaign.storyNext)&&campaign.storyNext!=='arrival')||hasCheckpoint);
  for(const b of document.querySelectorAll('[data-modepick]')){
    const selected=b.dataset.modepick===playMode;b.classList.toggle('selected',selected);b.setAttribute('aria-pressed',String(selected));b.disabled=false;
  }
  $('intro').dataset.mode=playMode||'';
  for(const b of document.querySelectorAll('[data-char]'))b.disabled=!playMode;
  $('castHint').hidden=!playMode||characterChosen;
  $('entryActions').hidden=!characterChosen;
  const resumeCh=campaign.checkpoint?.chapter||campaign.storyNext;
  $('chapterBlurb').textContent=!playMode?'Choose a mode to begin.':playMode==='quick'?blackout.blurb+(characterChosen?' Quick earnings: '+money(quickEarnings())+'.':''):resume?'Continue from '+introCopy[resumeCh].title+', or start again at Jabi.':'Arrive at Jabi as a 22-year-old graduate, build contacts, and find your path through your NYSC year.';
    const completed=playMode==='story'&&characterChosen&&finishedService();
  $('start').textContent=!characterChosen?'Choose your character':playMode==='quick'?'Play Quick Mission':completed?'Continue in Abuja':resume?'Continue Story':'Start Story';
  if(playMode==='story'&&characterChosen&&firstWeekPending())$('start').textContent='Continue First Week';
  $('start').disabled=!characterChosen;$('newStory').hidden=!(resume||completed);
  for(const id of ['wuseTour','cityPreview','quickTaxi'])$(id).hidden=!(playMode==='quick'&&characterChosen);
  $('careerAccount').hidden=playMode!=='story';
}
for(const b of document.querySelectorAll('[data-modepick]'))b.onclick=()=>{
  if(playMode!==b.dataset.modepick){
    characterChosen=false;
    for(const c of document.querySelectorAll('[data-char]')){c.classList.remove('selected');c.setAttribute('aria-pressed','false');}
  }
  playMode=b.dataset.modepick;updateMenu();
};
$('cityPreview').onclick=()=>openQuickCity('explore');$('quickTaxi').onclick=()=>openQuickCity('taxi');$('wuseTour').onclick=openWuse;
renderCareerAccount($('careerAccount'));
function start(fresh=false){
  if(!characterChosen)return;
  closeDialog();
  for(const v of traffic){v.z=v.origin;v.g.position.z=v.origin;}
  if(sfx.isEnabled())sfx.unlock();
  const profile=fresh||playMode==='quick'?newProfile():structuredClone(chapterBase);
  s=buildRun(chapter,profile);
  const ck=!fresh&&playMode==='story'&&campaign.checkpoint?.chapter===chapter?campaign.checkpoint:null;
  if(chapter==='arrival'&&!ck){
    s.profile.firstWeekId=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7);
    if(character==='amina'){s.profile.connections++;s.profile.notes='Amina worked at the university IT desk.';}
    else{s.profile.street++;s.profile.notes='Tunde helped run weekend dispatch jobs.';}
  }
  if(ck){
    Object.assign(s,{mode:ck.mode,x:ck.x,z:ck.z,yaw:ck.yaw,route:ck.route,condition:ck.condition,hits:ck.hits,relit:Boolean(ck.relit),plan:ck.plan,parkedAt:ck.parkedAt,t:ck.t,walkBounds:ck.walkBounds});
    if(s.mode==='pickup')parcel.visible=true;else if(s.mode==='car'||s.mode==='drive')parcel.visible=false;
  }
  phase='active';paused=false;camReady=false;effect='';effectTime=0;intro.hidden=true;modal.hidden=true;parkedReturn=null;
  hud.hidden=false;$('navigation').hidden=false;$('controls').hidden=false;$('keyhint').hidden=false;$('pause').hidden=false;
  world.style.background=chapter==='arrival'?dawn:dusk;S.fog.color.setHex(chapter==='arrival'?0xc6baaa:0xe7ae94);
  envMap.apply(chapter==='arrival'?'dawn':'dusk');
  parcel.visible=chapter==='parcel'&&!ck; $('profileBar').hidden=playMode==='quick';avatar.g.visible=true;release();sync(0);
  $('checkpoint').hidden=true;
  if(!ck&&(chapter==='parcel'||chapter==='pop'))openDialog(s.mode);
  if(chapter==='blackout'&&!ck)message('Falmata: The market’s dark. Musa has a backup battery.');
}
$('start').onclick=()=>{if(playMode==='story'&&characterChosen&&firstWeekPending()){openSurvival();return;}if(playMode==='story'&&characterChosen&&finishedService()){openCity();return;}const resumeCh=campaign.checkpoint?.chapter||campaign.storyNext;selectChapter(playMode==='quick'?'blackout':storyOrder.includes(resumeCh)?resumeCh:'arrival');start(false);};
$('newStory').onclick=()=>{campaign=newProfile();chapterBase=structuredClone(campaign);selectChapter('arrival');start(true);};
$('retry').onclick=start;
$('checkpoint').onclick=()=>{
  if(phase!=='result'||s.chapter!=='blackout')return;
  s=garageCheckpoint(s);phase='active';paused=false;parkedReturn=null;modal.hidden=true;camReady=false;
  for(const v of traffic){v.z=v.origin;v.g.position.z=v.origin;}
  release();message('Battery replaced. Take the bypass or follow the work-zone arrows.');sync(0);
};
$('menu').onclick=()=>{closeDialog();phase='intro';paused=false;camReady=false;modal.hidden=true;intro.hidden=false;hud.hidden=true;$('navigation').hidden=true;$('controls').hidden=true;$('dashboard').hidden=true;$('keyhint').hidden=true;$('pause').hidden=true;action.disabled=true;$('tag').textContent='';$('feedback').textContent='';release();$('profileBar').hidden=true;$('gridPlan').hidden=true;s=buildRun(chapter,structuredClone(campaign));updateMenu();};
$('pause').onclick=()=>setPause(true);$('resume').onclick=()=>setPause(false);
modal.onclick=e=>{if(e.target===modal&&paused)setPause(false);};
function setPause(value){
  if(phase!=='active'||dialog)return;
  paused=value;release();modal.hidden=!paused;
  if(paused){$('resultTitle').textContent='Run paused';$('resultBody').textContent='Take a breather. Your progress is paused.';$('resultMetrics').textContent='';$('resume').hidden=false;$('checkpoint').hidden=true;}
}
const dialogueBox=$('conversation'),dialogNext=$('dialogNext'),dialogChoices=$('dialogChoices'),dialogMini=$('dialogMini');
let storyMiniCleanups=[];
function clearStoryMini(){while(storyMiniCleanups.length)try{storyMiniCleanups.pop()();}catch{}dialogMini.replaceChildren();}
function openDialog(mode){
  if(mode==='parkGate')s.profile.phone=Math.min(15,s.profile.phone);
  dialog={mode,lines:sceneFor(mode,s),index:0,branch:null,miniSolved:false};
  dialogueBox.dataset.remote=String(!localScenes.has(mode)||(mode==='parkGate'));
  release();action.disabled=true;dialogueBox.hidden=false;hud.inert=true;$('controls').inert=true;
  camReady=false;showLine();
}
function showLine(){
  const line=dialog.branch??dialog.lines[dialog.index];if(!line){endConversation();return;}
  clearStoryMini();
  const npc=cast[line.who];
  const speakerName=npc?.name??(character==='amina'?'Amina':'Tunde');
  $('dialogName').textContent=speakerName;
  $('dialogRole').textContent=npc?.role??'Courier';
  renderPortrait($('dialogPortrait'),line.who==='courier'?character:(line.who||speakerName),speakerName);
  $('dialogLine').textContent=line.text;
  $('dialogStats').textContent=line.stats??'';
  $('dialogProgress').textContent=['phoneHustle','parkGate'].includes(dialog.mode)?'ON THE PHONE':'IN CONVERSATION';
  dialogNext.hidden=Boolean(line.choices);dialogNext.disabled=false;dialogChoices.replaceChildren();
  const atFinal=!line.choices&&!dialog.branch&&dialog.index===dialog.lines.length-1;
  const miniSpec=atFinal&&!dialog.miniSolved?storyMiniGameSpec(dialog.mode,character==='tunde'?2:1):null;
  if(miniSpec){
    dialogNext.disabled=true;
    renderMiniGame(dialogMini,miniSpec,{sfx,onCleanup:fn=>storyMiniCleanups.push(fn),onSolve(){
      dialog.miniSolved=true;dialogNext.disabled=false;
      if(dialog.mode==='luggage'){s.profile.cash+=350;$('dialogStats').textContent='+₦350 pocket change found · Bag verified';}
      else if(dialog.mode==='pickup'){s.condition=Math.min(100,s.condition+5);s.profile.street++;$('dialogStats').textContent='+1 Street smarts · Battery cells secured';}
      else if(dialog.mode==='stall'){s.profile.connections++;$('dialogStats').textContent='+1 Connection · Lantern steady for Bisi';}
      saveStoryCheckpoint();
      dialogNext.focus({preventScroll:true});
    }});
  }
  if(line.choices){
    for(const c of line.choices){
      const b=document.createElement('button');b.type='button';b.textContent=c.label;
      b.onclick=()=>{
        if(c.campaign){const scenes=chooseCampaign(c.key,s.profile);dialog.lines.splice(dialog.index+1,0,...scenes);dialog.index++;}
        else{s.plan=c.key;dialog.branch=c.reply;}
        showLine();
      };dialogChoices.append(b);
    }
    dialogChoices.firstElementChild.focus({preventScroll:true});
  }else{
    dialogNext.textContent=dialog.index===dialog.lines.length-1?'Done':'Continue';
    if(!miniSpec)dialogNext.focus({preventScroll:true});
  }
}
function advanceDialog(){if(!dialog||(!dialogNext.hidden&&dialogNext.disabled))return;if(dialog.branch)dialog.branch=null;dialog.index++;showLine();}
function closeDialog(){clearStoryMini();dialog=null;dialogNext.disabled=false;dialogueBox.hidden=true;hud.inert=false;$('controls').inert=false;camReady=false;}
function endConversation(){
  const mode=dialog.mode,next=nextMode[mode];closeDialog();
  if(mode==='parkGate'&&arrivalRides[s.profile.housing]){
    s.mode='boardRide';saveStoryCheckpoint();message(arrivalRides[s.profile.housing].hint);return;
  }
  if(mode==='luggage')message('Travel box collected. Head to the main gate.');
  if(mode==='ppa'){s.mode='phoneHustle';saveStoryCheckpoint();openDialog('phoneHustle');return;}
  if(mode==='phoneHustle'){s.t=0;message('Head to Kado Kiosk.');}
  if(mode==='pickup'){parcel.visible=false;message('Parcel secured');tone(560,.17);}
  if(mode==='supply'){message('Lantern collected');tone(480,.15);}
  if(mode==='stall'){s.relit=true;message('Bisi’s stall is lit');tone(660,.22);}
  if(next==='win')finish(true);else{s.mode=next;saveStoryCheckpoint();}
}
dialogNext.onclick=advanceDialog;
function message(str){effect=str;effectTime=2.35;}
function sec(t){let n=Math.max(0,Math.ceil(t));return Math.floor(n/60)+':'+String(n%60).padStart(2,'0');}
function finish(win){
  const elapsed=s.parkedAt??s.t, delivery=s.chapter==='parcel';
  if(win&&delivery&&!s.profile.flags.includes('DELIVERY_PAID')){s.profile.flags.push('DELIVERY_PAID');s.profile.cash+=2500;s.profile.street+=Number(!s.hits);}
  if(win&&playMode==='story'){
    s.profile.storyCharacter=character;
    if(chapter==='lights')s.profile.connections++;
    if(chapter==='blackout'&&!s.profile.flags.includes('BLACKOUT_PAID')){s.profile.flags.push('BLACKOUT_PAID');s.profile.cash+=payout(s);s.profile.connections+=Number(s.gridTrips===0);}
    s.profile.storyNext=nextServiceMission(chapter);
    s.profile.checkpoint=null;
    if(chapter==='pop')s.profile.serviceComplete=true;
    saveCampaign();
  }
  const rt={bypass:'Bypass',avenue:'Avenue',mixed:'Mixed route'}[s.route]||'Avenue';
  if(win&&delivery&&(!best||s.condition>best.condition||(s.condition===best.condition&&elapsed<best.time))){best={time:elapsed,condition:s.condition};try{localStorage.setItem('afterhours-abj-v2',JSON.stringify(best));}catch{}}
  if(win&&playMode==='story'){
    // Only the map changes at an actual scene transition. Never stop for a mission-select screen.
    release();$('gridPlan').hidden=true;
    if(chapter==='arrival'&&firstWeekPending()){phase='transfer';careerCheckpoint().finally(openSurvival);return;}
    if(chapter==='pop'){phase='transfer';careerCheckpoint().finally(openCity);return;}
    const next=nextServiceMission(chapter);
    if(next){
      const deliveryCondition=s.condition;
      selectChapter(next);start();
      if(next==='parcel')message('Week 2: Daylight desks lock down CBD. Musa is hiring reliable hands after dark.');
      if(next==='blackout')message('Falmata: Clean parcel ('+deliveryCondition+'%). Touts just cut Night Market power—Musa holds the backup.');
      if(next==='pop')message('Musa stepped out of Abuja’s heat and passed you his ledger. Step up to Area 10.');
      return;
    }
  }
  release();phase='result';action.disabled=true;$('tag').textContent='';$('feedback').textContent='';modal.hidden=false;$('resume').hidden=true;
  $('checkpoint').hidden=!(chapter==='blackout'&&!win);
  $('gridPlan').hidden=true;
  if(chapter==='blackout'){
    if(win&&playMode==='quick'){try{localStorage.setItem('afterhours-quick-earnings-'+character,String(quickEarnings()+payout(s)));}catch{}}
    $('resultTitle').textContent=win?'Power restored':s.condition<=0?'Battery damaged':'You missed closing';
    $('resultBody').textContent=win?(s.gridTrips?'Falmata: The lights are back. We lost a minute, but the traders can reopen.':'Falmata: Look down the row. They’re opening the stalls again.'):'Retry from the car with a fresh battery, or restart the mission.';
    $('resultMetrics').textContent=win?rt+' · '+sec(elapsed)+' driving · '+s.condition+'% cargo · '+money(payout(s))+' earned'+(s.gridTrips?' · '+s.gridTrips+(s.gridTrips===1?' breaker trip':' breaker trips'):' · No breaker trips'):'Roadworks damage the battery. The bypass is longer but clear of barriers.';
    tone(win?660:155,.35);return;
  }
  if(chapter==='arrival'||chapter==='pop'){
    const ending=leads[s.profile.destiny];
    $('resultTitle').textContent=chapter==='arrival'?'Leaving Jabi Motor Park':(ending?.title??'A new opportunity');
    $('resultBody').textContent=chapter==='arrival'?((arrivalRides[s.profile.housing]?.label??'Your ride')+' is taking you to '+(arrivalRides[s.profile.housing]?.area??'your first stop')+'.'):'Your NYSC year is complete.';
    $('resultMetrics').textContent=money(s.profile.cash)+' cash · '+s.profile.street+' street smarts · '+s.profile.connections+' connections';
    tone(660,.29);return;
  }
  $('resultTitle').textContent=win?(delivery?'Delivery made':'The stall is lit'):s.condition===0?'Parcel damaged':'Market closed';
  $('resultBody').textContent=win?(delivery?'Falmata has the batteries. You can stay to help with the next job.':'Bisi can finish the uniforms tonight.'):'Try the other road or give the traffic more space.';
  $('resultMetrics').textContent=delivery?rt+' · '+sec(elapsed)+' elapsed · '+s.condition+'% parcel\n'+(best?'Best: '+sec(best.time)+' at '+best.condition+'% parcel':'No completed run yet'):'Keep the Lights On complete';
  tone(win?660:155,.38,.12);if(win)setTimeout(()=>tone(880,.28,.08),130);
}
let parkedReturn=null;
function interact(){
  if(!inputActive())return;
  const isBlack=s.chapter==='blackout';
  if(isBlack&&s.mode==='grid'){
    const found=nearSwitch(s);if(!found)return;
    const result=toggleBreaker(s,found.id);
    if(result==='tripped'){message('Breaker tripped. Start again using the order above.');tone(150,.23);return;}
    if(result==='linked'){message(found.name+' circuit linked.');tone(518+s.gridIndex*72,.16);return;}
    if(result==='restored'){message('Market lights are back.');tone(780,.25);return;}
  }
  const target=missionTarget();if(!target)return;
  if(s.mode==='drive'){
    if(!readyToDeliver(s))return;
    parkedReturn={x:s.x,z:s.z,yaw:s.yaw};s.parkedAt=s.t;
    s.mode=isBlack?'diagnose':'recipient';s.x=Math.max(13.6,s.x+2.1);s.yaw=Math.PI/2;s.vel=0;s.walkBounds=marketBounds;camReady=false;
    saveStoryCheckpoint();
    message(isBlack?'Parked. Take the battery to the amber panel.':'Parked. Falmata is by the entrance.');tone(510,.15);release();return;
  }
  if(!near(s.x,s.z,target.x,target.z,target.r))return;
  if(s.mode==='boardRide'){
    release();s.mode='arrivalDrive';s.departTime=0;camReady=false;phase='departure';
    hud.hidden=true;$('controls').hidden=true;$('navigation').hidden=true;$('keyhint').hidden=true;$('profileBar').hidden=true;
    return;
  }
  if(isBlack&&s.mode==='powerKit'){s.mode='car';message('Battery secured. Musa’s Corolla is ahead.');tone(530,.16);return;}
  if(isBlack&&s.mode==='diagnose'){powerOn(s);message('Backup is in. Link the breakers in the order on the panel.');tone(440,.22);return;}
  if(s.mode==='car'){
    parkedReturn=null;
    if(isBlack){s=garageCheckpoint(s);camReady=false;release();message('Roadworks ahead. Follow the arrows or take the bypass.');tone(390,.20);return;}s.mode='drive';s.x=parked.x;s.z=parked.z;s.yaw=0;s.vel=0;s.driveStart=s.t;saveStoryCheckpoint();
    message(s.plan==='bypass'?'Turn left at the first junction for the bypass.':'Kado Avenue straight ahead.');tone(390,.23);release();return;
  }
  openDialog(s.mode);
}
function missionTarget(){
  if(s.mode==='boardRide')return {...arrivalSpot,hint:arrivalRides[s.profile.housing]?.hint};
  if(s.mode==='arrivalDrive')return null;
  if(s.chapter==='blackout'){
    if(s.mode==='grid'){
      const point=nearSwitch(s);
      return point?{...point,r:1.98,hint:'Switch order is on the control panel.',label:'LINK '+point.name}:null;
    }
    return backupPoints[s.mode]??spots[s.mode];
  }
  return spots[s.mode];
}
action.onclick=interact;
updateMenu();
const resumeParams=new URLSearchParams(location.search);
const resumeCharacter=resumeParams.get('continue');
if(resumeParams.get('mode')==='story'){playMode='story';updateMenu();}
let autoReport=false;
if(['amina','tunde'].includes(resumeCharacter)){
  playMode='story';updateMenu();document.querySelector('[data-char="'+resumeCharacter+'"]').click();
  autoReport=resumeParams.get('report')==='1'&&campaign.firstWeekReady&&campaign.storyNext==='parcel';
}
const ctx=$('map').getContext('2d');const mx=x=>125+x*1.02,mz=z=>15+(-z+3)*.425;
function map(){
  ctx.clearRect(0,0,168,160);ctx.fillStyle='#151e2a';ctx.fillRect(0,0,168,160);
  for(let i=9;i<160;i+=13){ctx.strokeStyle='#2d3945';ctx.lineWidth=.6;ctx.beginPath();ctx.moveTo(i,3);ctx.lineTo(i,156);ctx.moveTo(3,i);ctx.lineTo(163,i);ctx.stroke();}
  function path(col,points){ctx.beginPath();ctx.strokeStyle=col;ctx.lineWidth=4;ctx.lineCap='round';ctx.lineJoin='round';for(let j=0;j<points.length;j++){const [x,z]=points[j];j?ctx.lineTo(mx(x),mz(z)):ctx.moveTo(mx(x),mz(z));}ctx.stroke();}
  function point(x,z,col,r){ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,z,r,0,Math.PI*2);ctx.fill();}
  const local=s.chapter==='lights'||['recipient','diagnose','grid'].includes(s.mode);
  if(s.chapter==='arrival'){
    const lx=x=>62+(x-109)*4, lz=z=>15+(z-40)*4.0;
    ctx.fillStyle='#414c5a';ctx.fillRect(61,13,88,128);
    const goal=missionTarget()??spots.parkGate;point(lx(goal.x),lz(goal.z),'#6cf3c6',5.7);point(lx(s.x),lz(s.z),'#ffffff',4.4);
  }else if(local){
    const lx=x=>42+(x-14)*9,lz=z=>16+(-z-271)*3.75;
    ctx.fillStyle='#3b4654';ctx.fillRect(30,8,72,144);
    for(const spot of [spots.supply,spots.foreman,spots.stall]){ctx.fillStyle='#5e615e';ctx.fillRect(lx(spot.x)-3,lz(spot.z)-4,16,8);}
    if(s.mode==='grid'){
      for(const sw of Object.values(switches))point(lx(sw.x),lz(sw.z),'#'+sw.color.toString(16),s.sequence.slice(0,s.gridIndex).includes(sw.id)?6:4.8);
    }else{const goal=missionTarget();point(lx(goal.x),lz(goal.z),'#6cf3c6',5.7);}
    point(lx(s.x),lz(s.z),'#ffffff',4.4);
  }else{
    ctx.fillStyle='#274b57';ctx.fillRect(26,mz(channel.z)-2.5,132,5);
    path('#62c9b7',[[parked.x,-67],[-73,-67],[-73,-245],[parked.x,-245]]);
    path('#ca9254',[[-8.6,0],[-8.6,-273]]);
    path('#ffc472',[[parked.x,0],[parked.x,market.z]]);
    if(s.chapter==='blackout')for(const b of workStops)point(mx(b.x),mz(b.z),'#ff9c57',3);
    point(mx(market.x),mz(market.z),'#6cf3c6',5.7);point(mx(s.x),mz(s.z),'#ffffff',4.4);
  }

}
const look=new T.Vector3(), target=new T.Vector3(), follow=new T.Vector3();let introT=0,camYaw=0;
function view(dt){
  if(s.mode==='arrivalDrive'&&phase==='departure'){
    const f=arrivalFrame(s.departTime),u=Math.min(1,s.departTime/5.9);
    cam.fov=lens(cam.aspect,'drive');cam.updateProjectionMatrix();
    cam.position.set(112.4+u*11.8,3.5+u*1.10,53.5-u*20);
    cam.lookAt(f.x,.98,f.z);return;
  }
  const drive=phase!=='intro'&&s.mode==='drive', mode=phase==='intro'?'intro':drive?'drive':'walk';
  const wanted=lens(cam.aspect,mode,s.vel);
  if(Math.abs(cam.fov-wanted)>.04){
    cam.fov+=(wanted-cam.fov)*(1-Math.exp(-12*dt));cam.updateProjectionMatrix();
  }
  if(phase==='intro'){
    introT+=dt*.13;cam.position.set(34+4*Math.sin(introT),19.5,9+2.5*Math.cos(introT));look.set(2,3,-80);cam.lookAt(look);return;
  }
  if(dialog&&people.named[spots[dialog.mode]?.actor]){
    const m=people.named[spots[dialog.mode].actor].g.position;
    const midX=(m.x+s.x)/2,midZ=(m.z+s.z)/2;
    const separation=Math.hypot(m.x-s.x,m.z-s.z);
    target.set(midX-3.45,1.66,midZ+1.4+separation*.42);follow.set(midX,.70,midZ-.12);
    if(!camReady){cam.position.copy(target);look.copy(follow);camReady=true;}
    else{cam.position.lerp(target,1-Math.exp(-8*dt));look.lerp(follow,1-Math.exp(-8*dt));}
    cam.lookAt(look);return;
  }
  if(!camReady)camYaw=s.yaw;
  if(drive){const d=Math.atan2(Math.sin(s.yaw-camYaw),Math.cos(s.yaw-camYaw));camYaw+=d*(1-Math.exp(-6*dt));}
  const sx=drive?Math.sin(camYaw):0,cz=drive?Math.cos(camYaw):1;
  const rig=drive?followRig(mode,s.vel):walkingRig(cam.aspect);
  target.set(s.x-sx*rig.distance+(rig.shoulder??0)+Math.sin(s.t*38)*shake*.22,rig.height+Math.cos(s.t*52)*shake*.13,s.z+cz*rig.distance);
  follow.set(s.x+sx*rig.lead+(rig.shoulder??0)*.86,rig.aimHeight,s.z-cz*rig.lead);
  if(!camReady){cam.position.copy(target);look.copy(follow);camReady=true;}
  else{cam.position.lerp(target,1-Math.exp(-10*dt));look.lerp(follow,1-Math.exp(-10*dt));}
  cam.lookAt(look);
}
const storyFloorY=(x,z)=>x>100&&x<140&&z>35&&z<79?((x>=114.9&&x<=117.1)||(x>=127.1&&x<=132.5)?.15:.065):Math.abs(x)>=avenue.half?.20:0;
let playerWalkSpeed=0;
function sync(dt){
  const drive=s.mode==='drive';
  const carSpot=parkedReturn&&['recipient','diagnose','grid'].includes(s.mode)?parkedReturn:s.chapter==='lights'?market:parked;
  driver.position.set(drive?s.x:carSpot.x,drive?(s.bounce??0):0,drive?s.z:carSpot.z);selectionRing.visible=drive&&phase==='active';
  driver.rotation.order='YXZ';driver.rotation.y=-(drive?s.yaw:carSpot.yaw??0);driver.rotation.x=drive?(s.pitch??0):0;driver.rotation.z=drive?(s.roll??0):0;
  driverBeams.visible=Boolean(drive&&phase==='active'&&(s.chapter==='blackout'||s.chapter==='parcel'));
  avatar.g.position.set(s.x,storyFloorY(s.x,s.z),s.z);
  const actor=dialog?people.named[spots[dialog.mode]?.actor]?.g.position:null;
  const heading=actor?-Math.atan2(actor.x-s.x,s.z-actor.z):-s.yaw;
  avatar.g.rotation.y=dt>0?softenHeading(avatar.g.rotation.y,heading,dt):heading;
  avatar.g.visible=!drive&&phase!=='intro'&&s.mode!=='arrivalDrive';
  for(const [kind,g] of Object.entries(departureModels)){
    g.visible=phase!=='intro'&&s.profile.housing===kind&&['boardRide','arrivalDrive'].includes(s.mode);
    if(g.visible){
      const f=arrivalFrame(s.departTime??0);
      g.position.set(f.x,0,f.z);g.rotation.y=f.yaw;
      if(kind==='solo'){pillion.visible=s.mode==='arrivalDrive';pillion.traverse(o=>{if(o.isMesh&&(o.position.y===1.26))o.material=mat(character==='amina'?0x315958:0xdbc6a6);});}
      if(phase==='departure')g.userData.animate(dt,f.speed,false);
    }
  }
  const speaker=dialog?.branch?.who??dialog?.lines[dialog.index]?.who;
  avatar.walk(dt,!drive&&inputActive()?playerWalkSpeed:0,speaker==='courier');people.update(dt,crowdClock,phase==='intro'?10:s.x,phase==='intro'?-45:s.z,speaker);
  sewingLamp.visible=pool.visible=Boolean(s.relit);
  const blackoutActive=s.chapter==='blackout'&&phase!=='intro';
  blackWorld.visible=blackoutActive;
  for(const c of traffic)c.g.visible=!blackoutActive||activeTraffic.includes(c);
  battery.visible=blackoutActive&&s.mode==='powerKit';
  const gridOn=blackoutActive&&s.mode==='grid';
  panelLight.material=mat(s.relit?0x9be6b4:gridOn?0xd3d7b0:0xffb35e,true);
  for(const [id,entry] of Object.entries(breakers)){
    const active=gridOn&&s.sequence.slice(0,s.gridIndex).includes(id);
    entry.lamp.material=mat(active?0xd8ffd2:switches[id].color,true);
    entry.pad.visible=gridOn;
  }
  for(const b of marketBulbs)b.visible=!blackoutActive||Boolean(s.relit);
  for(const p of newLightPools)p.visible=blackoutActive&&Boolean(s.relit);
  travelCase.visible=s.chapter==='arrival'&&phase!=='intro'&&s.mode!=='arrivalDrive';
  if(s.mode==='parkGate'||s.mode==='boardRide'){
    travelCase.position.set(s.x+Math.cos(s.yaw)*.39,.55,s.z+Math.sin(s.yaw)*.39);
    travelCase.rotation.y=-s.yaw;
  }else{travelCase.position.set(119.3,.28,62);travelCase.rotation.y=.16;}
  const grid=s.mode==='grid', target=missionTarget();if(target)marker.position.set(target.x,0,target.z);const pulse=1+.095*Math.sin(s.t*6);ring.scale.set(pulse*(drive?4.3:1.35),pulse*(drive?4.3:1.35),1);gem.position.y=(drive?3.4:2.35)+Math.sin(s.t*5)*.27;gem.rotation.y+=dt*1.4;taskBoard.position.y=gem.position.y+.65;taskBoard.lookAt(cam.position.x,taskBoard.position.y,cam.position.z);
  marker.visible=phase==='active'&&!dialog&&!grid&&!!target;marketBay.visible=drive;
  if(phase!=='active')return;
  const d=target?Math.hypot(s.x-target.x,s.z-target.z):Infinity;
  const isBlack=s.chapter==='blackout';
  $('objective').textContent=grid?'Restore the market circuits':target.objective;
  $('hint').textContent=grid?(target?'Link the '+target.name.toLowerCase()+' breaker or head to another.':'Find the three colored breakers marked on the map.'):drive?(d<13?'Brake in the green bay and park.':isBlack&&s.z<-78&&s.z>-176&&s.x>-12?'Work zone: steer through the open lanes.':s.route?Math.round(d)+' m to Night Market':target.hint):target.hint;
  if(grid){$('gridCount').textContent=s.gridIndex+' / 3 circuits linked';$('gridOrder').textContent=s.sequence.map(key=>switches[key].name).join(' → ');}
  $('gridPlan').hidden=!grid||Boolean(dialog);
  const isTimed=(isBlack?drive:s.chapter==='parcel'&&s.parkedAt===undefined&&!['ppa','phoneHustle'].includes(s.mode));
  const cap=isBlack?blackoutLimit:duration;
  $('profileBar').textContent=money(s.profile.cash)+' · Energy '+s.profile.energy+'% · Street '+s.profile.street+' · Connections '+s.profile.connections+' · Luck '+s.profile.luck+'/10';
  $('time').textContent=s.chapter==='arrival'?(s.mode==='luggage'?'06:30':'06:42'):s.chapter==='pop'?'09:30':s.chapter==='lights'?'FREE':isTimed?sec(cap-s.t):s.parkedAt!==undefined?'PARKED':'18:47';$('time').classList.toggle('warn',isTimed&&cap-s.t<22);
  $('secondMetric').textContent=['arrival','pop'].includes(s.chapter)?'PHONE':s.chapter==='lights'?'STALL':isBlack?'BATTERY':'PARCEL';
  $('condition').textContent=['arrival','pop'].includes(s.chapter)?s.profile.phone+'%':s.chapter==='lights'?(s.relit?'LIT':'DARK'):s.condition+'%';
  $('condition').classList.toggle('warn',(s.chapter==='parcel'||isBlack)&&s.condition<64);
  $('dashboard').hidden=!drive;$('speed').textContent=Math.round(Math.abs(s.vel)*3.6);
  $('route').textContent=({avenue:'KADO AVENUE',bypass:'BYPASS ROAD',mixed:'MIXED ROUTE'})[s.route]||'CHOOSE A ROUTE';$('route').style.color=s.route==='bypass'?'var(--teal)':'var(--amber)';
  $('driveButtons').hidden=!drive;
  tiltButton.hidden=!drive||!canTilt;
  zero.hidden=!drive||!enabled;
  tiltStatus.hidden=!drive||!tiltStatus.textContent;
  $('stickLabel').textContent=drive?(enabled?'TOUCH STEER':'STEER'):'MOVE';
  const available=drive?readyToDeliver(s):Boolean(target&&d<=target.r);
  const actionId=s.mode+(grid?target?.id??'none':'');
  const labels={boardRide:'Board '+(arrivalRides[s.profile.housing]?.label??'your ride'),powerKit:'Take backup battery',diagnose:'Install backup battery'};
  if(action.dataset.mode!==actionId){
    action.dataset.mode=actionId;
    action.setAttribute('aria-label',grid?(target?'Link '+target.name.toLowerCase()+' breaker':'Get closer to a breaker'):labels[s.mode]??talkLabels[s.mode]);
    $('actionLabel').textContent=target?.label??'LINK';
  }
  action.disabled=!available||!inputActive()||(grid&&s.relit);
  $('tag').textContent=dialog?'':drive?(d<11&&!available?'Slow down to park':''):(available||!target||grid?'':target.name+' · '+Math.round(d)+' m');
  $('feedback').textContent=effectTime>0?effect:'';
}
let last=performance.now(),mapTick=0,storyAvgMs=16.7,storyEco=false,storySlow=0;
function tick(now){
  const raw=Math.max(0,(now-last)/1000),real=Math.min(.45,raw);last=now;
  if(!document.hidden){
    storyAvgMs=storyAvgMs*.90+Math.min(250,raw*1000)*.10;
    storySlow=storyAvgMs>42?storySlow+1:Math.max(0,storySlow-1);
    if(!storyEco&&storySlow>=24){storyEco=true;renderer.setPixelRatio(.74);if(renderer.shadowMap)renderer.shadowMap.enabled=false;if(viewportWidth&&viewportHeight)renderer.setSize(viewportWidth,viewportHeight,false);}
  }
  if(autoReport&&phase==='intro'&&!document.hidden){
    autoReport=false;history.replaceState(null,'',location.pathname);
    selectChapter('parcel');start();
  }
  if(phase==='departure'&&!document.hidden){
    s.departTime+=real;const f=arrivalFrame(s.departTime);if(f.finished)finish(true);
  }
  playerWalkSpeed=0;
  if(inputActive()){
    const prev=s.hits, oldVel=s.vel, wx=s.x,wz=s.z;
    if(s.mode==='drive'){for(const c of traffic){
      c.z=zOfTraffic(c.origin,c.x,c.v,s.t-(s.driveStart??s.t));c.g.position.z=c.z;
      if(Math.abs(c.z-s.z)<60)c.g.userData.animate?.(real,Math.abs(c.v));
    }}
    const drive=s.mode==='drive';smoothTilt+=(tiltAxis(sample,neutral)-smoothTilt)*(1-Math.exp(-13*real));
    const live=controlsFor(digital,touch,thumb,enabled?smoothTilt*.66:0,drive);
    const hazards=s.chapter==='blackout'?workTraffic:traffic;
    for(let r=real;r>0;){const dt=Math.min(r,.016);step(s,dt,live,hazards);r-=dt;}
    if(drive){
      driver.userData.animate?.(real,s.vel,live.turn,live.down||live.space);
      const accel=real>0?(s.vel-oldVel)/real:0;
      const spring=(p,v,t,k,d)=>{const f=(t-p)*k-v*d;const nv=v+f*real;return [p+nv*real,nv];};
      [s.pitch,s.pitchVel]=spring(s.pitch??0,s.pitchVel??0,clamp(-accel*.003,-.045,.045),72,11);
      [s.roll,s.rollVel]=spring(s.roll??0,s.rollVel??0,clamp(-live.turn*Math.min(1,Math.abs(s.vel)/15)*.052,-.065,.065),78,11.5);
      [s.bounce,s.bounceVel]=spring(s.bounce??0,s.bounceVel??0,0,115,12);
    }else if(real>0){
      s.pitch=s.roll=s.bounce=0;
      if(s.chapter==='blackout'&&['diagnose','grid'].includes(s.mode)&&Math.abs(s.x-winding.footprint.x)<2&&Math.abs(s.z-winding.footprint.z)<2){
        const move=slidePastFootprint(wx,wz,s.x,s.z,winding.footprint);s.x=move.x;s.z=move.z;
      }
      const dx=s.x-wx,dz=s.z-wz;playerWalkSpeed=Math.hypot(dx,dz)/real;
      if(playerWalkSpeed>.01)s.yaw=Math.atan2(dx,-dz);
    }
    if(s.chapter==='blackout'&&s.relit&&s.mode==='grid'){
      s.litAt??=s.t;
      if(s.t-s.litAt>1.55){finish(true);}
    }
    if(s.hits!==prev){s.bounceVel=(s.bounceVel??0)+.38;if(character==='tunde'&&s.chapter==='blackout'){
      s.condition=Math.min(100,s.condition+3);
      s.lastImpact=s.lastImpact.replace('parcel −14%','battery −11%').replace('parcel −6%','battery −3%');
    }else if(s.chapter==='blackout')s.lastImpact=s.lastImpact.replace('parcel','battery');
    shake=.95;message(s.lastImpact);tone(97,.23,.17,'sawtooth');}
    if((s.chapter==='parcel'&&s.parkedAt===undefined&&(s.condition<=0||s.t>=duration))||
       (s.chapter==='blackout'&&s.mode==='drive'&&(s.condition<=0||s.t>=blackoutLimit))){sync(real);finish(false);}
    effectTime=Math.max(0,effectTime-real);
  }
  const drivingLive=inputActive()&&s.mode==='drive';
  sfx.update(real,{active:inputActive(),driving:drivingLive,speed:s.vel,throttle:digital.up||touch.up,braking:digital.down||touch.down||digital.space||touch.space,turn:(digital.right?1:0)-(digital.left?1:0),night:s.chapter==='blackout'||s.chapter==='lights'});
  if(!paused){shake=Math.max(0,shake-real*3.4);if(!dialog)crowdClock+=real;sync(real);view(real);}
  mapTick+=real;if(mapTick>.095&&phase==='active'){map();mapTick=0;}
  if(phase==='intro')followShadows(0,-36);else followShadows(s.x,s.z);
  jabi.update(crowdClock);
  const isMarket=['diagnose','grid','recipient'].includes(s.mode);
  winding.update(crowdClock,isMarket?s.x:1e4,s.z,s.relit?1:s.gridIndex?(.26+s.gridIndex*.20):s.mode==='grid'?.24:0,real);
  optical.render(S,cam,real,s.mode==='drive'?18:7,phase==='active'&&!dialog&&!paused&&!document.hidden&&!storyEco);
  if(qaRender){
    qaFrames++;
    if(!qaAt){qaAt=now;qaPaints=renderer.profile?.painted??0;}
    if(now-qaAt>=1600){
      const secs=(now-qaAt)/1000,paints=renderer.profile?.painted;
      Object.assign(renderer.domElement.dataset,{frameRate:(qaFrames/secs).toFixed(1),paintRate:((paints===undefined?qaFrames:paints-qaPaints)/secs).toFixed(1),drawCalls:String(renderer.info?.render.calls??0)});
      qaAt=now;qaFrames=0;qaPaints=paints??0;
    }
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

