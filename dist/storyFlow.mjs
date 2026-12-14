import {lakeTarget,lakeInbox,startLake} from './lakefront.mjs';
import {asokoroTarget,asokoroInbox,startAsokoro} from './asokoro.mjs';
import {asokoroContacts,asokoroArc} from './asokoroData.mjs';
import {lugbeTarget,lugbeInbox,startLugbe} from './lugbe.mjs';
import {lugbeContacts,lugbeArc} from './lugbeData.mjs';

export const serviceOrder=Object.freeze(['arrival','parcel','blackout','pop']);
export const nextServiceMission=id=>serviceOrder.includes(id)?serviceOrder[serviceOrder.indexOf(id)+1]??null:null;
export const storyTarget=c=>lugbeTarget(c.lugbe)??asokoroTarget(c.asokoro)??lakeTarget(c.lakefront);
export const cityWork=c=>Boolean(c.gig||c.order||c.survival?.job||c.survival?.ride?.trip);
export const postingReady=c=>Boolean(c.survival?.housed&&!cityWork(c));

const EMPIRE_TIERS=[
  {score:0,title:'Quiet Outsider',summary:'Low-profile newcomer learning Abuja gates and back streets.'},
  {score:3,title:'Night Runner',summary:'Moving after-hours cargo cleanly while daylight touts argue.'},
  {score:8,title:'Direct Supply Broker',summary:'Cutting out middlemen across Jabi Lakefront, Banex, and Wuse.'},
  {score:14,title:'Asokoro Power Broker',summary:'Holding real estate ledgers, clean fronts, and high-level silence.'},
  {score:21,title:'Corridor Underboss',summary:'Commanding routes from Wuse plazas down to Airport Road.'},
  {score:28,title:'Abuja After-Hours Kingpin',summary:'The whole city’s quiet pipeline answers to your dispatch.'},
];

export function empireTier(c){
  const done=(c.lakefront?.done?.length??0)+(c.asokoro?.done?.length??0)+(c.lugbe?.done?.length??0);
  const upg=c.upgrades??{};
  const props=Array.isArray(c.properties)?c.properties.length:0;
  const assetPts=Number(Boolean(upg.owncar))*4+Number(Boolean(upg.scanner||upg.suspension||upg.ecotune))*2+(c.stall?2+(c.stalls>1?3:0):0)+props*4;
  const actPts=(c.lakefront?.ending?3:0)+(c.asokoro?.ending?4:0)+(c.lugbe?.ending?6:0);
  const hustlePts=Math.min(7,Math.floor(((c.gigs??0)+(c.survival?.total??0)+(c.survival?.ride?.completed??0))/2));
  const totalLiquid=(c.cash??0)+(c.bank??0);
  const cashPts=totalLiquid>=150000?3:totalLiquid>=65000?2:totalLiquid>=35000?1:0;
  const repPts=Math.min(4,Math.floor(((c.street??0)+(c.connections??0)+Math.floor((c.rank??0)/3))/5));
  const score=done*1.5+actPts+assetPts+hustlePts+cashPts+repPts;
  let idx=0;
  for(let i=0;i<EMPIRE_TIERS.length;i++)if(score>=EMPIRE_TIERS[i].score)idx=i;
  const cur=EMPIRE_TIERS[idx],next=EMPIRE_TIERS[idx+1]??null;
  return {tier:idx+1,total:EMPIRE_TIERS.length,title:cur.title,summary:cur.summary,nextTitle:next?.title??null,score:Math.round(score)};
}

export function storyArcSummary(c){
  const l=c.lakefront,a=c.asokoro,g=c.lugbe;
  const done=(l?.done?.length??0)+(a?.done?.length??0)+(g?.done?.length??0);
  if(g?.ending)return {act:4,done:9,total:9,complete:true,actLabel:'SUMMIT COMPLETE · ABUJA AFTER-HOURS CROWN',title:'You Own the Abuja Pipeline',stakes:'Every middleman ring from Jabi Lakefront through Asokoro to Airport Road either works with you or stays out of your lane.',target:null};
  if(a?.ending)return {act:4,done,total:9,complete:false,actLabel:'ACT IV · THE AIRPORT CORRIDOR',title:'Airport Road Syndicate ('+(g?.done?.length??0)+'/'+lugbeArc.length+')',stakes:'Corrupt fuel vouchers and an 18:30 cartel curfew are choking Lugbe Park. Purge the ghost plates and seize the midnight airport corridor.',target:lugbeTarget(g)};
  if(l?.ending)return {act:3,done,total:9,complete:false,actLabel:'ACT III · CLEAN SUIT, DIRTY CITY',title:'Asokoro Power Heat ('+(a?.done?.length??0)+'/'+asokoroArc.length+')',stakes:'Your Wuse and Jabi profits spooked dirty gatekeepers in Asokoro. Beat forged orders, protect the Hearing House dossier, and lock down high cover.',target:asokoroTarget(a)};
  return {act:2,done,total:9,complete:false,actLabel:'ACT II · CUT OUT THE MIDDLEMEN',title:'Jabi & Wuse Supply Cut ('+(l?.done?.length??0)+'/3)',stakes:'Park taskforce enforcers charge double receipts and shake down Lakefront stalls after dark. Bypass them and build a direct line.',target:lakeTarget(l)};
}

// Existing runners still control pay, timers, failure and saves. This only joins their edges.
export function advanceCityStory(c,{allowFirst=false,allowAsokoroIntro=true,allowLugbeIntro=false}={}){
 const l=c.lakefront,a=c.asokoro,g=c.lugbe;
 if(l.run||a.run||g?.run||cityWork(c))return null;
 if(l.next&&(allowFirst||l.done.length)&&!l.failed){
   const r=startLake(c);
   if(r.ok)return {...r,text:lakeInbox(l).text};
 }
 // Idle at the end of the story means free roam. Daily file work is always opt-in.
 if(!l.next&&l.ending&&a.next&&!a.failed&&(allowAsokoroIntro||a.done.length)){
   const note=asokoroInbox(c),r=startAsokoro(c);
   if(r.ok)return {...r,text:a.done.length?r.text:asokoroContacts[note.sender].name.split(' · ')[0]+': '+note.text};
 }
 if(!l.next&&l.ending&&!a.next&&a.ending&&g?.next&&!g.failed&&(allowLugbeIntro||g.done.length)){
   const note=lugbeInbox(c),r=startLugbe(c);
   if(r.ok)return {...r,text:g.done.length?r.text:lugbeContacts[note.sender].name.split(' · ')[0]+': '+note.text};
 }
 return null;
}
