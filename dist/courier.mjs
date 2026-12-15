import * as T from './three.mjs';
import {LEG,WALK_SPEED,walkCycle} from './gait.mjs';

// Meshes are made for this game, in metres. The character faces local -Z.
const smooth=new T.SphereGeometry(1,11,8);
const soft=new T.SphereGeometry(1,8,6);
const cube=new T.BoxGeometry(1,1,1);
const portraitSphere=new T.SphereGeometry(1,20,14),portraitSmall=new T.SphereGeometry(1,12,9);
const shadowGeometry=new T.CircleGeometry(1,24);
const mats=new Map();
function mat(color){
  if(color?.isMaterial)return color;
  if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness:.86}));
  return mats.get(color);
}
function shape(parent,geometry,color,sx,sy,sz,x,y,z,detail=true){
  const lead=parent.userData.smoothLead===true;
  if(lead&&geometry===smooth)geometry=portraitSphere;
  else if(lead&&geometry===soft)geometry=portraitSmall;
  const o=new T.Mesh(geometry,mat(color));o.scale.set(sx,sy,sz);o.position.set(x,y,z);o.userData.courierDetail=detail;o.userData.smoothLead=lead;parent.add(o);return o;
}
const ell=(p,c,sx,sy,sz,x,y,z)=>shape(p,smooth,c,sx,sy,sz,x,y,z);
const peb=(p,c,sx,sy,sz,x,y,z)=>shape(p,soft,c,sx,sy,sz,x,y,z);
const tab=(p,c,sx,sy,sz,x,y,z)=>shape(p,cube,c,sx,sy,sz,x,y,z,false);
function pivot(p,x,y,z=0){
  const g=new T.Group();g.userData.smoothLead=p.userData.smoothLead;g.position.set(x,y,z);p.add(g);return g;
}
// A fitted shape made of elliptical cross sections. Avoids box shoulders and rigid waists.
function anatomy(profile,n=10,sculpt=null){
  const vs=[],faces=[],vertices=[],ix=[],uv=[];
  const bottom=profile[0][0], height=profile.at(-1)[0]-bottom;
  for(const [y,x,z,off=0] of profile)for(let u=0;u<n;u++){
    const a=u*2*Math.PI/n;const xx=Math.cos(a)*x, zz=Math.sin(a)*z;const v=[xx,y,zz+off+(sculpt?.(xx,y,zz)??0)];vs.push(v);vertices.push(...v);uv.push(u/n,(y-bottom)/height);
  }
  for(let i=0;i<profile.length-1;i++)for(let j=0;j<n;j++){
    const l=i*n+j,r=i*n+(j+1)%n,ul=l+n,ur=r+n;
    faces.push([l,ul,ur,r]);ix.push(l,ul,ur,l,ur,r);
  }
  faces.push(Array.from({length:n},(_,i)=>i),Array.from({length:n},(_,i)=>vs.length-i-1));
  for(let i=1;i<n-1;i++){ix.push(0,i,i+1);ix.push(vs.length-1,vs.length-1-i,vs.length-2-i);}
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  g.userData.courierFaces={vs,fs:faces};return g;
}
const jacketA=anatomy([[0,.142,.092,.018],[.115,.124,.089],[.232,.149,.092,-.006],[.349,.171,.088],[.398,.111,.070],[.420,.082,.059]]);
const jacketB=anatomy([[0,.153,.099,.018],[.121,.145,.098],[.245,.174,.103],[.338,.199,.102],[.388,.119,.080],[.419,.086,.067]]);
const thigh=anatomy([[-.427,.048,.051,-.005],[-.326,.057,.059,.004],[-.216,.071,.073,.009],[-.112,.080,.086],[-.011,.086,.089]]);
const shin=anatomy([[-.395,.038,.043,.001],[-.283,.040,.044,.009],[-.179,.050,.051,.014],[-.094,.054,.055,.006],[.015,.049,.052,-.004]]);
const sleeve=anatomy([[-.167,.046,.046],[-.085,.058,.060],[.006,.063,.067],[.047,.042,.047]]);
const upperArm=anatomy([[-.275,.032,.032],[-.164,.039,.040],[-.103,.042,.042],[.015,.043,.043]]);
const lowerArm=anatomy([[-.236,.024,.026],[-.150,.030,.032],[-.073,.037,.036],[.018,.034,.036]]);
const pack=anatomy([[0,.089,.043],[.036,.131,.056],[.171,.130,.056],[.268,.109,.047],[.298,.072,.036]]);
const palette={
  amina:{skin:0x935735,light:0xa16445,shade:0x6b3c32,hair:0x252028,jacket:0x328378,trim:0x84bf9d,pants:0x343747,knee:0x424858,bag:0xb88b51,bag2:0xcba76c,shoe:0xd4cfbc},
  tunde:{skin:0x78462f,light:0x88503a,shade:0x60372d,hair:0x252022,jacket:0xab5d46,trim:0xe1a177,pants:0x2f4653,knee:0x455b64,bag:0x526350,bag2:0x829275,shoe:0xddd1b6}
};
// Fitted apparel for the two leads only. Street NPCs retain the lighter rig.
const fullUpper=anatomy([[-.272,.039,.039],[-.221,.043,.045],[-.143,.049,.054],[-.064,.055,.057],[-.014,.058,.062],[.020,.049,.057],[.040,.032,.042],[.052,.013,.027]],14);
const fullFore=anatomy([[-.204,.028,.030],[-.171,.033,.034],[-.082,.039,.040],[.018,.041,.043]],14);
const actorDenim=anatomy([[-.427,.048,.051,-.005],[-.365,.052,.056],[-.307,.058,.061,.005],[-.220,.070,.074,.009],[-.112,.080,.086],[-.011,.086,.089]],14);
const actorShin=anatomy([[-.395,.040,.045],[-.368,.042,.047],[-.283,.040,.044,.009],[-.172,.049,.051,.014],[-.090,.054,.055,.006],[.015,.049,.052,-.004]],14);
// A single smooth head surface with a shaped jaw, cheeks, brow and blended nose.
const facialProfile=[
  [.050,.017,.023,-.012],[.057,.036,.047,-.017],[.072,.057,.059,-.017],
  [.094,.072,.070,-.014],[.120,.083,.077,-.011],[.144,.088,.083,-.010],
  [.167,.090,.083,-.009],[.188,.087,.088,-.005],[.206,.085,.088,-.002],
  [.229,.075,.083,.001],[.247,.054,.065,.002],[.259,.023,.028,.003],[.263,.001,.001,.002]
];
const headShape=anatomy(facialProfile,32,(x,y,z)=>{
  if(z>=0)return 0;
  const gaussian=(k,center,width)=>Math.exp(-(((k-center)/width)**2));
  const nose=.022*gaussian(x,0,.019)*gaussian(y,.130,.023)+.010*gaussian(x,0,.016)*gaussian(y,.157,.028);
  const cheek=.007*gaussian(Math.abs(x),.050,.022)*gaussian(y,.129,.019);
  const socket=.009*gaussian(Math.abs(x),.034,.021)*gaussian(y,.157,.011);
  return -(nose+cheek-socket)*Math.min(1,-z*23);
});
const leadJackets=[
  anatomy([[0,.149,.100,.013],[.032,.143,.097,.014],[.109,.126,.094,.011],[.175,.132,.093],[.237,.151,.099,-.002],[.311,.170,.098],[.351,.174,.091],[.377,.146,.079],[.405,.102,.062],[.422,.070,.050]],24),
  anatomy([[0,.155,.104,.013],[.031,.151,.100,.013],[.114,.143,.101,.009],[.183,.153,.105],[.242,.173,.105],[.310,.193,.101],[.345,.194,.097],[.380,.159,.084],[.403,.112,.065],[.422,.076,.051]],24)
];
const heroPalette={
  amina:{skin:0x895136,light:0x9c6043,shade:0x623b30,hair:0x231c20,jacket:0x315958,trim:0x587b6e,pants:0x26354b,knee:0x40516a,bag:0xba812d,bag2:0xe0a443,shoe:0xeee2cc},
  tunde:{skin:0x8a5137,light:0x9c5f44,shade:0x683b2e,hair:0x282223,jacket:0xdbc6a6,trim:0xa4744d,pants:0x3e6080,knee:0x5b7c9a,bag:0x86472f,bag2:0xb56e4a,shoe:0x8d552e}
};
const hoopGeo=new T.TorusGeometry(.014,.0026,6,14);
const charmGeo=new T.TorusGeometry(.045,.0023,5,14,Math.PI*1.12);
const wardrobe=new Map(), swatches=new Map(), bumps=new Map();
function fabric(color,type){
  const key=type+':'+color;
  if(wardrobe.has(key))return wardrobe.get(key);
  if(!swatches.has(type)&&typeof document!=='undefined'){
    const canvas=document.createElement('canvas');canvas.width=canvas.height=64;
    const bumpC=document.createElement('canvas');bumpC.width=bumpC.height=64;
    const ctx=canvas.getContext('2d'), bctx=bumpC.getContext?.('2d');
    if(ctx){
      const px=ctx.createImageData(64,64), bp=bctx?.createImageData(64,64);
      let seed=type==='denim'?67823:type==='leather'?91823:type==='suede'?44119:type==='rib'?12347:25577;
      for(let y=0;y<64;y++)for(let x=0;x<64;x++){
        seed=(Math.imul(seed,1664525)+1013904223)>>>0;
        const grain=((seed>>>28)&15);
        const weave=type==='denim'?(((x+y)%4===0?-20:0)+(y%2===0?-7:4)):
          type==='rib'?((x%4===0?-22:8)+(y%3===0?-6:0)):
          type==='suede'?((grain-7)*2.2):
          type==='leather'?((Math.sin(x*.45)*Math.cos(y*.45))*10-grain*.9):
          (((x%4===0?-16:0)+(y%3===0?-8:0)));
        const tone=Math.max(160,Math.min(255,Math.round(244+weave-grain*.75))),i=(y*64+x)*4;
        px.data.set([tone,tone,tone,255],i);
        if(bp){const bt=Math.max(0,Math.min(255,Math.round(128+weave*3.4-grain*3)));bp.data.set([bt,bt,bt,255],i);}
      }
      ctx.putImageData(px,0,0);
      const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
      tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(2,2);swatches.set(type,tex);
      if(bctx&&bp){
        bctx.putImageData(bp,0,0);
        const btex=new T.CanvasTexture(bumpC);
        btex.wrapS=btex.wrapT=T.RepeatWrapping;btex.repeat.set(2,2);bumps.set(type,btex);
      }
    }
  }
  const bumpScale=type==='denim'?.018:type==='rib'?.022:type==='leather'?.014:type==='suede'?.016:.012;
  const material=new T.MeshStandardMaterial({
    color,
    roughness:type==='leather'?.52:type==='suede'?.94:type==='denim'?.89:.88,
    metalness:type==='leather'?.05:0,
    map:swatches.get(type)??null,
    bumpMap:bumps.get(type)??null,
    bumpScale:bumps.has(type)?bumpScale:0,
  });
  wardrobe.set(key,material);return material;
}
function metalMat(color){
  const key='metal:'+color;
  if(!wardrobe.has(key))wardrobe.set(key,new T.MeshStandardMaterial({color,roughness:.28,metalness:.82}));
  return wardrobe.get(key);
}
function linePart(p,c,x1,y1,z1,x2,y2,z2,r){
  const length=Math.hypot(x2-x1,y2-y1,z2-z1);
  const o=peb(p,c,r,length/2+r,r,(x1+x2)/2,(y1+y2)/2,(z1+z2)/2);
  o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(x2-x1,y2-y1,z2-z1).normalize());return o;
}
function leadHair(p,h,a){
  if(a){
    // High pineapple twist crown + swept locs & face-framing tendrils + gold hoop earrings.
    ell(h,p.hair,.094,.072,.090,0,.216,.004);
    ell(h,p.hair,.070,.066,.060,.010,.262,.058);
    for(let i=0;i<7;i++){
      const x=(i-3)*.022;
      const y=.232+(.044-Math.abs(x)*.45);
      linePart(h,i%2?0x2d2124:0x3f2d2e,x,.216,-.059,x*.62,y,.048,.0105);
    }
    for(let i=0;i<11;i++){
      const a0=i*2.39,r=(i%3)*.018+.017;
      peb(h,i%3===0?0x3e2c2d:p.hair,.028,.027,.029,.010+Math.cos(a0)*r,.266+Math.sin(a0)*r*.82,.072+(i%3)*.014);
    }
    for(const side of [-1,1]){
      linePart(h,p.hair,side*.066,.218,-.044,side*.080,.174,-.045,.0085);
      linePart(h,p.hair,side*.080,.174,-.045,side*.074,.129,-.048,.0075);
      const hoop=shape(h,hoopGeo,metalMat(0xe6be6a),1,1,1,side*.093,.124,-.006);
      hoop.rotation.y=Math.PI/2;
    }
  }else{
    // Tunde's tapered temple fade + curly sponge crown + connected jaw beard & neat moustache.
    ell(h,0x49312a,.096,.043,.090,0,.221,.005);
    ell(h,p.hair,.088,.044,.087,0,.246,-.001);
    for(let i=0;i<9;i++){
      const t=i*2.39;
      peb(h,i%3===0?0x3b2d2b:p.hair,.027,.020,.024,Math.cos(t)*.054,.262+(i%3)*.0045,Math.sin(t)*.050-.01);
    }
    ell(h,0x44302c,.056,.021,.037,0,.056,-.040);
    for(const side of [-1,1]){
      linePart(h,0x48312a,side*.067,.109,-.053,side*.044,.062,-.067,.0125);
      linePart(h,0x462d28,0,.089,-.088,side*.023,.092,-.084,.0042);
    }
  }
}
export function courier(kind, overrides={}, options={}){
  const a=kind==='amina', civilian=options.civilian===true;
  const p={...(civilian?palette:heroPalette)[kind],...overrides};
  const denim=civilian?p.pants:fabric(p.pants,'denim');
  const coat=civilian?p.jacket:fabric(p.jacket,a?'twill':'suede');
  const root=new T.Group(), shadow=new T.Mesh(shadowGeometry,new T.MeshBasicMaterial({color:0x21192a,transparent:true,opacity:.22,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));shadow.rotation.x=-Math.PI/2;shadow.scale.set(.30,.21,1);shadow.position.y=.031;root.add(shadow);
  root.userData.smoothLead=!civilian;
  const rig=pivot(root,0,0), torso=pivot(rig,0,.918,.014);
  root.name=(civilian?'civilian-':'playable-')+kind;
  skinBody();
  const head=pivot(torso,0,.444,-.008);
  ell(head,p.skin,civilian?.054:.043,civilian?.070:.061,.046,0,.022,0);
  if(civilian){
    ell(head,p.skin,a?.088:.092,.119,.088,0,.160,-.010);
    ell(head,p.light,.071,.071,.072,0,.099,-.026);
    peb(head,p.light,.022,.033,.022,0,.128,-.095);
  }else{
    shape(head,headShape,p.skin,a?1:1.065,1,1,0,0,0);
  }
  for(const x of [-.084,.084])peb(head,p.shade,.019,.032,.018,x,.143,-.001);
  for(const x of [-.034,.034]){
    peb(head,0xc2aa97,civilian?.021:.016,.0065,.007,x,.158,-.082);
    peb(head,0x2a2426,.006,.007,.006,x,.158,-.088);
    const brow=peb(head,p.hair,.019,.0035,.006,x,.176,-.085);brow.rotation.z=x<0?-.09:.09;
    if(!civilian&&a){const lash=peb(head,0x191417,.017,.0022,.004,x,.165,-.086);lash.rotation.z=x<0?.16:-.16;}
  }
  peb(head,p.shade,civilian?.026:.019,.0035,.006,0,.087,-.078);
  if(p.glasses){
    for(const side of [-1,1])tab(head,0xd6cbb6,.028,.017,.004,side*.034,.158,-.093);
    tab(head,0xd6cbb6,.012,.0035,.004,0,.161,-.093);
  }
  if(civilian&&p.beard)peb(head,p.hair,.055,.020,.040,0,.069,-.042);
  if(!civilian&&!p.wrap&&!p.cap){
    for(const side of [-1,1]){
      peb(head,0xf6e5cb,.0025,.0025,.0025,side*.034-.002,.160,-.093);
    }
    peb(head,a?0x9e5652:0x8a4d47,.021,.0055,.0075,0,.081,-.077);
    leadHair(p,head,a);
  }else if(p.wrap){
    ell(head,p.wrap,.102,.095,.097,0,.209,.011);
    ell(head,p.wrap,.087,.063,.076,0,.210,.065);
    ell(head,p.trim,.101,.028,.091,0,.169,.034);
    peb(head,p.wrap,.035,.063,.031,.06,.106,.068);
  }else if(p.cap){
    ell(head,p.cap,.095,.057,.086,0,.222,.005);
    peb(head,p.cap,.087,.012,.074,0,.212,-.054);
  }else if(a){
    ell(head,p.hair,.094,.080,.089,0,.218,-.004);
    ell(head,p.hair,.073,.084,.048,0,.189,.059);
    ell(head,p.hair,.063,.059,.063,0,.254,.068);
    for(const side of [-1,1]){
      peb(head,p.hair,.020,.053,.038,.076*side,.193,-.025);
      peb(head,0xc7924b,.008,.015,.008,.083*side,.117,.002);
    }
  }else{
    ell(head,p.hair,.093,.049,.086,0,.239,-.006);
    ell(head,p.hair,.083,.052,.045,0,.207,.043);
    peb(head,p.hair,.055,.016,.039,0,.073,-.034);
  }

  const legs=[],arms=[];
  for(const side of [-1,1]){
    const hip=pivot(rig,side*(a?.089:.093),LEG.hip);
    hip.name=side<0?'left-hip':'right-hip';
    shape(hip,civilian?thigh:actorDenim,denim,1,1,1,0,0,0);
    const seam=peb(hip,p.knee,.009,.126,.012,side*.048,-.160,-.045);seam.rotation.z=side*.06;
    const knee=pivot(hip,0,-LEG.thigh,0);knee.name=side<0?'left-knee':'right-knee';
    peb(knee,p.pants,.054,.056,.053,0,.005,0);
    shape(knee,civilian?shin:actorShin,denim,1,1,1,0,0,0);
    const ankle=pivot(knee,0,-LEG.shin,0);ankle.name=side<0?'left-ankle':'right-ankle';
    ell(ankle,civilian?0x353539:a?0xdcd2be:0x47332a,.058,.016,.118,0,-.075,-.036);
    ell(ankle,p.shoe,.056,.042,.103,0,-.046,-.043);
    peb(ankle,civilian?0xf3e8cd:a?0xf5e9d6:0x9b6037,.037,.021,.038,0,-.046,-.109);
    if(!civilian){
      peb(ankle,denim,.044,.019,.048,0,-.002,-.004);
      if(a){
        peb(ankle,0xd6cbb6,.059,.014,.118,0,-.079,-.037);
        peb(ankle,0xf5ebd7,.034,.019,.041,0,-.039,-.060);
      }else{
        peb(ankle,0x3c271d,.061,.015,.121,0,-.079,-.037);
        peb(ankle,fabric(p.shoe,'leather'),.048,.053,.054,0,-.032,0);
        peb(ankle,0x593420,.049,.011,.056,0,.004,0);
      }
      for(let j=0;j<2;j++)peb(ankle,a?0xe4d6bd:0xd3a074,.021,.003,.004,0,-.014-j*.010,-.056-j*.018);
    }
    legs.push({hip,knee,ankle});
    const shoulder=pivot(torso,side*(a?.150:.178),.334,-.002);
    shape(shoulder,civilian?sleeve:fullUpper,coat,1,1,1,0,0,0);
    if(civilian){
      shape(shoulder,upperArm,p.skin,1,1,1,0,0,0);
      peb(shoulder,p.trim,.047,.015,.046,0,-.159,0);
    }
    const elbow=pivot(shoulder,0,-.267,0);elbow.name=side<0?'left-elbow':'right-elbow';
    if(civilian){
      shape(elbow,lowerArm,p.skin,1,1,1,0,0,0);
    }else if(a){
      // Rolled-up utility jacket cuffs exposing Amina's forearms and wristwatch.
      peb(elbow,coat,.047,.026,.047,0,-.016,0);
      peb(elbow,0xd6a64c,.0045,.009,.0045,side*.047,-.014,-.004);
      shape(elbow,lowerArm,p.skin,1,1,1,0,0,0);
      if(side>0)peb(elbow,0x272d34,.028,.010,.030,0,-.202,0);
    }else{
      shape(elbow,fullFore,coat,1,1,1,0,0,0);
      peb(elbow,fabric(p.trim,'rib'),.035,.028,.037,0,-.188,0);
      peb(elbow,p.skin,.024,.026,.024,0,-.216,0);
      if(side>0)peb(elbow,0x272d34,.028,.009,.030,0,-.212,0);
    }
    const hand=pivot(elbow,0,-.208,0);hand.name=side<0?'left-hand':'right-hand';
    hand.rotation.y=side*.16;
    ell(hand,p.skin,.016,.036,.032,0,-.028,.002);
    ell(hand,p.light,.011,.028,.026,-side*.006,-.030,0);
    const fingers=peb(hand,p.skin,.014,.029,.028,-side*.004,-.062,-.001);
    fingers.rotation.x=.14;fingers.rotation.z=side*.12;
    const thumb=peb(hand,p.skin,.011,.023,.012,-side*.009,-.022,-.029);
    thumb.rotation.x=.32;thumb.rotation.z=side*.16;
    const phoneProp=side>0?tab(hand,0x1c2732,.010,.028,.018,-side*.016,-.036,-.010):null;
    if(phoneProp){phoneProp.rotation.y=Math.PI/2;phoneProp.visible=false;}
    arms.push({shoulder,elbow,hand,side,phoneProp});
  }
  function skinBody(){
    ell(rig,p.pants,a?.165:.157,.146,.105,0,.904,0.010);
    shape(torso,civilian?(a?jacketA:jacketB):leadJackets[a?0:1],coat,1,1,1,0,0,0);
    ell(torso,civilian?p.trim:a?coat:fabric(p.trim,'rib'),.082,.024,.066,0,.411,-.002);
    if(civilian){
      if(p.apron){
        ell(torso,p.apron,.128,.272,.034,0,.075,-.085);
        tab(torso,p.trim,.117,.053,.013,.018,.035,-.122);
      }else{
        peb(torso,p.trim,.028,.015,.007,-.073,.287,-.089);
      }
      if(p.bag){
        ell(torso,p.bag,.048,.092,.068,.152,.025,.020);
        linePart(torso,p.bag,-.094,.380,-.075,.142,.088,-.072,.010);
      }
      return;
    }
    // Unzipped jacket reveals knit crew/scoop tee, sculpted lapels, utility/welt pockets & matching waist.
    ell(torso,fabric(0xf4e6d2,'rib'),a?.059:.064,.168,.031,0,.224,-.082);
    if(a){
      // Gold pendant necklace & cinched utility jacket waist + lower utility pockets.
      const chain=shape(torso,charmGeo,metalMat(0xe5bd67),1,1,1,0,.385,-.062);
      chain.rotation.x=Math.PI*.35;chain.rotation.z=Math.PI;
      ell(torso,p.jacket,.132,.015,.099,0,.112,.008);
    }else{
      // Tunde's caramel rib-knit bomber waist hem.
      ell(torso,fabric(p.trim,'rib'),.152,.030,.103,0,.018,.010);
    }
    for(const side of [-1,1]){
      linePart(torso,a?0xc99c4d:p.trim,side*.040,.060,-.102,side*.060,.365,-.088,.0065);
      const lapel=peb(torso,a?coat:fabric(p.trim,'rib'),.026,.058,.022,side*.066,.366,-.073);lapel.rotation.z=side*-.32;
      if(a){
        const pTop=tab(torso,coat,.052,.044,.012,side*.102,.272,-.084);pTop.rotation.y=side*-.28;
        const pBot=tab(torso,coat,.054,.046,.012,side*.105,.092,-.088);pBot.rotation.y=side*-.25;
        peb(torso,0xd8a84e,.0055,.0055,.004,side*.103,.281,-.096);
      }else{
        const welt=linePart(torso,p.trim,side*.078,.116,-.098,side*.126,.056,-.088,.009);
        welt.rotation.y=side*-.18;
      }
    }
    if(a){
      // Ochre crossbody satchel matching landing art: from left shoulder (-X) to right hip bag (+X).
      const leather=fabric(p.bag,'leather');
      linePart(torso,p.bag,-.096,.390,-.080,-.038,.310,-.110,.013);
      linePart(torso,p.bag,-.038,.310,-.110,.068,.185,-.115,.013);
      linePart(torso,p.bag,.068,.185,-.115,.156,.100,-.076,.013);
      linePart(torso,p.bag,-.098,.392,.074,.146,.092,.108,.014);
      peb(torso,metalMat(0xe5bd67),.016,.018,.007,-.065,.340,-.098);
      const bag=pivot(torso,.166,.066,.042);bag.rotation.z=.18;
      shape(bag,pack,leather,.58,.52,.72,0,-.095,0);
      ell(bag,p.bag2,.074,.056,.041,0,-.016,.032);
      tab(bag,0x9b681e,.034,.042,.011,0,-.054,.062);
      tab(bag,0xf7c878,.024,.012,.012,0,-.054,.070);
    }else{
      // Tunde's burgundy/russet leather utility backpack slung cleanly with thick shoulder strap + pockets.
      const leather=fabric(p.bag,'leather');
      const bag=pivot(torso,.066,.068,.126);bag.rotation.z=-.13;
      shape(bag,pack,leather,1,1,1,0,0,0);
      ell(bag,p.bag2,.108,.069,.031,0,.213,.040);
      ell(bag,p.bag,.094,.074,.035,0,.076,.052);
      linePart(bag,0xc9885b,-.073,.125,.065,.076,.126,.063,.004);
      tab(bag,0xedba80,.014,.024,.007,.071,.116,.069);
      linePart(torso,p.bag,.105,.364,-.083,.119,.126,-.088,.021);
      ell(torso,p.bag2,.024,.032,.097,.104,.378,.019);
      peb(torso,metalMat(0xdcb068),.018,.016,.008,.112,.215,-.102);
    }
  }
  root.scale.set(options.width??1,options.height??1,options.width??1);
  const gait=walkCycle(options.seed??0);
  let idle=options.seed??0;
  const model={g:root,pose(dt,moving,gesture=false){
    model.walk(dt,typeof moving==='number'?Math.max(0,Math.min(1,moving))*WALK_SPEED:moving?WALK_SPEED:0,gesture);
  },walk(dt,speed,gesture=false){
    idle+=dt*4.5;
    const obj=gesture&&typeof gesture==='object'?gesture:null;
    const act=gesture===true?'talk':obj?'':(gesture||'');
    const seatAmt=act==='seat'?1:Math.max(0,Math.min(1,obj?.seat??0));
    const duckAmt=Math.max(0,Math.min(1,obj?.duck??(seatAmt>0&&seatAmt<1?Math.sin(Math.PI*seatAmt):0)));
    const doorAmt=act==='door'?1:Math.max(0,Math.min(1,obj?.door??0));
    const doorSide=obj?.side===1?1:-1;
    const sprint=Math.max(0,Math.min(1,(speed-WALK_SPEED)/(WALK_SPEED*.55)));
    const frame=gait(dt,Math.min(WALK_SPEED*1.45,speed),root.scale.y), {swing,weight}=frame, still=1-weight;
    const watchCheck=!civilian&&!act&&!seatAmt&&!doorAmt&&still>.85&&Math.sin(idle*.11)>.84;
    rig.position.y=(frame.pelvis+still*.004*Math.sin(idle*.45))*(1-seatAmt)-duckAmt*.12-seatAmt*.28;
    shadow.visible=seatAmt<.3;
    torso.rotation.z=(-swing*(.035+.015*sprint)+(civilian?still*.010*Math.sin(idle*.36):still*(.018+.010*Math.sin(idle*.51))))*(1-seatAmt)+doorSide*.06*duckAmt;
    torso.rotation.x=(-(civilian?.037:.058)*weight-.075*sprint+still*.012*Math.sin(idle*.44))*(1-seatAmt)+.24*seatAmt-.34*duckAmt;
    torso.rotation.y=(swing*(.063+.025*sprint)+(act==='talk'?.035*Math.sin(idle*.52):watchCheck?-.06:0))*(1-seatAmt)+doorSide*-.24*doorAmt;
    head.rotation.y=(-swing*.041+(act==='phone'?.12:act==='hail'?.06*Math.sin(idle*.6):act==='talk'?.055*Math.sin(idle*.61):watchCheck?-.18:still*.042*Math.sin(idle*.29)))*(1-seatAmt)+doorSide*-.18*doorAmt;
    head.rotation.x=(act==='phone'?-.14:act==='hail'?.05:act==='talk'?.083*Math.sin(idle*.86):watchCheck?-.22:still*.022*Math.cos(idle*.44))*(1-seatAmt)-.08*seatAmt-.24*duckAmt;
    for(let i=0;i<2;i++){
      const wave=swing*(1+.22*sprint)*(i===0?1:-1), pose=frame.legs[i];
      const {hip,knee,ankle}=legs[i],{shoulder,elbow,hand,side,phoneProp}=arms[i];
      const duckKnee=-.48*duckAmt;
      hip.rotation.x=pose.hip*(1+.12*sprint)*(1-seatAmt)+1.50*seatAmt+.44*duckAmt*(1-seatAmt);
      hip.rotation.z=seatAmt?side*.085*seatAmt:0;
      knee.rotation.x=pose.knee*(1+.1*sprint)*(1-seatAmt)-.52*seatAmt+duckKnee*(1-seatAmt);
      ankle.rotation.x=pose.ankle*(1-seatAmt)-.12*seatAmt;
      const talkRight=act==='talk'&&side>0, talkLeft=act==='talk'&&side<0;
      const hailArm=act==='hail'&&side>0, phoneArm=(act==='phone'||watchCheck)&&side>0;
      const grabArm=doorAmt>0&&((doorSide<0&&side>0)||(doorSide>0&&side<0));
      const armReach=phoneArm?(.15-wave*.08):(hailArm?(.18-wave*.10):(talkRight?(.12-wave*.10):(-wave*.36)))+.035+(civilian?0:side*.025*still);
      const baseShX=armReach+(talkRight?.05*Math.sin(idle*.78):hailArm?.06*Math.sin(idle*1.1):0);
      const baseShZ=side*(hailArm?.24:phoneArm?.07:civilian?.115:.135+.024*wave);
      const baseElX=phoneArm?.74:hailArm?(.54+.20*Math.sin(idle*1.12)):talkRight?(.52+.16*Math.sin(idle*.78)+Math.max(0,-wave)*.08+.20):(talkLeft?(.34+.07*Math.cos(idle*.66)):(.20+.26*sprint+Math.max(0,-wave)*.28));
      const shX=grabArm?baseShX+(0.76-baseShX)*doorAmt:baseShX;
      const shZ=grabArm?baseShZ+(side*.16-baseShZ)*doorAmt:baseShZ;
      const elX=grabArm?baseElX+(0.42-baseElX)*doorAmt:baseElX;
      shoulder.rotation.x=shX*(1-seatAmt)+.72*seatAmt;
      shoulder.rotation.z=shZ*(1-seatAmt)+side*.06*seatAmt;
      elbow.rotation.x=elX*(1-seatAmt)+.78*seatAmt;
      hand.rotation.x=(talkRight?.14*Math.sin(idle*.9):hailArm?.16*Math.sin(idle*1.12):phoneArm?.12:-wave*.08)*(1-seatAmt)-.10*seatAmt;
      hand.rotation.z=(hailArm?.18*Math.cos(idle*1.12):phoneArm?-.22:side*.04*still)*(1-seatAmt);
      if(phoneProp)phoneProp.visible=act==='phone'&&side>0&&!seatAmt&&!doorAmt;
    }
  }};
  model.walk(0,0);
  return model;
}
