import {RidePhase,quoteFare,health,crashImpact,medicalBill,harshWear} from './taxiDispatch.mjs';
import {passengerPersona} from './portraits.mjs';
import {places,routeBetween} from './cityMap.mjs';
const section=(at,task)=>({at,task});
const question=(at,task,choices,correct)=>({at,task,choices,correct});
export const hustles=[
 {id:'phone',site:'repair',title:'Phone repair',speaker:'Ifeanyi · Repairs',kind:'Diagnostic accuracy',unit:'checks',pay:3000,energy:11,limit:115,min:2,
  opening:'A customer brought a phone that won’t charge. Find the cause before you order parts.',
  steps:[
   question('repair','It charges on the bench supply. What do you try next?',['Test a known-good cable and adapter','Order a new screen','Erase the customer’s files'],0),
   question('repair','A different cable works. What goes on the job card?',['Replace the charging port','Record the failed cable and retest','Quote a battery without checking'],1),
   question('repair','Before calling the customer?',['Return it without a final test','Reset it for practice','Verify stable charging with their replacement'],2)]},
 {id:'it',site:'office',title:'Office IT support',speaker:'Mr. Bello · Unity House',kind:'Tickets resolved',unit:'checks',pay:3550,energy:13,limit:120,min:2,
  opening:'Three staff are stuck before a meeting. Start with the simplest check that fits the report.',
  steps:[
   question('office','One PC can’t print; everyone else can. First check?',['Reboot the whole network','Check that PC’s printer queue','Replace the printer'],1),
   question('office','An invited external user can’t open a file. What is safe?',['Make the whole folder public','Send your own password','Verify their account and grant only file access'],2),
   question('office','The meeting room has no sound. What do you check first?',['Selected output and mute','Delete the calendar invite','Restart every PC'],0)]},
 {id:'proof',site:'print',title:'Print-shop proof runner',speaker:'Nneka · Print & Copy',kind:'Proof checks',unit:'checks',pay:3150,energy:11,limit:220,min:2,
  opening:'Unity House needs a clean proof approved before we print 200 copies.',
  steps:[
   section('print','Collect the signed order and a single proof.'),
   question('office','The client asked for an A5 handout and the proof says A4. What do you confirm?',['The shop’s opening hours','Page size and revised proof before production','Nothing; send 200 to print'],1),
   question('print','Approval says “A5, double-sided”. Set the production job.',['A5, duplex','A4, single-sided','A5, blank backs'],0)]},
 {id:'produce',site:'market',title:'Produce restock',speaker:'Bisi · Wuse Market',kind:'Fresh-crate checks',unit:'checks',pay:4250,energy:16,limit:170,min:2,
  opening:'Pick up fresh produce at Jabi, keep it intact on the drive and sort it before opening the stall.',
  steps:[
   section('wholesale','Collect the fresh crates at Jabi Wholesale.'),
   question('market','The most delicate crate belongs where?',['Under the heaviest load','On top, secured from sliding','In an unmarked pile'],1),
   question('market','A few tomatoes are bruised. What do you do?',['Separate and record them','Hide them at the bottom','Sell everything as first grade'],0)]},
 {id:'clinic',site:'clinic',title:'Clinic records audit',speaker:'Taiwo · Clinic Records',kind:'Verified findings',unit:'checks',pay:3800,energy:13,limit:120,min:2,
  opening:'We’re reconciling a fictional training register before the afternoon meeting.',
  steps:[
   question('clinic','Two rows share the same ID and visit date. What next?',['Flag for review against the original','Delete both','Count both as different people'],0),
   question('clinic','The register shows 46 visits; the summary shows 64. What do you present?',['Use 64 because it is larger','Recount and explain the difference','Average them'],1),
   question('clinic','Which output can go on the public board?',['Full names and IDs','A photo of the register','An anonymized aggregate'],2)]},
 {id:'events',site:'studio',title:'Event crew',speaker:'Dara · Maitama Events',kind:'Setup checklist',unit:'checks',pay:5100,energy:20,limit:330,min:2,
  opening:'Tonight’s reception needs printed place cards and a sound check. Doors open on a schedule.',
  steps:[
   section('print','Pick up the box of guest cards.'),
   question('studio','Before opening doors, which check avoids the biggest delay?',['Pack the microphones away','Run the sound check and test both voices','Wait for guests to report a problem'],1),
   question('studio','There are 12 reserved seats but only 10 cards. What do you do?',['Ask the coordinator for the two missing names','Invent names','Remove two seats'],0)]},
 {id:'tailor',site:'tailor',title:'Tailor’s fitting assistant',speaker:'Hauwa · Dakibiyu Alterations',kind:'Fit checks',unit:'checks',pay:3450,energy:12,limit:170,min:2,
  opening:'A customer needs a NYSC uniform adjusted. Bring the right thread from Wuse and check the fit.',
  steps:[
   section('market','Pick up olive thread and spare buttons from the stall.'),
   question('tailor','The chalk mark is for a 3 cm shorter hem. What do you do first?',['Cut immediately','Pin and have the customer try it on','Shorten both sleeves'],1),
   question('tailor','After the fitting?',['Bag it without checking','Mark the original length as done','Check both legs are even and attach the collection tag'],2)]},
 {id:'kitchen',site:'emab',title:'Suya stand prep',speaker:'Aisha · Emab',kind:'Order accuracy',unit:'checks',pay:2900,energy:14,limit:100,min:2,
  opening:'The lunchtime queue is building. Start the prep and assemble a mock order without swapping anyone’s requests.',
  steps:[
   question('emab','First order: two wraps, one without onions. What’s the ticket?',['Mark one separately, no onions','Make both without onions','Guess which one when serving'],0),
   question('emab','A customer says they cannot have peanuts. What is safest?',['Serve and say it’s probably fine','Check ingredients and cross-contact; don’t serve if unsure','Scrape the seasoning off'],1),
   question('emab','Four wraps are prepaid. Three went out. How many remain?',['Three','Two','One'],2)]},
 {id:'stock',site:'plaza',title:'Banex inventory count',speaker:'Chika · Banex',kind:'Ledger checks',unit:'checks',pay:4100,energy:16,limit:125,min:2,
  opening:'Do a stock count before the delivery van leaves. If a carton is missing, note it rather than inventing a number.',
  steps:[
   question('plaza','Three cartons hold eight chargers each. One unit is missing. What’s on hand?',['24','23','25'],1),
   question('plaza','The delivery note says 24. How do you sign?',['Record received quantity and the discrepancy','Sign for 24 without a note','Destroy the note'],0),
   question('plaza','Two versions have similar packaging. What do you compare?',['The font color','The shelf position','The SKU against the order'],2)]},
 {id:'cleanup',site:'wusepark',title:'Crescent Green cleanup',speaker:'Femi · Crescent Green',kind:'Collections made',unit:'stops',pay:4050,energy:17,limit:195,min:3,
  opening:'The neighborhood association pays for a clean three-stop pickup, not for dumping everything at the first curb.',
  steps:[
   section('wusepark','Sort the bags at Crescent Green.'),
   section('emab','Collect the forecourt’s sealed recycling bags.'),
   section('cleanupdrop','Drop the sorted sacks at the service yard.')]},
];
const byId=Object.fromEntries(hustles.map(h=>[h.id,h]));
const clamp=(x,min,max)=>Math.min(max,Math.max(min,x));
export function newSurvival(){
 return {discovered:[],progress:{},job:null,lastResult:null,total:0,departure:null,housed:false,carMode:'pool',vehicleHealth:100,driverHealth:100,
   ride:{enabled:false,totaled:false,health:100,completed:0,failed:0,stars:0,earnings:0,serial:0,streak:0,trip:null,report:null}};
}
export function reviveSurvival(raw){
 const def=newSurvival();return {...def,...raw,vehicleHealth:health(raw?.vehicleHealth,raw?.carMode==='taxi'&&raw?.ride?.enabled?health(raw.ride.health):100),driverHealth:health(raw?.driverHealth),ride:{...def.ride,...raw?.ride}};
}
export function discoverJobs(c,id){
 const s=c.survival;
 const found=hustles.filter(h=>h.site===id&&!s.discovered.includes(h.id));
 for(const h of found)s.discovered.push(h.id);return found;
}
export function jobById(id){return byId[id];}
export function jobLevel(stats){return !stats?.wins?'New lead':stats.wins>=5?'Specialist':stats.wins>=2?'Trusted':'Starter';}
const outcome=(id,text,target=null,extra={})=>({id,text,target,...extra});
function credit(s,amount){
 const paid=Math.min(s.debt??0,Math.floor(amount*.25));s.debt=(s.debt??0)-paid;s.cash+=amount-paid;
 return amount-paid;
}
export function jobAction(c,site,action,clock){
 const s=c.survival,j=s.job,h=byId[j?.id];
 if(action.startsWith('startjob:')){
   const h=byId[action.slice(9)];
   if(!h||h.site!==site||s.job||s.ride.trip||!s.discovered.includes(h.id)||s.progress[h.id]?.day===c.day)return outcome('blocked','This job is not available right now.');
   if(c.energy<h.energy)return outcome('tired','You need at least '+h.energy+'% energy for '+h.title+'. Eat or rest first.','home');
   s.job={id:h.id,step:0,score:0,damage:0,start:clock};
   return outcome('jobstart',h.title+' started. '+h.steps[0].task,h.steps[0].at);
 }
 if(action==='dropjob'){
   if(!h||!j)return outcome('blocked','No job to cancel.');
   return finishJob(c,false,'You cancelled the job. Other opportunities are still open.',false);
 }
 if(action==='jobbonus'){
   if(!h||!j||j.bonusStep===j.step)return outcome('blocked','No craft bonus available.');
   j.bonusStep=j.step;
   const paid=credit(c,450);
   return outcome('jobbonus','Precision check verified · +₦'+paid.toLocaleString('en-NG')+' bonus.');
 }
 const step=h?.steps[j.step];
 if(!step||site!==step.at)return outcome('blocked','You’re at the wrong stop for this step.');
 if(clock-j.start>=h.limit)return finishJob(c,false,'The deadline passed.',false);
 if(step.choices){
   const n=Number(action.split(':')[1]);
   if(!action.startsWith('jobanswer:')||!Number.isInteger(n)||n<0||n>=step.choices.length)return outcome('blocked','Choose one of the listed answers.');
   if(n===step.correct)j.score++;
 } else {if(action!=='jobcollect')return outcome('blocked','Use the marked action.');j.score++;}
 j.step++;
 if(j.step<h.steps.length){
   const next=h.steps[j.step];
   return outcome('jobstep',h.title+' · '+j.step+'/'+h.steps.length+' done. '+next.task,next.at);
 }
 const passed=j.score>=h.min&&j.damage<52;
 return finishJob(c,passed,passed?'Job done.':j.damage>=52?'Too much damage during the run.':'Too many checks were missed.',true);
}
export function finishJob(c,win,message,countEnergy){
 const s=c.survival,j=s.job,h=byId[j?.id];
 if(!j||!h)return outcome('blocked','There is no active job.');
 const stats=s.progress[h.id]??={wins:0,tries:0,best:0,earned:0,day:0};
 stats.tries++;stats.day=c.day;
 stats.best=Math.max(stats.best,j.score);let pay=0;
 if(countEnergy)c.energy=Math.max(0,c.energy-h.energy);
 if(win){
   stats.wins++;s.total++;
   pay=credit(c,Math.round(h.pay*(.80+.20*j.score/h.steps.length+.06*Math.min(3,stats.wins-1))));stats.earned+=pay;
   c.street=(c.street??0)+(stats.wins===2?1:0);
 }
 s.lastResult={title:h.title,score:j.score,max:h.steps.length,win,pay};s.job=null;
 return outcome(win?'jobwin':'jobfail',message+' '+j.score+'/'+h.steps.length+' '+h.unit+(win?' · ₦'+pay.toLocaleString('en-NG')+' earned · '+jobLevel(stats):' · No payout.'));
}
const names=['Nafisa','Chinedu','Sade','Ibrahim','Kemmy','Obinna','Tosin','Halima'];
const lanes=[['mpapePickup','emab'],['emab','ap'],['ap','office'],['office','clinic'],['clinic','market'],['market','plaza'],['plaza','studio'],['studio','benson'],['benson','office']];
const extraLanes=[['mpapePickup','secretariat'],['wusepark','hearing-house'],['market','lakeboard'],['office','lugbe-park'],['studio','lugbe-hub'],['ap','estate-desk']];
function ridePool(c,allDistricts){
  const unlocked=new Set(c.lakefront?.unlocked_districts??[]);
  return lanes.concat(extraLanes.filter(([,to])=>{
    const dst=places[to];
    if(!dst)return false;
    if(allDistricts)return true;
    if(dst.lugbe)return unlocked.has('lugbe');
    if(dst.asokoro)return unlocked.has('asokoro');
    if(dst.lake)return unlocked.has('jabi-lakefront');
    return true;
  }));
}
export function quoteNextRide(c,p,opts={}){
 const r=c.survival.ride;
 if(!r.enabled||r.totaled||r.trip||c.survival.job||c.gig||c.fuel<=0)return null;
 const pool=ridePool(c,opts.allDistricts);
 const slot=r.serial+(opts.offset??0);
 const pair=pool[slot%pool.length],from=places[pair[0]],to=places[pair[1]];
 const approach=routeBetween(p,from).distance,meters=routeBetween(from,to).distance,totalMeters=Math.round(approach+meters);
 const name=names[slot%names.length],persona=passengerPersona(name);
 const baseQuote=quoteFare(meters,to.id,opts);
 const mult=persona.fareMult*(baseQuote.surge>1?(persona.nightMult??1):1);
 const fare=mult===1?baseQuote.fare:Math.round(baseQuote.fare*mult/50)*50;
 const pickupLimit=Math.max(32,Math.ceil((25+approach/10)*(persona.timeMult??1)));
 return {slot,from,to,name,trait:persona.trait,roleType:persona.roleType,persona,approach,meters,totalMeters,pickupLimit,etaSec:Math.max(18,Math.ceil(totalMeters/14)),...baseQuote,fare};
}
export function quoteRideOffers(c,p,count=3,opts={}){
  const offers=[],seen=new Set();
  for(let offset=0;offers.length<count&&offset<10;offset++){
    const q=quoteNextRide(c,p,{...opts,offset});
    if(!q)break;
    const key=q.from.id+'>'+q.to.id;
    if(seen.has(key))continue;
    seen.add(key);offers.push(q);
  }
  return offers;
}
export function skipRideOffer(c){const r=c.survival.ride;if(r&&!r.trip)r.serial++;}
export function receiveRide(c,p,clock,opts={}){
 const r=c.survival.ride;
 const q=quoteNextRide(c,p,opts);
 if(!q)return outcome('blocked','Ride requests aren’t available.');
 r.serial=q.slot+1;
 const per=q.persona??passengerPersona(q.name);
 r.trip={from:q.from.id,to:q.to.id,name:q.name,trait:q.trait,roleType:q.roleType,stage:RidePhase.AWAITING_PICKUP,deadline:clock+q.pickupLimit,fare:q.fare,tier:q.tier,surge:q.surge??1,
  meters:q.meters,comfort:100,lastSpeed:0,lastTurn:0,harsh:0,impact:0,timeMult:per.timeMult??1,decelMult:per.decelMult??1,speedMult:per.speedMult??1,tipMult:per.tipMult??1,dropStart:clock,dropLimit:0};
 return outcome('rideaccept','New ride · '+r.trip.name+' · '+q.from.short+' → '+q.to.short+' · ₦'+r.trip.fare.toLocaleString('en-NG')+' ('+r.trip.tier+')',q.from.id);
}
export function rideAt(c,spot,clock,slow){
 const r=c.survival.ride,t=r.trip;
 if(!t||!slow||spot!==(t.stage==='pickup'?t.from:t.to))return outcome('blocked','Stop at the marked curb.');
 if(clock>=t.deadline)return failRide(c,'The passenger cancelled after waiting.');
 if(t.stage==='pickup'){
   t.dropStart=clock;t.dropLimit=Math.max(48,Math.ceil((30+t.meters/9)*(t.timeMult??1)));
   t.stage=RidePhase.IN_TRANSIT;t.deadline=clock+t.dropLimit;t.lastSpeed=0;t.lastTurn=0;
   return outcome('rideboard',t.name+' is aboard. Brake gently, ease through bends, and head to '+places[t.to].short+'.',t.to);
 }
 const stars=clamp(Math.round(t.comfort/20),1,5);
 const baseFare=t.fare??quoteFare(t.meters,t.to).fare;
 r.streak=stars>=4?(r.streak??0)+1:0;
 const streakBonus=r.streak>=2?Math.min(1200,(r.streak-1)*350):0;
 const earlyBonus=(t.timeMult??1)<.9&&t.dropLimit&&clock<=t.dropStart+t.dropLimit*.72?250:0;
 const starTip=stars>=4?Math.round((baseFare*(stars===5?.16:.07)*(t.tipMult??1))/10)*10+earlyBonus:0;
 const tip=starTip+streakBonus;
 const booster=c.upgrades?.scanner?Math.round((baseFare+tip)*.15):0;
 const pay=credit(c,baseFare+tip+booster);
 r.report={name:t.name,stars,pay,baseFare,tip,streakBonus,booster,streak:r.streak,tier:t.tier??'Standard',surge:t.surge??1,meters:t.meters,comfort:Math.round(t.comfort),harsh:t.harsh,impacts:t.impact};
 r.completed++;r.stars+=stars;r.earnings+=pay;r.trip=null;c.energy=Math.max(0,c.energy-4);
 return outcome('ridepaid',t.name+' rated the ride '+stars+'/5 · '+(t.meters/1000).toFixed(2)+' km · ₦'+pay.toLocaleString('en-NG')+(tip?' including tip.':'.'),null,{report:r.report});
}
export function failRide(c,why){
 const r=c.survival.ride;if(r.trip){r.failed++;r.streak=0;r.trip=null;}return outcome('ridefailed',why+' No fare was paid.');
}
export function tickSurvival(c,now){
 const s=c.survival,t=s.ride.trip,j=s.job;
 if(t&&now>=t.deadline)return failRide(c,t.stage==='pickup'?'Pickup time ran out.':'Drop-off time ran out.');
 if(j&&now>=j.start+byId[j.id].limit)return finishJob(c,false,'The deadline passed. Try a different job or wait for tomorrow.',false);
 return null;
}
export function rideMotion(c,dt,speed,turn){
 const t=c.survival.ride.trip;
 if(t?.stage!=='drop'||dt<=0)return;
 const v=Math.abs(speed),decel=(t.lastSpeed-v)/dt;
 const damp=c.upgrades?.suspension?.65:1;
 const decelStress=Math.max(0,decel-12)*.18*(t.decelMult??1);
 const moveStress=(Math.max(0,Math.abs(turn)*v-8)*.62+Math.max(0,v-20)*.34)*(t.speedMult??1);
 const stress=(decelStress+moveStress)*damp;
 if(stress>0){t.comfort=Math.max(0,t.comfort-stress*dt);t.harsh+=dt;}
 t.lastSpeed=v;t.lastTurn=turn;
}
export function streetDamage(c,impact){
 const s=c.survival,r=s.ride;
 const eff=c.upgrades?.suspension?impact*.75:impact;
 if(s.job&&['produce','events','proof','tailor'].includes(s.job.id))s.job.damage+=Math.round(eff*2.8);
 if(s.carMode!=='seyi')return roadDamage(c,eff);
 if(!r.enabled||r.totaled)return null;
 r.health=Math.max(0,r.health-Math.max(3,Math.round(eff*2.25)));
 if(r.trip?.stage==='drop'){r.trip.comfort=Math.max(0,r.trip.comfort-Math.max(8,eff*2.15));r.trip.impact++;}
 if(r.health<=25){
   r.totaled=true;r.enabled=false;s.carMode='pool';
   const response=failRide(c,'The car is too damaged and Seyi took it off the app. Use the shared runabout to look for other work.');
   return {...response,id:'ridewreck'};
 }
 return outcome('ridedamage','Borrowed car condition: '+r.health+'%');
}

// Fleet cars can be destroyed; Seyi's borrowed car keeps its older 25% recall contract.
export function clearDrivingWork(c,reason){
 const ride=failRide(c,reason);
 if(c.survival.job)finishJob(c,false,reason,false);
 if(c.gig){c.gig=null;c.late=(c.late??0)+1;}
 if(c.order){if(c.order.stage==='collect')c.cash+=c.order.quote??0;c.order=null;}
 return ride;
}
export function takeStreetTaxi(c,p,clock,opts={}){
 const s=c.survival,r=s.ride;
 clearDrivingWork(c,'Previous work cancelled.');
 s.carMode='taxi';s.vehicleHealth=100;r.health=100;r.enabled=true;r.totaled=false;
 return receiveRide(c,p,clock,opts);
}
function wreckResponse(c,state){
 const s=c.survival;
 clearDrivingWork(c,'Vehicle lost.');
 if(state.hospitalized){
  const bill=medicalBill(c.cash);c.cash=bill.cash;
  c.fuel=Math.max(32,c.fuel);c.energy=Math.max(50,c.energy);
  s.driverHealth=100;s.vehicleHealth=100;s.ride.health=100;
  return outcome('hospitalized','Hospital recovery · medical bill ₦'+bill.paid.toLocaleString('en-NG')+' · No fare paid.',null,{exploded:state.exploded,bill:bill.paid});
 }
 s.vehicleHealth=100;s.ride.health=100;c.fuel=Math.max(20,c.fuel);
 return outcome('exploded','Vehicle destroyed. No fare paid. Replacement vehicle delivered to a safe stop.',null,{exploded:true});
}
export function roadDamage(c,impact){
 const s=c.survival,r=s.ride;
 const state=crashImpact(s.vehicleHealth,s.driverHealth,impact);
 s.vehicleHealth=state.vehicleHealth;s.driverHealth=state.driverHealth;
 if(s.carMode==='taxi'||s.carMode==='owned')r.health=Math.ceil(s.vehicleHealth);
 if(r.trip?.stage===RidePhase.IN_TRANSIT){r.trip.comfort=Math.max(0,r.trip.comfort-Math.max(8,impact*2.15));r.trip.impact++;}
 if(state.exploded||state.hospitalized)return wreckResponse(c,state);
 return outcome('ridedamage','Vehicle '+Math.ceil(s.vehicleHealth)+'% · Driver '+Math.ceil(s.driverHealth)+'%');
}
export function roughDrivingDamage(c,dt,speed,turn){
 const s=c.survival;if(s.carMode==='seyi')return null;
 const wear=harshWear(dt,speed,turn);if(!wear)return null;
 const state=crashImpact(s.vehicleHealth,s.driverHealth,wear/2.25);
 s.vehicleHealth=state.vehicleHealth;s.driverHealth=state.driverHealth;
 if(s.carMode==='taxi'||s.carMode==='owned')s.ride.health=Math.ceil(s.vehicleHealth);
 return state.exploded?wreckResponse(c,state):null;
}
