import {RidePhase,STOP_HOLD,STOP_SPEED,curbZone,stopProgress,eligibleStreetTaxi,quoteFare,isAfterHoursMinute} from './taxiDispatch.mjs';
import {miniGameSpec,activityMiniGameSpec,renderMiniGame} from './miniGames.mjs';
import {renderPortrait} from './portraits.mjs';
import {createAudioEngine} from './audio.mjs';
import {careerStorage,careerCheckpoint,downloadCareerBackup,pickCareerBackup} from './careerStorage.mjs';
import {preferCanvas} from './rendererPreference.mjs';
import {tactileLightingRig,skyState} from './tactileLighting.mjs';
import {createSkyEnvironment} from './environment.mjs';
import {makeMiniatureLens} from './miniatureLens.mjs';
import {createSurrealInstallation,slidePastFootprint} from './surrealWorld.mjs';
import {advanceCityStory,cityWork,postingReady,storyTarget,storyArcSummary,empireTier} from './storyFlow.mjs';
import {asokoroContacts,asokoroArc} from './asokoroData.mjs';
import {asokoroOpen,asokoroOffer,asokoroInbox,asokoroMission,asokoroStep,asokoroTarget,startAsokoro,abandonAsokoro,tickAsokoro,noteAsokoroImpact,asokoroAt} from './asokoro.mjs';
import {lugbeContacts,lugbeArc} from './lugbeData.mjs';
import {lugbeOpen,lugbeOffer,lugbeInbox,lugbeMission,lugbeStep,lugbeTarget,startLugbe,abandonLugbe,tickLugbe,noteLugbeImpact,lugbeAt} from './lugbe.mjs';
import {contacts} from './lakefrontData.mjs';
import {lakeMission,lakeStep,lakeTarget,lakeInbox,startLake,abandonLake,tickLake,lakeAt,noteLakeImpact} from './lakefront.mjs';
import {WALK_SPEED} from './gait.mjs';
import {arrivalRides} from './survivalMap.mjs';
import {hustles,jobById,jobLevel,discoverJobs,jobAction,quoteNextRide,quoteRideOffers,skipRideOffer,receiveRide,rideAt,failRide,tickSurvival,rideMotion,streetDamage,reviveSurvival,takeStreetTaxi,roughDrivingDamage} from './hustles.mjs';
import * as T from './three.mjs';
import {CanvasRenderer} from './canvas.mjs';
import {CAMERA_MODES,CAMERA_LABELS,lens,cityDriveRig,walkingRig} from './view.mjs';
import {screenLean,tiltAxis,stickVector,controlsFor} from './input.mjs';
import {districts,places,streets,districtBounds,center,doorFor,roadway,atStop,routeBetween,driveStep} from './cityMap.mjs';
import {newCareer,restoredCareer,ngn,saveKey,districtDesk,careerAction,financeAction,preflightAction,standing,siteActivity,availableTaskSites,ABUJA_PROPERTIES,netWorth,dailyPassiveSummary,maxCreditLimit,careerTitle,ownsResidentialProperty} from './career.mjs';
import {wuseTourStart,wuseMapReference,wuseSignals} from './wuseMap.mjs';
import {buildCity} from './cityWorld.mjs';

const $=id=>document.getElementById(id), clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const profileKey='afterhours-nysc-v1', params=new URLSearchParams(location.search), playerParam=params.get('courier');
let stored=null,profile={};
try{profile=JSON.parse(careerStorage.getItem(profileKey))??{};}catch{}
const selected=playerParam==='tunde'||(!playerParam&&profile.storyCharacter==='tunde')?'tunde':'amina';
try{const perCharacter=JSON.parse(careerStorage.getItem(profileKey+'-'+selected));if(perCharacter?.storyCharacter===selected)profile=perCharacter;else if(profile?.storyCharacter!==selected)profile={};}catch{}
const tour=params.get('tour')==='wuse2',taxi=params.get('run')==='taxi',explore=params.get('run')==='explore';
const freePlay=taxi||explore||tour;
const firstWeek=params.get('run')==='arrival'&&Boolean(profile.firstWeekId&&arrivalRides[profile.housing]);
const preview=freePlay||(!firstWeek&&(params.get('run')==='preview'||!(profile.serviceComplete||profile.destiny)));
const lakeAllowed=!freePlay&&!firstWeek;
const lakePreview=preview&&!freePlay&&params.get('arc')==='lake';
const ledgerView=lakePreview&&params.get('view')==='ledger';
const asokoroPreview=preview&&!freePlay&&params.get('arc')==='asokoro';
const lugbePreview=preview&&!freePlay&&params.get('arc')==='lugbe';
const demoEnding=params.get('ref')==='public'?'public':'meeting';
const lugbeRef=params.get('ref')==='review'?'review':'publish';
const arrival=firstWeek?arrivalRides[profile.housing]:null;
const weekSaveKey=saveKey+'-'+selected+'-first-week-'+profile.firstWeekId;
const cityKey=firstWeek?weekSaveKey:saveKey+'-'+selected+(taxi?'-quick-taxi':explore?'-quick-explore':tour?'-wuse2-tour':ledgerView?'-ledger-study-v1':lakePreview?'-lakefront-preview':asokoroPreview?'-asokoro-'+demoEnding+'-preview':lugbePreview?'-lugbe-'+lugbeRef+'-preview':preview?'-preview':'');
if(preview)profile={};
const saveStore=preview?localStorage:careerStorage;
try{stored=JSON.parse(saveStore.getItem(cityKey));}catch{}
let career=restoredCareer(stored?.career)??newCareer(profile,selected);
if(taxi&&!stored){career.survival.ride.enabled=true;career.survival.carMode='taxi';career.minute=9*60;}
if(taxi&&stored&&career.survival.carMode!=='taxi'){
 const r=career.survival.ride;
 career.survival.carMode='taxi';career.survival.vehicleHealth=r.totaled?100:r.health;
 r.health=career.survival.vehicleHealth;r.enabled=true;r.totaled=false;
}
if(asokoroPreview&&!stored){
 career.lakefront={...career.lakefront,done:['white-receipt','after-closing','names-on-board'],next:null,ending:demoEnding,
  respect:3,unlocked_districts:['jabi-lakefront'],story_flags:[demoEnding==='public'?'correction-public':'correction-private']};
 career.minute=17*60;
}
if(lugbePreview&&!stored){
 career.lakefront={...career.lakefront,done:['white-receipt','after-closing','names-on-board'],next:null,ending:lugbeRef==='review'?'meeting':'public',
  respect:6,unlocked_districts:['jabi-lakefront','asokoro'],story_flags:[lugbeRef==='review'?'asokoro-committee-review':'asokoro-public-summary']};
 career.asokoro={...career.asokoro,done:['wrong-copy','before-the-bell','on-the-record'],next:null,ending:lugbeRef};
 career.minute=17.5*60;
}
const firstContact=demoEnding==='public'?places['press-annex']:places['estate-desk'];
const lugbeContact=lugbeRef==='review'?places['lugbe-estate']:places['lugbe-hub'];
if(firstWeek){$('cityLabel').textContent='AFTER HOURS / FIRST WEEK';document.title='After Hours: Abuja | First Week';}
if(firstWeek&&!stored){
  career.survival.departure=arrival.place;
  career.survival.carMode=arrival.vehicle;
  career.cash=Math.max(0,profile.cash??28500);career.energy=Math.max(10,profile.energy??65);career.minute=7*60;
}
if(!stored&&!preview&&!firstWeek&&profile.firstWeekReady){
  try{const old=JSON.parse(careerStorage.getItem(weekSaveKey))?.career;
    if(old?.survival){career.survival=reviveSurvival(old.survival);career.debt=old.debt??0;career.energy=old.energy??90;career.fuel=old.fuel??92;}
  }catch{}
}
const arrivalPlace=arrival?places[arrival.place]:null;
const defaultCar=taxi?{x:places.mpapePickup.x,z:places.mpapePickup.z+32,yaw:0,vel:0}:tour?{...wuseTourStart}:lugbePreview?{x:lugbeContact.x,z:lugbeContact.z,yaw:Math.PI/2,vel:0}:asokoroPreview?{x:firstContact.x,z:firstContact.z,yaw:Math.PI/2,vel:0}:lakePreview?{x:-566,z:ledgerView?-48:-53,yaw:ledgerView?-Math.PI/2:0,vel:0}:arrivalPlace?{x:arrivalPlace.x,z:arrivalPlace.z,yaw:arrivalPlace.axis==='h'?Math.PI/2:arrival?.place==='mpape'?Math.PI:0,vel:0}:{x:places.home.x,z:places.home.z-2.3,yaw:Math.PI/2,vel:0};
const savedCar=stored?.car;
const car= savedCar&&roadway(savedCar.x,savedCar.z)&&Number.isFinite(savedCar.yaw)?{...defaultCar,...savedCar,vel:0}:{...defaultCar};
let elapsed=Number.isFinite(stored?.elapsed)?stored.elapsed:0,mode=ledgerView||firstWeek&&!career.survival.housed?'walk':'drive',walkSite=ledgerView?places.lakeboard:mode==='walk'?arrivalPlace:null;
const storyOptions={allowFirst:!preview,allowAsokoroIntro:!asokoroPreview,allowLugbeIntro:!lugbePreview};
const joinedOnLoad=lakeAllowed?advanceCityStory(career,storyOptions):null;
const liveJob=career.survival.job,liveRide=career.survival.ride.trip;
let waypoint=places[liveRide?(liveRide.stage==='pickup'?liveRide.from:liveRide.to):jobById(liveJob?.id)?.steps[liveJob.step]?.at]??
 places[lakeAllowed?(storyTarget(career)):null]??(firstWeek&&career.survival.housed&&!stored?.destination?places.office:null)??places[stored?.destination]??(taxi?places.mpapePickup:tour?places.emab:lugbePreview?lugbeContact:asokoroPreview?firstContact:lakePreview?places.lakeboard:arrivalPlace??places[career.serviceLead]??places[career.character==='tunde'?'dispatch':'print']),route=null,mapAge=0;
const actor={...car,character:career.character,parkX:car.x,parkZ:car.z,parkYaw:car.yaw,vehicle:career.survival.carMode};
if(ledgerView){actor.x=-578.1;actor.z=-42.3;actor.parkYaw=actor.yaw=-1.79;}
let layer='',notice='',noticeT=0,hitCooldown=0,uiAge=0,saveAge=0,viewReady=false,shake=0;
let stopHold=0,nextDispatch=elapsed+.2,crash=null;
const zones=new Map();
const tripNow=()=>career.survival.ride.trip;
const tripPlace=t=>places[t?.stage===RidePhase.AWAITING_PICKUP?t.from:t?.to];
function taxiZone(){
 const p=tripPlace(tripNow());if(!p)return null;
 if(!zones.has(p.id))zones.set(p.id,curbZone(p,roadway));
 return zones.get(p.id);
}
function safeSpawn(hospital){
 return hospital?{x:places.clinic.x,z:places.clinic.z+3.2,yaw:Math.PI/2}:
 taxi?{...defaultCar,x:defaultCar.x+3.15}:{x:places.home.x,z:places.home.z-3.2,yaw:Math.PI/2};
}
function continueNYSC(){
  if(!firstWeek||!postingReady(career))return;
  parkSave();
  profile={...profile,cash:career.cash,energy:career.energy,connections:career.connections,street:career.street,firstWeekReady:true};
  try{careerStorage.setItem(profileKey+'-'+selected,JSON.stringify(profile));careerStorage.setItem(profileKey,JSON.stringify(profile));}catch{}
  careerCheckpoint().finally(()=>{location.href='./?continue='+encodeURIComponent(selected)+'&report=1';});
}
let skipCitySave=false;
function parkSave(){
  if(skipCitySave)return;
  const car=crash?safeSpawn(crash.hospital):mode==='drive'?{x:actor.x,z:actor.z,yaw:actor.yaw}:{x:actor.parkX,z:actor.parkZ,yaw:actor.parkYaw};
  try{saveStore.setItem(cityKey,JSON.stringify({career,car,destination:waypoint?.id??null,elapsed}));}catch{}
}
function notify(s,t=3.8){notice=s;noticeT=t; $('notification').textContent=s;$('notification').hidden=!s;}
function mark(id){waypoint=places[id]??null;rebuildRoute();parkSave();}
function rebuildRoute(){route=waypoint?routeBetween(mode==='drive'?actor:{x:actor.parkX,z:actor.parkZ},taxiZone()??waypoint):null;mapAge=0;}
rebuildRoute();
window.addEventListener('pagehide',parkSave);

const S=new T.Scene();S.fog=new T.FogExp2(tour?0xb9cad2:0xaa9b92,.00285);
const camera=new T.PerspectiveCamera(49,1,.18,720);
let renderer;try{renderer=preferCanvas()?new CanvasRenderer():new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});}catch{renderer=new CanvasRenderer();}
renderer.domElement.dataset.renderer=renderer.isWebGLRenderer?'webgl':'canvas';
if(tour)$('city').classList.add('wuse-day');
if(freePlay)$('cityLabel').textContent='AFTER HOURS / '+(taxi?'TAXI SHIFT':tour?'WUSE 2 TEST DRIVE':'EXPLORE ABUJA');
if(asokoroPreview||lakePreview||lugbePreview)$('cityLabel').textContent='AFTER HOURS / STORY PREVIEW';
$('world').append(renderer.domElement);renderer.outputColorSpace=T.SRGBColorSpace;
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
const optical=makeMiniatureLens(renderer,$('world'));
let wd=0,ht=0;
function resize(){const world=$('world'), w=world.clientWidth,h=world.clientHeight;if(!w||!h||(w===wd&&h===ht))return;wd=w;ht=h;
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.18));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
resize();new ResizeObserver(resize).observe($('world'));window.addEventListener('resize',resize);
const light=tactileLightingRig(S,renderer),envMap=createSkyEnvironment(renderer,S),world=buildCity(S,Boolean(renderer.isWebGLRenderer));
const ledger=createSurrealInstallation(S,'lake',{webGL:Boolean(renderer.isWebGLRenderer)});
const checkRender=params.has('render-check');let samples=0,sampleAt=0,paintedAt=0;
const keys={up:false,down:false,left:false,right:false,space:false},touch={up:false,down:false,space:false},joy={x:0,y:0};
const code={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'space'};
const portrait=matchMedia('(orientation:portrait)');
const sfx=createAudioEngine();
function syncSoundButton(){
  const on=sfx.isEnabled();
  $('soundButton').textContent=on?'♪ On':'♪ Off';
  $('soundButton').setAttribute('aria-pressed',String(on));
}
syncSoundButton();
$('soundButton').onclick=()=>{sfx.toggle();syncSoundButton();};
const wakeAudio=()=>{if(sfx.isEnabled())sfx.unlock();};
window.addEventListener('pointerdown',wakeAudio,{passive:true});
let touchId=null,rect=null,honkPulse=0,trafficHornWait=0;
const enabled=()=>!layer&&!document.hidden&&!crash;
function release(){
  for(const k in keys)keys[k]=false;for(const k in touch)touch[k]=false;joy.x=joy.y=0;
  $('stick').style.setProperty('--x','0px');$('stick').style.setProperty('--y','0px');
  $('gas').classList.remove('is-down');$('brake').classList.remove('is-down');
}
function rotate(){release();zeroTilt();resize();}
portrait.addEventListener?.('change',rotate);
window.addEventListener('orientationchange',rotate);
window.addEventListener('blur',()=>{release();zeroTilt();});
document.addEventListener('visibilitychange',()=>{release();if(document.hidden)parkSave();});
window.addEventListener('keydown',e=>{
  wakeAudio();
  if(code[e.code]||['KeyC','KeyE','KeyH','KeyM','KeyJ','KeyR','KeyP','KeyT','Escape'].includes(e.code))e.preventDefault();
  if(code[e.code]&&enabled())keys[code[e.code]]=true;
  if(e.repeat||crash)return;
  if(e.code==='KeyC'&&!layer)cycleCamera();
  if(e.code==='KeyE'&&enabled())interact();
  if(e.code==='KeyH'&&enabled()&&mode==='drive'){sfx.playSfx('horn');honkPulse=.65;}
  if(e.code==='KeyT'&&enabled()&&nearTaxi())hijackTaxi();
  if(e.code==='KeyM')layer==='map'?closeSheet():showMap();
  if(e.code==='KeyJ')layer==='journal'?closeSheet():showJournal();
  if(e.code==='KeyP'&&lakeAllowed){if(layer==='phone')closeSheet();else if(!layer)showPhone();}
  if(e.code==='KeyR'&&!layer&&career.survival.ride.enabled)showRides();
  if(e.code==='Escape')layer?closeSheet():showPause();
});
window.addEventListener('keyup',e=>{if(code[e.code])keys[code[e.code]]=false;});
const stick=$('stick');
function move(e){const j=stickVector(e.clientX-rect.left-rect.width*.5,e.clientY-rect.top-rect.height*.5,rect.width*.36);Object.assign(joy,{x:j.x,y:j.y});stick.style.setProperty('--x',j.px+'px');stick.style.setProperty('--y',j.py+'px');}
stick.addEventListener('pointerdown',e=>{if(!enabled()||touchId!==null)return;e.preventDefault();touchId=e.pointerId;rect=stick.getBoundingClientRect();stick.setPointerCapture(e.pointerId);move(e);});
stick.addEventListener('pointermove',e=>{if(touchId===e.pointerId)move(e);});
for(const type of ['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(type,e=>{if(touchId===e.pointerId){touchId=null;joy.x=joy.y=0;stick.style.setProperty('--x','0px');stick.style.setProperty('--y','0px');}});
for(const [id,k] of [['gas','up'],['brake','down'],['handbrake','space']]){
  const b=$(id);let pointer=null;b.addEventListener('pointerdown',e=>{if(!enabled()||pointer!==null)return;e.preventDefault();pointer=e.pointerId;b.setPointerCapture(pointer);touch[k]=true;b.classList.add('is-down');});
  for(const type of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(type,e=>{if(pointer===e.pointerId){pointer=null;touch[k]=false;b.classList.remove('is-down');}});
}
let camMode='chase', hideTouch=false;
try{
  const savedCam=localStorage.getItem('afterhours-cam');
  if(CAMERA_MODES.includes(savedCam))camMode=savedCam;
  hideTouch=localStorage.getItem('afterhours-hide-touch')==='1';
}catch{}
$('city').classList.toggle('hide-touch',hideTouch);
function syncCamLabel(){$('camButton').textContent='Cam: '+CAMERA_LABELS[camMode];}
function cycleCamera(){
  camMode=CAMERA_MODES[(CAMERA_MODES.indexOf(camMode)+1)%CAMERA_MODES.length];
  viewReady=false;
  try{localStorage.setItem('afterhours-cam',camMode);}catch{}
  syncCamLabel();sfx.playSfx('ui');notify('Camera: '+CAMERA_LABELS[camMode],2.2);
}
function toggleTouchUi(){
  hideTouch=!hideTouch;$('city').classList.toggle('hide-touch',hideTouch);
  try{localStorage.setItem('afterhours-hide-touch',hideTouch?'1':'0');}catch{}
  sfx.playSfx('ui');
}
syncCamLabel();$('camButton').onclick=cycleCamera;
let allowTilt=false,tiltReady=null,tiltValue=null,tilt=0,angleWas=null,tiltTimer=0;
function zeroTilt(){tiltReady=tiltValue=null;angleWas=null;tilt=0;}
const capable=window.isSecureContext&&window.DeviceOrientationEvent;
window.addEventListener('deviceorientation',e=>{
  if(!allowTilt||!enabled())return;
  const sa=screen.orientation?.angle, raw=window.orientation;
  const a=Number.isFinite(raw)&&raw!==0&&(!Number.isFinite(sa)||sa===0)?raw:sa??0;
  const value=screenLean(e.beta,e.gamma,a);if(value===null)return;
  if(tiltReady===null||a!==angleWas){tiltReady=value;angleWas=a;clearTimeout(tiltTimer);}
  tiltValue=value;
});
async function toggleTilt(){
  if(allowTilt){allowTilt=false;clearTimeout(tiltTimer);zeroTilt();notify('Tilt steering turned off.');return false;}
  try{const req=DeviceOrientationEvent.requestPermission;if(typeof req==='function'&&await req.call(DeviceOrientationEvent)!=='granted'){notify('Motion access denied. Use the thumbstick.');return false;}
    allowTilt=true;zeroTilt();notify('Tilt steering enabled. Hold level to center.');
    tiltTimer=setTimeout(()=>{if(allowTilt&&tiltReady===null){allowTilt=false;notify('No motion signal. The thumbstick still works.');}},4500);
    return true;
  }catch{notify('Tilt is unavailable. Use the thumbstick.');return false;}
}
rotate();
const icon=(ctx,x,y,color,r)=>{ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();};
function drawMap(canvas,big=false){
  const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  const {minX,maxX,minZ,maxZ}=districtBounds, spanX=maxX-minX,spanZ=maxZ-minZ;
  const active=tripNow(),zone=taxiZone();
  const miniSpan=active?.stage===RidePhase.AWAITING_PICKUP?Math.max(145,Math.min(235,route?route.distance*1.15:175)):mode==='walk'?170:235;
  const scale=big?Math.min((w-20)/spanX,(h-24)/spanZ):Math.min((w-14)/miniSpan,(h-14)/miniSpan);
  const xMid=big?(minX+maxX)/2:actor.x,zMid=big?(minZ+maxZ)/2:actor.z;
  const sx=x=>w/2+(x-xMid)*scale,sz=z=>h/2+(z-zMid)*scale;
  c.fillStyle='#132028';c.fillRect(0,0,w,h);
  c.lineCap='round';c.lineJoin='round';
  if(!big){
   c.strokeStyle='#243640';c.lineWidth=.55;
   for(let x=((sx(0)%23)+23)%23;x<w;x+=23){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke();}
   for(let y=((sz(0)%23)+23)%23;y<h;y+=23){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();}
  }
  for(const e of streets){
    c.strokeStyle='#22333d';c.lineWidth=big?(e.w>9?4.5:3.2):(e.w>9?8.2:5.6);
    c.beginPath();c.moveTo(sx(e.x),sz(e.z));c.lineTo(sx(e.u),sz(e.v));c.stroke();
    c.strokeStyle=e.w>9?'#6d7a82':'#4c5e69';c.lineWidth=big?(e.w>9?3:2):(e.w>9?5.4:3.6);
    c.beginPath();c.moveTo(sx(e.x),sz(e.z));c.lineTo(sx(e.u),sz(e.v));c.stroke();
    if(!big&&e.w>9){
      c.save();c.setLineDash([4,4]);c.strokeStyle='#9ab0b855';c.lineWidth=1;
      c.beginPath();c.moveTo(sx(e.x),sz(e.z));c.lineTo(sx(e.u),sz(e.v));c.stroke();c.restore();
    }
  }
  const taskSites=!freePlay?availableTaskSites(career):new Map();
  if(big){
    c.fillStyle='#91cfb5';c.font='bold 10px system-ui';c.textAlign='left';
    c.fillText('WUSE 2',sx(-411),sz(-978));
    if(!freePlay){c.fillStyle='#ffd073';c.fillText('◆ TASK / ACTIVITY',8,14);}
    for(const k of wuseSignals){const n=center(k);icon(c,sx(n.x),sz(n.z),'#ebbb73',2);}
  }
  if(route){
    c.strokeStyle=active?.stage===RidePhase.AWAITING_PICKUP?'#ffd384':'#8de4c7';c.lineWidth=active?3.8:2.8;
    c.beginPath();c.moveTo(sx(actor.x),sz(actor.z));for(const p of route.points)c.lineTo(sx(p.x),sz(p.z));c.stroke();
    const nextTurn=route.points.find(p=>Math.hypot(actor.x-p.x,actor.z-p.z)>14);
    if(!big&&nextTurn){c.strokeStyle='#ffe7ad';c.lineWidth=1.4;c.beginPath();c.arc(sx(nextTurn.x),sz(nextTurn.z),4.2,0,Math.PI*2);c.stroke();}
  }
  for(const p of districts.filter(visiblePlace)){
    const x=sx(p.x),z=sz(p.z),task=taskSites.get(p.id);
    if(waypoint?.id===p.id){c.strokeStyle='#ffe4ac';c.lineWidth=1.6;c.beginPath();c.arc(x,z,7.2,0,Math.PI*2);c.stroke();}
    if(task){
      c.strokeStyle=task.kind==='active'?'#7af5c9':'#ffc76b';c.lineWidth=1.5;
      c.beginPath();c.moveTo(x,z-6.5);c.lineTo(x+6.5,z);c.lineTo(x,z+6.5);c.lineTo(x-6.5,z);c.closePath();c.stroke();
    }
    icon(c,x,z,'#'+p.color.toString(16),waypoint?.id===p.id?4.5:2.9);
    if(big||(Math.abs(x-w/2)<w*.44&&Math.abs(z-h/2)<h*.44&&(waypoint?.id===p.id||zone?.id===p.id||p.landmark))){
      c.fillStyle=task?'#fff2cf':'#e8e6d2';c.font=big?'10px system-ui':'9px system-ui';
      c.textAlign=x>w*.72?'right':'left';c.fillText(p.short+(task&&big?' !':''),x+(x>w*.72?-8:6),z-4);
    }
  }
  if(zone){
    const vx=sx(zone.x)-w/2,vy=sz(zone.z)-h/2;
    const edge=big?1:Math.min(1,(w/2-13)/Math.max(.01,Math.abs(vx)),(h/2-13)/Math.max(.01,Math.abs(vy)));
    const xx=w/2+vx*edge,yy=h/2+vy*edge;
    icon(c,xx,yy,'#13262e',9);icon(c,xx,yy,active.stage===RidePhase.AWAITING_PICKUP?'#ffd384':'#8de4c7',6.5);
    c.fillStyle='#17262b';c.font='bold 9px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(active.stage===RidePhase.AWAITING_PICKUP?'P':'D',xx,yy+.3);c.textBaseline='alphabetic';
  }
  c.save();c.translate(sx(actor.x),sz(actor.z));c.rotate(actor.yaw);c.fillStyle='#f9f8ef';c.beginPath();c.moveTo(0,-6);c.lineTo(4,4);c.lineTo(0,2);c.lineTo(-4,4);c.closePath();c.fill();c.restore();
}
function element(tag,text,cls){const el=document.createElement(tag);if(text)el.textContent=text;if(cls)el.className=cls;return el;}
const button=(text,fn,cls)=>{const b=element('button',text,cls);b.type='button';b.onclick=fn;return b;};
const miniCleanups=[];
function clearMiniCleanups(){while(miniCleanups.length)try{miniCleanups.pop()();}catch{}}
function sheet(kind,title,sub,text,portraitWho=null){
  if(crash)return null;
  clearMiniCleanups();release();layer=kind;$('sheet').hidden=false;$('sheetTitle').textContent=title;$('sheetOver').textContent=sub;
  $('sheetText').textContent=text??'';$('sheetBody').replaceChildren();
  const badge=$('sheetPortrait');
  if(portraitWho||kind==='talk')renderPortrait(badge,portraitWho||title,title);
  else badge.hidden=true;
  $('closeSheet').focus({preventScroll:true});
  return $('sheetBody');
}
function closeSheet(){clearMiniCleanups();layer='';$('sheet').hidden=true;release();}
$('closeSheet').onclick=closeSheet;
$('mapButton').onclick=showMap;$('ridesButton').onclick=showRides;$('pauseButton').onclick=showPause;$('journalButton').onclick=showJournal;$('phoneButton').onclick=showPhone;
function visiblePlace(p){
 if(p.lugbe)return lakeAllowed&&lugbeOpen(career);
 if(p.asokoro)return lakeAllowed&&asokoroOpen(career);
 if(p.lake)return lakeAllowed&&(career.lakefront.unlocked_districts.includes('jabi-lakefront')||p===waypoint);
 return !p.hidden||p===waypoint||hustles.some(h=>h.site===p.id&&career.survival.discovered.includes(h.id));
}
function showMap(){
  rebuildRoute();const body=sheet('map','City map','CHOOSE A DESTINATION','Set a route and drive it yourself. Slow down at the colored roadside marker and park to meet the person inside.');
  if(!body)return;
  if(tripNow())$('sheetText').textContent='Your active fare is pinned. Complete or cancel it in Rides to set a different destination.';
  const canvas=element('canvas',null,'bigmap');canvas.width=330;canvas.height=285;body.append(canvas);drawMap(canvas,true);
  const reference=element('a','Google Maps reference: Wuse 2','map-ref');
  reference.href=wuseMapReference;reference.target='_blank';reference.rel='noopener noreferrer';body.append(reference);
  const taskSites=!freePlay?availableTaskSites(career):new Map();
  const list=element('div',null,'places');
  const order=tour?[...districts.filter(p=>p.edge),...districts.filter(p=>!p.edge)]:districts;
  for(const p of order.filter(p=>visiblePlace(p)&&(!tripNow()||p.id===tripPlace(tripNow())?.id))){
    const task=taskSites.get(p.id);
    const b=button(p.name+(task?' · !':''),()=>{closeSheet();mark(p.id);notify('Pinned: '+p.name+(task?' ('+task.label+')':''));},waypoint?.id===p.id?'primary':'');
    b.append(element('small',(task?task.label+' · ':'')+p.area+' · '+Math.round(routeBetween(actor,p).distance)+' m'));list.append(b);
  }
  body.append(list);
}
function liveWork(){return cityWork(career);}
function lakeResult(r){
  if(!r)return;
  closeSheet();
  const follow=r.finished?advanceCityStory(career,storyOptions):null;
  if(follow?.target||r.target)mark(follow?.target??r.target);
  parkSave();
  if(r.finished)sfx.playSfx(follow?'phone':'pay');
  else if(r.ok)sfx.playSfx('pickup');
  else if(r.ok===false)sfx.playSfx('fail');
  const summary=r.text.replace(/ New phone message\.$/,'');
  const arc=storyArcSummary(career), emp=empireTier(career);
  const escalate=r.finished&&!storyBusy()&&arc.complete?' · Abuja After-Hours Crown claimed ('+emp.title+')!':
    follow?' · '+arc.actLabel+': '+follow.text:'';
  notify(follow?summary+escalate:r.text+(r.finished&&arc.complete?' — Abuja After-Hours Crown claimed!':''),r.finished?9:5);
}
function storyBusy(){return Boolean(career.lakefront.run||career.asokoro.run||career.lugbe?.run);}
function showLugbePhone(){
 const s=career.lugbe,m=lugbeOffer(career),message=lugbeInbox(career),arc=storyArcSummary(career),emp=empireTier(career);
 const body=sheet('phone',m?.title??'Messages',arc.actLabel,
   message?lugbeContacts[message.sender].name+': '+message.text:'No unread messages.',message?lugbeContacts[message.sender].name:career.character);
 if(!body)return;
 body.append(element('p',emp.title+' · '+s.runs+' corridor runs · '+arc.stakes));
 const list=element('div',null,'actions');body.append(list);
 if(s.run){
   list.append(button('Track current objective',()=>{mark(lugbeTarget(s));closeSheet();},'primary'));
   list.append(button('Put mission on hold',()=>lakeResult(abandonLugbe(career))));
   if(s.run.deadline!=null)body.append(element('p',Math.max(0,Math.ceil(s.run.deadline-elapsed))+'s of active play · Boards '+s.run.condition+'%'));
 }else if(m){
   list.append(button((s.failed?'Retry: ':'Accept: ')+m.title,()=>lakeResult(startLugbe(career,liveWork())),'primary'));
   if(liveWork())body.append(element('p','Finish or cancel your active contract, stock order, ride or job first.'));
   if(m.delivery)body.append(element('p','The clock starts at pickup. Take the Airport Expressway turns smoothly and keep the boards at '+m.delivery.minimum+'% or better.'));
 }else if(s.lastRunDay===career.day)body.append(element('p','Today’s corridor manifest is logged. Check back tomorrow.'));
 list.append(button('Read Asokoro messages',()=>showAsokoroPhone(true)));
 list.append(button('Put phone away',closeSheet));
}
function lugbeMeeting(id,feedback){
 const st=lugbeStep(career.lugbe),active=lakeAllowed&&lugbeTarget(career.lugbe)===id;
 const contact=active?lugbeContacts[st.contact]:Object.values(lugbeContacts).find(c=>c.site===id);
 const body=sheet('talk',contact?.name??places[id].name,places[id].area,feedback||(active?st.line:'The Airport Road stop is quiet right now. Check your phone for updates.'));
 if(!body)return;
 const list=element('div',null,'actions');body.append(list);
 if(active)for(const option of st.choices)list.append(button(option.label,()=>{
   const r=lugbeAt(career,id,option.id,elapsed,actor.vel);
   if(r.stay){lugbeMeeting(id,r.text);return;}
   if(r.ok&&r.target===id){parkSave();lugbeMeeting(id);return;}
   lakeResult(r);
 },'primary'));
 list.append(button('Check phone',showPhone));
 list.append(button('Go back outside',closeSheet));
}
function showAsokoroPhone(archive=false){
 if(archive!==true&&lugbeOpen(career)&&!career.asokoro.run&&!career.lakefront.run){showLugbePhone();return;}
 const s=career.asokoro,m=asokoroOffer(career),message=asokoroInbox(career),arc=storyArcSummary(career),emp=empireTier(career);
 const body=sheet('phone',m?.title??'Messages',arc.actLabel,
    message?asokoroContacts[message.sender].name+': '+message.text:'No unread messages.',message?asokoroContacts[message.sender].name:career.character);
 if(!body)return;
 body.append(element('p',emp.title+' · '+s.runs+' Asokoro retainer runs · '+arc.stakes));
 const list=element('div',null,'actions');body.append(list);
 if(s.run){
   list.append(button('Track current objective',()=>{mark(asokoroTarget(s));closeSheet();},'primary'));
   list.append(button('Put mission on hold',()=>lakeResult(abandonAsokoro(career))));
   if(s.run.deadline!=null)body.append(element('p',Math.max(0,Math.ceil(s.run.deadline-elapsed))+'s of active play · Folder '+s.run.condition+'%'));
 }else if(m){
   list.append(button((s.failed?'Retry: ':'Accept: ')+m.title,()=>lakeResult(startAsokoro(career,liveWork())),'primary'));
   if(liveWork())body.append(element('p','Finish or cancel your active contract, stock order, ride or job first.'));
   if(m.delivery)body.append(element('p','The clock starts at pickup. Take the bends gently and arrive with the folder at '+m.delivery.minimum+'% or better.'));
 }else if(s.lastRunDay===career.day)body.append(element('p','Today’s bag was signed for. Check back tomorrow.'));
 if(lugbeOpen(career))list.append(button('Back to Airport Road messages',showLugbePhone));
 list.append(button('Read Zainab and Ada’s messages',()=>showPhone(true)));
 list.append(button('Put phone away',closeSheet));
}
function asokoroMeeting(id,feedback){
 const st=asokoroStep(career.asokoro),active=lakeAllowed&&asokoroTarget(career.asokoro)===id;
 const contact=active?asokoroContacts[st.contact]:Object.values(asokoroContacts).find(c=>c.site===id);
 const body=sheet('talk',contact?.name??places[id].name,places[id].area,feedback||(active?st.line:'The desk is open, but nobody is expecting you. Check your phone.'));
 if(!body)return;
 const list=element('div',null,'actions');body.append(list);
 if(active)for(const option of st.choices)list.append(button(option.label,()=>{
   const r=asokoroAt(career,id,option.id,elapsed,actor.vel);
   if(r.stay){asokoroMeeting(id,r.text);return;}
   if(r.ok&&r.target===id){parkSave();asokoroMeeting(id);return;}
   lakeResult(r);
 },'primary'));
 list.append(button('Check phone',showPhone));
 list.append(button('Go back outside',closeSheet));
}
function showPhone(archive=false){
  if(!lakeAllowed)return;
  if(archive!==true&&lugbeOpen(career)&&!career.lakefront.run&&!career.asokoro.run){showLugbePhone();return;}
  if(archive!==true&&asokoroOpen(career)&&!career.lakefront.run){showAsokoroPhone(true);return;}
  const s=career.lakefront,m=lakeMission(s.run?.id??s.next),msg=lakeInbox(s),arc=storyArcSummary(career),emp=empireTier(career);
  const body=sheet('phone',m?.title??'Messages',arc.actLabel,
    msg?contacts[msg.sender].name+': '+msg.text:'No new messages.',msg?contacts[msg.sender].name:career.character);
  if(!body)return;
  const stats=element('p',emp.title+' · Heat '+Math.round(s.heat_level)+'/100 · Respect '+s.respect+' · '+arc.stakes);
  body.append(stats);
  const list=element('div',null,'actions');
  if(s.run){
    list.append(button('Track current objective',()=>{mark(lakeTarget(s));closeSheet();},'primary'));
    list.append(button('Put mission on hold',()=>lakeResult(abandonLake(career))));
    if(s.run.deadline!=null)body.append(element('p','Crew closes in '+Math.max(0,Math.ceil(s.run.deadline-elapsed))+'s of active play.'));
  }else if(m){
    const label=s.failed?'Retry: '+m.title:'Accept: '+m.title;
    list.append(button(label,()=>{
      const r=startLake(career,liveWork());
      lakeResult(r);
    },'primary'));
    if(liveWork())body.append(element('p','Finish or cancel your active contract, stock order, ride or job first.'));
  }
  if(asokoroOpen(career))list.append(button('Back to current messages',showAsokoroPhone));
  list.append(button('Put phone away',closeSheet));body.append(list);
}
function lakeMeeting(id){
  const s=career.lakefront,st=lakeStep(s),p=places[id],active=lakeAllowed&&lakeTarget(s)===id;
  const contact=active?contacts[st.contact]:Object.values(contacts).find(c=>c.site===id);
  const body=sheet('talk',contact?.name??p.name,p.area,active?st.line:
    !lakeAllowed?'The office is closed right now.':
    id==='lakegate'&&s.heat_level>=25?'The gate crew recognises your plate. No deliveries are listed here for you.':
    s.ending&&id==='lakeboard'?lakeInbox(s).text:'Nothing to sign for here. Check the phone for a fresh message.');
  if(!body)return;
  const list=element('div',null,'actions');
  if(active)for(const opt of st.choices)list.append(button(opt.label,()=>lakeResult(lakeAt(career,id,opt.id,elapsed,actor.vel)),'primary'));
  if(lakeAllowed)list.append(button('Check phone',showPhone));
  list.append(button('Go back outside',closeSheet));body.append(list);
}
function showPortfolio(feedback=''){
  const p=dailyPassiveSummary(career),cap=maxCreditLimit(career),jobRole=careerTitle(career.office,career.rank);
  const body=sheet('portfolio','Bank & Assets','ABUJA FINANCE & REAL ESTATE',feedback||(jobRole?'Career track: '+jobRole+' (Shift #'+(career.rank||0)+') · Savings earn 5%/day cleanly overnight.':'Build savings at 5%/day, draw working capital, or acquire rent-free Abuja property.'));
  if(!body)return;
  const grid=element('div',null,'offer-grid');
  const cell=(lbl,val)=>{const d=element('div');d.append(element('small',lbl),element('strong',val));return d;};
  grid.append(
    cell('WALLET / VAULT',ngn(career.cash)+' / '+ngn(career.bank??0)),
    cell('NET WORTH',ngn(netWorth(career))),
    cell('DEBT / CREDIT CAP',ngn(career.debt)+' / '+ngn(cap)),
    cell('DAILY YIELD (NET)',(p.net>=0?'+':'')+ngn(p.net)+'/day')
  );
  body.append(grid);
  const runFin=(act)=>{
    const res=financeAction(career,act);
    if(res.id==='property'){sfx.playSfx('pay');if(res.target)mark(res.target);}
    else if(res.id==='bank'||res.id==='loan'||res.id==='repaid')sfx.playSfx('pickup');
    else sfx.playSfx('fail');
    parkSave();
    showPortfolio(res.text);
  };
  body.append(element('p','Abuja MFB Savings Vault & Working Credit'));
  const finBtns=element('div',null,'actions cols');
  finBtns.append(
    button('Deposit ₦5,000',()=>runFin('bank_dep:5000')),
    button('Deposit ₦20,000',()=>runFin('bank_dep:20000')),
    button('Withdraw ₦5,000',()=>runFin('bank_wd:5000')),
    button('Withdraw All Vault',()=>runFin('bank_wd:-1')),
    button('Borrow ₦10,000 Credit',()=>runFin('loan_take:10000')),
    button(career.debt>0?'Repay Debt · '+ngn(career.debt):'Borrow ₦25,000 Credit',()=>runFin(career.debt>0?'loan_repay':'loan_take:25000'))
  );
  body.append(finBtns,element('p','Abuja Property Deeds'));
  const propList=element('div',null,'actions');
  for(const prop of ABUJA_PROPERTIES){
    const owned=(career.properties??[]).includes(prop.id);
    if(owned){
      const b=button('✓ Owned · '+prop.name,()=>notify(prop.name+' generates '+ngn(prop.dailyYield)+'/day.'),'primary');
      b.append(element('small',prop.area+' · +'+ngn(prop.dailyYield)+'/day'));
      propList.append(b);
    }else{
      const b=button('Acquire '+prop.name+' · '+ngn(prop.price),()=>runFin('buyprop:'+prop.id));
      b.append(element('small',prop.perk+' · +'+ngn(prop.dailyYield)+'/day'));
      propList.append(b);
    }
  }
  propList.append(button('Back to Journal',showJournal));
  body.append(propList);
}
function showJournal(){
  const arc=storyArcSummary(career),emp=empireTier(career),jobRole=careerTitle(career.office,career.rank);
  const body=sheet('journal',standing(career),firstWeek?'PROLOGUE · YOUR FIRST WEEK':arc.actLabel,emp.summary);
  if(!body)return;
  if(lakeAllowed&&!firstWeek){
    const banner=element('p',arc.title+' — '+arc.stakes+(emp.nextTitle?' Next rank: '+emp.nextTitle+'.':' Peak rank reached.'));
    body.append(banner);
    const acts=element('div',null,'actions cols');
    if(arc.target&&places[arc.target])acts.append(button('Pin Story Lead: '+places[arc.target].short,()=>{mark(arc.target);closeSheet();notify('Story route pinned: '+places[arc.target].name);},'primary'));
    acts.append(button('Bank & Property Portfolio',()=>showPortfolio()));
    body.append(acts);
  }else if(!freePlay){
    const acts=element('div',null,'actions');
    acts.append(button('Bank & Property Portfolio',()=>showPortfolio()));
    body.append(acts);
  }
  const list=element('ul',null,'journal');
  if(career.survival.discovered.length<10)body.append(element('p','Park and step out at plazas, repair bays, clinics, and gates across Abuja—new backchannel work unlocks where you show your face.'));
  for(const entry of [
    ngn(career.cash)+' cash · '+ngn(career.bank??0)+' vault · '+ngn(netWorth(career))+' net worth · Day '+career.day+' · '+career.energy+'% energy',
    (ownsResidentialProperty(career)?'Housing: Rent-free title owned':'Rent due on day '+career.rentDue)+(career.debt?' · Credit debt '+ngn(career.debt):''),
    ...(jobRole?['Career post: '+jobRole+' ('+career.rank+' shifts)']:[]),
    ...((career.properties?.length??0)?['Owned deeds: '+career.properties.map(id=>ABUJA_PROPERTIES.find(p=>p.id===id)?.name??id).join(', ')]:[]),
    'Street smarts '+career.street+' · Connections '+career.connections,
    'Vehicle: '+({pool:'Shared runabout',seyi:'Seyi’s car',taxi:'Abuja taxi',owned:'Personal sedan',prado:'Uncle Benson’s Prado',bike:'Okada'})[career.survival.carMode]+' · Upgrades: '+(Object.entries(career.upgrades??{}).filter(([,v])=>v).map(([k])=>({suspension:'Suspension',ecotune:'Eco-Tune',scanner:'Route Booster',owncar:'Own Sedan'})[k]).join(', ')||'None yet'),
    (career.cv?'CV ready':'CV not printed')+(career.prep?' · Practised '+career.prep:''),
    ...Object.entries(career.applications).map(([k,v])=>(k==='civil'?'Secretariat':'Unity House')+': '+v.status+(v.status==='waiting'?' · Interview day '+v.ready:'')),
    'Clean deliveries '+career.gigs+' · Late/damaged/cancelled '+career.late,
    'Market experience '+career.trade+(career.stall?' · '+career.stalls+' stall'+(career.stalls===1?'':'s'):''),
    career.survival.discovered.length+'/'+hustles.length+' building leads found · '+career.survival.total+' jobs completed',
    ...career.survival.discovered.map(id=>{const h=jobById(id),p=career.survival.progress[id];return h.title+' · '+jobLevel(p)+(p?' · '+p.wins+'/'+p.tries+' jobs · best '+p.best+'/'+h.steps.length+' · '+ngn(p.earned):'');}),
    'Ride-hailing: '+career.survival.ride.completed+' rides · '+career.survival.ride.failed+' cancelled/failed'+(career.survival.ride.completed?' · '+(career.survival.ride.stars/career.survival.ride.completed).toFixed(1)+'/5 average · '+ngn(career.survival.ride.earnings):''),
    ...(lakeAllowed?['Lakefront: '+career.lakefront.done.length+'/3 stories · respect '+career.lakefront.respect+' · attention '+Math.round(career.lakefront.heat_level),
      ...(asokoroOpen(career)?['Asokoro: '+career.asokoro.done.length+'/'+asokoroArc.length+' stories · '+career.asokoro.runs+' file runs']:[]),
      ...(lugbeOpen(career)?['Airport Rd / Lugbe: '+career.lugbe.done.length+'/'+lugbeArc.length+' stories · '+career.lugbe.runs+' corridor runs']:[]),
      'Relationships: '+Object.entries(career.lakefront.faction_standing).map(([k,v])=>k+' '+v).join(' · ')]:[]),
    ...career.notes,...career.history,
  ])list.append(element('li',entry));
  body.append(list);
}
function showRideOffer(){
  if(crash||layer||mode!=='drive'||tripNow()||storyBusy())return false;
  const opts={minute:career.minute,allDistricts:taxi};
  const offers=quoteRideOffers(career,actor,3,opts);if(!offers.length)return false;
  let chosen=0;
  const body=sheet('offer',offers[0].name,isAfterHoursMinute(career.minute)?'AFTER HOURS DISPATCH (+20% SURGE)':'INCOMING RIDE REQUESTS','Choose a pickup request to accept, or pass for the next queue.',offers[0].name);
  if(!body)return false;
  sfx.playSfx('phone');
  const tabs=element('div',null,'offer-tabs');
  const grid=element('div',null,'offer-grid');
  const list=element('div',null,'actions');
  const cell=(lbl,val)=>{const d=element('div');d.append(element('small',lbl),element('strong',val));return d;};
  let acceptBtn=null;
  function renderSelected(){
    const o=offers[chosen];
    $('sheetTitle').textContent=o.name;
    $('sheetText').textContent=o.trait+(o.surge>1?' · After-Hours Surge active':'');
    renderPortrait($('sheetPortrait'),o.name,o.name);
    for(const [i,b] of Array.from(tabs.children).entries())b.classList.toggle('is-active',i===chosen);
    grid.replaceChildren(
      cell('PICKUP',o.from.short+' · '+Math.round(o.approach)+' m'),
      cell('DESTINATION',o.to.name),
      cell('FARE',ngn(o.fare)+' · '+o.tier),
      cell('EST. TIME / DIST','~'+o.etaSec+'s · '+(o.meters/1000).toFixed(2)+' km')
    );
    if(acceptBtn)acceptBtn.textContent='Accept ride · '+ngn(o.fare);
  }
  offers.forEach((o,i)=>{
    const tab=button('',()=>{chosen=i;sfx.playSfx('ui');renderSelected();},'offer-tab'+(i===0?' is-active':''));
    tab.append(element('strong',o.name),element('small',o.to.short+' · '+ngn(o.fare)));
    tabs.append(tab);
  });
  acceptBtn=button('Accept ride · '+ngn(offers[0].fare),()=>{
    const o=offers[chosen];
    handleSurvival(receiveRide(career,actor,elapsed,{...opts,offset:chosen,slot:o.slot}));
  },'primary');
  list.append(acceptBtn,button('Pass for next batch',()=>{skipRideOffer(career);nextDispatch=elapsed+10;closeSheet();notify('Passed. Watching the Abuja queue for new requests.');}));
  body.append(tabs,grid,list);
  renderSelected();
  acceptBtn.focus({preventScroll:true});
  return true;
}
function showTripReceipt(rep){
  if(!rep||crash)return;
  const body=sheet('receipt',rep.name+' · '+ngn(rep.pay),'TRIP COMPLETE',rep.stars+'/5 rating · Smooth driving keeps Abuja fares and streaks rising.',rep.name);
  if(!body)return;
  const stars=element('div','★'.repeat(rep.stars)+'☆'.repeat(5-rep.stars),'receipt-stars');
  const grid=element('div',null,'offer-grid');
  const cell=(lbl,val)=>{const d=element('div');d.append(element('small',lbl),element('strong',val));return d;};
  grid.append(
    cell('BASE + TIER',ngn(rep.baseFare)+' · '+rep.tier),
    cell('TIPS & STREAK',(rep.tip?ngn(rep.tip):'₦0')+(rep.streak>=2?' (Streak ×'+rep.streak+')':'')),
    cell('DISTANCE / COMFORT',(rep.meters/1000).toFixed(2)+' km · '+rep.comfort+'%'),
    cell('IMPACTS / BOOSTER',rep.impacts+' hits'+(rep.booster?' · +'+ngn(rep.booster):''))
  );
  const list=element('div',null,'actions');
  const nextBtn=button('View next passenger request',()=>{closeSheet();showRideOffer();},'primary');
  list.append(nextBtn,button('Keep driving Abuja',closeSheet));
  body.append(stars,grid,list);
  nextBtn.focus({preventScroll:true});
}
function showRides(){
  if(crash)return;
  const r=career.survival.ride,trip=r.trip,report=r.report;
  const body=sheet('rides','Ride-hailing',taxi?'QUICK MISSION':career.survival.carMode==='taxi'?'ABUJA CITY TAXI':career.survival.carMode==='owned'?'PERSONAL SEDAN':'SEYI’S CAR',r.totaled?(taxi?'The taxi is off the road. Start a fresh shift from Pause.':'The borrowed car is off the road. Try another hustle around town or visit Ifeanyi’s Repairs.'):
    trip?'Active ride for '+trip.name+'. Clock pauses while checking Rides.':'Accept a dispatch, pick up inside the illuminated amber circle, and drive smoothly.',trip?.name??career.character);
  if(!body)return;
  if(trip){const q=quoteFare(trip.meters,trip.to,{minute:career.minute});body.append(element('p',places[trip.from].short+' → '+places[trip.to].short+' · '+ngn(trip.fare??q.fare)+' quoted · '+(trip.tier??q.tier)));}
  if(report)body.append(element('p','Last ride: '+report.name+' · '+report.stars+'/5 · '+(report.meters/1000).toFixed(2)+' km · '+ngn(report.pay)+' paid · '+report.impacts+' impacts.'));
  body.append(element('p','Car '+r.health+'% · '+r.completed+' done · '+r.failed+' failed'+(r.streak?' · Streak ×'+r.streak:'')+(r.completed?' · '+(r.stars/r.completed).toFixed(1)+'/5 avg':'')));
  const list=element('div',null,'actions');
  if(trip)list.append(button('Cancel active ride',()=>handleSurvival(failRide(career,'You cancelled the ride.'))));
  else if(r.enabled&&!r.totaled&&mode==='drive'&&!storyBusy())list.append(button('View next passenger requests',()=>{closeSheet();showRideOffer();},'primary'));
  else if(r.enabled&&!r.totaled)body.append(element('p',storyBusy()?'Finish the story mission before accepting a ride.':'Get back into the car to accept a request.'));
  if(!trip&&career.fuel<50)list.append(button('Mark Utako Fuel Stop',()=>{mark('fuel');closeSheet();notify('Fuel stop pinned.');}));
  if(!trip&&r.health<85)list.append(button('Mark Ifeanyi’s Repairs',()=>{mark('repair');closeSheet();notify('Repair garage pinned.');}));
  list.append(button('Put phone away',closeSheet));body.append(list);
}
function handleSurvival(result){
  if(result.target)mark(result.target);
  if(['ridepaid','ridefailed','ridewreck'].includes(result.id)){waypoint=null;rebuildRoute();nextDispatch=elapsed+(result.id==='ridepaid'?10:12);}
  if(['ridepaid','jobwin'].includes(result.id))sfx.playSfx('pay');
  else if(['rideaccept','rideboard','jobstart','jobstep'].includes(result.id))sfx.playSfx('pickup');
  else if(['ridefailed','ridewreck','jobfail'].includes(result.id))sfx.playSfx('fail');
  stopHold=0;
  closeSheet();parkSave();notify(result.text,result.id==='rideaccept'?10:result.id==='ridepaid'?8:5);
  if(result.id==='ridewreck')showRides();
  else if(result.id==='ridepaid'&&result.report&&mode==='drive')showTripReceipt(result.report);
}
function showPause(){
  const body=sheet('pause','Paused','AFTER SERVICE','Your current drive, mission timers, and story progress are paused.');
  if(!body)return;
  const list=element('div',null,'actions');list.append(button('Resume driving',closeSheet,'primary'));
  list.append(button('Camera view: '+CAMERA_LABELS[camMode]+' (C)',()=>{cycleCamera();showPause();}));
  list.append(button(hideTouch?'Touch controls: Hidden (Show)':'Touch controls: Shown (Hide)',()=>{toggleTouchUi();showPause();}));
  if(capable)list.append(button(allowTilt?'Tilt steering: On (Turn off)':'Tilt steering: Off (Turn on)',async()=>{await toggleTilt();showPause();}));
  list.append(button('Open Journal',showJournal));
  if(!freePlay)list.append(button('Bank & Property Portfolio',()=>showPortfolio()));
  if(!firstWeek||career.survival.housed)list.append(button('Return to road',()=>{const hadTask=Boolean(courtyardTask);courtyardTask=null;actor.x=actor.parkX;actor.z=actor.parkZ;actor.yaw=actor.parkYaw;actor.vel=0;mode='drive';walkSite=null;closeSheet();viewReady=false;notify(hadTask?'Returned to car · Courtyard task cancelled.':'Returned to the last parked position.');}));
  if(taxi)list.append(button('Restart taxi shift',()=>{try{saveStore.removeItem(cityKey);}catch{}window.removeEventListener('pagehide',parkSave);skipCitySave=true;location.reload();}));
  if(career.survival.job)list.append(button('Cancel current building job',()=>handleSurvival(jobAction(career,null,'dropjob',elapsed))));
  if(firstWeek&&postingReady(career))list.append(button('Pin your NYSC posting',()=>{mark('office');closeSheet();notify('Report to reception at Unity House.');}));
  if(career.fuel<20)list.append(button('Roadside fuel · ₦1,250',()=>{
    if(career.cash>=1250)career.cash-=1250;else{career.debt+=1250-career.cash;career.cash=0;}
    career.fuel=Math.min(100,career.fuel+20);parkSave();closeSheet();notify('Emergency fuel added. Any unpaid charge comes out of future earnings.');
  }));
  if(!freePlay){
    list.append(button('Export career save (.json)',()=>{parkSave();downloadCareerBackup();notify('Save exported.');}));
    list.append(button('Import career save (.json)',()=>pickCareerBackup(res=>{if(!res.ok)notify(res.error,5);else location.reload();})));
  }
  const link=element('a','Back to main menu');link.href='./';list.append(link);body.append(list);
}
const miniDone=new Set();
let courtyardTask=null;
function signCoords(p){
  const d=doorFor(p);
  if(p.edge)return {x:d.x-p.edge.dx*2.2,z:d.z-p.edge.dz*2.2};
  const h=p.axis==='h',nx=h?0:p.side,nz=h?p.side:0;
  return {x:d.x-(h?2.4:nx*2.2),z:d.z-(h?nz*2.2:2.4)};
}
function courtyardItemsFor(p,count){
  const d=doorFor(p);
  const tx=p.edge?p.edge.dx:(p.axis==='h'?1:0),tz=p.edge?p.edge.dz:(p.axis==='h'?0:1);
  const nx=p.edge?p.nx:(p.axis==='h'?0:p.side),nz=p.edge?p.nz:(p.axis==='h'?p.side:0);
  const offsets=[[-6.2,-1.9],[6.2,-1.9],[-3.8,.8],[4.2,.8],[-9.5,-.6],[9.5,-.6]].slice(0,count);
  return offsets.map(([along,inward])=>({x:d.x+tx*along+nx*inward,z:d.z+tz*along+nz*inward,done:false}));
}
function startCourtyardRun(siteId,actionId,title,count=4){
  const p=places[siteId],d=doorFor(p);
  courtyardTask={siteId,actionId,title,items:courtyardItemsFor(p,count),carried:0,drop:{x:d.x,z:d.z,active:false}};
  closeSheet();sfx.playSfx('pickup');
  notify(title+': walk to all '+count+' glowing crates, then return to the green bay.',7);
}
function finishDeskAction(id,actionId){
  const result=careerAction(career,id,actionId,elapsed);
  if(result.target)mark(result.target);
  parkSave();
  if(result.id==='housed'){
    mark('office');
    if(id==='mpape'){meeting(id,result.text+' Your NYSC posting is pinned at Unity House.');return;}
    closeSheet();notify(result.text+' Next: report to Unity House for your posting.',8);return;
  }
  if(result.id==='jobstep'&&result.target===id){sfx.playSfx('ui');meeting(id,result.text);return;}
  if(result.id==='jobstart'&&result.target===id){sfx.playSfx('pickup');meeting(id,result.text);return;}
  if(['jobwin','delivered','sale','trade','shift','loading_shift','property'].includes(result.id))sfx.playSfx('pay');
  else if(['housed','accepted','loaded','hired','stock','jobstart','jobstep','repaired','upgraded','owned','clinic_checkup'].includes(result.id))sfx.playSfx('pickup');
  else if(['jobfail','rideno'].includes(result.id))sfx.playSfx('fail');
  else sfx.playSfx('ui');
  if(['rideenable','housed','rideno','jobstart','jobstep','jobwin','jobfail','apply','accepted','loaded','delivered','stock','hired','shift','sleep','prep','marker','repaired','upgraded','owned','clinic_checkup','property'].includes(result.id)){closeSheet();notify(result.text,5);}
  else meeting(id,result.text);
}
function meeting(id,feedback=''){
  if(freePlay&&!['fuel'].includes(id)){const place=places[id],body=sheet('talk',place.name,place.area,'Career jobs and conversations are available in Story Mode.');if(body)body.append(button('Back to the street',closeSheet));return;}
  if(places[id].lugbe){lugbeMeeting(id);return;}
  if(places[id].asokoro){asokoroMeeting(id);return;}
  if(places[id].lake){lakeMeeting(id);return;}
  const newLeads=discoverJobs(career,id);if(newLeads.length)parkSave();
  const p=places[id],desk=districtDesk(career,id),body=sheet('talk',desk.speaker,p.area,feedback||desk.text);
  if(!body)return;
  const activeJob=career.survival.job,activeStep=activeJob?jobById(activeJob.id)?.steps[activeJob.step]:null;
  const miniKey=activeJob?career.day+':'+activeJob.id+':'+activeJob.step:null;
  const spec=activeJob&&activeStep?.at===id?miniGameSpec(activeJob.id,activeJob.step,career.seed+career.day):null;
  const needsMini=Boolean(spec&&miniKey&&!miniDone.has(miniKey));
  const list=element('div',null,'actions');
  const jobButtons=[];
  if(spec&&miniKey&&!miniDone.has(miniKey)){
    renderMiniGame(body,spec,{sfx,onCleanup:fn=>miniCleanups.push(fn),onSolve(){
      miniDone.add(miniKey);
      careerAction(career,id,'jobbonus',elapsed);
      parkSave();
      for(const btn of jobButtons)btn.disabled=false;
      notify('Hands-on check verified (+₦450). Choose your answer below.',4);
    }});
  }
  if(firstWeek&&id==='office'&&postingReady(career))list.append(button('Report to reception for your posting',continueNYSC,'primary'));
  for(const c of desk.options){
    if(storyBusy()&&/^(startjob:|gig:|stock$)/.test(c.id))continue;
    const b=button(c.label,()=>{
      if(c.id==='loading_shift'){startCourtyardRun(id,'loading_shift','Unload Banex Cartons',4);return;}
      if(c.id==='jobcollect'){startCourtyardRun(id,'jobcollect',activeJob?.id==='cleanup'?'Gather Cleanup Bags':'Gather & Load Crates',3);return;}
      const actSpec=activityMiniGameSpec(id,c.id,career.seed+career.day);
      if(actSpec){
        const blocked=preflightAction(career,id,c.id);
        if(blocked){
          sfx.playSfx('fail');
          if(blocked.target)mark(blocked.target);
          meeting(id,blocked.text);
          return;
        }
        clearMiniCleanups();
        body.replaceChildren();
        $('sheetText').textContent='Complete this hands-on activity to finish.';
        renderMiniGame(body,actSpec,{sfx,onCleanup:fn=>miniCleanups.push(fn),onSolve:()=>finishDeskAction(id,c.id)});
        const cancel=element('div',null,'actions');
        cancel.append(button('Back',()=>{clearMiniCleanups();meeting(id);}));
        body.append(cancel);
        return;
      }
      finishDeskAction(id,c.id);
    });
    if(needsMini&&(c.id.startsWith('jobanswer:')||c.id==='jobcollect')){
      b.disabled=true;
      jobButtons.push(b);
    }
    if(c.detail)b.append(element('small',c.detail));list.append(b);
  }
  list.append(button('Go back outside',closeSheet));body.append(list);
}
function doorDistance(p){
  const d=doorFor(p),sg=signCoords(p);
  return Math.min(Math.hypot(actor.x-d.x,actor.z-d.z),Math.hypot(actor.x-sg.x,actor.z-sg.z));
}
function nearTaxi(){
 if((mode==='drive'&&Math.abs(actor.vel)>2)||crash||firstWeek&&!career.survival.housed)return null;
 return eligibleStreetTaxi(actor,world.traffic);
}
function hijackTaxi(){
 const cab=nearTaxi();if(!cab)return;
 const prior=Boolean(liveWork()||storyBusy());
 abandonLake(career);abandonAsokoro(career);abandonLugbe(career);
 cab.taken=true;mode='drive';walkSite=null;
 Object.assign(actor,{x:cab.x,z:cab.z,yaw:-cab.heading,vel:0,parkX:cab.x,parkZ:cab.z,parkYaw:-cab.heading});
 career.fuel=Math.max(career.fuel,37);viewReady=false;release();
 const result=takeStreetTaxi(career,actor,elapsed);
 handleSurvival({...result,text:(prior?'Previous mission cancelled. ':'Taxi taken. ')+result.text});
}
function beginCrash(result){
 abandonLake(career);abandonAsokoro(career);abandonLugbe(career);
 crash={age:0,hospital:result.id==='hospitalized',exploded:result.exploded,text:result.text};
 actor.vel=0;waypoint=null;stopHold=0;rebuildRoute();release();parkSave();sfx.playSfx('crash');notify(crash.exploded?'Vehicle destroyed!': 'Driver down!',5);
}
function advanceCrash(dt){
 crash.age+=dt;
 if(crash.age<1.3)return;
 const event=crash,to=safeSpawn(event.hospital);crash=null;stopHold=0;nextDispatch=elapsed+10;
 Object.assign(actor,{...to,vel:0,parkX:to.x,parkZ:to.z,parkYaw:to.yaw});
 mode='drive';walkSite=null;viewReady=false;hitCooldown=1.2;notify(event.text,8);parkSave();
}
function helpAction(){
  const taskSites=!freePlay?availableTaskSites(career):null;
  if(mode==='drive'){
    const trip=tripNow(),zone=taxiZone();
    if(nearTaxi())return {id:'takeTaxi',label:'Take taxi',ok:true};
    if(trip&&zone){
      const inZone=Math.hypot(actor.x-zone.x,actor.z-zone.z)<=zone.radius&&Math.abs(actor.vel)<=STOP_SPEED;
      return {id:'ride',label:stopHold>0?(trip.stage===RidePhase.AWAITING_PICKUP?'Boarding '+trip.name+'…':'Dropping off…'):inZone?(trip.stage===RidePhase.AWAITING_PICKUP?'Board '+trip.name:'Drop off now'):'Drive to curb',ok:inZone,p:zone};
    }
    const found=atStop(actor.x,actor.z),p=found&&(!(found.lake||found.asokoro||found.lugbe)||visiblePlace(found))?found:null;
    const task=p&&taskSites?.get(p.id);
    return {id:'park',label:p?(task?'Park · '+task.label:'Park at '+p.short):'Park near a destination',ok:Boolean(p&&Math.abs(actor.vel)<2.45),p};
  }
  if(nearTaxi())return {id:'takeTaxi',label:'Take taxi',ok:true};
  if(walkSite&&!courtyardTask&&doorDistance(walkSite)<3.4){
    const task=taskSites?.get(walkSite.id);
    return {id:'talk',label:task?'Start · '+task.label:'Talk at '+walkSite.short,ok:true,p:walkSite};
  }
  const d=Math.hypot(actor.x-actor.parkX,actor.z-actor.parkZ);
  if(firstWeek&&!career.survival.housed)return {id:'housing',label:'Find the marked room',ok:false};
  return {id:'car',label:d<=3.3?'Enter car':courtyardTask?'Pick up crates & return to bay':'Walk to the task sign or your car',ok:d<=3.3};
}
function interact(){
  if(!enabled())return;const a=helpAction();if(!a.ok)return;
  if(a.id==='takeTaxi'){hijackTaxi();return;}
  if(a.id==='ride'){const cur=tripNow();if(cur)handleSurvival(rideAt(career,a.p.id,elapsed,true));return;}
  if(a.id==='park'){
    actor.parkX=actor.x;actor.parkZ=actor.z;actor.parkYaw=actor.yaw;actor.vel=0;walkSite=a.p;mode='walk';viewReady=false;
    const task= !freePlay?siteActivity(career,a.p.id):null;
    sfx.playSfx('park');notify(task?'Parked at '+a.p.name+'. Walk to the ! TASK sign to start: '+task.label+'.':'Parked at '+a.p.name+'. Walk to the lit entrance.');parkSave();rebuildRoute();return;
  }
  if(a.id==='talk'){sfx.playSfx('ui');meeting(a.p.id);return;}
  const hadCourtyard=Boolean(courtyardTask);
  courtyardTask=null;actor.x=actor.parkX;actor.z=actor.parkZ;actor.yaw=actor.parkYaw;actor.vel=0;mode='drive';walkSite=null;viewReady=false;release();sfx.playSfx('park');rebuildRoute();
  if(hadCourtyard)notify('Returned to car · Courtyard task cancelled.',4);
}
$('action').onclick=interact;
const at=new T.Vector3(),aim=new T.Vector3(),tempA=new T.Vector3(),tempB=new T.Vector3();
let camYaw=actor.yaw;
function view(dt){
  if(!viewReady)camYaw=actor.yaw;
  const driving=mode==='drive',v=driving?actor.vel:0,ang=Math.atan2(Math.sin(actor.yaw-camYaw),Math.cos(actor.yaw-camYaw));
  if(driving)camYaw+=ang*(1-Math.exp(-(camMode==='cockpit'||camMode==='bonnet'?18:camMode==='chase'?8.5:5.5)*dt));
  const yaw=driving?camYaw:actor.parkYaw,sin=Math.sin(yaw),cos=Math.cos(yaw),rig=driving?cityDriveRig(v,ht,camMode):walkingRig(camera.aspect);
  const pitchLift=driving&&(camMode==='bonnet'||camMode==='cockpit')?(actor.pitch??0)*2.2:0;
  const h=driving?rig.height+(actor.bounce??0)*(camMode==='chase'?.5:1):rig.height+.22, d=driving?rig.distance:rig.distance+.26,s=rig.shoulder??0;
  const joltX=shake>0?Math.sin(elapsed*43)*shake*.21:0, joltY=shake>0?Math.cos(elapsed*57)*shake*.12:0;
  tempA.set(actor.x-sin*d+cos*s+joltX,h+joltY,actor.z+cos*d+sin*s);
  tempB.set(actor.x+sin*rig.lead+cos*s*(camMode==='cockpit'?1:.86),rig.aimHeight+pitchLift,actor.z-cos*rig.lead+sin*s*(camMode==='cockpit'?1:.86));
  if(!viewReady||(driving&&(camMode==='cockpit'||camMode==='bonnet'))){at.copy(tempA);aim.copy(tempB);viewReady=true;}
  else{at.lerp(tempA,1-Math.exp(-15*dt));aim.lerp(tempB,1-Math.exp(-14*dt));}
  camera.position.copy(at);camera.fov=lens(camera.aspect,driving?'drive':'walk',v)+(driving?(rig.fovOffset??0):0);camera.updateProjectionMatrix();camera.lookAt(aim);
}
const mctx=$('minimap');
let paxAvatarName='';
function hud(){
  const driving=mode==='drive', v=helpAction();
  const inbox=career.lakefront;
  $('phoneButton').hidden=!lakeAllowed;$('phoneButton').classList.toggle('is-new',lakeAllowed&&Boolean(!storyBusy()&&(inbox.next||asokoroOffer(career)||lugbeOffer(career))));
  $('ridesButton').hidden=!(career.survival.ride.enabled||career.survival.ride.totaled);
  $('action').textContent=v.label;$('action').disabled=!v.ok||!enabled();
  $('action').hidden=driving&&!v.ok&&(!v.p||v.id==='ride');
  $('camButton').hidden=!driving;
  $('pedals').hidden=!driving;$('speed').hidden=!driving;$('stickName').textContent=driving?'STEER':'WALK';
  $('speedNum').textContent=Math.round(Math.abs(actor.vel)*3.6);
  $('gear').textContent=actor.vel<-.25?'R':Math.abs(actor.vel)<.25?'P':'D';
  const fuelPct=Math.max(0,Math.min(100,Math.round(career.fuel)));
  $('fuelBar').style.width=fuelPct+'%';
  $('fuelBar').parentElement.classList.toggle('is-low',fuelPct<20);
  $('fuelPct').textContent=fuelPct+'%';
  const moment=Math.floor(career.minute),hour=Math.floor(moment/60)%24,min=moment%60;
  const dayPhase=tour?'Wuse 2':({dawn:'Dawn',day:'Day',dusk:'Dusk',night:'After Hours'})[skyState(career.minute).phase];
  $('day').textContent='Day '+career.day+' · '+String(hour).padStart(2,'0')+':'+String(min).padStart(2,'0')+' · '+dayPhase;
  $('cash').textContent=ngn(career.cash);$('energy').textContent=career.energy+'% energy · '+Math.round(career.fuel)+'% fuel';
  $('energy').classList.toggle('is-warn',career.energy<22||career.fuel<20);
  let title=waypoint?.name??'Explore Abuja',line='Use the map to pin a destination.';
  if(driving&&v.p&&!tripNow())line=v.ok?'At '+v.p.short+': park or keep driving.':'Brake before stopping at '+v.p.short+'.';
  else if(driving&&waypoint&&route){
    const index=route.points.findIndex(p=>Math.hypot(actor.x-p.x,actor.z-p.z)>20);
    const aim=route.points[index]??waypoint, follow=route.points[index+1];
    const dx=aim.x-actor.x,dz=aim.z-actor.z;
    const direction=Math.abs(dx)>Math.abs(dz)?(dx>0?'east':'west'):(dz>0?'south':'north');
    let turn='';
    if(follow&&Math.hypot(dx,dz)<105){
      const cross=dx*(follow.z-aim.z)-dz*(follow.x-aim.x);
      if(Math.abs(cross)>900)turn=' · '+(cross>0?'right':'left')+' at the next junction';
    }
    line='Head '+direction+turn+' · '+Math.round(route.distance)+' m by road';
  }else if(!driving&&walkSite){title=walkSite.name;line=lakeAllowed&&storyTarget(career)&&storyTarget(career)!==walkSite.id?
    'Return to your car for the next stop · '+Math.round(Math.hypot(actor.x-actor.parkX,actor.z-actor.parkZ))+' m':
    'Entrance '+Math.round(doorDistance(walkSite))+' m away · Your car stays where you parked.';}
  $('objective').textContent=title;$('direction').textContent=line;
  const life=career.survival,trip=life.ride.trip,j=life.job,h=jobById(j?.id);
  $('city').classList.toggle('on-fare',Boolean(trip));
  $('city').dataset.ridePhase=trip?.stage==='pickup'?'PICKUP':trip?'IN_TRANSIT':'IDLE';
  $('city').dataset.vehicle=life.carMode;
  const carHealth=Math.ceil(life.carMode==='seyi'?life.ride.health:life.vehicleHealth);
  $('health').textContent=driving?'Car '+carHealth+'% · Driver '+Math.ceil(life.driverHealth)+'%':'';
  $('health').classList.toggle('is-warn',carHealth<35||life.driverHealth<40);
  $('health').hidden=!driving;
  $('paxHud').hidden=!trip;
  if(trip){
    if(paxAvatarName!==trip.name){paxAvatarName=trip.name;renderPortrait($('paxAvatar'),trip.name,trip.name);}
    const cmf=Math.max(0,Math.min(100,Math.round(trip.comfort)));
    $('paxName').textContent=trip.name+(life.ride.streak>=2?' · ×'+life.ride.streak:'');
    $('paxTag').textContent=(trip.stage==='pickup'?'Pickup: '+places[trip.from].short:'Drop: '+places[trip.to].short)+(trip.surge>1?' · After-Hours Surge':'');
    $('paxComfort').textContent=cmf+'%';
    $('paxBar').style.width=cmf+'%';
    $('paxComfort').parentElement.classList.toggle('is-warn',cmf<65);
    const zone=taxiZone();
    if(zone&&Math.hypot(actor.x-zone.x,actor.z-zone.z)<=zone.radius)
      line=stopHold>0?(trip.stage==='pickup'?'Hold brake · '+trip.name+' boarding ('+Math.round(stopHold/STOP_HOLD*100)+'%)':'Hold brake · dropping off…'):'Stop inside the curb circle (or tap Board/E).';
    else if(zone&&Math.hypot(actor.x-zone.x,actor.z-zone.z)<36)line='Pull into the '+(trip.stage==='pickup'?'amber':'mint')+' curb beacon and brake.';
    $('direction').textContent=line;
    $('objective').textContent=(trip.stage==='pickup'?'Pick up ':'Drop off ')+trip.name;
    $('contract').textContent=(trip.stage==='pickup'?'Pickup ':'Drop-off ')+Math.max(0,Math.ceil(trip.deadline-elapsed))+'s · '+ngn(trip.fare??quoteFare(trip.meters,trip.to).fare)+(trip.stage==='drop'?' · Comfort '+cmf+'%':' · To '+places[trip.to].short);
  }else if(j&&h){
    $('contract').textContent=h.title+' · '+(j.step+1)+'/'+h.steps.length+' · '+Math.max(0,Math.ceil(h.limit-(elapsed-j.start)))+'s';
  }else if(career.gig){
    const g=career.gig;const ttl=g.stage==='drop'?Math.max(0,Math.ceil(g.limit-(elapsed-g.start))):null;
    $('contract').textContent=g.title+' · '+(ttl===null?'Pick up at '+places[g.from].short:(ttl?ttl+'s left':'LATE')+' · '+g.condition+'% cargo · '+places[g.to].short);
  }else if(lakeAllowed&&career.lugbe?.run){
    const run=career.lugbe.run;
    $('objective').textContent=lugbeStep(career.lugbe).objective;
    $('contract').textContent=lugbeMission(run.id).title+
      (run.deadline!=null?' · '+Math.max(0,Math.ceil(run.deadline-elapsed))+'s left · Boards '+run.condition+'%':'');
  }else if(lakeAllowed&&career.asokoro.run){
    const run=career.asokoro.run;
    $('objective').textContent=asokoroStep(career.asokoro).objective;
    $('contract').textContent=asokoroMission(run.id).title+
      (run.deadline!=null?' · '+Math.max(0,Math.ceil(run.deadline-elapsed))+'s left · Folder '+run.condition+'%':'');
  }else if(lakeAllowed&&inbox.run){
    const current=lakeMission(inbox.run.id), st=lakeStep(inbox);
    $('objective').textContent=st.objective;
    $('contract').textContent=current.title+' · '+(inbox.run.step+1)+'/'+current.steps.length+
      (inbox.run.deadline!=null?' · '+Math.max(0,Math.ceil(inbox.run.deadline-elapsed))+'s left':'')+
      (inbox.heat_level>=8?' · Attention '+Math.round(inbox.heat_level):'');
  }else if(courtyardTask){
    $('objective').textContent=courtyardTask.title;
    $('direction').textContent=courtyardTask.drop.active?'Carry items back to the glowing green bay':'Walk to the glowing crates ('+courtyardTask.carried+'/'+courtyardTask.items.length+')';
    $('contract').textContent=courtyardTask.carried+'/'+courtyardTask.items.length+' collected';
  }else if(career.order)$('contract').textContent='Stock: '+career.order.item+' · '+(career.order.stage==='sell'?'Return to Wuse':'Collect at Jabi');
  else if(lakeAllowed&&!firstWeek){
    const arc=storyArcSummary(career),emp=empireTier(career);
    $('contract').textContent=arc.actLabel.split(' · ')[0]+' · '+arc.title+' · '+emp.title;
  }else $('contract').textContent=firstWeek&&career.survival.housed?'Next: report to Unity House for your posting':'';
  drawMap(mctx);
}
let frame=performance.now();
function loop(now){
  const raw=(now-frame)/1000,dt=clamp(raw,0,.08);frame=now;
  if(crash&&!document.hidden)advanceCrash(dt);
  const active=enabled();tilt+=(tiltAxis(tiltValue,tiltReady)-tilt)*(1-Math.exp(-13*dt));
  const ctl=controlsFor(keys,touch,joy,allowTilt?tilt*.63:0,mode==='drive');
  actor.walkSpeed=0;
  if(active){
    elapsed+=dt;career.minute+=dt*.67;mapAge+=dt;hitCooldown-=dt;noticeT-=dt;saveAge+=dt;shake=Math.max(0,shake-dt*3.4);honkPulse=Math.max(0,honkPulse-dt);trafficHornWait=Math.max(0,trafficHornWait-dt);
    if(lakeAllowed){const end=tickLake(career,elapsed,dt)??tickAsokoro(career,elapsed)??tickLugbe(career,elapsed);if(end)lakeResult(end);}
    const expired=tickSurvival(career,elapsed);if(expired)handleSurvival(expired);
    if(noticeT<=0)$('notification').hidden=true;
    if(mode==='drive'){
      const nearby=world.traffic.filter(v=>!v.taken&&Math.abs(v.x-actor.x)<11&&Math.abs(v.z-actor.z)<11);
      if(career.fuel<=0&&ctl.up){ctl.up=false;if(noticeT<0)notify('Out of fuel. Use Pause → Roadside fuel.');}
      const oldX=actor.x,oldZ=actor.z,oldVel=actor.vel;
      for(let r=dt;r>0;){const d=Math.min(.017,r),impact=driveStep(actor,ctl,d,nearby);r-=d;if(impact&&hitCooldown<=0){hitCooldown=1.05;shake=Math.min(1.15,impact/11);actor.bounceVel=(actor.bounceVel??0)+Math.min(.55,impact*.04);actor.pitchVel=(actor.pitchVel??0)+.32;world.emitSparks?.(actor.x,actor.z,impact/12);sfx.playSfx('impact',impact);const file=lakeAllowed?(noteAsokoroImpact(career,impact)??noteLugbeImpact(career,impact)):null;if(lakeAllowed)noteLakeImpact(career,impact);const damageResult=streetDamage(career,impact);if(damageResult?.id==='hospitalized'||damageResult?.id==='exploded'){beginCrash(damageResult);break;}if(damageResult?.id==='ridewreck'){handleSurvival(damageResult);break;}if(damageResult)notify(damageResult.text,3);if(career.gig?.stage==='drop'){const damage=Math.min(22,Math.max(4,Math.round(impact*(career.character==='tunde'?.51:.68))));career.gig.condition=Math.max(0,career.gig.condition-damage);notify('Impact · cargo −'+damage+'%.');}else if(file){if(file.ok)notify(file.text,3);else lakeResult(file);}else if(!damageResult)notify('Impact. Brake or reverse and watch the kerb.',1.6);}}
      // Spring-damper chassis suspension for longitudinal squat/dive, lateral roll, and bump rebound.
      const accel=dt>0?(actor.vel-oldVel)/dt:0;
      const targetPitch=clamp(-accel*.003,-.048,.048);
      const targetRoll=clamp(-ctl.turn*Math.min(1,Math.abs(actor.vel)/15)*.058-(actor.slip??0)*.012,-.075,.075);
      const spring=(pos,vel,target,k,damp)=>{const f=(target-pos)*k-vel*damp;const nv=vel+f*dt;return [pos+nv*dt,nv];};
      [actor.pitch,actor.pitchVel]=spring(actor.pitch??0,actor.pitchVel??0,targetPitch,72,11);
      [actor.roll,actor.rollVel]=spring(actor.roll??0,actor.rollVel??0,targetRoll,78,11.5);
      [actor.bounce,actor.bounceVel]=spring(actor.bounce??0,actor.bounceVel??0,0,115,12);
      actor.drift=Math.abs(actor.slip??0);
      if(!crash){
       const damage=roughDrivingDamage(career,dt,actor.vel,ctl.turn);
       if(damage)beginCrash(damage);
       else{
        rideMotion(career,dt,actor.vel,ctl.turn);
        const fuelRate=career.upgrades?.ecotune?.0062:.009;
        career.fuel=Math.max(0,career.fuel-Math.hypot(actor.x-oldX,actor.z-oldZ)*fuelRate);
        const trip=tripNow(),zone=taxiZone();
        stopHold=stopProgress(stopHold,actor,zone,dt);
        if(trip&&stopHold>=STOP_HOLD)handleSurvival(rideAt(career,zone.id,elapsed,true));
        else if(!trip&&!layer&&career.survival.carMode==='taxi'&&career.survival.ride.enabled&&elapsed>=nextDispatch&&!liveWork()&&!storyBusy()){
         nextDispatch=elapsed+12;
         showRideOffer();
        }
       }
      }
    }else if(walkSite){
      const x=ctl.turn,z=ctl.straight,k=Math.max(1,Math.hypot(x,z)),d=doorFor(walkSite), prevX=actor.x,prevZ=actor.z;
      actor.x=clamp(actor.x+x/k*WALK_SPEED*dt,Math.min(d.x,actor.parkX)-22,Math.max(d.x,actor.parkX)+22);
      actor.z=clamp(actor.z-z/k*WALK_SPEED*dt,Math.min(d.z,actor.parkZ)-22,Math.max(d.z,actor.parkZ)+22);
      if(Math.abs(actor.x-ledger.footprint.x)<3&&Math.abs(actor.z-ledger.footprint.z)<3){
        const move=slidePastFootprint(prevX,prevZ,actor.x,actor.z,ledger.footprint);actor.x=move.x;actor.z=move.z;
      }
      const blockedWalk=(wx,wz)=>{
        for(const b of world.walkBlockers){
          const ux=wx-b.x,uz=wz-b.z;
          if(Math.abs(ux)>b.hw+b.hd+2||Math.abs(uz)>b.hw+b.hd+2)continue;
          if(Math.abs(ux*b.dx+uz*b.dz)<b.hw+.42&&Math.abs(-ux*b.dz+uz*b.dx)<b.hd+.42)return true;
        }
        return world.traffic.some(v=>!v.taken&&Math.hypot(v.x-wx,v.z-wz)<1.65);
      };
      if(blockedWalk(actor.x,actor.z)&&!blockedWalk(prevX,prevZ)){
        if(!blockedWalk(actor.x,prevZ))actor.z=prevZ;
        else if(!blockedWalk(prevX,actor.z))actor.x=prevX;
        else{actor.x=prevX;actor.z=prevZ;}
      }
      const dx=actor.x-prevX,dz=actor.z-prevZ;
      if(dt>0)actor.walkSpeed=Math.hypot(dx,dz)/dt;
      if(actor.walkSpeed>.01)actor.yaw=Math.atan2(dx,-dz);
      if(courtyardTask&&courtyardTask.siteId===walkSite.id){
        for(const item of courtyardTask.items){
          if(!item.done&&Math.hypot(actor.x-item.x,actor.z-item.z)<2.2){
            item.done=true;courtyardTask.carried++;sfx.playSfx('pickup');
            if(courtyardTask.carried>=courtyardTask.items.length){
              courtyardTask.drop.active=true;
              notify('All '+courtyardTask.items.length+' collected! Walk back to the green bay.',5);
            }else{
              notify('Collected '+courtyardTask.carried+'/'+courtyardTask.items.length,2.5);
            }
          }
        }
        if(courtyardTask.drop.active&&Math.hypot(actor.x-courtyardTask.drop.x,actor.z-courtyardTask.drop.z)<2.6){
          const finished=courtyardTask;courtyardTask=null;
          const j=career.survival.job,h=jobById(j?.id);
          if(finished.actionId==='jobcollect'&&j&&h&&elapsed-j.start<h.limit)careerAction(career,finished.siteId,'jobbonus',elapsed);
          finishDeskAction(finished.siteId,finished.actionId);
        }
      }
    }
    if(mapAge>.40)rebuildRoute();
    if(saveAge>9){parkSave();saveAge=0;
      const resumed=lakeAllowed?advanceCityStory(career,storyOptions):null;
      if(resumed?.ok){mark(resumed.target);notify(resumed.text,7);}
    }
  }
  if(!document.hidden){
    const minuteForSky=tour?720:career.minute;
    const sky=skyState(minuteForSky);
    const beamsOn=sky.headlights&&mode==='drive'&&!crash;
    const zone=taxiZone();const target=mode==='walk'&&walkSite?doorFor(walkSite):zone??waypoint;
    actor.vehicle=career.survival.carMode;const ride=career.survival.ride.trip;
    const hp=career.survival.carMode==='seyi'?career.survival.ride.health:career.survival.vehicleHealth;
    const taxiHail=career.survival.carMode==='taxi'&&career.survival.ride.enabled&&!ride;
    world.update(active?dt:0,elapsed,actor,mode,layer==='talk'?walkSite?.id:null,target,active?ctl:{turn:0,straight:0},{zone,pickup:ride?.stage==='pickup'?places[ride.from]:null,passengerName:ride?.name??'Nafisa',board:stopHold/STOP_HOLD,path:ride?.stage==='drop'?route?.points:null,crash,headlights:beamsOn,taskSites:!freePlay?availableTaskSites(career):null,courtyard:courtyardTask,camMode:mode==='drive'?camMode:'chase',carHealth:hp,minute:minuteForSky,night:sky.night,honked:honkPulse>.01,taxiHail,onTrafficAlert:()=>{if(trafficHornWait<=0){trafficHornWait=4.8;sfx.playSfx('horn');}}});
    sfx.update(dt,{active,driving:mode==='drive',speed:actor.vel,drift:actor.drift??0,throttle:ctl.up,braking:ctl.down||ctl.space,turn:ctl.turn,night:sky.night});
    if(!tour){
      S.fog.color.setHex(sky.fogColor);
      S.fog.density=sky.fogDensity;
    }
    envMap.apply(tour?'day':sky.phase);
    $('city').classList.toggle('city-night',!tour&&sky.phase==='night');
    $('city').classList.toggle('city-dusk',!tour&&sky.phase==='dusk');
    $('city').classList.toggle('city-dawn',!tour&&sky.phase==='dawn');
    $('city').classList.toggle('city-day',!tour&&sky.phase==='day');
    $('city').classList.toggle('lake-night',actor.x<-425&&sky.night);
    $('city').classList.toggle('lake-day',actor.x<-425&&!sky.night);
    world.night(sky.night,sky.windowGlow);
    light.timeOfDay(minuteForSky,beamsOn);
    const s=career.lakefront,progress=ledgerView?1:s.ending?1:s.done.length>=2?.82:s.done.length?.59:(s.run?.step??0)>0?.31:.10;
    ledger.update(elapsed,actor.x,actor.z,progress,dt);
    view(dt);light.follow(actor.x,actor.z,mode==='drive'?actor.yaw:null);
    // A game menu pauses simulation without swallowing its own controls.
    uiAge+=dt;if(uiAge>.12){hud();uiAge=0;}
    optical.render(S,camera,raw,mode==='walk'?8:20,active);
    if(checkRender){
      samples++;const paints=renderer.profile?.painted??0;
      if(!sampleAt){sampleAt=now;paintedAt=paints;}
      if(now-sampleAt>=1600){const sec=(now-sampleAt)/1000;
        Object.assign(renderer.domElement.dataset,{frameRate:(samples/sec).toFixed(1),paintRate:((renderer.profile?paints-paintedAt:samples)/sec).toFixed(1)});
        samples=0;sampleAt=now;paintedAt=paints;}
    }
  }
  requestAnimationFrame(loop);
}
if(!stored&&!lakePreview&&!asokoroPreview&&!lugbePreview)notify(taxi?'Taxi dispatch is online.':explore?'Use Map to set a destination and explore Abuja.':firstWeek?'Arrived in '+arrival.area+' by '+arrival.label+'. Walk to the marked entrance.':tour?'Wuse 2 · Start on Aminu Kano Crescent. Emab is pinned on the map.':career.character==='tunde'?'Musa: The car’s yours for the week. Swing by Area 10 if you want paid work.':'Bisi: Welcome back. Bring a CV to the offices, or come learn the ropes at Wuse.',7);
if(joinedOnLoad?.ok){parkSave();notify(joinedOnLoad.text,8);}
else if(lakeAllowed&&!ledgerView&&(params.get('arc')==='lake'||asokoroPreview||lugbePreview)){
 $('phoneButton').hidden=false;
 showPhone();
}
if(taxi&&!tripNow())nextDispatch=elapsed+.2;
if(ledgerView)notify('Boardwalk installation · The City in the Ledger',6);
hud();requestAnimationFrame(loop);
