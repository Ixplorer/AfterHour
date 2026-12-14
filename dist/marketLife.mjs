import {courier} from './courier.mjs';
import {pavementBeat} from './streetLife.mjs';

const clothes=[0x80516b,0x566d8e,0xb96a4e,0x366d65,0x927342,0x8d4c44,0xb4a483];
const canopies=[0xa85444,0x357764,0x4a6289,0xbc9447];
const title={plaza:'DEVICE ACCESSORIES',emab:'SUYA & COLD DRINKS',ap:'COFFEE & SMALL CHOPS',market:'FRESH PRODUCE'};
export function buildMarketLife({places,scene,box,mesh,cube,ball,sign}){
  const clusters=[];
  for(const id of ['plaza','emab','ap','market']){
    const p=places[id],dx=p.edge?.dx??0,dz=p.edge?.dz??1,nx=p.nx??p.side,nz=p.nz??0;
    const turn=-Math.atan2(dz,dx),face=Math.atan2(-nx,-nz);
    const at=(a,b)=>({x:p.x+dx*a+nx*b,z:p.z+dz*a+nz*b});
    const makeBox=(w,h,d,a,y,b,c)=>{const p=at(a,b);box(w,h,d,p.x,y,p.z,c,turn);};
    const people=[],idx=clusters.length;
    const busier=id==='ap'?7:10;
    const mid=id==='market'?23:19.7;
    const standA=id==='market'?22:21;
    const walkway=id==='market'?12.7:14.8;
    const crowds=id==='market'?[-23,7,13,21]:[-21,-8,7,16];
    function person(role,a,b,phase,dir){
      const i=people.length;
      const fem=(i+idx)%2===1;
      const m=courier(fem?'amina':'tunde',{
        jacket:clothes[(i+idx*2)%clothes.length],pants:i%4===0?0x6d6559:0x3d4558,trim:i%3===0?0xc5a984:0x99a39b,
        ...(role==='vendor'?{apron:0x9d6545}:fem&&i%3===0?{wrap:0xa1664a}:!fem&&i%3===0?{cap:0x343c46}:{}),
        ...(i%5===1?{glasses:true}:{}),...(!fem&&i%4===1?{beard:true}:{})
      },{civilian:true,height:.91+((i*13+idx)%7)*.025,seed:i*1.65});
      m.g.visible=false;scene.add(m.g);
      let parcel=null;
      if(role==='loader'||i===4)parcel=mesh(cube,.43,.32,.35,0,.98,-.26,role==='loader'?0xaa8056:0xc7854d,{target:m.g});
      people.push({m,a,b,phase,role,dir,parcel});
    }
    const stand=(anchor,style,handled)=>{
      const x=anchor,b=mid+1;
      makeBox(3.1,.16,1.54,x,2.48,b,canopies[style%4]);
      for(const side of [-1,1]){
        makeBox(.085,2.35,.082,x+side*1.46,1.23,b+.57,0x4f534e);
        makeBox(.085,2.35,.082,x+side*1.46,1.23,b-.57,0x4f534e);
      }
      for(let stripe=0;stripe<7;stripe++)makeBox(.43,.25,.06,x+(stripe-3)*.437,2.37,b-.80,stripe%2?0xf4d5aa:canopies[style%4]);
      makeBox(2.45,.12,.91,x,.89,b-.25,0x876a50);makeBox(2.30,.69,.16,x,.42,b-.66,0x9b7756);
      for(let i=0;i<5;i++)makeBox(.28,.16,.27,x+(i-2)*.40,1.01,b-.29,handled?[0xc17c38,0x9b5239,0x678551][i%3]:[0x546a76,0x9e805b,0xa05f48][i%3]);
      const t=at(x,b-.84);sign(handled?title[id]:'SHOP COUNTER',2.70,.28,t.x,2.21,t.z,face,'#253a3a');
      person('vendor',at(x,b+.46),at(x+.1,b+.46),style*1.31,{x:-nx,z:-nz});
      for(let j=0;j<2;j++){
        person('queue',at(x-2.6+j*.90,walkway+.2),at(x-.46+j*.9,b-1.6),idx*4+j*6,{x:nx,z:nz});
      }
    };
    stand(standA,idx,true);
    if(id==='market')stand(-18,1,true);
    if(id==='plaza'){
      for(let i=0;i<5;i++)makeBox(.76,.57,.64,-21+(i%3)*.81,.31+Math.floor(i/3)*.54,mid+1.55,0x98714f);
      person('loader',at(-20.6,mid+.9),at(-14,walkway+.2),3.7,null);
      person('loader',at(-22.8,mid+.1),at(-14.5,walkway+.1),10.9,null);
    }
    for(let i=0;people.length<busier;i++){
      const a=crowds[i%4],b=a>0?-14:16;
      person(i<2?'chat':'walk',at(a,walkway+.68+(i%3)*1.05),at(b,walkway+.38+(i%3)*1.08),i*4.7+idx*1.1,
        i<2?{x:dx*(i%2?1:-1),z:dz*(i%2?1:-1)}:null);
    }
    clusters.push({p,people});
  }
  return {update(dt,t,actor){
    for(const {p,people} of clusters){
      const near=Math.hypot(p.x-actor.x,p.z-actor.z);
      for(const [i,a] of people.entries()){
        a.m.g.visible=near<90&&(near<57||i<7);
        if(!a.m.g.visible)continue;
        const k=pavementBeat(a,t),vx=(a.dir?.x??a.b.x-a.a.x)*k.dir,vz=(a.dir?.z??a.b.z-a.a.z)*k.dir;
        a.m.g.position.set(k.x,.17,k.z);a.m.g.rotation.y=-Math.atan2(vx,-vz);
        a.m.walk(dt,k.blend?(a.role==='loader'?1.15:1.45):0,k.talk?(a.role==='chat'&&i%2===0?'phone':'talk'):false);
        if(a.parcel){
          a.parcel.visible=a.role!=='loader'||k.dir===1;
          a.parcel.position.y=.96+Math.sin(t*7+a.phase)*.024*k.blend;
        }
      }
    }
  }};
}
