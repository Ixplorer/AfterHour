const bound=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const cue=(who,text)=>({who,text});
const choice=(who,text,choices)=>({...cue(who,text),choices:choices.map(([key,label])=>({key,label,campaign:true}))});
export const newProfile=()=>({cash:28500,energy:65,phone:18,street:2,connections:1,luck:5,housing:'',ppa:'',hustle:'',destiny:'',flags:[]});
export const money=n=>'₦'+n.toLocaleString('en-NG');
export const leads={
  politician:{title:'The Abuja Politician',test:p=>p.connections>=6||p.flags.includes('POLITICAL_AIDE'),why:'Build 6 connections or take the CDS media lead.',out:'Danjuma offers you a youth and ICT role. On day two a contractor asks you to backdate a procurement file. Your next decision will say more about you than your new title.'},
  executive:{title:'The Corporate Executive',test:p=>p.flags.some(x=>['PPA_RETAINED','WUSE_TECH_LEAD'].includes(x)),why:'Earn a retention offer or meet Mr. Bello.',out:'A CBD project team wants you full-time. Then a merger is announced, and two directors ask you to back their plans before you’ve even seen your desk.'},
  civil:{title:'The Federal Civil Servant',test:p=>p.flags.includes('PUBLIC_SERVICE')||p.luck>=8,why:'Choose the public-school posting or reach 8 luck.',out:'A graduate placement opens in the public service. You put your name in for a training award, only to find someone has already entered their nephew.'},
  business:{title:'The Business Mogul',test:p=>p.cash>=120000||p.flags.includes('WUSE_TRADER'),why:'Build ₦120,000 in savings or take the Banex ledger job.',out:'You open a small office to support the market traders. Your first week is going well until a planning notice lands on the door.'},
  logistics:{title:'The Cab & Logistics Boss',test:p=>p.flags.includes('NIGHT_DRIVER')||p.street>=7,why:'Take Musa’s night run or reach 7 street smarts.',out:'Your first Corolla is on hire purchase. When queues form at the filling stations, your oldest client calls: can you still make the airport run?'},
};
export const housingNames={mpape:'Seyi’s place in Mpape',maitama:'Uncle Benson’s place in Maitama',solo:'Looking for a room in Dakibiyu'};
const statNames={cash:'cash',energy:'energy',phone:'phone',street:'street smarts',connections:'connections',luck:'luck'};
function update(p,d,flags=[]){
  const before={...p};
  const limits={cash:[0,1e8],energy:[0,100],phone:[0,100],street:[0,99],connections:[0,99],luck:[0,10]};
  for(const [k,v] of Object.entries(d))p[k]=bound(p[k]+v,...limits[k]);
  for(const f of flags)if(!p.flags.includes(f))p.flags.push(f);
  return Object.keys(d).map(k=>{
    const n=p[k]-before[k];
    return n?(n<0?'−':'+')+(k==='cash'?money(Math.abs(n)):Math.abs(n)+(k==='phone'?'%':''))+(k==='cash'?'':' '+statNames[k]):'';
  }).filter(Boolean).join(' · ');
}
const withStats=(who,text,p,delta,flags)=>[{...cue(who,text),stats:update(p,delta,flags)}];
export function campaignScene(mode,p){
  if(mode==='luggage')return [
    cue('narrator','06:30 AM. Jabi Motor Park. You’re 22, straight out of university, and your NYSC call-up letter says Abuja. You have one travel box, a backpack, and 18% battery.'),
    cue('parkman','Corper! Welcome to Abuja. Where you dey go? I fit carry that box reach the gate.'),
    cue('ngozi','Ask the price first, my dear. Abuja people can charge you for the greeting.'),
    choice('parkman','One thousand to carry am. You fit carry am yourself if you like.',[['carry','Carry it yourself'],['porter','Pay ₦1,000 for help']]),
  ];
  if(mode==='parkGate')return [
    cue('courier','Battery’s down to fifteen. Better decide who to call before this thing switches off.'),
    choice('courier','Where do I start?', [['mpape','Call Seyi in Mpape'],['maitama','Call Uncle Benson'],['solo','Find a room myself']]),
  ];
  if(mode==='ppa')return [
    cue('narrator','Week 2. You’ve finished orientation and you’re at reception in the Central Business District, clutching the posting letter for your place of primary assignment.'),
    cue('kemi','I’ve got more letters than desks. We can’t take another corps member without giving management a reason.'),
    choice('kemi','I can sign the rejection now if you need to get to Zone 3 before the queue builds.',[
      ['pitch','Pitch a digital tracker'],['network','Ask for a referral'],['repost','Take the letter to Zone 3'],
    ]),
  ];
  if(mode==='phoneHustle')return [
    cue('narrator','18:47. The offices are emptying, the suya smoke is drifting over Kado, and your phone lights up again.'),
    choice('courier','One evening, three messages. Which one do I answer?',[
      ['driver','Drive for Musa'],['trader','Help at Banex'],['cds','Call the CDS team'],
    ]),
  ];
  if(mode==='destiny'){
    const options=Object.entries(leads).filter(([,v])=>v.test(p)).map(([k,v])=>['dest:'+k,v.title]);
    return [
      cue('narrator','Month 11. Area 10, Garki. Caps are in the air at the Passing Out Parade. You’ve got your discharge certificate in one hand and your phone in the other.'),
      cue('courier','I stepped off that bus with a call-up letter and a dying phone. Now I’m the person somebody else calls when they land in Abuja.'),
      choice('courier','What do I do with the life I’ve made here?', options.length?options:[['dest:open','Stay in Abuja and keep looking']]),
    ];
  }
  return null;
}
export function chooseCampaign(key,p,roll=Math.random){
  const lucky=base=>roll()<bound(base+(p.luck-5)*.025,.1,.92);
  const stat=(who,text,d={},f=[])=>withStats(who,text,p,d,f);
  switch(key){
    case 'carry':return stat('courier','No worry. I fit carry my load.',{energy:-5,street:1});
    case 'porter':return stat('parkman','See those cabs across the road? Ask for “along,” not “drop.”',{cash:-1000,energy:5});
    case 'mpape':
      p.housing='mpape';
      return [cue('seyi','Take an Along from the park. Tell the driver you’re going toward Mpape. I’ll meet you near the house.'),
        ...(lucky(.70)?stat('narrator','The driver waves you over to a green-and-white taxi. One space left in the back.',{cash:-800,street:3,energy:-6,phone:-5},['PATH_MPAPE']):stat('seyi','The fare and a quick phone top-up will cost a little more. Mr. Bello at Unity House owes me a call. I’ll introduce you.',{cash:-1200,street:2,connections:3,luck:1,phone:4},['PATH_MPAPE','WUSE_TECH_LEAD']))];
    case 'maitama':
      p.housing='maitama';
      return [cue('uncle','Wait at the main gate. Musa is there with the Prado. You can use the room behind the house.'),
        ...stat('narrator',lucky(.50)?'Free lodging starts tonight. Musa warns you about the nine o’clock curfew.':'Musa is fitting your box around groceries. Uncle wants an errand done once you’ve settled in.',{energy:12,connections:3},['PATH_MAITAMA','BQ_CURFEW'])];
    case 'solo':
      p.housing='solo';return [cue('courier','I’ll find my own room. Somebody mentioned Dakibiyu, behind the park.'),
        ...stat('parkman','The bike rider at the gate knows the lane. Six hundred naira. Speak to Hauwa before you pay anybody for a room.',{cash:-600,street:3,energy:-8},['PATH_SOLO','INDEPENDENT'])];
    case 'pitch':
      if(p.street>=3&&lucky(.65)){p.ppa='CBD tracker trial';return [cue('courier','Give me a week with that visitor log. If the tracker doesn’t save you time, I’ll take the letter back myself.'),...stat('kemi','Monday, eight sharp. Bring a working demo, not a slideshow.',{connections:1},['PPA_RETAINED'])];}
      p.ppa='Public school';return stat('kemi','It’s a decent idea. I still don’t have a slot. Take the letter to Zone 3; ask about the school placement.',{street:1},['PUBLIC_SERVICE']);
    case 'network':
      if(p.connections>=3){p.ppa='CBD placement';return stat('kemi','Your referral came through. Sign in at reception on Monday.',{connections:2},['PPA_RETAINED']);}
      p.ppa='Public school';return stat('narrator','Nobody picks up in time. You take the letter to Zone 3 and get a school placement instead.',{street:1},['PUBLIC_SERVICE']);
    case 'repost':
      p.ppa='Public school';return stat('narrator','The Zone 3 queue takes all morning. You leave with a public-school placement and afternoons you can use to earn something.',{energy:6,street:1},['PUBLIC_SERVICE']);
    case 'driver':
      p.hustle='Night driver';return stat('musa','Take my Corolla for the evening. First job is a battery parcel for Falmata. See how you handle that before we talk about airport runs.',{street:1},['NIGHT_DRIVER']);
    case 'trader':
      p.hustle='Banex ledger';return stat('chuka','Come help me square the POS ledger tomorrow. If you’re passing Kado tonight, Musa has a parcel for one of our market traders.',{cash:5000,connections:1},['WUSE_TRADER']);
    case 'cds':
      p.hustle='CDS media';return stat('danjuma','Come to Guzape with your team on Thursday. Bring the figures from your cleanup. Tonight, Falmata at the market needs a hand.',{connections:3},['POLITICAL_AIDE']);
    default:
      if(key.startsWith('dest:')){
        const id=key.slice(5),ending=leads[id];
        if(ending?.test(p)){p.destiny=id;return [cue('narrator',ending.out)];}
        if(id==='open'){p.destiny='open';return [cue('courier','I don’t have to say yes to the first thing. I’ll stay another week and see who calls.')];}
      }
      return [];
  }
}
export const localScenes=new Set(['luggage','parkGate','pickup','recipient','foreman','supply','stall','closing']);
export const campaignCast={
  narrator:{name:'Narrator',role:'The service year'},
  parkman:{name:'Chidi',role:'Jabi park porter',shape:'tunde',height:1.08,colors:{jacket:0x937653,trim:0xd2ab75,pants:0x3b4655,knee:0x515769,cap:0x4e5753}},
  ngozi:{name:'Mama Ngozi',role:'Fellow passenger',shape:'amina',height:.97,colors:{jacket:0x82596b,trim:0xc6a56f,pants:0x4f394c,knee:0x4f394c,wrap:0xb46656}},
  seyi:{name:'Seyi',role:'University friend'},uncle:{name:'Uncle Benson',role:'On the phone'},
  kemi:{name:'Mrs. Kemi',role:'CBD reception'},chuka:{name:'Chuka',role:'Banex trader'},danjuma:{name:'Hon. Danjuma',role:'CDS contact'},
};
