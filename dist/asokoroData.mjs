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
 hannah:{contact:'hannah',objective:'Meet Hannah at Garden Estate Desk',line:'Ada said you brought the traders in before the noise started. Good. Two offices filed different copies of the same order. I can get you a reference number, not a favour.',choices:[go('Take the reference number','register')]},
 kemi:{contact:'kemi',objective:'Meet Kemi at City Desk Annex',line:'Zainab sent me the correction you got signed. Now the people who filed the missing names say there were two versions of the order. Can you get us the registered copy?',choices:[go('Take the signed correction','register')]}
};
export const asokoroArc=[
 {id:'wrong-copy',title:'The Wrong Copy',pay:4300,energy:5,next:'before-the-bell',steps:{
  ...desk,register:{contact:'ladan',objective:'Request the dated registry entry',line:'Both copies have a stamp. Only one has the date it actually entered the register. Look at the entry, not the letterhead. Here; make sure you read it properly.',choices:[go('Read the dated entry',null)]}
 }},
 {id:'before-the-bell',title:'Before the Bell',pay:6200,energy:8,next:'on-the-record',from:'load',sender:'ladan',steps:{
  load:{contact:'ladan',objective:'Collect the exhibit folder at Records',line:'The clerk can add the exhibit before the bell. The water on that road has already ruined one copy; these sheets are loose. Give yourself space and don’t rush the turns.',choices:[go('Load the exhibit folder','deliver')]},
  deliver:{contact:'ngozi',objective:'Bring the exhibit to Hearing House intact',line:'You made it. Leave the folder here, flat. I’ll check the pages before anybody starts arguing about what they say.',choices:[go('Hand over the folder',null)]}
 },delivery:{seconds:105,minimum:45,retry:'Records Room'}},
 {id:'on-the-record',title:'On the Record',pay:8100,energy:6,next:null,from:'read',sender:'ngozi',steps:{
  read:{contact:'ngozi',objective:'Compare the two entries with Ngozi',line:'Entry 12 opens a review. Entry 21 closes it, but 21 was withdrawn. People keep quoting the bigger number as if it’s the latest decision. Which entry is still valid?',choices:[
   {id:'12',label:'Entry 12: review open',next:'decision'},
   {id:'21',label:'Entry 21: review closed',feedback:'Ngozi: That one was withdrawn. Read the entries again; which order is still in force?'}
  ]},
  decision:{contact:'ngozi',objective:'Tell Ngozi how to release the correction',line:'We can publish a redacted summary, or send the signed record to the oversight committee first. Either way, nobody’s home address goes into a public document.',choices:[
   {id:'publish',label:'Publish the redacted summary',next:null,flag:'asokoro-public-summary',ending:true},
   {id:'review',label:'Send the signed record for review',next:null,flag:'asokoro-committee-review',ending:true}
  ]}
 }}
];
export const asokoroWork={id:'file-run',title:'Desk-to-Desk File Run',pay:2800,energy:4,from:'pickup',sender:'ladan',
 delivery:{seconds:105,minimum:45,retry:'Records Room'},steps:{
  pickup:{contact:'ladan',objective:'Pick up today’s file bag at Records',line:'Just the internal bag today. The hearing clerk will log it and sign your delivery slip.',choices:[go('Load today’s file bag','deliver')]},
  deliver:{contact:'ngozi',objective:'Deliver today’s file bag to Hearing House',line:'Right on time. Here’s your signed slip.',choices:[go('Collect the signed delivery slip',null)]}
 }};
export const asokoroEndings={
 publish:{sender:'kemi',text:'The summary’s up, names and addresses removed. The traders are quoting the decision now, not the rumour.'},
 review:{sender:'hannah',text:'The committee logged the signed record this morning. They’ve asked the traders to bring a representative. This time they have to hear them.'}
};
