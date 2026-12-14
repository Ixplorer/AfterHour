import assert from 'node:assert/strict';
import {newCareer,restoredCareer} from './dist/career.mjs';
import {lakeAt,abandonLake,lakeStep} from './dist/lakefront.mjs';
import {asokoroAt,asokoroStep,tickAsokoro} from './dist/asokoro.mjs';
import {lugbeAt,lugbeStep,tickLugbe} from './dist/lugbe.mjs';
import {serviceOrder,nextServiceMission,storyTarget,postingReady,advanceCityStory} from './dist/storyFlow.mjs';

assert.deepEqual(serviceOrder.map(nextServiceMission),['parcel','blackout','pop',null]);
assert.equal(nextServiceMission('lights'),null);
const week=newCareer();
assert(!postingReady(week));week.survival.housed=true;assert(postingReady(week));
week.gig={};assert(!postingReady(week));delete week.gig;
for(const [choice,opening] of [['meeting','estate-desk'],['public','press-annex']]){
 let c=newCareer(),startCash=c.cash;
 const reboot=()=>restoredCareer(JSON.parse(JSON.stringify(c)));
 const visit=(opt='continue',clock=10)=>c.lakefront.run?
   lakeAt(c,storyTarget(c),opt,clock):asokoroAt(c,storyTarget(c),opt,clock);
 assert.equal(advanceCityStory(c),null,'general previews do not force the first job');
 assert.equal(advanceCityStory(c,{allowFirst:true}).target,'lakeboard');
 assert.equal(advanceCityStory(c,{allowFirst:true}),null,'never replace current run');
 assert(visit().ok);assert(visit().ok);assert(visit().finished);
 assert.equal(advanceCityStory(c).target,'lakestores');
 assert.equal(c.lakefront.run.deadline,null,'timed work waits for pickup');
 assert.equal(lakeStep(c.lakefront).startsTimer,105);
 assert(visit().ok);assert.equal(c.lakefront.run.deadline,115);
 assert(visit().ok);assert(visit().finished);
 c=reboot(); // A pre-update save after payout, while waiting at the old acceptance gap.
 assert.equal(advanceCityStory(c).target,'lakeboard');
 assert(abandonLake(c));assert.equal(advanceCityStory(c),null,'explicit hold stays on hold');
 // Resume manually until the next successful handoff.
 const {startLake}=await import('./dist/lakefront.mjs');
 assert(startLake(c).ok);
 assert(visit().ok);assert(visit().ok);assert(visit(choice).finished);
 c=reboot();c.survival.ride.trip={};assert.equal(advanceCityStory(c),null,'do not clobber existing work');
 c.survival.ride.trip=null;
 assert.equal(advanceCityStory(c,{allowAsokoroIntro:false}),null,'direct alternate preview retains its initial consent');
 assert.equal(advanceCityStory(c).target,opening);
 c=reboot();assert.equal(storyTarget(c),opening);
 assert(visit().ok);assert(visit().finished);
 assert.equal(advanceCityStory(c).target,'records-room');
 assert.equal(c.asokoro.run.deadline,null);
 assert(visit().ok);assert.equal(c.asokoro.run.deadline,115);
 assert(tickAsokoro(c,115));assert.equal(advanceCityStory(c),null,'failed run requires manual retry');
 const {startAsokoro}=await import('./dist/asokoro.mjs');
 assert(startAsokoro(c).ok);
 assert(visit().ok);assert(visit().finished);
 assert.equal(advanceCityStory(c).target,'hearing-house');
 assert(visit('21').stay);assert.equal(asokoroStep(c.asokoro).contact,'ngozi');
 assert(visit('12').ok);
 assert(visit('review').finished);
 assert.equal(advanceCityStory(c),null,'daily side jobs remain elective');
 assert.equal(c.cash-startCash,31600);
 // Opting into Lugbe / Airport Road after Asokoro seamlessly chains all three corridor missions.
 const lugbeStart=advanceCityStory(c,{allowLugbeIntro:true});
 assert.equal(lugbeStart.target,'lugbe-estate');
 assert.equal(lugbeAt(c,storyTarget(c),'continue',400).target,'lugbe-park');
 assert(lugbeAt(c,storyTarget(c),'continue',401).finished);
 assert.equal(advanceCityStory(c,{allowLugbeIntro:true}).target,'lugbe-depot');
 assert.equal(c.lugbe.run.deadline,null);
 assert(lugbeAt(c,storyTarget(c),'continue',410).ok);
 assert.equal(c.lugbe.run.deadline,515);
 assert(tickLugbe(c,515));
 assert.equal(advanceCityStory(c,{allowLugbeIntro:true}),null,'failed Lugbe run requires manual retry');
 const {startLugbe}=await import('./dist/lugbe.mjs');
 assert(startLugbe(c).ok);
 assert(lugbeAt(c,storyTarget(c),'continue',520).ok);
 assert(lugbeAt(c,storyTarget(c),'continue',535).finished);
 assert.equal(advanceCityStory(c,{allowLugbeIntro:true}).target,'lugbe-hub');
 assert(lugbeAt(c,storyTarget(c),'1830',540).stay);
 assert.equal(lugbeStep(c.lugbe).contact,'sadiq');
 assert(lugbeAt(c,storyTarget(c),'1930',540).ok);
 assert(lugbeAt(c,storyTarget(c),'shuttle',540).finished);
 assert.equal(advanceCityStory(c,{allowLugbeIntro:true}),null,'daily Airport Road jobs remain elective');
 assert.equal(c.cash-startCash,52000);
}
console.log('Continuous story: nine in-order missions across Lakefront, Asokoro, and Lugbe, district callbacks, housing readiness, fresh/legacy saves, holds, timeouts, no duplicate payouts, daily jobs opt-in.');
