// Local -Z is forward. Positive X rotation tips a hanging limb forward;
// the knee hinge must rotate negatively to fold the heel back.
export const WALK_SPEED=2.40;
export const LEG={hip:.900,thigh:.413,shin:.379,sole:.091,stance:.62};
const ease=(a,b,t)=>a+(b-a)*t;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));

function step(cycle,reach,weight){
  const p=cycle-Math.floor(cycle);
  if(p<LEG.stance){
    const t=p/LEG.stance;
    return {f:ease(reach,-reach,t),lift:0,
      pitch:weight*(.16*Math.max(0,1-t*5)-.27*Math.max(0,t*4-3))};
  }
  const t=(p-LEG.stance)/(1-LEG.stance), smooth=t*t*(3-2*t);
  return {f:ease(-reach,reach,smooth),lift:.135*weight*Math.sin(Math.PI*t)**1.3,
    pitch:weight*ease(-.27,.16,smooth)};
}
function soleDepth(pitch){
  // Support radius of the ellipsoid sole plus its offset from the ankle.
  return .075*Math.cos(pitch)-.036*Math.sin(pitch)+Math.hypot(.016*Math.cos(pitch),.118*Math.sin(pitch));
}
function solve(f,drop){
  const {thigh,shin}=LEG, r=clamp(Math.hypot(f,drop),Math.abs(thigh-shin)+.001,thigh+shin-.0001);
  const angle=(a,b,c)=>Math.acos(clamp((a*a+b*b-c*c)/(2*a*b),-1,1));
  return {hip:Math.atan2(f,drop)+angle(thigh,r,shin),knee:angle(thigh,shin,r)-Math.PI};
}
export function walkCycle(seed=0){
  let phase=.25+seed*.17,blend=0;
  return (dt,speed,height=1)=>{
    const target=clamp(speed/WALK_SPEED,0,1), scale=Math.max(height,.5);
    blend=ease(blend,target,1-Math.exp(-17*dt));
    const weight=clamp(blend*2.65,0,1);
    const reach=(.243+.164*blend)*weight;
    if(speed>.005){
      const rate=speed*LEG.stance/(2*Math.max(.20,reach)*scale);
      phase=(phase+dt*rate)%1;
    }
    const feet=[step(phase,reach,weight),step(phase+.5,reach,weight)];
    const maxLen=LEG.thigh+LEG.shin-.005;
    let pelvis=LEG.hip-.024-.021*weight;
    for(const foot of feet){
      foot.ankleY=soleDepth(foot.pitch)+foot.lift;
      pelvis=Math.min(pelvis,foot.ankleY+Math.sqrt(maxLen*maxLen-foot.f*foot.f));
    }
    for(const foot of feet){
      const joint=solve(foot.f,pelvis-foot.ankleY);
      Object.assign(foot,joint,{ankle:foot.pitch-joint.hip-joint.knee});
    }
    return {legs:feet,pelvis:pelvis-LEG.hip,swing:Math.cos(phase*2*Math.PI)*weight,weight};
  };
}
