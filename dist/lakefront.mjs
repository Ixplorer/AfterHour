import {contacts,lakeArc,lakeFollowup} from './lakefrontData.mjs';
const arc=new Map(lakeArc.map(m=>[m.id,m]));
const clamp=(x,min,max)=>Math.min(max,Math.max(min,x));
export const lakeMission=id=>arc.get(id);
export function reviveLake(raw){
 const src=raw??{};
 const done=Array.isArray(src.done)?[...new Set(src.done.filter(x=>arc.has(x)))]:[];
 const active=arc.get(src.run?.id);
 const run=active&&!done.includes(active.id)&&Number.isInteger(src.run.step)&&active.steps[src.run.step]?
   {id:active.id,step:src.run.step,deadline:Number.isFinite(src.run.deadline)?src.run.deadline:null}:null;
 const next=lakeArc.find(m=>!done.includes(m.id))?.id??null;
 const stringList=xs=>Array.isArray(xs)?[...new Set(xs.filter(x=>typeof x==='string'))]:[];
 return {version:1,done,next,run:run?.id===next?run:null,
   heat_level:clamp(Number.isFinite(src.heat_level)?src.heat_level:0,0,100),
   respect:Math.max(0,Number.isFinite(src.respect)?src.respect:0),
   faction_standing:Object.fromEntries(['cooperative','taskforce','estate'].map(k=>[k,clamp(Number.isFinite(src.faction_standing?.[k])?src.faction_standing[k]:0,-10,10)])),
   story_flags:stringList(src.story_flags),unlocked_districts:stringList(src.unlocked_districts),
   active_contacts:stringList(src.active_contacts).filter(x=>contacts[x]),
   failed:next===src.failed?src.failed:null,ending:lakeFollowup[src.ending]?src.ending:null
 };
}
const append=(xs,x)=>{if(x&&!xs.includes(x))xs.push(x);};
export const lakeStep=s=>arc.get(s.run?.id)?.steps[s.run.step]??null;
export const lakeTarget=s=>contacts[lakeStep(s)?.contact]?.site??null;
const result=(ok,text,target=null)=>({ok,text,target});
export function lakeInbox(s){
 if(s.ending)return {sender:lakeFollowup[s.ending].sender,text:lakeFollowup[s.ending].text};
 const m=arc.get(s.run?.id??s.next);
 if(!m)return null;
 const st=lakeStep(s);
 return {sender:m.sender,text: st?st.objective:s.failed?'The crew will hold the order for a retry. Start from Stores.':m.steps[0].line};
}
export function startLake(c,busy=false){
 const s=c.lakefront,m=arc.get(s.next);
 if(!m||s.run||busy)return result(false,busy?'Finish or cancel your current job before taking the Lakefront story.':'No new story to accept.');
 s.run={id:m.id,step:0,deadline:null};s.failed=null;
 append(s.unlocked_districts,'jabi-lakefront');append(s.active_contacts,m.sender);
 return result(true,m.title+' accepted. '+m.steps[0].objective+'.',lakeTarget(s));
}
export function abandonLake(c,reason='You put the Lakefront job on hold. Retry from the phone.'){
 const s=c.lakefront;if(!s.run)return null;
 s.failed=s.run.id;s.run=null;return result(false,reason);
}
export function tickLake(c,clock,dt=0){
 const s=c.lakefront;
 s.heat_level=Math.max(0,s.heat_level-.10*dt);
 if(s.run?.deadline!=null&&clock>=s.run.deadline)return abandonLake(c,'The boardwalk crew packed up. No payout; you can retry from the phone.');
 return null;
}
export function lakeAt(c,site,choice,clock,speed=0){
 const s=c.lakefront,run=s.run,m=arc.get(run?.id),st=lakeStep(s);
 if(!m||!st||contacts[st.contact].site!==site)return result(false,'There’s no handoff here.');
 const late=tickLake(c,clock);if(late)return late;
 const selected=st.choices.find(x=>x.id===choice);
 if(!selected||st.requiresStill&&Math.abs(speed)>=2.45)return result(false,'Stop and choose one of the options shown.');
 append(s.active_contacts,st.contact);
 if(st.startsTimer)run.deadline=clock+st.startsTimer;
 if(st.clears){
   const pulse=s.heat_level>=25?'Yakubu reads the note twice, then clears the delivery.':'Yakubu checks the note and waves you through.';
   s.heat_level=Math.max(0,s.heat_level-st.clears);
   run.step++;return result(true,pulse+' '+lakeStep(s).objective+'.',lakeTarget(s));
 }
 if(run.step<m.steps.length-1){
   run.step++;return result(true,lakeStep(s).objective+'.',lakeTarget(s));
 }
 append(s.done,m.id);s.next=m.next;s.run=null;s.respect++;c.energy=Math.max(0,c.energy-m.energy);
 const earned=Math.max(0,m.pay),repaid=Math.min(c.debt??0,Math.floor(earned*.25));
 c.cash+=earned-repaid;c.debt=(c.debt??0)-repaid;
 if(m.steps.some(step=>step.clears))s.faction_standing.taskforce=clamp(s.faction_standing.taskforce+1,-10,10);
 for(const f of m.flags)append(s.story_flags,f);
 for(const d of m.unlock??[])append(s.unlocked_districts,d);
 if(selected.flag){
   s.ending=selected.id;append(s.story_flags,selected.flag);
   for(const [f,n] of Object.entries(selected.standing))s.faction_standing[f]=clamp(s.faction_standing[f]+n,-10,10);
   s.heat_level=clamp(s.heat_level+selected.heat,0,100);
 }else s.faction_standing.cooperative=clamp(s.faction_standing.cooperative+1,-10,10);
 c.history.unshift('Day '+c.day+' · '+m.title+' completed');c.history.splice(13);
 return {...result(true,(selected.reply??'Handoff complete.')+' ₦'+(earned-repaid).toLocaleString('en-NG')+' paid'+(repaid?' after debt repayment':'')+(s.next?'. New phone message.':'.')),finished:true};
}
export function noteLakeImpact(c,impact){
 const s=c.lakefront;
 if(!s.run||impact<8)return;
 s.heat_level=clamp(s.heat_level+Math.min(15,impact*.75),0,100);
}
