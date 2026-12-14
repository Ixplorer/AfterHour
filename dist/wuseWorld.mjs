import {wuseStreets,places,center} from './cityMap.mjs';
import {edgePoint,projectEdge,wuseSignals,signalPhase,wuseTours,advanceWuseCar} from './wuseMap.mjs';
import {abujaBuilding} from './abujaArchitecture.mjs';

const axisYaw=e=>-Math.atan2(e.dz,e.dx);
const swatches=[0xd1ae86,0x947d6c,0x647986,0xab9c8a,0x687d70,0xc1a48d];
const awning=[0x24746d,0xb35b45,0x395d7b,0xd09d43,0x654b67,0x60733a];
const storefronts=['PHONE REPAIRS','PRINT & COPY','WUSE BAKERY','HAIR STUDIO','CAFÉ','PHARMACY','TAILOR','OPTICAL','COURIER','GROCERY','ELECTRONICS','GRILL','BEAUTY','OFFICE SUITES','MINI MART','FABRIC SHOP','ACCESSORIES','COFFEE BAR','TRAVEL DESK','BOUTIQUE','WATCH REPAIRS','DESIGN STUDIO'];

export function furnishWuse({scene,roads,pavers,markings,add,box,mesh,cube,ball,cyl,mat,sign,tree,facades,gl}){
  const signals=[], plots=[], parked=[], promenades=[], blockers=[];
  box(1110,.47,510,20,-.31,-775,0x626750);
  function strip(rows,e,t,off,w,h,d,y,c){const p=edgePoint(e,t,off);add(rows,w,h,d,p.x,y,p.z,c,axisYaw(e));}
  for(const e of wuseStreets){
    strip(roads,e,.5,0,e.length+5,.09,e.w*2,.005,0x252a34);
    for(const side of [-1,1]){
      if(e.length>37)strip(pavers,e,.5,side*(e.w+1.64),e.length-29,.18,3.10,.088,0xcfd5df);
      strip(markings,e,.5,side*(e.w-.6),e.length-23,.014,.13,.058,0xe2dfce);
      for(const t of [.28,.73]){
        const {x,z}=edgePoint(e,t,side*(e.w+2.45));
        box(.18,4.9,.18,x,2.45,z,0x424c57);
        const arm=edgePoint(e,t,side*(e.w+1.96));
        box(.92,.12,.18,arm.x,4.82,arm.z,0x424c57,axisYaw(e)+Math.PI/2);
        box(.36,.065,.25,arm.x,4.75,arm.z,0xffdca5);
      }
    }
    if(e.w>=10){
      const start=17,end=e.length-17;
      for(let p=start;p<end;p+=24)strip(markings,e,(p+Math.min(10,(end-p)*.5))/e.length,0,Math.min(20,end-p),.22,.9,.165,0x738370);
    }
    for(let s=18;s<e.length-16;s+=9){
      if(e.w<10)strip(markings,e,s/e.length,0,4,.015,.15,.060,0xeac18c);
      else for(const off of [-5.15,5.15])strip(markings,e,s/e.length,off,4,.015,.13,.060,0xe9e7de);
    }
    for(const [node,t,way] of [[e.a,0,1],[e.b,1,-1]]){
      if(!wuseSignals.has(node))continue;
      const ct=t+way*(e.w+2.4)/e.length;
      for(let k=-4;k<=4;k++)strip(markings,e,ct,k*e.w*.195,2.24,.022,.71,.068,0xf2ead7);
      strip(markings,e,t+way*(e.w+5.3)/e.length,way*e.w*.48,.31,.017,e.w*.91,.064,0xf3ead9);
      const post=edgePoint(e,t+way*(e.w+4)/e.length,way*(e.w+1.65));
      const aim=Math.atan2(e.dx*way,e.dz*way);
      box(.20,4.3,.20,post.x,2.15,post.z,0x46535b);
      box(.52,.91,.32,post.x,3.89,post.z,0x19252c,aim);
      const face={x:post.x+e.dx*way*.195,z:post.z+e.dz*way*.195};
      const heads=['red','amber','green'].map((phase,i)=>mesh(ball,.129,.133,.120,face.x,4.17-i*.28,face.z,0x303b39,{lit:true}));
      signals.push({node,axis:e.signalAxis,heads,x:post.x,z:post.z});
      sign(e.name.toUpperCase(),5.65,.53,post.x,4.62,post.z,aim,'#285846');
    }
  }

  function frontage({x,z,dx,dz,nx,nz},w,d,h,kind,i,label){
    const angle=-Math.atan2(dz,dx),faceAngle=Math.atan2(-nx,-nz);
    const pos=(a,b)=>({x:x+dx*a+nx*b,z:z+dz*a+nz*b});
    const brick=swatches[i%swatches.length],roof=0x687476;
    const slab=(a,b,sw,sh,sd,y,col)=>{const p=pos(a,b);box(sw,sh,sd,p.x,y,p.z,col,angle);};
    const board=(text,a,b,y,width,bg)=>{const p=pos(a,b);sign(text,width,.65,p.x,y,p.z,faceAngle,bg);};
    const front=-d/2;
    const side=Math.sign(-dz*nx+dx*nz)||1;
    const floors=kind==='hotel'?5+i%2:kind==='plaza'?Math.max(3,Math.min(5,Math.round((h+3.35)/3))):2+i%2;
    abujaBuilding({scene,box,tracked:facades},{x,z,w,d,angle,side,kind:kind==='hotel'?'midrise':'retail',seed:i,floors,lot:false});
    const roofY=floors*2.99+.24;
    slab(0,0,w+.2,3.30,d+.12,1.65,brick);
    slab(0,front-.025,w,.15,.22,3.53,0xe2c9a7);
    slab(0,0,w+.37,.28,d+.34,roofY+.11,roof);
    slab(0,front+.08,w,.60,.25,roofY+.32,0xaeb4ab);
    slab(w*.21,2,3.5,.72,2.6,roofY+.64,0x536267);
    const bays=kind==='plaza'?5:kind==='hotel'?3:2;
    for(let j=0;j<bays;j++){
      const a=(j-(bays-1)/2)*(w/bays),bay=w/bays;
      slab(a,front-.055,bay*.76,2.43,.13,1.53,j%3?0x3b535c:0x677b76);
      slab(a,front-.115,.069,2.40,.06,1.54,0xc5b698);
      slab(a,front-.16,bay*.73,.056,.07,1.86,0xb9a987);
      if(kind!=='hotel'){
        slab(a,front-.62,bay*.92,.16,1.2,3.04,awning[(i+j)%awning.length]);
        slab(a,front-1.24,bay*.91,.21,.07,2.94,awning[(i+j)%awning.length]);
        if(label||i%2===0)board(storefronts[(i*2+j)%storefronts.length],a,front-.18,2.73,bay*.84,['#203a40','#654538','#254958'][j%3]);
      }
    }
    const forecourt=pos(0,front-2.45);
    add(pavers,w+.85,.145,5.45,forecourt.x,.076,forecourt.z,0xb3b8ba,angle);
    for(const a of [-w*.42,w*.42]){
      slab(a,front-2.1,1.05,.38,1.1,.27,0x9c8e76);
      slab(a,front-2.1,.84,.33,.90,.58,i%2?0x66724a:0x627952);
    }
    if(label){
      promenades.push({a:pos(-w*.33,front-2.15),b:pos(w*.33,front-2.15)});
      slab(0,front-.31,w*.97,1.2,.42,4.12,0x33454a);
      board(label,0,front-.55,4.16,w*.91,'#1e3f43');
      slab(0,front-1.0,w*.80,.24,2.1,3.53,0xceb493);
      const fore=pos(0,front-3.1);add(pavers,w+5,.16,7,fore.x,.083,fore.z,0xaab6b9,angle);
      for(const side of [-1,1])for(let j=0;j<3;j++){
        const a=side*(w*.29+j*2.6),p=pos(a,front-4.4);
        slab(a,front-4.4,.085,.015,3.95,.176,0xe3ddc9);
        if(j===0&&w>=28)parked.push({x:p.x+dx*1.18,z:p.z+dz*1.18,yaw:faceAngle,color:side>0?0x778d82:0x69596d});
      }
      for(const a of [-w*.5,w*.5]){
        const p=pos(a,front-1.25);tree(p.x,p.z,.76);
      }
    }
    plots.push({x,z,r:Math.max(w,d)*.56});
    blockers.push({x,z,dx,dz,hw:w*.5,hd:d*.5});
  }

  for(const [id,label,w,d,h,seed] of [['plaza','BANEX · ELECTRONICS & REPAIRS',36,15,9,1],['emab','EMAB RETAIL PLAZA',32,14,7,4],['ap','A.P. PLAZA · RETAIL & OFFICES',34,15,12,3]]){
    const p=places[id],{dx,dz}=p.edge,{nx,nz}=p;
    // Preserve the clearly marked walk-to-door position.
    frontage({x:p.x+nx*26,z:p.z+nz*26,dx,dz,nx,nz},w,d,h,'plaza',seed,label);
  }
  for(const [id,label,w,d,h,i] of [['repair','IFEANYI · PHONE REPAIRS',14,10,4,3],['cleanupdrop','RECYCLING SERVICE YARD',21,12,4.6,2]]){
    const p=places[id],{dx,dz}=p.edge,{nx,nz}=p;
    frontage({x:p.x+nx*24,z:p.z+nz*24,dx,dz,nx,nz},w,d,h,'shop',i,label);
  }
  const park=places.wusepark;
  {
    const e=park.edge,{dx,dz}=e,{nx,nz}=park,pos=(a,b)=>({x:park.x+dx*a+nx*b,z:park.z+dz*a+nz*b});
    const c=pos(0,34);box(51,.15,34,c.x,.07,c.z,0x73885c,axisYaw(e));plots.push({...c,r:27});
    const path=pos(0,29);add(pavers,44,.151,2.65,path.x,.083,path.z,0xb9c2b8,axisYaw(e));
    for(const t of [-20,-12,-4,4,12,20])for(const off of [23,44]){
      const p=pos(t,off);tree(p.x,p.z,t%3?.84:1.12);
    }
    for(const a of [-14,-5,6,15]){const p=pos(a,31);box(2.2,.24,.48,p.x,.59,p.z,0x88745b,axisYaw(e));}
  }

  const set=['Aminu Kano Crescent','Adetokunbo Ademola Crescent','Ahmadu Bello Way','Banjul Street','Kumasi Crescent','Cairo Crescent','Kashim Ibrahim Way','Libreville Crescent','Lingu Crescent'];
  let bi=0;
  for(const e of wuseStreets.filter(e=>set.includes(e.name)))for(const side of [-1,1]){
    for(const t of e.length>97?[.33,.65]:[.52]){
      const p=edgePoint(e,t,side*(e.w+19+(bi%3)*2));
      const w=14+(bi%4)*2,d=12+(bi%3),h=(e.name.includes('Ademola')?9:4)+(bi*7)%13;
      if(plots.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<q.r+Math.max(w,d)*.55+4))continue;
      if(wuseStreets.some(r=>{const q=projectEdge(r,p);return Math.hypot(q.x-p.x,q.z-p.z)<r.w+Math.max(w,d)*.55+3;}))continue;
      const housing=/Cairo|Libreville|Banjul|Lingu|Kumasi/.test(e.name);
      if(housing){
        abujaBuilding({scene,box,tracked:facades},{...p,w,d,kind:bi%3?'compound':'apartment',seed:bi++,angle:axisYaw(e),side});
        plots.push({...p,r:Math.max(w,d)*.56});
        blockers.push({x:p.x,z:p.z,dx:e.dx,dz:e.dz,hw:w*.5,hd:d*.5});
      }else{
        const kind=e.name.includes('Ademola')&&bi%4===0?'hotel':'shop';
        frontage({...p,dx:e.dx,dz:e.dz,nx:-e.dz*side,nz:e.dx*side},w,d,h,kind,bi++,kind==='hotel'?'ADEMOLA HOUSE':'');
      }
      const g=edgePoint(e,t,side*(e.w+4.4));tree(g.x,g.z,.75);
    }
  }
  // Infill behind the corner buildings: a layered low skyline instead of isolated plazas in a field.
  // Test each oriented footprint against the road network, plus reserved frontage/park space.
  let infill=0;
  const fits=(p,e,w,d)=>{
    if(plots.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<q.r+Math.hypot(w,d)*.43+1.9))return false;
    for(const a of [-w*.56,0,w*.56])for(const b of [-d*.62,0,d*.62]){
      const c={x:p.x+a*e.dx-b*e.dz,z:p.z+a*e.dz+b*e.dx};
      if(wuseStreets.some(r=>{const q=projectEdge(r,c);return Math.hypot(q.x-c.x,q.z-c.z)<r.w+4.6;}))return false;
    }
    return true;
  };
  for(const offset of [14,33])for(const e of wuseStreets){
    if(infill>=57||e.length<39)continue;
    for(const side of [-1,1])for(const t of e.length>88?[.28,.52,.75]:[.5]){
      if(infill>=57)break;
      const seed=Math.round(t*100)+e.b*3+side+offset,w=10+seed%6,d=9+seed%4;
      const p=edgePoint(e,t,side*(e.w+offset+(seed%3)));
      if(!fits(p,e,w,d))continue;
      const kind=e.w>=10&&offset<20?(seed%3===0?'apartment':'retail'):(seed%4===0?'apartment':'compound');
      abujaBuilding({scene,box,tracked:facades,sign},{...p,w,d,kind,seed,angle:axisYaw(e),side,
        lot:offset<20&&kind==='compound',shops:kind==='retail',floors:kind==='apartment'?3+seed%2:undefined});
      plots.push({...p,r:Math.hypot(w,d)*.48});blockers.push({x:p.x,z:p.z,dx:e.dx,dz:e.dz,hw:w*.5,hd:d*.5});infill++;
    }
  }

  // Shade trees and low compound walls ground the residential side streets.
  for(const e of wuseStreets.filter(e=>e.name.includes('Lingu')||e.name.includes('Banjul')||e.name.includes('Libreville'))){
    for(const side of [-1,1])for(const t of [.23,.56,.78]){
      const p=edgePoint(e,t,side*(e.w+6.4));
      if(wuseStreets.some(r=>r!==e&&Math.hypot(projectEdge(r,p).x-p.x,projectEdge(r,p).z-p.z)<r.w+5))continue;
      strip(markings,e,t,side*(e.w+8),Math.min(13,e.length*.17),.90,.34,.48,0xafaa94);
      tree(p.x,p.z,.82+(t%1)*.32);
    }
  }
  const routes=wuseTours.map(ids=>ids.slice(1).map((b,i)=>{
    const a=ids[i],edge=wuseStreets.find(e=>e.a===a&&e.b===b||e.b===a&&e.a===b);
    return {edge,reverse:edge.a!==a};
  }));
  const signalColors={red:0xff624d,amber:0xffcc62,green:0x6cffaf};
  return {routes,parked,blockers,promenades,plotCount:bi+4+infill,update(t,x,z){
    for(const s of signals){
      const close=Math.hypot(s.x-x,s.z-z)<218;
      const phase=signalPhase(s.node,t,s.axis);
      for(const [i,h] of s.heads.entries()){
        h.visible=close;const c=['red','amber','green'][i];h.material=mat(c===phase?signalColors[c]:0x364141,true);
      }
    }
  }};
}
