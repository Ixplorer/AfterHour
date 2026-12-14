const bound=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const cue=(who,text)=>({who,text});
const choice=(who,text,choices)=>({...cue(who,text),choices:choices.map(([key,label])=>({key,label,campaign:true}))});
export const newProfile=()=>({cash:28500,energy:65,phone:18,street:2,connections:1,luck:5,housing:'',ppa:'',hustle:'',destiny:'',flags:[]});
export const money=n=>'₦'+n.toLocaleString('en-NG');
export const leads={
  politician:{title:'The City Fixer',test:p=>p.connections>=6||p.flags.includes('POLITICAL_AIDE'),why:'Build 6 connections or take Danjuma’s Guzape backchannel.',out:'Danjuma pulls you into the back rooms of Area 11. Forty-eight hours in, a ministry contractor slides a blank procurement file across the table and asks for your stamp.'},
  executive:{title:'The Clean-Front Mogul',test:p=>p.flags.some(x=>['PPA_RETAINED','WUSE_TECH_LEAD'].includes(x)),why:'Lock down a CBD placement or earn Mr. Bello’s call.',out:'Unity House puts you in a corner suite to mask your real street volume. Before your nameplate dries, two rival directors demand you pick a side in a quiet asset carve-up.'},
  civil:{title:'The Inside Gatekeeper',test:p=>p.flags.includes('PUBLIC_SERVICE')||p.luck>=8,why:'Take the Zone 3 posting or reach 8 luck.',out:'You step inside the Secretariat’s inner registry with spotless paperwork—and immediately catch a senior clerk swapping stamper numbers for his brother-in-law’s trucks.'},
  business:{title:'The Supply Baron',test:p=>p.cash>=120000||p.flags.includes('WUSE_TRADER'),why:'Stack ₦120,000 or control Chuka’s Banex ledger.',out:'You turn a quiet row behind Wuse into a direct-import depot cutting out every park middleman. Then the market taskforce knocks with a forged closure seal.'},
  logistics:{title:'The After-Hours Fleet Boss',test:p=>p.flags.includes('NIGHT_DRIVER')||p.street>=7,why:'Claim Musa’s Corolla nights or hit 7 street smarts.',out:'Musa leaves you his black book and a Corolla paid free of middlemen. When petrol queues choke Abuja at dusk, every big-ticket caller asks only for your number.'},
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
    cue('narrator','06:30 AM. Jabi Motor Park. You’re 22, fresh off the night bus with a call-up letter, ₦28,500, and 18% battery. Park agberos are already sizing up your bag.'),
    cue('parkman','Corper! Abuja get gatekeeper for everything. Drop one-k make I carry box cross the main iron.'),
    cue('ngozi','Watch how fast hands move at dawn, my dear. Pay for noise today, they tax you every week tomorrow.'),
    choice('parkman','One thousand to clear gate, or shoulder your own weight.',[['carry','Carry it myself (keep my cash)'],['porter','Pay ₦1,000 for speed']]),
  ];
  if(mode==='parkGate')return [
    cue('courier','Battery’s sitting on fifteen percent. Three numbers in this town decide where I sleep—and whose table I start under.'),
    choice('courier','Which Abuja foothold do I claim first?', [['mpape','Mpape Hill Rd — crash with Seyi & the drivers'],['maitama','Maitama BQ — take Uncle Benson’s Prado gate'],['solo','Dakibiyu — rent my own quiet room, zero favours']]),
  ];
  if(mode==='ppa')return [
    cue('narrator','Week 2. Daytime Abuja runs on locked gates and stale favours in the Central Business District. Reception is already turning away half the batch.'),
    cue('kemi','Every director here wants kickbacks or silence before they sign a desk. Give me one clean reason to put your name on the board.'),
    choice('kemi','I can reject the posting right now, or let you make your play.',[
      ['pitch','Pitch a clean audit tracker'],['network','Lean on my inside referral'],['repost','Take Zone 3 and keep my evenings free'],
    ]),
  ];
  if(mode==='phoneHustle')return [
    cue('narrator','18:47. Daylight suits lock their briefcases and go home. That’s when the real city wakes up—three messages light up your screen.'),
    choice('courier','Three doors opening after hours. Whose table do I step up to?',[
      ['driver','Take Musa’s night Corolla run'],['trader','Run Banex supply figures with Chuka'],['cds','Join Hon. Danjuma’s Guzape backchannel'],
    ]),
  ];
  if(mode==='destiny'){
    const options=Object.entries(leads).filter(([,v])=>v.test(p)).map(([k,v])=>['dest:'+k,v.title]);
    return [
      cue('narrator','Passing Out Parade, Area 10. Caps fly, but Musa isn’t in the crowd—his doctor told him to leave Abuja’s night roads to younger blood, and he sent you his black ledger.'),
      cue('courier','I walked off that bus watching touts tax strangers. Now Jabi, Wuse, and half of Area 10 know my plate—and they’re waiting for my next call.'),
      choice('courier','The middlemen think nobody replaced Musa. How do I take over the city?', options.length?options:[['dest:open','Hold my cards and carve out Open Abuja']]),
    ];
  }
  return null;
}
export function chooseCampaign(key,p,roll=Math.random){
  const lucky=base=>roll()<bound(base+(p.luck-5)*.025,.1,.92);
  const stat=(who,text,d={},f=[])=>withStats(who,text,p,d,f);
  switch(key){
    case 'carry':return stat('courier','Nobody touches my luggage. I carry my own weight.',{energy:-5,street:1});
    case 'porter':return stat('parkman','Sharp. Cross the white cabs—and ask for “along,” never “drop,” unless you want tout rate.',{cash:-1000,energy:5});
    case 'mpape':
      p.housing='mpape';
      return [cue('seyi','Catch an Along heading Mpape Hill. Forget the daytime noise—up here, drivers actually share who pays cleanly after dusk.'),
        ...(lucky(.70)?stat('narrator','Green-and-white cab, quiet back seat. You study how drivers cut corners around park collectors.',{cash:-800,street:3,energy:-6,phone:-5},['PATH_MPAPE']):stat('seyi','Top-up plus fare costs slightly more, but Mr. Bello inside Unity House owes me a clean signature.',{cash:-1200,street:2,connections:3,luck:1,phone:4},['PATH_MPAPE','WUSE_TECH_LEAD']))];
    case 'maitama':
      p.housing='maitama';
      return [cue('uncle','Stand by the steel gate. Musa’s sending his black Prado for you. Stay in the boys’ quarters—and learn who enters this estate after nine.'),
        ...stat('narrator',lucky(.50)?'Marble pillars outside, lock-and-key rules inside. Musa taps the dashboard: curfew starts at nine, real work starts after.':'You load your box beside unmarked crates in the Prado boot. Uncle expects clean favors, zero chatter.',{energy:12,connections:3},['PATH_MAITAMA','BQ_CURFEW'])];
    case 'solo':
      p.housing='solo';return [cue('courier','No big man’s curfew, no debt. Dakibiyu behind the park—I buy my own quiet.'),
        ...stat('parkman','Six hundred on bike reach lane three. Ask Hauwa before paying rent; nobody skims Dakibiyu without her nod.',{cash:-600,street:3,energy:-8},['PATH_SOLO','INDEPENDENT'])];
    case 'pitch':
      if(p.street>=3&&lucky(.65)){p.ppa='CBD tracker trial';return [cue('courier','Half your paper slips vanish between reception and procurement. Put me on your log for five days and watch who stops stealing time.'),...stat('kemi','Monday, eight sharp. Clean suit, working ledger, zero excuses.',{connections:1},['PPA_RETAINED'])];}
      p.ppa='Public school';return stat('kemi','Smart pitch, wrong timing—those directors want blind loyalty today. Go to Zone 3; keep your afternoons clear for what actually pays.',{street:1},['PUBLIC_SERVICE']);
    case 'network':
      if(p.connections>=3){p.ppa='CBD placement';return stat('kemi','Somebody heavy just cleared your file upstairs. Desk three on Monday—watch everything, say little.',{connections:2},['PPA_RETAINED']);}
      p.ppa='Public school';return stat('narrator','Upstairs closed ranks. You collect a Zone 3 posting—low profile, steady cover, free nights.',{street:1},['PUBLIC_SERVICE']);
    case 'repost':
      p.ppa='Public school';return stat('narrator','Zone 3 stamps your cover sheet. Quiet paycheck by day, full command of Abuja after 5 PM.',{energy:6,street:1},['PUBLIC_SERVICE']);
    case 'driver':
      p.hustle='Night driver';return stat('musa','Old Kado middlemen charge triple just to touch an engine crate. Take my blue Corolla tonight—run Falmata’s parcel direct, zero middlemen.',{street:1},['NIGHT_DRIVER']);
    case 'trader':
      p.hustle='Banex ledger';return stat('chuka','Fake invoices are bleeding Banex dry. Reconcile my figures tomorrow—and tonight, see Musa about moving pure battery stock past the park scouts.',{cash:5000,connections:1},['WUSE_TRADER']);
    case 'cds':
      p.hustle='CDS media';return stat('danjuma','Clean figures open doors in Maitama faster than shouting. Bring your numbers Thursday—tonight Musa needs cool hands at Night Market.',{connections:3},['POLITICAL_AIDE']);
    default:
      if(key.startsWith('dest:')){
        const id=key.slice(5),ending=leads[id];
        if(ending?.test(p)){p.destiny=id;return [cue('narrator',ending.out)];}
        if(id==='open'){p.destiny='open';return [cue('courier','No rushed deals. Abuja’s wide open—time to cut out every middleman from Jabi Lakefront to Airport Road.')];}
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
