import assert from 'node:assert/strict';
import * as T from './dist/three.mjs';
import {courier} from './dist/courier.mjs';
import {walkCycle,WALK_SPEED,LEG} from './dist/gait.mjs';

for(const height of [.94,1,1.07])for(const speed of [.75,1.45,WALK_SPEED]){
  const sample=walkCycle(), dt=1/120;
  let prev=null, planted=0, swing=0;
  for(let i=0;i<550;i++){
    const f=sample(dt,speed,height);
    for(const [j,l] of f.legs.entries()){
      assert(l.knee<0,'Knees fold back, never forward');
      assert(Math.abs(l.hip+l.knee+l.ankle-l.pitch)<1e-8);
      const z=-(Math.sin(l.hip)*LEG.thigh+Math.sin(l.hip+l.knee)*LEG.shin);
      const y=LEG.hip+f.pelvis-(Math.cos(l.hip)*LEG.thigh+Math.cos(l.hip+l.knee)*LEG.shin);
      assert(Math.abs(z+l.f)<1e-7&&Math.abs(y-l.ankleY)<1e-7,'hinges reach the foot target');
      if(l.lift>.06)swing++;
      if(i>95&&prev.legs[j].lift===0&&l.lift===0){
        assert(Math.abs((prev.legs[j].f-l.f)*height-speed*dt)<.0009,'planted foot stays at its world point');
        planted++;
      }
    }
    prev=f;
  }
  assert(planted>310&&swing>60,'alternating contact and swinging steps');
}
for(const kind of ['amina','tunde'])for(const civilian of [false,true]){
  const {g,walk}=courier(kind,{}, {civilian});
  const ankle=g.getObjectByName('left-ankle');
  const knee=g.getObjectByName('left-knee');
  const leftElbow=g.getObjectByName('left-elbow'), rightElbow=g.getObjectByName('right-elbow');
  const leftHand=g.getObjectByName('left-hand'), rightHand=g.getObjectByName('right-hand');
  for(let i=0;i<200;i++){
    // Exercise both starts and stops at each cardinal/diagonal heading.
    const gesture=i%50>=40?(i%3===0?'hail':i%3===1?'phone':'talk'):false;
    g.rotation.y=Math.floor(i/25)*Math.PI/4;walk(1/60,i%25<20?1.45:0,gesture);g.updateMatrixWorld(true);
    assert(knee.rotation.x<0);
    assert(leftElbow.rotation.x>0&&rightElbow.rotation.x>0,'elbows flex forward, never backward');
    const fwd=new T.Vector3(0,0,-1).applyQuaternion(g.quaternion);
    const toe=new T.Vector3(0,-.046,-.109),heel=new T.Vector3(0,-.046,.063);
    assert(ankle.localToWorld(toe).sub(ankle.localToWorld(heel)).dot(fwd)>.15,'toe points in travel direction');
    for(const hand of [leftHand,rightHand]){
      const thumbWorld=hand.localToWorld(new T.Vector3(0,-.022,-.029));
      const backWorld=hand.localToWorld(new T.Vector3(0,-.022,.029));
      assert(thumbWorld.sub(backWorld).dot(fwd)>.012,'hand/thumb points forward in travel direction');
    }
  }
}
console.log('Both characters and crowd rigs: knees flex backward, elbows and hands align forward, toes align with heading, feet plant at all tested walking speeds.');
