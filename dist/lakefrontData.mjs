// Fictional access roads and businesses, deliberately not a replica of any real control point.
export const lakeNodes={50:[-566,-252],51:[-566,-105],52:[-566,0]};
export const lakeRoads=[[50,5,9,'Lakefront Approach'],[50,51,7.7,'Lake Service Road'],[51,52,7.7,'Boardwalk Road'],[52,10,9,'Jabi Return Road']];
export const lakeStops=[
 {id:'lakestores',name:'Lakefront Stores',short:'Stores',area:'Jabi Lakefront · Workers’ landing',x:-566,z:-190,side:1,axis:'v',color:0xffc27e,landmark:true,lake:true},
 {id:'lakegate',name:'Lakefront Service Gate',short:'Service Gate',area:'Jabi Lakefront · Service road',x:-566,z:-134,side:-1,axis:'v',color:0x9ee6d2,landmark:true,lake:true},
 {id:'lakeboard',name:'Boardwalk Cooperative',short:'Boardwalk',area:'Jabi Lakefront · Boardwalk',x:-566,z:-56,side:-1,axis:'v',color:0xffae82,landmark:true,lake:true},
 {id:'lakeoffice',name:'Lakefront Office',short:'Lake Office',area:'Jabi Lakefront · Return Road',x:-485,z:0,side:-1,axis:'h',color:0x91d5f7,landmark:true,lake:true}
];
export const contacts={
 zainab:{name:'Zainab · Lakefront Cooperative',site:'lakeboard',faction:'cooperative'},
 yakubu:{name:'Yakubu · Service Gate',site:'lakegate',faction:'taskforce'},
 ada:{name:'Ada · Lakefront Office',site:'lakeoffice',faction:'estate'},
 emeka:{name:'Emeka · Stores',site:'lakestores',faction:'cooperative'},
};
const step=(contact,objective,line,label,extra={})=>({contact,objective,line,choices:[{id:'continue',label}],...extra});
export const lakeArc=[
 {id:'white-receipt',title:'The White Receipt',sender:'zainab',next:'after-closing',pay:3100,energy:5,unlock:['jabi-lakefront'],flags:['receipt-recorded'],steps:[
  step('zainab','Meet Zainab at the boardwalk','One receipt says paid, the other says outstanding. Same stall. If I raise my voice they’ll say I’m making trouble. Will you help me check the copy?','Take the receipt'),
  step('emeka','Check the counterfoil at Lakefront Stores','See this number? It’s the same one. They charged the stall twice, not the whole row. Take the signed copy, abeg.','Collect the signed copy'),
  step('ada','Have the Lakefront Office log the duplicate','I’ll correct this one and give you an acknowledgement. Keep it. Nobody should have to explain the same payment twice.','Log the discrepancy')
 ]},
 {id:'after-closing',title:'After Closing',sender:'emeka',next:'names-on-board',pay:4500,energy:9,flags:['lights-delivered'],steps:[
  step('emeka','Collect the backup lights before the crew leaves','Zainab’s stall lights cut out. I’ve boxed the charged spares. She needs them before the crew packs up.','Load the spare lights',{startsTimer:105}),
  step('yakubu','Check in at the service gate','Hello. We’re logging service deliveries. Is there anyone expecting this box?','Show Zainab’s delivery note',{clears:8,requiresStill:true}),
  step('zainab','Bring the lights to Zainab','Set them by the till. Now the crew can count stock properly. And see this notice: they’ve changed tomorrow’s stall list.','Hand over the lights')
 ]},
 {id:'names-on-board',title:'Names on the Board',sender:'zainab',next:null,pay:5400,energy:8,flags:['lakefront-arc-complete'],steps:[
  step('zainab','Read the new stall list with Zainab','Two names are missing. Mine’s not one of them. If we leave it like this, tomorrow they’ll say nobody objected.','Read the two records'),
  step('ada','Get the names checked at the Lakefront Office','I can reopen the list in a small meeting. Or I can issue a public correction. The traders should know what each choice costs.','Ask for the correction options'),
  step('zainab','Choose how the correction is recorded','A private meeting gets the stalls reopened quietly. A public correction tells every trader what happened, but the estate office won’t thank us. Which way?',null,{
   choices:[
    {id:'meeting',label:'Request a private meeting',flag:'correction-private',standing:{cooperative:1,estate:2},heat:-15,reply:'We’ll take both traders into the meeting. Ada said put their names first on the agenda.'},
    {id:'public',label:'Request a public correction',flag:'correction-public',standing:{cooperative:3,estate:-2},heat:12,reply:'I’ll pin the signed correction where everyone can read it. If the office calls, tell them they signed it.'}
   ]
  })
 ]}
];
export const lakeFollowup={
 meeting:{sender:'ada',text:'Both traders are back on the list. Zainab has the signed copy. I’ll call if the committee tries to move the meeting.'},
 public:{sender:'zainab',text:'The correction’s up. The two stalls are open. Ada says the office wants every future request in writing. Fair enough.'}
};
