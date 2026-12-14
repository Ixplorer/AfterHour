import {reviveLugbe} from './lugbe.mjs';
import {reviveAsokoro} from './asokoro.mjs';
import {reviveLake} from './lakefront.mjs';
import {empireTier} from './storyFlow.mjs';
import {newSurvival,reviveSurvival,hustles,jobById,jobLevel,jobAction} from './hustles.mjs';
import {places,districts} from './cityMap.mjs';
export const ngn=n=>'₦'+Math.round(n).toLocaleString('en-NG');
export const saveKey='afterhours-abuja-city-1';
const max=(v,n)=>Math.max(v,n);
const corpus=[
  ['Sealed minister pouch','High-clearance documents crossing Abuja without tracking or park eyes.'],
  ['VIP suite deposit','An unmarked brass sample trunk waiting for quiet handoff across town.'],
  ['Direct spares run','Bypass every park tout and deliver clean engine stock straight to bay.'],
  ['Blue-chip market restock','Exclusive late-afternoon cartons for Wuse traders dodging double tax.'],
  ['Audited gazette proof','Signed registry sheets that must stay crisp and unbent in transit.'],
  ['Escrow settlement drop','No receipts on the dashboard. Just point A to point B before dusk.'],
];
const terms=[
  ['Standard',139,6600],['Rush',101,8700],['Handle with care',161,7800],['Across town',178,9300],
];
const stops=districts.filter(x=>!x.landmark&&!['home','fuel'].includes(x.id)).map(x=>x.id);
function hash(n){n=Math.imul(n^(n>>>16),0x45d9f3b);n=Math.imul(n^(n>>>16),0x45d9f3b);return(n^(n>>>16))>>>0;}
export const contractVariants=corpus.length*stops.length*(stops.length-1)*terms.length;
export function offerAt(index){
  const index0=((index%contractVariants)+contractVariants)%contractVariants;
  let n=index0;
  const variant=n%terms.length;n=Math.floor(n/terms.length);
  const type=n%corpus.length;n=Math.floor(n/corpus.length);
  const from=n%stops.length; n=Math.floor(n/stops.length);
  const to=n>=from?n+1:n;
  return {id:index0,title:corpus[type][0],brief:corpus[type][1],tag:terms[variant][0],limit:terms[variant][1],pay:terms[variant][2],from:stops[from],to:stops[to],strict:variant===2};
}
export function guildOffers(s){
  const initial=[
    {...offerAt(0),id:9000,title:'Clinic intake forms',brief:'The clinic is running low on forms. Pick up the box at Utako and take it to the Garki clinic.',tag:'Standard',limit:150,pay:7900,from:'print',to:'clinic'},
    {...offerAt(1),id:9001,title:'Studio equipment case',brief:'Collect an equipment case at Banex and drop it at the Maitama studio.',tag:'Rush',limit:106,pay:9600,from:'plaza',to:'studio'},
  ];
  if(s.day===1&&!s.gigs&&!s.late){
    initial.push(s.character==='tunde'?
      {...offerAt(2),id:9002,title:'Musa’s repeat customer',brief:'Musa recommended you after the university weekend runs. Move a sealed crate from Banex to Wuse.',tag:'Contact',limit:103,pay:9800,from:'plaza',to:'market'}:
      {...offerAt(3),id:9003,title:'Bisi’s sales ledger',brief:'Bisi remembers the records you kept at the campus IT desk. Collect her Wuse ledger and take it to Unity House.',tag:'Contact',limit:153,pay:8200,from:'market',to:'office'});
    return initial;
  }
  const idx=hash(s.seed+s.day*131+s.gigs*719+s.late*439)%contractVariants;
  return [offerAt(idx),offerAt(idx+293)];
}
export function marketRead(s){
  const units=['school supplies','phone accessories','food containers','fabric notions'];
  const i=hash(s.seed+Math.imul(s.day,41))%units.length;
  return {item:units[i],fast:(hash(s.seed+18*s.day)%4)<2,quote:3500+(i*650)};
}
export const ABUJA_PROPERTIES=[
  {id:'dakibiyu_flat',name:'Dakibiyu Self-Con Flat',area:'Dakibiyu',sites:['home','dakibiyu'],price:48000,dailyYield:1800,residential:true,perk:'Eliminates lodge rent forever + full rest recovery'},
  {id:'wuse_shop',name:'Banex Lock-Up Suite',area:'Wuse II · Banex',sites:['plaza','office'],price:78000,dailyYield:4200,residential:false,perk:'Passive Banex electronics & rental lease dividend'},
  {id:'maitama_villa',name:'Maitama Corner Plot Duplex',area:'Maitama',sites:['benson','estate-desk'],price:165000,dailyYield:9500,residential:true,connections:1,perk:'Flagship executive villa · +1 Connection + rent-free + ₦9,500/day'},
];
export const CAREER_TITLES={
  civil:['Records Trainee','Administrative Officer','Senior Registry Analyst','Principal Director'],
  corporate:['Operations Associate','Senior Project Coordinator','Unit Operations Lead','Abuja Executive'],
};
export const careerTitle=(office,rank=0)=>office?(CAREER_TITLES[office]?.[Math.min(3,Math.floor((rank||0)/3))]??null):null;
export function ownsResidentialProperty(s){
  const list=s?.properties??[];
  return ABUJA_PROPERTIES.some(p=>p.residential&&list.includes(p.id));
}
export function dailyPassiveSummary(s){
  const list=s?.properties??[];
  const propYield=ABUJA_PROPERTIES.reduce((n,p)=>n+(list.includes(p.id)?p.dailyYield:0),0);
  const stallYield=s?.stall?900*(s.stalls??1):0;
  const bankInterest=Math.min(2000,Math.round((s?.bank??0)*.008));
  const debtFee=Math.round((s?.debt??0)*.04);
  const upkeep=(list.length+(s?.upgrades?.owncar?1:0))*450;
  return {propYield,stallYield,bankInterest,debtFee,upkeep,net:propYield+stallYield+bankInterest-debtFee-upkeep};
}
export function netWorth(s){
  const list=s?.properties??[];
  const propVal=ABUJA_PROPERTIES.reduce((n,p)=>n+(list.includes(p.id)?p.price:0),0);
  const stallVal=s?.stall?(22000+Math.max(0,(s.stalls??1)-1)*45000):0;
  const carVal=s?.upgrades?.owncar?65000:0;
  return Math.max(0,(s?.cash??0)+(s?.bank??0)+propVal+stallVal+carVal-(s?.debt??0));
}
export function maxCreditLimit(s){
  const tier=empireTier(s).tier;
  return tier>=4?60000:tier>=2?35000:25000;
}
export function newCareer(profile={},character='amina'){
  const flags=Array.isArray(profile.flags)?profile.flags:[];
  return {version:1,day:1,minute:9*60,cash:Number.isFinite(profile.cash)?max(8000,profile.cash):28500,bank:0,energy:90,fuel:92,debt:0,lastMeal:0,streetFoodDay:0,loadingDay:0,spotDay:0,spotRestDay:0,rentDue:3,
    street:Number.isFinite(profile.street)?profile.street:2,connections:Number.isFinite(profile.connections)?profile.connections:1,
    character:character==='tunde'?'tunde':'amina',serviceLead:({civil:'secretariat',executive:'office',business:'market',logistics:'dispatch',politician:'office'})[profile.destiny]??null,seed:Math.floor(Math.random()*99999)+1,cv:false,prep:character==='tunde'?'':'tech',
    applications:{},office:null,rank:0,shiftDay:0,gig:null,gigs:0,late:0,trade:0,order:null,stall:false,sales:0,stalls:1,
    lastSale:0,marketDay:0,permit:false,properties:[],upgrades:{suspension:false,ecotune:false,scanner:false,owncar:false},survival:newSurvival(),lakefront:reviveLake(),asokoro:reviveAsokoro(),lugbe:reviveLugbe(),notes:[...(flags.includes('WUSE_TECH_LEAD')?['Mr. Bello still remembers your name.']:[]),character==='tunde'?'Tunde has dispatch experience. Cargo takes less damage in his hands.':'Amina’s campus IT desk experience counts as a practised tech example.'],history:[]};
}
export function restoredCareer(raw){
  if(!raw||raw.version!==1||!Number.isFinite(raw.cash)||!Number.isFinite(raw.day))return null;
  const base=newCareer({},raw.character);
  const props=Array.isArray(raw.properties)?raw.properties.filter(id=>ABUJA_PROPERTIES.some(p=>p.id===id)):[];
  return {...base,...raw,bank:Number.isFinite(raw.bank)?Math.max(0,raw.bank):0,properties:[...new Set(props)],upgrades:{...base.upgrades,...raw.upgrades},survival:reviveSurvival(raw.survival),lakefront:reviveLake(raw.lakefront),asokoro:reviveAsokoro(raw.asokoro),lugbe:reviveLugbe(raw.lugbe)};
}
function log(s,text){s.history.unshift('Day '+s.day+' · '+text);s.history.splice(13);}
function spend(s,n){if(s.cash<n)return false;s.cash-=n;return true;}
function income(s,n){const paid=Math.min(s.debt,Math.floor(n*.25));s.debt-=paid;s.cash+=n-paid;return paid;}
const entry=(id,label,detail='')=>({id,label,detail});
const ready=(s,options)=>({speaker:s[0],text:s[1],options});
const goal=(id,text,target=null)=>({id,text,target});
function help(s){
 return ready(['Seyi · at the lodge','Musa left you his Corolla for the week—and half of Area 10 is already watching who fills his shoes. Build clean cover in CBD, move direct runs out of Jabi and Wuse, or flip cars and stalls until nobody taxes you.'],[
  entry('guideprint','Mark the print shop'),entry('guidedispatch','Mark Area 10 Dispatch'),entry('guidemarket','Mark Wuse Market'),entry('guidefuel','Mark the fuel stop'),entry('guiderepair','Mark Ifeanyi’s Repairs','Car repair and upgrades in Wuse 2.'),...(s.lastMeal!==s.day?[entry('meal','Buy a meal · ₦1,200','Restores 32% energy.')]:[]),entry('sleep','Rest until tomorrow','Advances one day. Lodge rent: ₦3,600 every third day.'),
 ]);
}

function baseDesk(s,id) {
  const p=places[id];if(!p)return ready(['Abuja','No meeting here.'],[]);
  if(s.gig&&s.gig[s.gig.stage==='pickup'?'from':'to']===id){
    return ready([p.name,s.gig.stage==='pickup'?s.gig.brief+' Once you pick it up, the clock starts.':'This is the right stop. Let me check the package.'],[entry(s.gig.stage==='pickup'?'pickup_gig':'drop_gig',s.gig.stage==='pickup'?'Load the package':'Hand over the package')]);
  }
  if(id==='emab')return ready(['Aisha · Emab suya stand','There’s a queue outside the plaza. Grab a wrap here, or head up Aminu Kano Crescent to Banex.'],[
    ...(s.streetFoodDay!==s.day&&s.energy<100?[entry('street_food','Buy a suya wrap · ₦900','Restores 24% energy. Once per in-game day.')]:[]),
    entry('guideplaza','Mark Banex Loading Court')
  ]);
  if(id==='plaza')return ready(['Chika · Banex Loading Court',s.loadingDay===s.day?'That’s today’s stock sorted. Check back tomorrow.':'A van has just dropped off some electronics cartons. Can you spare a few minutes to help sort them?'],[
    ...(s.loadingDay!==s.day&&s.energy>=18?[entry('loading_shift','Help unload cartons · Earn ₦2,400','Costs 18% energy and advances the clock 20 minutes.')]:[]),
    entry('guideemab','Mark the Emab food stand'),entry('guidedispatch','Mark Area 10 Dispatch')
  ]);
  if(id==='ap')return ready(['Zainab · A.P. Plaza','You’re on Adetokunbo Ademola Crescent. The offices sit above the shops; the cafés run farther down the street.'],[entry('guidewusepark','Mark Crescent Green')]);
  if(id==='wusepark')return ready(['Femi · Crescent Green','You can hear the traffic from here without standing in it. The signal on Ahmadu Bello Way changes before the turn back into the shopping streets.'],[entry('guideap','Mark A.P. Plaza')]);
  if(id==='home')return help(s);
  if(id==='fuel')return ready(['Ada · Utako Fuel Stop','You can top up here. You pay for the fuel, not the trip.'],s.fuel<99?[entry('fuel','Buy fuel · ₦2,600','Adds 42% to the tank.')]:[]);
  if(id==='print')return ready(['Nneka · Utako Print & Copy',s.cv?'I kept the master copy. Which version do you want to practise before an interview?':'I can print a small stack of CVs for ₦800. For the fictional job boards in this game, this is all the paperwork you need.'],[
    !s.cv?entry('print_cv','Print CV copies · ₦800'):entry('practice_admin','Practise an admin example','Useful at the Secretariat.'),
    ...(s.cv?[entry('practice_tech','Practise a tech example','Useful at Unity House.')]:[]),
  ]);
  if(id==='secretariat'||id==='office'){
    const sec=id==='secretariat', type=sec?'civil':'corporate', rec=s.applications[type];
    if(s.office===type)return ready([sec?'Mrs. Yusuf · Records Unit':'Mr. Bello · Unity House',s.shiftDay===s.day?'You’ve finished today’s shift. Come back after you rest.':'Take a moment before you head in. We’re short a pair of hands today.'],s.shiftDay===s.day?[]:[entry('work:'+type,'Work today’s shift')]);
    if(rec?.status==='hired')return ready([p.name,'You have an offer open. You can work only one salaried job at a time.'],[entry('take:'+type,'Accept the offer')]);
    if(rec?.status==='waiting'){
      if(s.day<rec.ready)return ready([p.name,'Your application is in. Come back on day '+rec.ready+' for the interview.'],[]);
      return ready([sec?'Mrs. Yusuf · Recruitment':'Mr. Bello · Unity House','Tell me about one piece of work you actually did. What would you lead with?'],[
        entry('interview:'+type+':admin','Reconciled records and built an audit trail'),
        entry('interview:'+type+':tech','Built a digital tracker for an office team'),
        entry('interview:'+type+':trade','Kept stock and cash in balance at the market'),
      ]);
    }
    if(rec?.status==='declined'&&s.day<rec.ready)return ready([p.name,'We’re not moving forward this time. Try again from day '+rec.ready+' or visit another office.'],[]);
    return ready([sec?'Mrs. Yusuf · Recruitment':'Mr. Bello · Unity House',sec?'The Records Unit is taking applications for a trainee role. Do you have a CV?':'We have an operations desk vacancy. Bring a CV and a concrete example of work you’ve done.'],[
      s.cv?entry('apply:'+type,'Submit your CV'):entry('guideprint','Mark the print shop'),
    ]);
  }
  if(id==='dispatch'){
    return ready(['Musa · Area 10 Dispatch',s.gig?'Finish or cut loose your active run before putting another load in the boot.':s.gigs?'Clean work keeps names quiet. Pick the high-value contract on today’s board.':'Real money doesn’t come from daylight queues. Pick a sealed run off the Area 10 board—fast hands, clean suspension, zero talk.'],
      s.gig?[entry('markgig','Mark the current stop'),entry('cancelgig','Cancel this contract')]:guildOffers(s).map(g=>entry('gig:'+g.id,g.title+' · '+ngn(g.pay),g.tag+' · '+places[g.from].short+' → '+places[g.to].short)));
  }
  if(id==='wholesale'&&s.order?.stage==='collect')return ready(['Fatima · Jabi Wholesale','The '+s.order.item+' are stacked by the loading bay. Check the label before you leave.'],[entry('pickupstock','Collect the order')]);
  if(id==='market'){
    const read=marketRead(s);
    if(s.order?.stage==='sell')return ready(['Bisi · Wuse Market','You made it. '+(read.fast?'They’re asking for '+read.item+' today.':'People are comparing prices today.'),''],[
      entry('sell:steady','Sell at the posted price','Reliable turnover and goodwill.'),entry('sell:high','Hold out for a higher price','Better margin when demand is strong.'),
    ]);
    if(s.order)return ready(['Bisi · Wuse Market','Your supplier has the order ready. Bring it back here.'],[entry('guidewholesale','Mark the wholesale depot')]);
    if(s.stall){
      return ready(['Bisi · Wuse Market',s.lastSale===s.day?'Your stall has traded today. Plan tomorrow’s stock or reinvest.':'Your stall is open. Decide how you want to trade today.'],[
        ...(s.lastSale!==s.day?[entry('trade:steady','Run a steady sales day'),entry('trade:high','Try a higher-margin sales day')]:[]),
        ...((s.sales>=3&&s.cash>=45000&&s.stalls<3)?[entry('expand','Rent another stall · ₦45,000')]:[]),
      ]);
    }
    return ready(['Bisi · Wuse Market',s.trade<3?'If you want a shop here, learn what sells first. Today I’d watch '+read.item+'.':'You’ve done enough buying and selling to know the place. I’ll vouch for you if you want your own stall.'],[
      ...(s.marketDay!==s.day?[entry('stock','Buy a starter order · '+ngn(read.quote),'Collect it at Jabi Wholesale Depot, then sell it here.')]:[]),
      ...(s.trade>=3?[entry('rent','Rent your first stall · ₦22,000','Adds repeatable daily sales and a path to expand.')]:[]),
    ]);
  }
  return ready([p.name,'This is a trade and delivery stop. If you need work, the Area 10 dispatcher posts new leads.'],[entry('guidedispatch','Mark Area 10 Dispatch')]);
}

export function districtDesk(s,id){
  const life=s.survival,p=places[id];
  if(!p||!life)return baseDesk(s,id);
  if(life.departure&&!life.housed&&id===life.departure){
    if(id==='mpape')return ready(['Seyi · Mpape','Put your box down. You can sleep here for the first week. After that we’ll talk rent.'],[entry('housing','Accept the spare room','Free for the first three in-game days.')]);
    if(id==='benson')return ready(['Uncle Benson · Maitama','Musa brought you straight from the park. Take the room behind the house. Be back before nine if you can.'],[entry('housing','Move into the BQ','No deposit. Family accommodation lasts three in-game days.')]);
    return ready(['Hauwa · Dakibiyu Rooms','Look at the water tap and the lock before you part with money. There’s a ₦12,000 room deposit, or a shared mat for tonight.'],[
      entry('housing','Rent the room · ₦12,000','Rent renews after six days.'),entry('housing_shared','Take the shared mat · ₦1,800','One night. Lodge rent follows on day 2.')
    ]);
  }
  const desk=baseDesk(s,id);
  if(s.gig&&(s.gig.stage==='pickup'?s.gig.from:s.gig.to)===id)return desk;
  const j=life.job,h=jobById(j?.id),step=h?.steps[j.step];
  if(step?.at===id){
    let choiceEntries=step.choices?step.choices.map((text,i)=>entry('jobanswer:'+i,text)):[entry('jobcollect',step.task)];
    if(choiceEntries.length>1){
      const rot=hash((s.seed??1)+s.day*31+j.step*17)%choiceEntries.length;
      if(rot)choiceEntries=[...choiceEntries.slice(rot),...choiceEntries.slice(0,rot)];
    }
    return ready([h.speaker,h.title+' · '+(j.step+1)+'/'+h.steps.length+' · '+step.task],choiceEntries);
  }
  const options=[...desk.options];
  if(id==='mpape'&&(!life.departure||life.housed)){
    const r=life.ride;
    return ready(['Seyi · Mpape',r.totaled?'The car is off the road. Keep the shared runabout and look for another line of work.':r.enabled?'Start a request from your phone when you’re in the car. Keep it smooth and don’t bring it back on a flatbed.':'Take my car for the ride-hailing app if you want. Passengers pay by distance and leave a rating. Bring back the car in one piece.'],
      !r.enabled&&!r.totaled?[entry('ride_enable','Collect Seyi’s ride-hailing car'),entry('ride_decline','Keep looking for other work')]:[entry('guideplaza','Look for work around Banex')]);
  }
  const lead=hustles.find(k=>k.site===id&&life.discovered.includes(k.id));
  if(lead&&!life.job&&!life.ride.trip&&!s.gig&&life.progress[lead.id]?.day!==s.day){
    options.unshift(entry('startjob:'+lead.id,lead.title+' · up to '+ngn(lead.pay),lead.opening+' · '+lead.kind+' · '+jobLevel(life.progress[lead.id])));
  }
  if(id==='clinic'&&life.driverHealth<100){
    options.push(entry('clinic_checkup','Outpatient checkup · ₦1,500','Restores driver health to 100% and +15% energy.'));
  }
  if(id==='repair'){
    const hp=Math.ceil(life.carMode==='seyi'?life.ride.health:life.vehicleHealth);
    const repairCost=Math.max(800,Math.round((100-hp)*65/50)*50);
    const u=s.upgrades??{};
    const garageOpts=[];
    if(hp<100)garageOpts.push(entry('fix_car','Repair vehicle ('+hp+'% → 100%) · '+ngn(repairCost),'Fixes bodywork and restores reliability.'));
    if(!u.suspension)garageOpts.push(entry('upgrade:suspension','Install reinforced suspension · ₦12,500','Cuts collision damage by 25% and smooths passenger comfort.'));
    if(!u.ecotune)garageOpts.push(entry('upgrade:ecotune','Fuel-saver engine tune · ₦9,500','Reduces fuel consumption by 30% across Abuja.'));
    if(!u.scanner)garageOpts.push(entry('upgrade:scanner','Dispatch route booster · ₦11,000','+15% payouts on deliveries and ride-hailing trips, +1 Street Smarts.'));
    if(!u.owncar)garageOpts.push(entry('buy_car','Buy personal Abuja sedan · ₦65,000','Own your own car for ride-hailing with no Seyi recall limit.'));
    else if(life.carMode!=='owned')garageOpts.push(entry('switch_owncar','Drive your personal sedan','Switches back to your own emerald Abuja sedan.'));
    const jobLead=options.filter(o=>o.id.startsWith('startjob:'));
    const allRepairOpts=[...jobLead,...garageOpts];
    const intro=hp<100?'Ifeanyi pats the fender. "Bodywork took some street heat—let’s erase the dents before Area 10 spots them."':'Ifeanyi wipes black oil off a rag. "Your paint is clean. Ready for heavier suspension, engine tuning, or owning your own emerald sedan free of Seyi?"';
    return ready(['Ifeanyi · Repairs & Garage',intro],allRepairOpts);
  }
  if(['tailor','cleanupdrop'].includes(id)&&!options.some(o=>o.id.startsWith('startjob:')))return ready([p.name,'No new counter work right now. Try another stop or return tomorrow.'],[]);
  const prop=ABUJA_PROPERTIES.find(x=>x.sites.includes(id)&&!(s.properties??[]).includes(x.id));
  if(prop)options.push(entry('buyprop:'+prop.id,'Acquire '+prop.name+' · '+ngn(prop.price),prop.perk+' · +'+ngn(prop.dailyYield)+'/day'));
  return {...desk,options};
}

export function preflightAction(s,site,action){
  if(!districtDesk(s,site).options.some(x=>x.id===action))return goal('blocked','That choice is not available right now.');
  if(action==='fuel'&&s.cash<2600)return goal('cash','You need ₦2,600 for this refill.');
  if(action==='print_cv'&&s.cash<800)return goal('cash','You need ₦800. An Area 10 delivery can cover it.','dispatch');
  if((action==='work:civil'||action==='work:corporate')&&s.energy<28)return goal('tired','You need to rest before signing in.','home');
  if((action==='trade:steady'||action==='trade:high')&&s.energy<25)return goal('tired','You’re too tired to run the stall. Rest at the lodge.','home');
  if(action.startsWith('buyprop:')){
    const prop=ABUJA_PROPERTIES.find(x=>x.id===action.slice(8));
    if(prop&&s.cash<prop.price)return goal('cash','You need '+ngn(prop.price)+' cash on hand for '+prop.name+'.');
  }
  if(action==='fix_car'){
    const life=s.survival,hp=Math.ceil(life.carMode==='seyi'?life.ride.health:life.vehicleHealth);
    if(hp>=100)return goal('blocked','Your car is already in top shape.');
    const cost=Math.max(800,Math.round((100-hp)*65/50)*50);
    if(s.cash<cost)return goal('cash','You need '+ngn(cost)+' for the repair.');
  }
  if(action.startsWith('startjob:')){
    const h=jobById(action.slice(9));
    if(h&&s.energy<h.energy)return goal('tired','You need at least '+h.energy+'% energy for '+h.title+'. Eat or rest first.','home');
  }
  return null;
}

export function careerAction(s,site,action,cityTime=0){
  if(action==='jobbonus')return jobAction(s,site,action,cityTime);
  if(!districtDesk(s,site).options.some(x=>x.id===action))return goal('blocked','That choice is not available right now.');
  if(action.startsWith('startjob:')||action.startsWith('jobanswer:')||action==='jobcollect')return jobAction(s,site,action,cityTime);
  if(action==='housing'||action==='housing_shared'){
    const amount=action==='housing_shared'?1800:site==='dakibiyu'?12000:0;
    if(amount&&!spend(s,amount)){
      if(amount===1800){s.debt+=amount;}else return goal('cash','You don’t have the full deposit. Take the shared spot first or earn more.');
    }
    s.survival.housed=true;s.survival.carMode='pool';s.energy=Math.min(100,s.energy+12);
    s.rentDue=site==='dakibiyu'?(action==='housing_shared'?2:7):4;
    log(s,'Found a place to sleep in '+places[site].area.split(' · ')[0]+'.');
    return goal('housed','Your bags are safe. The shared runabout is available for errands.',site==='mpape'?'mpape':site==='dakibiyu'?'tailor':'benson');
  }
  if(action==='ride_enable'){
    s.survival.ride.enabled=true;s.survival.vehicleHealth=100;s.survival.carMode='seyi';log(s,'Borrowed Seyi’s car for ride-hailing.');
    return goal('rideenable','Seyi handed over the keys. Open Rides once you’re back at the car.');
  }
  if(action==='ride_decline')return goal('rideno','No problem. There’s work at the plazas and market. Come back if you change your mind.','plaza');
  if((action.startsWith('gig:')||action==='stock')&&(s.survival.job||s.survival.ride.trip))return goal('blocked','Finish or cancel your active work first.');
  if(action.startsWith('guide')){const id=action.slice(5);return goal('marker','Destination set: '+places[id].name,id);}
  if(action==='street_food'){
    if(!spend(s,900))return goal('cash','You need ₦900 for the wrap.');
    s.streetFoodDay=s.day;s.energy=Math.min(100,s.energy+24);log(s,'Bought a suya wrap at Emab for ₦900.');
    return goal('street_food','Suya and a short break. Energy restored.');
  }
  if(action==='loading_shift'){
    s.loadingDay=s.day;s.energy=Math.max(0,s.energy-18);s.minute+=20;
    const paid=income(s,2400);log(s,'Helped unload Banex cartons for ₦2,400.');
    return goal('loading_shift','Cartons unloaded. You received '+ngn(2400-paid)+(paid?' after debt repayment.':'.'));
  }
  if(action==='sleep'){
    if(s.survival.job||s.survival.ride.trip)return goal('blocked','Finish or cancel your active work before resting.');
    s.day++;s.minute=9*60;s.energy=ownsResidentialProperty(s)?100:(s.lastMeal===s.day-1?98:76);
    const notes=[];
    if(ownsResidentialProperty(s)){
      s.rentDue=s.day+3;notes.push('Rent-free at your own Abuja residence.');
    }else if(s.day>=s.rentDue){
      s.rentDue=s.day+3;const paid=Math.min(s.cash,3600);s.cash-=paid;s.debt+=3600-paid;
      notes.push(paid===3600?'Lodge rent paid: ₦3,600.':'Unpaid rent added to debt.');log(s,'Lodge rent: '+ngn(paid)+' paid.');
    }
    const passive=dailyPassiveSummary(s);
    if(passive.bankInterest>0){s.bank+=passive.bankInterest;notes.push('Vault interest: +'+ngn(passive.bankInterest)+'.');}
    const yieldTotal=passive.propYield+passive.stallYield;
    if(yieldTotal>0){const repaid=income(s,yieldTotal);notes.push('Assets & lease yield: +'+ngn(yieldTotal-repaid)+(repaid?' ('+ngn(repaid)+' to debt).':'.'));log(s,'Morning yield credited: '+ngn(yieldTotal)+'.');}
    if(passive.upkeep>0){const paid=Math.min(s.cash,passive.upkeep);s.cash-=paid;if(paid<passive.upkeep)s.debt+=passive.upkeep-paid;notes.push('Property & car upkeep: −'+ngn(passive.upkeep)+'.');}
    if(passive.debtFee>0){s.debt+=passive.debtFee;notes.push('Credit interest added: '+ngn(passive.debtFee)+'.');}
    if(s.gig){s.late++;s.gig=null;log(s,'An unfinished gig was cancelled overnight.');}
    return goal('sleep','New day. '+(notes.length?notes.join(' '):'Interviews and job boards have updated.'));
  }
  if(action==='meal'){
    if(!spend(s,1200))return goal('cash','You need ₦1,200 for a meal.','dispatch');
    s.lastMeal=s.day;s.energy=Math.min(100,s.energy+32);log(s,'Paid ₦1,200 for a meal.');return goal('meal','Energy restored.');
  }
  if(action==='fuel'){
    if(!spend(s,2600))return goal('cash','You need ₦2,600 for this refill.');
    s.fuel=Math.min(100,s.fuel+42);log(s,'Paid ₦2,600 for fuel.');return goal('fuel','Fuel added.');
  }
  if(action==='print_cv'){
    if(!spend(s,800))return goal('cash','You need ₦800. An Area 10 delivery can cover it.','dispatch');
    s.cv=true;log(s,'Printed your CV.');return goal('cv','CV ready. Choose the Secretariat or Unity House.','secretariat');
  }
  if(action.startsWith('practice_')){
    s.prep=action.slice(9);s.energy=Math.max(0,s.energy-5);
    return goal('prep','You’ve practised a '+s.prep+' example.',s.prep==='admin'?'secretariat':'office');
  }
  if(action.startsWith('apply:')){
    const t=action.split(':')[1];s.applications[t]={status:'waiting',ready:s.day+1};
    log(s,'Submitted a CV at '+places[site].name+'.');return goal('apply','Application filed. Return here tomorrow for the interview.','home');
  }
  if(action.startsWith('interview:')){
    const [,t,answer]=action.split(':'),fav=t==='civil'?'admin':'tech';
    const score=Number(answer===fav)*2+Number(s.prep===answer)+Number(s.connections>=3)+Number(s.energy>=50);
    s.applications[t]=score>=3?{status:'hired',ready:s.day}:{status:'declined',ready:s.day+2};
    log(s,score>=3?'Earned a '+t+' job offer.':'Interview declined. You can try again in two days.');
    return goal('interview',score>=3?'You got the offer. Speak to the desk again to accept.':'They wanted a more relevant example. Practise in Utako or try the other office.',score>=3?site:'print');
  }
  if(action.startsWith('take:')){
    const type=action.split(':')[1];s.office=type;s.rank=0;log(s,'Started a '+type+' job.');
    return goal('hired','Job accepted. You can work one shift every in-game day.');
  }
  if(action.startsWith('work:')){
    if(s.energy<28)return goal('tired','You need to rest before signing in.','home');
    s.shiftDay=s.day;s.energy-=27;s.rank++;
    const promo=s.rank>0&&s.rank%3===0;
    if(promo)s.connections++;
    const base=(s.office==='civil'?8700:10500)+Math.floor(s.rank/3)*1250;
    const pay=s.properties?.includes('wuse_shop')&&s.office==='corporate'?base+1200:base;
    income(s,pay);
    const title=careerTitle(s.office,s.rank);
    log(s,'Earned '+ngn(pay)+' from a '+s.office+' shift.');return goal('shift','Shift complete. '+ngn(pay)+' earned'+(promo?' · Promoted to '+title+' (+1 Connection)!':'.'));
  }
  if(action.startsWith('gig:')){
    const id=Number(action.slice(4)),g=guildOffers(s).find(x=>x.id===id);
    if(!g)return goal('gone','That opportunity is no longer available.');
    s.gig={...g,stage:'pickup',condition:100};log(s,'Accepted '+g.title+'.');return goal('accepted','Next stop: '+places[g.from].name+'.',g.from);
  }
  if(action==='markgig')return goal('marker','Current delivery stop marked.',s.gig.stage==='pickup'?s.gig.from:s.gig.to);
  if(action==='cancelgig'){s.gig=null;s.late++;log(s,'Cancelled a gig.');return goal('cancelled','Contract cancelled.');}
  if(action==='pickup_gig'){s.gig.stage='drop';s.gig.start=cityTime;return goal('loaded','Package loaded. The delivery clock is running.',s.gig.to);}
  if(action==='drop_gig'){
    const g=s.gig, late=cityTime-g.start>g.limit, bad=g.condition<(g.strict?75:46);
    const basePay=Math.round(g.pay*(late?.56:1)*(bad?.42:1));
    const pay=s.upgrades?.scanner?Math.round(basePay*1.15):basePay;
    income(s,pay);s.energy=Math.max(0,s.energy-9);
    if(late||bad)s.late++;else{s.gigs++;s.street++;if(s.gigs%2===0)s.connections++;}
    s.gig=null;log(s,'Delivered '+g.title+' for '+ngn(pay)+'.');return goal('delivered',ngn(pay)+' earned. '+(late||bad?'Late or damaged cargo reduced the payout.':'Clean delivery. Street smarts went up.'),'dispatch');
  }
  if(action==='clinic_checkup'){
    if(!spend(s,1500))return goal('cash','You need ₦1,500 for an outpatient checkup.');
    s.survival.driverHealth=100;s.energy=Math.min(100,s.energy+15);log(s,'Had a clinic checkup for ₦1,500.');
    return goal('clinic_checkup','Checkup complete. Driver health is back at 100%.');
  }
  if(action==='fix_car'){
    const life=s.survival,hp=Math.ceil(life.carMode==='seyi'?life.ride.health:life.vehicleHealth);
    if(hp>=100)return goal('blocked','Your car is already in top shape.');
    const cost=Math.max(800,Math.round((100-hp)*65/50)*50);
    if(!spend(s,cost))return goal('cash','You need '+ngn(cost)+' for the repair.');
    life.vehicleHealth=100;if(life.carMode==='seyi'||life.carMode==='taxi')life.ride.health=100;
    log(s,'Repaired vehicle at Ifeanyi’s for '+ngn(cost)+'.');
    return goal('repaired','Panel work and alignment complete. Vehicle is back at 100%.');
  }
  if(action.startsWith('upgrade:')){
    const kind=action.slice(8),prices={suspension:12500,ecotune:9500,scanner:11000},cost=prices[kind];
    if(!cost||s.upgrades?.[kind])return goal('blocked','Upgrade already installed.');
    if(!spend(s,cost))return goal('cash','You need '+ngn(cost)+' for this upgrade.');
    s.upgrades={...s.upgrades,[kind]:true};
    if(kind==='scanner')s.street++;
    log(s,'Installed '+kind+' upgrade for '+ngn(cost)+'.');
    return goal('upgraded','Upgrade fitted: '+({suspension:'Reinforced suspension',ecotune:'Fuel-saver tune',scanner:'Dispatch route booster'})[kind]+'.');
  }
  if(action==='buy_car'){
    if(s.upgrades?.owncar)return goal('blocked','You already own your Abuja sedan.');
    if(!spend(s,65000))return goal('cash','Save ₦65,000 to buy your own sedan.');
    s.upgrades={...s.upgrades,owncar:true};
    s.survival.carMode='owned';s.survival.vehicleHealth=100;s.survival.ride.enabled=true;s.survival.ride.totaled=false;s.survival.ride.health=100;
    log(s,'Bought a personal Abuja sedan for ₦65,000.');
    return goal('owned','The papers are signed. Your emerald sedan is ready for city driving and ride-hailing.');
  }
  if(action==='switch_owncar'){
    if(!s.upgrades?.owncar)return goal('blocked','No personal sedan owned.');
    s.survival.carMode='owned';s.survival.ride.enabled=true;s.survival.ride.totaled=false;s.survival.vehicleHealth=Math.max(s.survival.vehicleHealth,60);
    return goal('owned','Switched back to your personal sedan.');
  }
  if(action==='stock'){
    const r=marketRead(s);if(!spend(s,r.quote))return goal('cash','You need '+ngn(r.quote)+' to place this order.','dispatch');
    s.order={...r,stage:'collect'};log(s,'Ordered '+r.item+' for '+ngn(r.quote)+'.');return goal('stock','Order placed. Go to Jabi Wholesale Depot.','wholesale');
  }
  if(action==='pickupstock'){s.order.stage='sell';return goal('stock','Stock loaded. Take it back to Wuse.','market');}
  if(action.startsWith('sell:')){
    const high=action.endsWith('high'),o=s.order;
    const margin=high?(o.fast?2800:-1150):1400;
    s.cash+=o.quote+margin;s.order=null;s.trade+=high&&!o.fast?1:2;s.marketDay=s.day;s.energy=Math.max(0,s.energy-9);
    log(s,(margin>=0?'Made '+ngn(margin):'Lost '+ngn(-margin))+' trading at Wuse.');
    return goal('trade',margin>=0?'You earned '+ngn(margin)+' in profit.':'Slow turnover. You lost '+ngn(-margin)+', but learned what doesn’t sell.');
  }
  if(action==='rent'){
    if(!spend(s,22000))return goal('cash','Save ₦22,000 for the stall deposit.','dispatch');
    s.stall=true;log(s,'Opened a Wuse Market stall.');return goal('shop','The key is yours. You can run your first sales day now.');
  }
  if(action.startsWith('trade:')){
    if(s.energy<25)return goal('tired','You’re too tired to run the stall. Rest at the lodge.','home');
    const fast=marketRead(s).fast, high=action.endsWith('high');const sale=(high?(fast?9300:-1600):4700)*s.stalls;
    s.cash=Math.max(0,s.cash+sale);s.energy-=18;s.lastSale=s.day;s.sales+=Number(sale>0);if(sale>0)s.trade++;
    log(s,(sale>=0?'Earned '+ngn(sale):'Lost '+ngn(-sale))+' from your shop.');return goal('sale',sale>=0?'Sales complete. '+ngn(sale)+' added to cash.':'Stock sat on the shelves. You lost '+ngn(-sale)+'.');
  }
  if(action==='expand'){
    if(!spend(s,45000))return goal('cash','Save ₦45,000 before expanding.');
    s.stalls++;log(s,'Expanded to '+s.stalls+' Wuse stalls.');return goal('expanded','You now operate '+s.stalls+' stalls.');
  }
  if(action.startsWith('buyprop:')){
    return financeAction(s,action);
  }
  return goal('wait','No change.');
}
export function financeAction(s,action){
  if(!s)return goal('blocked','No career loaded.');
  s.bank=Number.isFinite(s.bank)?Math.max(0,s.bank):0;
  s.properties=Array.isArray(s.properties)?s.properties:[];
  if(action.startsWith('bank_dep:')){
    const amt=Math.min(s.cash,Math.max(0,Number(action.slice(9))||0));
    if(amt<=0)return goal('cash','No cash available to deposit.');
    s.cash-=amt;s.bank+=amt;log(s,'Deposited '+ngn(amt)+' to Abuja Savings Vault.');
    return goal('bank','Deposited '+ngn(amt)+' · Vault earns 0.8% daily (₦2,000 cap).');
  }
  if(action.startsWith('bank_wd:')){
    const req=Number(action.slice(8))||0,amt=req<0?s.bank:Math.min(s.bank,Math.max(0,req));
    if(amt<=0)return goal('cash','Savings vault is empty.');
    s.bank-=amt;s.cash+=amt;log(s,'Withdrew '+ngn(amt)+' from Abuja Savings Vault.');
    return goal('bank','Withdrew '+ngn(amt)+' to wallet.');
  }
  if(action.startsWith('loan_take:')){
    const amt=Math.max(0,Number(action.slice(10))||0),cap=maxCreditLimit(s);
    if(!amt||s.debt+amt>cap)return goal('blocked','Credit limit is '+ngn(cap)+'. Repay debt first.');
    s.cash+=amt;s.debt+=amt;log(s,'Drew '+ngn(amt)+' working-capital credit.');
    return goal('loan',ngn(amt)+' credited. 25% of payouts auto-repay until settled.');
  }
  if(action==='loan_repay'){
    if(s.debt<=0)return goal('blocked','No active debt.');
    const fromCash=Math.min(s.cash,s.debt);s.cash-=fromCash;s.debt-=fromCash;
    const fromBank=Math.min(s.bank,s.debt);s.bank-=fromBank;s.debt-=fromBank;
    const paid=fromCash+fromBank;
    if(paid<=0)return goal('cash','No funds available to repay credit.');
    log(s,'Repaid '+ngn(paid)+' debt.');
    return goal('repaid','Paid '+ngn(paid)+(s.debt===0?' — Debt cleared!':' · Remaining debt '+ngn(s.debt)+'.'));
  }
  if(action.startsWith('buyprop:')){
    const id=action.slice(8),prop=ABUJA_PROPERTIES.find(p=>p.id===id);
    if(!prop)return goal('blocked','Property unavailable.');
    if(s.properties.includes(id))return goal('blocked','You already hold title to '+prop.name+'.');
    if(!spend(s,prop.price))return goal('cash','Need '+ngn(prop.price)+' cash in wallet for '+prop.name+'.');
    s.properties.push(id);
    if(prop.connections)s.connections+=prop.connections;
    log(s,'Purchased title to '+prop.name+' for '+ngn(prop.price)+'.');
    return goal('property','Deed signed: '+prop.name+'! Earns '+ngn(prop.dailyYield)+'/day.',prop.sites[0]);
  }
  return goal('wait','No change.');
}
export function streetSpotAction(s,spot){
  if(!s||!spot)return goal('blocked','Nothing to check here.');
  if(spot.kind==='suya'){
    if(s.energy>=100)return goal('full','Already at 100% energy — save your suya naira.');
    if(!spend(s,500))return goal('cash','Need ₦500 for hot roadside suya.');
    s.energy=Math.min(100,s.energy+18);
    const rumors=[
      'Vendor grins: "Riders tip sharper near Banex after dusk."',
      'Word by the grill: "Airport Express opens up past City Gate."',
      'Extra yaji added: "Smooth cornering keeps Central fares happy."'
    ];
    const rumor=rumors[Math.abs(Math.floor((s.day??1)+(s.minute??0)))%rumors.length];
    log(s,'Grabbed smoky roadside suya for ₦500.');
    return goal('suya','Hot suya +18% energy · '+rumor);
  }
  if(spot.kind==='vulcanizer'){
    const life=s.survival;
    if(!life)return goal('blocked','No vehicle tuned for service.');
    const hp=Math.ceil(life.carMode==='seyi'?life.ride.health:life.vehicleHealth);
    if(hp>=100)return goal('full','Tyres and alignment are already at 100%.');
    if(!spend(s,400))return goal('cash','Need ₦400 for vulcanizer air & patch.');
    life.vehicleHealth=Math.min(100,life.vehicleHealth+12);
    if(life.ride)life.ride.health=Math.min(100,life.ride.health+12);
    log(s,'Vulcanizer pumped & patched tyres for ₦400.');
    const nextHp=Math.ceil(life.carMode==='seyi'?life.ride.health:life.vehicleHealth);
    return goal('vulcanizer','Tyres patched · Vehicle health '+nextHp+'%.');
  }
  if(spot.kind==='landmark'){
    if((s.spotDay??0)!==s.day){
      s.spotDay=s.day;income(s,1500);s.connections++;
      log(s,'Logged '+spot.name+' city scout photo (+₦1,500).');
      return goal('landmark',spot.name+': Scout credit +₦1,500 & +1 Connection!');
    }
    if((s.spotRestDay??0)!==s.day){
      s.spotRestDay=s.day;s.energy=Math.min(100,s.energy+8);
      return goal('landmark',spot.name+': Brief breeze over Abuja (+8% energy, once/day).');
    }
    return goal('landmark',spot.name+': Quiet scenic overlook — grab suya or rest at the lodge for more energy.');
  }
  return goal('wait','Nothing to check here.');
}
export function siteActivity(s,id){
  if(!s)return null;
  const life=s.survival;
  if(s.gig&&s.gig[s.gig.stage==='pickup'?'from':'to']===id)return {kind:'active',label:s.gig.stage==='pickup'?'Collect cargo':'Deliver cargo'};
  if(s.order&&((s.order.stage==='collect'&&id==='wholesale')||(s.order.stage==='sell'&&id==='market')))return {kind:'active',label:s.order.stage==='collect'?'Collect stock':'Sell stock'};
  const j=life?.job,h=jobById(j?.id);
  if(j&&h?.steps[j.step]?.at===id)return {kind:'active',label:h.title};
  const trip=life?.ride?.trip;
  if(trip&&id===(trip.stage==='pickup'?trip.from:trip.to))return {kind:'active',label:trip.stage==='pickup'?'Pick up '+trip.name:'Drop off '+trip.name};

  const hustle=hustles.find(k=>k.site===id);
  if(hustle&&!j&&!trip&&!s.gig&&life?.progress?.[hustle.id]?.day!==s.day&&s.energy>=hustle.energy){
    return {kind:'task',label:hustle.title};
  }
  if(id==='plaza'&&s.loadingDay!==s.day&&s.energy>=18)return {kind:'task',label:'Unload cartons'};
  if(id==='dispatch'&&!s.gig)return {kind:'task',label:'Delivery contracts'};
  if(id==='market'&&((s.stall&&s.lastSale!==s.day)||(!s.stall&&s.marketDay!==s.day)))return {kind:'task',label:s.stall?'Run stall':'Trade stock'};
  if((id==='secretariat'||id==='office')&&(s.office===(id==='secretariat'?'civil':'corporate')?s.shiftDay!==s.day:true))return {kind:'task',label:s.office===(id==='secretariat'?'civil':'corporate')?'Work daily shift':'Job desk'};
  if(id==='print'&&!s.cv)return {kind:'task',label:'Print CV'};
  if(id==='fuel'&&s.fuel<85)return {kind:'task',label:'Refuel'};
  if(id==='clinic'&&life?.driverHealth<100)return {kind:'task',label:'Checkup'};
  if(id==='repair'){
    const hp=Math.ceil(life?.carMode==='seyi'?life?.ride?.health??100:life?.vehicleHealth??100);
    if(hp<100||!s.upgrades?.suspension||!s.upgrades?.ecotune||!s.upgrades?.scanner||!s.upgrades?.owncar)return {kind:'task',label:hp<100?'Repair & Garage':'Garage upgrades'};
  }
  if(id==='mpape'&&!life?.ride?.enabled&&!life?.ride?.totaled)return {kind:'task',label:'Ride-hail car'};
  if(id==='home'&&(s.energy<45||s.lastMeal!==s.day))return {kind:'task',label:'Meal & rest'};
  return null;
}
export function availableTaskSites(s){
  const map=new Map();
  for(const p of districts){
    const act=siteActivity(s,p.id);
    if(act)map.set(p.id,act);
  }
  return map;
}
export function standing(s){
  const life=s.survival;
  const empire=empireTier(s);
  if(s.lugbe?.ending||s.asokoro?.ending||s.lakefront?.ending||s.upgrades?.owncar||empire.tier>=4)return empire.title;
  const candidates=[
    [life.ride.completed>=6&&life.ride.stars/life.ride.completed>=4?'Top-rated Ride-Hailing Driver':life.ride.completed?'Ride-Hailing Driver':'',life.ride.completed*3],
    [life.total>=5?'Neighborhood Fixer':life.total?'Local Freelancer':'',life.total*2.8],
    [s.office==='civil'?(s.rank>=4?'Established Civil Servant':'Civil Servant'):s.office==='corporate'?(s.rank>=4?'Operations Executive':'Office Associate'):'',s.rank*4+4],
    [s.stall?(s.stalls>=2?'Business Owner':'Wuse Shop Owner'):s.trade?'Market Apprentice':'',s.trade*1.5+s.stalls*Number(s.stall)*6],
    [s.gigs>=5?'Dispatch Operator':s.gigs?'Independent Courier':'',s.gigs*3],
  ].filter(([x])=>x).sort((a,b)=>b[1]-a[1]);
  return candidates[0]?empire.title+' · '+candidates[0][0]:empire.title;
}
