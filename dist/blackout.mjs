import {kiosk,market,parked} from './roads.mjs';

export const blackout={title:'Blackout at Night Market',blurb:'Falmata’s market has lost power. Move a fragile backup battery through roadworks, then bring three circuits back online before the evening trade is lost.'};
export const blackoutLimit=105;
export const workStops=Object.freeze([
  {x:4.55,z:-111},{x:8.65,z:-111},{x:12.55,z:-166},
]);
export const backupPoints={
  powerKit:{...kiosk,r:2.55,name:'MUSA’S KIOSK',objective:'Collect the backup battery',hint:'Musa left it beside the kiosk. Pick it up, then get to the Corolla.',label:'TAKE BATTERY'},
  drive:{...market,r:5.4,name:'NIGHT MARKET',objective:'Get the battery to Night Market',hint:'Left for the bypass. On Kado Avenue, follow the work-zone arrows.',label:'PARK'},
  diagnose:{x:17.5,z:-287.3,r:2.18,name:'MARKET CONTROL PANEL',objective:'Install the backup at the control panel',hint:'Go to the amber light near the market entrance.',label:'INSTALL'},
};
export const switches=Object.freeze({
  a:{id:'a',x:17.5,z:-278.2,color:0xffb35e,name:'AMBER',objective:'Amber breaker'},
  b:{id:'b',x:18.4,z:-294.0,color:0xefe1c7,name:'WHITE',objective:'White breaker'},
  c:{id:'c',x:20.5,z:-302.3,color:0x8ee0ac,name:'GREEN',objective:'Green breaker'},
});
export const marketBounds=[12.9,23.3,-306,-273];
export function newBlackoutState(run){return {...run,chapter:'blackout',mode:'powerKit',sequence:[],gridIndex:0,gridTrips:0,relit:false};}
export function garageCheckpoint(run){
  return {...run,mode:'drive',x:parked.x,z:parked.z,yaw:0,vel:0,t:0,condition:100,hits:0,cool:0,driveStart:0,route:'',parkedAt:undefined};
}
export function powerOn(run){
  run.mode='grid';run.gridIndex=0;
  // Two circuit layouts so the clue has to be read, not memorized between routes.
  run.sequence=run.route==='bypass'?['b','a','c']:['a','b','c'];
  return run.sequence.map(key=>switches[key].name).join(' → ');
}
export function nearSwitch(run,radius=1.97){
  let nearest=null, best=radius;
  for(const spot of Object.values(switches)){
    const d=Math.hypot(run.x-spot.x,run.z-spot.z);
    if(d<=best){nearest=spot;best=d;}
  }
  return nearest;
}
export function toggleBreaker(run,id){
  if(run.mode!=='grid'||run.relit||!switches[id])return 'ignored';
  if(run.sequence[run.gridIndex]!==id){run.gridIndex=0;run.gridTrips++;return 'tripped';}
  run.gridIndex++;
  if(run.gridIndex===run.sequence.length){run.relit=true;return 'restored';}
  return 'linked';
}
export function payout(run){
  const safe=Math.max(0,Math.round(run.condition??0));
  const bonus=(safe>=86?1400:400)+(run.gridTrips===0?600:0)+(run.parkedAt<57?500:0);
  return 2600+bonus;
}
