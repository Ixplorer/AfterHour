// Fictional compound roads and institutions. No real security sites are represented.
export const asokoroNodes={53:[614,0],54:[614,234],55:[747,0],56:[747,234]};
export const asokoroRoads=[[14,53,9.8,'Asokoro Link'],[53,54,8.5,'Registry Drive'],[19,54,9.8,'Central Area Return'],
 [53,55,8.5,'Annex Avenue'],[55,56,8,'Garden Crescent'],[54,56,8.5,'Hearing Court Road']];
export const asokoroStops=[
 {id:'estate-desk',name:'Garden Estate Desk',short:'Estate Desk',x:548,z:0,side:-1,axis:'h',color:0xe9c289},
 {id:'press-annex',name:'City Desk Annex',short:'City Desk',x:688,z:0,side:1,axis:'h',color:0xb9dbe8},
 {id:'records-room',name:'District Records Room',short:'Records Room',x:614,z:105,side:1,axis:'v',color:0xbce1ce},
 {id:'hearing-house',name:'Crescent Hearing House',short:'Hearing House',x:695,z:234,side:1,axis:'h',color:0xf3c99f}
].map(x=>({...x,area:'Asokoro · '+x.short,asokoro:true,landmark:true}));
export const asokoroContacts={
 hannah:{name:'Hannah · Garden Estate Desk',site:'estate-desk'},
 kemi:{name:'Kemi · City Desk Annex',site:'press-annex'},
 ladan:{name:'Mr Ladan · District Records Room',site:'records-room'},
 ngozi:{name:'Ngozi · Hearing Clerk',site:'hearing-house'}
};
const go=(label,next)=>({id:'continue',label,next});
const desk={
 hannah:{contact:'hannah',objective:'Meet Hannah at Garden Estate Desk',line:'Ada told me you settled Jabi without waking a single siren. Impressive. Now dirty brokers in Maitama just planted cloned land-use orders to freeze your supply stops. I can hand you an inside reference number—stay invisible.',choices:[go('Take the backchannel reference','register')]},
 kemi:{contact:'kemi',objective:'Meet Kemi at City Desk Annex',line:'Zainab sent your Jabi exposure straight to our night desk. Now Asokoro middlemen claim two rival orders overwrite your bays. Pull the registered master copy before they bury it.',choices:[go('Take the press inquiry file','register')]}
};
export const asokoroArc=[
 {id:'wrong-copy',title:'The Forged Gazette',pay:4300,energy:5,next:'before-the-bell',steps:{
  ...desk,register:{contact:'ladan',objective:'Pull the dated master entry at Records',line:'Every shark in Abuja can print shiny letterhead. Only one book shows the ink date that holds in court. Read it carefully—this signature traps whoever forged against you.',choices:[go('Lock in the dated entry',null)]}
 }},
 {id:'before-the-bell',title:'Race the Bell',pay:6200,energy:8,next:'on-the-record',from:'load',sender:'ladan',steps:{
  load:{contact:'ladan',objective:'Grab the loose exhibit dossier at Records',line:'Dirty fixers want Hearing House locked before you arrive. These sheets are loose and wet weather’s outside—drive fast, take Asokoro bends silky smooth, zero impacts.',choices:[go('Stash the loose dossier','deliver')]},
  deliver:{contact:'ngozi',objective:'Land the dossier at Hearing House intact',line:'Crisp paper, cold nerves. Lay it flat before the syndicate lawyers walk in claiming nothing arrived.',choices:[go('Hand over the dossier',null)]}
 },delivery:{seconds:105,minimum:45,retry:'Records Room'}},
 {id:'on-the-record',title:'Clean Suit, Open War',pay:8100,energy:6,next:null,from:'read',sender:'ngozi',steps:{
  read:{contact:'ngozi',objective:'Expose the planted closure trap with Ngozi',line:'Somebody slipped two numbers into the record: Entry 12 opens the fraud review; Entry 21 claims the case was slammed shut—but 21 was quietly pulled last week. Rivals are bluffing with the fake close. Which entry actually holds?',choices:[
   {id:'12',label:'Entry 12: review stays active',next:'decision'},
   {id:'21',label:'Entry 21: review closed',feedback:'Ngozi: That’s the cartel decoy—21 was withdrawn. Read both lines again before we seal the room.'}
  ]},
  decision:{contact:'ngozi',objective:'Choose your Asokoro power play',line:'You’ve got dirty gatekeepers dead to rights. Seal a quiet committee accord protecting your assets behind closed doors, or release the redacted file and watch the middlemen tear each other apart.',choices:[
   {id:'publish',label:'Leak the redacted file (Burn the cartel)',next:null,flag:'asokoro-public-summary',ending:true},
   {id:'review',label:'Seal quiet committee accord (Play the clean suit)',next:null,flag:'asokoro-committee-review',ending:true}
  ]}
 }}
];
export const asokoroWork={id:'file-run',title:'After-Hours Retainer Run',pay:2800,energy:4,from:'pickup',sender:'ladan',
 delivery:{seconds:105,minimum:45,retry:'Records Room'},steps:{
  pickup:{contact:'ladan',objective:'Collect sealed evening retainer pouch',line:'High-level Asokoro cover pouch—zero markings on the outside, drop it clean at Crescent Hearing House.',choices:[go('Stash sealed retainer','deliver')]},
  deliver:{contact:'ngozi',objective:'Deliver sealed pouch to Hearing House',line:'Untouched and ahead of time. Your Asokoro cut is wired.',choices:[go('Collect signed settlement slip',null)]}
 }};
export const asokoroEndings={
 publish:{sender:'kemi',text:'Front page by dawn—not your name on it, just theirs. Three crooked brokers locked themselves in their villas, and Airport Road dispatchers are asking to meet the boss.'},
 review:{sender:'hannah',text:'The committee sealed the room in your favour before breakfast. No headlines, pure leverage—now Airport Road estate chiefs want you to straighten out their corridor.'}
};
