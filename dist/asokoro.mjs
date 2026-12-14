import {asokoroArc,asokoroContacts,asokoroEndings,asokoroWork} from './asokoroData.mjs';
const missions=new Map([...asokoroArc,asokoroWork].map(m=>[m.id,m]));
const bound=(n,a,b)=>Math.min(b,Math.max(a,n));
const result=(ok,text,target=null)=>({ok,text,target});
const append=(xs,x)=>{if(!xs.includes(x))xs.push(x);};
export const asokoroMission=id=>missions.get(id);
export const asokoroStep=s=>missions.get(s.run?.id)?.steps[s.run.step]??null;
export const asokoroTarget=s=>asokoroContacts[asokoroStep(s)?.contact]?.site??null;
export const liaison=c=>c.lakefront.ending==='meeting'?'hannah':'kemi';
export const asokoroOpen=c=>Boolean(c.lakefront.ending);
export function reviveAsokoro(src){
 const done=[];
 for(const m of asokoroArc){
   if(!Array.isArray(src?.done)||!src.done.includes(m.id))break;
   done.push(m.id);
 }
 const next=asokoroArc[done.length]?.id??null;
 const stage=src?.run,m=missions.get(stage?.id);
 const run=m&&(m.id===next||!next&&m===asokoroWork)&&Object.hasOwn(m.steps,stage.step)?
   {id:m.id,step:stage.step,deadline:Number.isFinite(stage.deadline)?stage.deadline:null,condition:bound(Number.isFinite(stage.condition)?stage.condition:100,0,100)}:null;
 const ending=done.length===asokoroArc.length&&Object.hasOwn(asokoroEndings,src?.ending)?src.ending:null;
 const contacts=Array.isArray(src?.contacts)?[...new Set(src.contacts.filter(id=>Object.hasOwn(asokoroContacts,id)))]:[];
 return {version:1,done,next,run,ending,contacts,failed:src?.failed===next||!next&&src?.failed===asokoroWork.id?src.failed:null,
   lastRunDay:Number.isSafeInteger(src?.lastRunDay)?src.lastRunDay:0,runs:Math.max(0,Number.isSafeInteger(src?.runs)?src.runs:0)};
}
export function asokoroOffer(c){
 const s=c.asokoro;
 if(!asokoroOpen(c))return null;
 return missions.get(s.run?.id??s.next)??(s.lastRunDay<c.day?asokoroWork:null);
}
export function asokoroInbox(c){
 const s=c.asokoro,m=asokoroOffer(c);
 if(s.run)return {sender:asokoroStep(s).contact,text:asokoroStep(s).objective+'.'};
 if(s.failed&&m?.id===s.failed)return {sender:m.sender??liaison(c),text:'We can try again. Check the pinned meeting point when you accept.'};
 if(!s.next&&s.ending)return asokoroEndings[s.ending];
 if(!m)return null;
 const sender=m.sender??liaison(c);
 return {sender,text:m===asokoroArc[0]?
   sender==='hannah'?'Ada gave me your name. If you’re in Asokoro, come by the estate desk. I have something you should see.':
    'Zainab gave me your number. Come by the City Desk Annex. There’s another copy of the order.':m.steps[m.from].line};
}
export function startAsokoro(c,busy=false){
 const s=c.asokoro,m=asokoroOffer(c);
 if(!m||s.run||c.lakefront.run||busy)return result(false,'Finish your current work before accepting another mission.');
 s.run={id:m.id,step:m.from??liaison(c),deadline:null,condition:100};s.failed=null;
 append(c.lakefront.unlocked_districts,'asokoro');append(s.contacts,asokoroStep(s).contact);
 return result(true,m.title+' accepted. '+asokoroStep(s).objective+'.',asokoroTarget(s));
}
export function abandonAsokoro(c,text='Mission on hold. You can retry from the phone.'){
 const s=c.asokoro;
 if(!s.run)return null;
 s.failed=s.run.id;s.run=null;return result(false,text);
}
export function tickAsokoro(c,clock){
 if(c.asokoro.run?.deadline!=null&&clock>=c.asokoro.run.deadline)return abandonAsokoro(c,'The clerk has closed intake. No payout. Retry from Records Room.');
 return null;
}
export function noteAsokoroImpact(c,impact){
 const s=c.asokoro;
 if(s.run?.deadline==null||impact<6)return null;
 s.run.condition=Math.max(0,s.run.condition-Math.min(30,Math.round(impact*1.35)));
 if(s.run.condition<missions.get(s.run.id).delivery.minimum)
   return abandonAsokoro(c,'The exhibit can’t be filed in this condition. No payout. Retry from Records Room.');
 return result(true,'Impact · folder condition '+s.run.condition+'%.');
}
export function asokoroAt(c,site,choice,clock,speed=0){
 const s=c.asokoro,m=missions.get(s.run?.id),st=asokoroStep(s);
 if(!st||asokoroTarget(s)!==site)return result(false,'No story handoff here.');
 const late=tickAsokoro(c,clock);if(late)return late;
 const opt=st.choices.find(x=>x.id===choice);
 if(!opt||Math.abs(speed)>=2.45)return result(false,'Stop and choose one of the options shown.');
 append(s.contacts,st.contact);
 if(opt.feedback)return {...result(false,opt.feedback,site),stay:true};
 if(opt.next){
   s.run.step=opt.next;
   if(m.delivery&&s.run.deadline==null)s.run.deadline=clock+m.delivery.seconds;
   return result(true,asokoroStep(s).objective+'.',asokoroTarget(s));
 }
 if(m===asokoroWork){s.lastRunDay=c.day;s.runs++;}
 else {s.done.push(m.id);s.next=m.next;c.lakefront.respect++;}
 if(opt.ending){
   s.ending=opt.id;
   if(!c.lakefront.story_flags.includes(opt.flag))c.lakefront.story_flags.push(opt.flag);
   const f=opt.id==='publish'?'cooperative':'estate';
   c.lakefront.faction_standing[f]=bound(c.lakefront.faction_standing[f]+2,-10,10);
 }
 s.run=null;s.failed=null;c.energy=Math.max(0,c.energy-m.energy);
 const repaid=Math.min(c.debt??0,Math.floor(m.pay*.25));c.debt=(c.debt??0)-repaid;c.cash+=m.pay-repaid;
 c.history.unshift('Day '+c.day+' · '+m.title+' completed');c.history.splice(13);
 return {...result(true,'₦'+(m.pay-repaid).toLocaleString('en-NG')+' paid'+(repaid?' after debt repayment':'')+(s.next||opt.ending?'. New phone message.':'.')),finished:true};
}
