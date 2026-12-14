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
 {id:'white-receipt',title:'The Double Ledger',sender:'zainab',next:'after-closing',pay:3100,energy:5,unlock:['jabi-lakefront'],flags:['receipt-recorded'],steps:[
  step('zainab','Check the double-billed receipt with Zainab','See this? Two stamped bills for one Lakefront bay—and nobody at the gate knows where the second cut goes. Park touts are taxing us twice in silence. Help me pull the paper trail?','Inspect the receipt'),
  step('emeka','Pull the real counterfoil at Lakefront Stores','Same serial number, different ink. Somebody is skimming every crate between Jabi and Wuse and pocketing half before dawn. Take the original counterfoil—keep it dry.','Collect the original counterfoil'),
  step('ada','Have Lakefront Office lock in the clean audit','I’ll stamp the true single ledger and log who forged the extra tax. Hold on to this receipt—now nobody skims your wheels at Jabi without a signature.','Lock the clean ledger')
 ]},
 {id:'after-closing',title:'Midnight Pipeline',sender:'emeka',next:'names-on-board',pay:4500,energy:9,flags:['lights-delivered'],steps:[
  step('emeka','Run direct trader batteries past the middlemen','Park enforcers cut power at the back row to push their high-interest middleman rate. I’ve packed clean crates straight from wharf—get them to Zainab before closing, zero detours.','Load direct cargo',{startsTimer:105}),
  step('yakubu','Clear Yakubu’s taskforce gate cleanly','Engines idle. Gate patrol is shaking down late vans for “night permits.” Sit dead still, show Ada’s clean paper, and give them nothing to reach for.','Flash clean gate pass',{clears:8,requiresStill:true}),
  step('zainab','Deliver pure stock straight to Zainab','Straight off the truck, half the market cost, zero tout hands on it. Every trader down this pier is asking whose pipeline just beat the cartel. Now check tomorrow’s rigged list.','Complete direct offload')
 ]},
 {id:'names-on-board',title:'The Board Takeover',sender:'zainab',next:null,pay:5400,energy:8,flags:['lakefront-arc-complete'],steps:[
  step('zainab','Inspect the rigged stall list with Zainab','They scrubbed two traders off tomorrow’s board—warning the rest of us not to bypass their middlemen. If we stay quiet tonight, they own Wuse by sunrise.','Read the rigged board'),
  step('ada','Check your leverage at Lakefront Office','We’ve got enough dirt to corner their racket. I can lock the syndicate in a closed room quietly, or pin the signed names outside for every street trader in Abuja to rally behind.','Weigh the play'),
  step('zainab','Claim Jabi Lakefront under your banner','Cut a quiet backroom truce that spares both bays without sirens, or pin the exposure at the gate so every trader in Abuja sees you break the middlemen. Your call.',null,{
   choices:[
    {id:'meeting',label:'Cut a quiet backroom truce (Keep noise low)',flag:'correction-private',standing:{cooperative:1,estate:2},heat:-15,reply:'Clean suits, closed door. Both bays stay open, nobody goes to jail, and Asokoro gatekeepers notice how quietly you handle heat.'},
    {id:'public',label:'Pin the exposure publicly (Seize the street)',flag:'correction-public',standing:{cooperative:3,estate:-2},heat:12,reply:'Pinned on the iron gate at midnight. Every market driver in Jabi just saw you break the skimmers in public—watch the big boys call tomorrow.'}
   ]
  })
 ]}
];
export const lakeFollowup={
 meeting:{sender:'ada',text:'Zero sirens, zero leaks. Both stalls are back on the grid, and Hannah in Asokoro just asked for the name behind that quiet truce.'},
 public:{sender:'zainab',text:'By 06:00 every driver at Wuse read the gate notice. You’ve got half the cooperative loyal—and Kemi at City Desk says Asokoro is already nervous.'}
};
