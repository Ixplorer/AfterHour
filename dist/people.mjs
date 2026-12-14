import {courier} from './courier.mjs';
import {cast} from './story.mjs';
const styles=[
  [0xcc9a68,0x733f2b,0xa36946,0x3e4758], [0x825768,0xa96948,0xc28b67,0x443e53],
  [0x5d6c85,0x633f30,0x8f5a40,0x434957], [0x6e8856,0x935e43,0xaf7750,0x503e41],
  [0xb16f62,0x85503c,0xac714e,0x604c49], [0x68918a,0x744637,0x9f6c4a,0x44485b],
];
const routes=[
  [[16.1,-13],[16.25,-23],[17.0,-28]], [[16.65,-27],[17.1,-22],[17.35,-14]],
  [[-16.4,-36],[-16.8,-45],[-16.2,-51]], [[16.3,-84],[16.75,-108],[17,-119]],
  [[16.2,-172],[16.55,-184],[17,-202]], [[-16.4,-269],[-16.8,-283],[-16.15,-298]],
  [[16.55,-275],[16.9,-283],[17.25,-291]], [[16.25,-302],[16.65,-295],[17.1,-286]],
  [[-16.1,-91],[-16.5,-112],[-16.85,-126]],
];
function route(points, speed, offset){
  const edges=[];
  for(let i=0;i<points.length-1;i++)edges.push([points[i],points[i+1]]);
  for(let i=points.length-1;i>0;i--)edges.push([points[i],points[i-1]]);
  const segments=edges.flatMap(([a,b],j)=>[{a,b,n:Math.hypot(b[0]-a[0],b[1]-a[1])/speed,move:1},...(j===1||j===edges.length-1?[{a:b,b,n:1.6+(offset%3)*.44,move:0}]:[])]);
  const period=segments.reduce((sum,l)=>sum+l.n,0);
  return t=>{
    let time=(t+offset)%period, prev=segments[0];
    for(const l of segments){
      if(time<l.n){
        const k=time/l.n, f=l.move?k:0;
        const facing=l.move?l:prev;
        return {x:l.a[0]+(l.b[0]-l.a[0])*f,z:l.a[1]+(l.b[1]-l.a[1])*f,yaw:-Math.atan2(facing.b[0]-facing.a[0],facing.a[1]-facing.b[1]),moving:l.move?speed:0};
      }
      time-=l.n;if(l.move)prev=l;
    }
    return {x:points[0][0],z:points[0][1],yaw:0,moving:0};
  };
}
const floorY=(x,z)=>x>100&&x<140&&z>35&&z<79?.065:Math.abs(x)>=14.7?.20:0;
export function buildPeople(scene){
  const named={};
  const at={parkman:[120.2,61.9],ngozi:[117.4,61.4],musa:[18.4,-8.83],falmata:[19.25,-287.75],chidi:[18.35,-277.32],bisi:[20.08,-302.1]};
  for(const [key,person] of Object.entries(cast)){
    if(!person.shape||!at[key])continue;
    const model=courier(person.shape,person.colors,{civilian:true,height:person.height,seed:at[key][0]});
    model.g.position.set(at[key][0],floorY(at[key][0],at[key][1]),at[key][1]);
    model.g.rotation.y=key==='musa'?2.4:key==='chidi'?2.65:1.43;
    scene.add(model.g);named[key]=model;
  }
  const walkers=routes.map((points,i)=>{
    const [jacket,skin,light,pants]=styles[i%styles.length],skinStyle={jacket,skin,light,pants,knee:pants,trim:0xc7bda8};
    const fem=i%3!==0;
    if(fem&&i%5===1)skinStyle.wrap=0xba9677;
    if(!fem&&i%4===0)skinStyle.cap=0x5f4744;
    if(i%3===2)skinStyle.glasses=true;
    if(!fem&&i%2===1)skinStyle.beard=true;
    if(i%4===1)skinStyle.bag=0x6b4b38;
    const model=courier(fem?'amina':'tunde',skinStyle,{civilian:true,width:.91+(i%4)*.062,height:.9+(i%5)*.046,seed:i*2.6});
    scene.add(model.g);
    return {model,path:route(points,1.03+(i%4)*.15,2.7+i*3.71),heading:0,ready:false,index:i};
  });
  return {named,update(dt,t,x,z,speaker){
    for(const [key,m] of Object.entries(named)){
      const distance=Math.hypot(x-m.g.position.x,z-m.g.position.z);
      m.g.visible=distance<145;
      if(distance<4||speaker===key){
        const aim=-Math.atan2(x-m.g.position.x,m.g.position.z-z), inc=Math.atan2(Math.sin(aim-m.g.rotation.y),Math.cos(aim-m.g.rotation.y));
        m.g.rotation.y+=inc*(1-Math.exp(-8*dt));
      }
      if(distance<39)m.pose(dt,false,speaker===key);
    }
    for(const p of walkers){
      const r=p.path(t);const distance=Math.hypot(x-r.x,z-r.z);
      p.model.g.visible=distance<120;
      if(!p.model.g.visible){p.ready=false;continue;}
      p.model.g.position.set(r.x,Math.abs(r.x)>=14.7?.20:.16,r.z);
      if(!p.ready){p.heading=r.yaw;p.ready=true;}
      const turn=Math.atan2(Math.sin(r.yaw-p.heading),Math.cos(r.yaw-p.heading));
      p.heading+=turn*(1-Math.exp(-5*dt));p.model.g.rotation.y=p.heading;
      if(distance<42)p.model.walk(dt,r.moving,!r.moving&&p.index%3===0?'phone':false);
    }
  }};
}
