import {lakeTarget,lakeInbox,startLake} from './lakefront.mjs';
import {asokoroTarget,asokoroInbox,startAsokoro} from './asokoro.mjs';
import {asokoroContacts} from './asokoroData.mjs';
import {lugbeTarget,lugbeInbox,startLugbe} from './lugbe.mjs';
import {lugbeContacts} from './lugbeData.mjs';

export const serviceOrder=Object.freeze(['arrival','parcel','blackout','pop']);
export const nextServiceMission=id=>serviceOrder.includes(id)?serviceOrder[serviceOrder.indexOf(id)+1]??null:null;
export const storyTarget=c=>lugbeTarget(c.lugbe)??asokoroTarget(c.asokoro)??lakeTarget(c.lakefront);
export const cityWork=c=>Boolean(c.gig||c.order||c.survival?.job||c.survival?.ride?.trip);
export const postingReady=c=>Boolean(c.survival?.housed&&!cityWork(c));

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
