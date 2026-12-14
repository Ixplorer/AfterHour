import {campaignScene,newProfile,campaignCast} from './campaign.mjs';
import {kiosk,market,parked} from './roads.mjs';
export const chapters={
  arrival:{title:'Dawn at Jabi',blurb:'Age 22. Fresh out of university, posted to Abuja for NYSC. Step off the night bus and work out where you’re sleeping.'},
  parcel:{title:'After Hours',blurb:'Week 2. Face your first posting, then get Falmata’s parcel to Night Market before the gate closes.'},
  lights:{title:'Keep the Lights On',blurb:'Help the traders on foot and see what the city looks like after work.'},
  pop:{title:'Passing Out',blurb:'Month 11. Pick a future at the Area 10 Passing Out Parade, based on your choices.'}
};
export const spots={
  luggage:{x:119,z:62,r:2.6,name:'CHIDI',actor:'parkman',objective:'Collect your travel box',hint:'Find Chidi beside the night bus.',label:'TALK'},
  parkGate:{x:122,z:46,r:2.55,name:'JABI PARK GATE',objective:'Get to the main gate',hint:'Decide who to call before your battery dies.',label:'PHONE'},
  ppa:{x:17.7,z:-4,r:2.55,name:'CBD RECEPTION',objective:'Report for your posting',hint:'Talk to Mrs. Kemi about your posting.',label:'TALK'},
  phoneHustle:{x:17.7,z:-4,r:2.55,name:'PHONE',objective:'Check your messages',hint:'Choose who to call back.',label:'PHONE'},
  destiny:{x:17.4,z:-290,r:2.55,name:'AREA 10',objective:'Choose what comes next',hint:'Read the offers you’ve earned.',label:'PHONE'},
  pickup:{x:kiosk.x,z:kiosk.z,r:2.5,name:'KADO KIOSK',actor:'musa',objective:'Talk to Musa',hint:'Find Musa beside the glowing kiosk.',label:'TALK'},
  car:{...parked,r:3.2,name:'YOUR CAR',objective:'Get in the car',hint:'Your blue car is parked ahead.',label:'ENTER CAR'},
  drive:{...market,r:5.4,name:'DELIVERY BAY',objective:'Park at Night Market',hint:'Go straight for Kado Avenue or turn left for the bypass.',label:'PARK'},
  recipient:{x:19.2,z:-288.8,r:2.15,name:'FALMATA',actor:'falmata',objective:'Hand Falmata the parcel',hint:'She’s waiting at the market entrance.',label:'HAND OVER'},
  foreman:{x:19.2,z:-288.8,r:2.15,name:'FALMATA',actor:'falmata',objective:'Ask Falmata about the lights',hint:'Meet her at the market entrance.',label:'TALK'},
  supply:{x:18.4,z:-278.4,r:2.15,name:'CHIDI',actor:'chidi',objective:'Collect a spare lantern',hint:'Chidi is beside the suya stall.',label:'TALK'},
  stall:{x:20.3,z:-303.2,r:2.15,name:'BISI',actor:'bisi',objective:'Bring Bisi the lantern',hint:'Find her stall at the south end of the market.',label:'HAND OVER'},
  closing:{x:19.2,z:-288.8,r:2.15,name:'FALMATA',actor:'falmata',objective:'Tell Falmata the stall is open',hint:'Go back to the market entrance.',label:'TALK'},
};
export const talkLabels={luggage:'Talk to Chidi at the bus',parkGate:'Use your phone at the park gate',ppa:'Talk to Mrs. Kemi',phoneHustle:'Open your messages',destiny:'Choose your future',pickup:'Talk to Musa',car:'Enter car',drive:'Park at Night Market',recipient:'Hand Falmata the parcel',foreman:'Talk to Falmata',supply:'Talk to Chidi',stall:'Hand Bisi the lantern',closing:'Report back to Falmata'};
export const nextMode={luggage:'parkGate',parkGate:'win',ppa:'phoneHustle',phoneHustle:'pickup',destiny:'win',pickup:'car',recipient:'win',foreman:'supply',supply:'stall',stall:'closing',closing:'win'};
const line=(who,text)=>({who,text});
export const cast={...campaignCast,
  musa:{name:'Musa',role:'Kado shopkeeper',colors:{jacket:0xb67643,trim:0xdeb489,pants:0x444554,knee:0x535565,skin:0x7d492e,light:0xa56b42,cap:0x59464b},shape:'tunde',height:1.05},
  falmata:{name:'Falmata',role:'Market coordinator',colors:{jacket:0x795b85,trim:0xd6a78f,pants:0x4b3f62,knee:0x594c71,skin:0x8e523a,light:0xb57854,wrap:0xe0ac73},shape:'amina',height:1.015},
  chidi:{name:'Chidi',role:'Suya seller',colors:{jacket:0x53736c,trim:0xc8a35d,pants:0x484851,knee:0x696773,skin:0x754832,light:0x966042,apron:0x765a45},shape:'tunde',height:1.02},
  bisi:{name:'Bisi',role:'Market tailor',colors:{jacket:0x6d7753,trim:0xb2bc73,pants:0x493c4d,knee:0x5b4c61,skin:0x9e5d3c,light:0xb87550,wrap:0x9b554d},shape:'amina',height:1.00},
};
export function sceneFor(mode,run){
  const custom=campaignScene(mode,run.profile??newProfile());if(custom)return custom;
  switch(mode){
    case 'pickup':return [
      line('musa','You’re here, corper. Falmata’s batteries are in this box. She’s still waiting, but she won’t be there all night. My blue Corolla’s down the road.'),
      line('courier','I’ll take them over. Is the avenue moving?'),
      {...line('musa','It’s moving. Slowly. Kado Avenue is shorter, but the bypass has more room. Which way are you thinking?'),choices:[
        {key:'avenue',label:'Take Kado Avenue',reply:line('courier','I’ll take the avenue. I can change lanes if it backs up.')},
        {key:'bypass',label:'Take the bypass',reply:line('courier','I’ll take the bypass. Better to keep the box in one piece.')},
      ]},
      line('musa','Good. Use the green delivery bay when you get there. Falmata will be by the entrance.'),
    ];
    case 'recipient':return [
      line('falmata',run.hits===0?'You kept the box in good shape. Thank you.':'The box has had a rough ride. The batteries look intact, though.'),
      line('courier',run.route==='bypass'?'I came around the back. Much quieter than the avenue.':'I got through. Is the whole market without light?'),
      line('falmata','Just Bisi’s end of the row. She’s got school uniforms to finish tonight. If you’re staying, come find me once I’ve checked these batteries.'),
    ];
    case 'foreman':return [
      line('falmata','Good, you’re still here. The batteries fit, but Bisi’s old lantern won’t switch on. Chidi has a spare by the grill.'),
      line('courier','I’ll get it. Where’s Bisi?'),
      line('falmata','Last stall before the southern gate. If you pass the fabric rolls, you’ve gone one stall too far.'),
    ];
    case 'supply':return [
      line('chidi','Falmata sent you, abi? The spare is charged. Tell Bisi I don’t need it back tonight.'),
      line('courier','I’ll tell her. Thanks, Chidi.'),
    ];
    case 'stall':return [
      line('bisi','Oh, thank you. I was trying to thread this needle by the light on my phone.'),
      line('courier','Chidi says you can keep it tonight.'),
      line('bisi','Tell him to bring me those trousers he tore. I’ll fix them when I finish these uniforms.'),
    ];
    case 'closing':return [
      line('courier','Bisi has the lantern. She’s back at her machine.'),
      line('falmata','I can see her light from here. The first uniform is for my daughter. I was going to come back in the morning and help her finish.'),
      line('courier','Looks like she has it under control.'),
      line('falmata','She usually does. See you tomorrow.'),
    ];
    default:return [];
  }
}
export function makeChapter(chapter,makeRun,profile=newProfile()){
  const r={...makeRun(),chapter,profile,plan:null,relit:false};
  if(chapter==='arrival')Object.assign(r,{mode:'luggage',x:117.8,z:69,yaw:0,walkBounds:[109,131,40,72]});
  if(chapter==='parcel')Object.assign(r,{mode:'ppa'});
  if(chapter==='pop')Object.assign(r,{mode:'destiny',x:17.4,z:-290,walkBounds:[15.5,23.3,-306,-273]});
  if(chapter==='lights')Object.assign(r,{mode:'foreman',x:17.4,z:-294.5,walkBounds:[15.5,23.3,-306,-273]});
  return r;
}
