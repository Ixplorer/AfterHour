import {campaignScene,newProfile,campaignCast} from './campaign.mjs';
import {kiosk,market,parked} from './roads.mjs';
export const chapters={
  arrival:{title:'Dawn at Jabi',blurb:'06:30 AM. Step off the night bus into Jabi Park with one box, ₦28,500, and sharp eyes for who runs the gates.'},
  parcel:{title:'After Hours',blurb:'Week 2. Musa hands you his Corolla keys to bypass daytime park middlemen and move silent night cargo to Wuse.'},
  lights:{title:'Keep the Lights On',blurb:'Rival touts just killed Night Market’s power. Prove your nerve in the dark and claim a piece of the street.'},
  pop:{title:'The Ledger & The Keys',blurb:'Passing Out Parade. Musa steps back and passes his black book—now you decide what kind of Abuja empire you build.'}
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
      line('musa','Listen well, corper. Three middlemen tried to skim Falmata’s battery crate at the park gate today—so I’m cutting every last one of them out. Move this direct after dark. Keys to my Corolla are down the kerb.'),
      line('courier','Zero middlemen, zero noise. Which road runs cleaner tonight?'),
      {...line('musa','Kado Avenue cuts straight through patrol eyes; the bypass leaves room to move. Everybody flashy loves sirens—real bosses arrive dry. Which lane do you trust?'),choices:[
        {key:'avenue',label:'Run Kado Avenue straight',reply:line('courier','Kado Avenue. I’ll weave clean through the jam.')},
        {key:'bypass',label:'Take the dark bypass',reply:line('courier','The bypass. Keep the crate spotless and skip the crowd.')},
      ]},
      line('musa','Smart. Pull straight into Falmata’s green bay before closing. Remember—whoever controls the clean run owns Wuse.'),
    ];
    case 'recipient':return [
      line('falmata',run.hits===0?'Unbroken seal, zero middleman tax. Musa didn’t pick a noisy rookie—he picked someone cold enough to deliver.':'Rough knocks on the bodywork, but you bypassed their gate boys and brought pure stock.'),
      line('courier',run.route==='bypass'?'Took the back bypass so nobody clocked our plates. Did the syndicate shut down the whole market?':'Threaded Kado Avenue without stalling. Why’s the back row still pitch black?'),
      line('falmata','Not an outage—a warning. Somebody pulled Bisi’s line to squeeze protection off our row. Stay close; when they see you don’t blink, they’ll respect you.'),
    ];
    case 'foreman':return [
      line('falmata','Touts came back after dark and shorted Bisi’s main switch—right when the uniform money was due. Chidi keeps a heavy spare by his grill.'),
      line('courier','They want her borrowing at crazy interest tomorrow morning. Point me to Bisi’s gate.'),
      line('falmata','Last stall on the south gate. Don’t pass the fabric rolls—walk quiet, fix it fast.'),
    ];
    case 'supply':return [
      line('chidi','Falmata sent you? Touts tried buying up every spare cell on the row. Here—ours isn’t for sale to their boys. Take it free to Bisi.'),
      line('courier','Middlemen lose twice when traders stick together. Obliged, Chidi.'),
    ];
    case 'stall':return [
      line('bisi','Thank God—two men just walked past asking if I needed a loan to stay lit till dawn. Now I can finish these coats on my own terms.'),
      line('courier','Chidi says keep it till morning. No middleman cut tonight.'),
      line('bisi','Tell Falmata the whole south row owes you one. Abuja remembers who stood tall in the dark.'),
    ];
    case 'closing':return [
      line('courier','South row is bright again. Nobody paid a single kobo to the park boys.'),
      line('falmata','Look down the lane—half the traders are watching who just broke the squeeze. Musa calls me twice a year for someone he trusts. Tonight he backed you.'),
      line('courier','If middlemen control the gate, cut out the gate.'),
      line('falmata','Wait till morning when Wuse and Jabi hear about this. Get rest—your phone won’t stop ringing.'),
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
