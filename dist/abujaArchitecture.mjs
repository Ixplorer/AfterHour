import * as T from './three.mjs';
import {makeCanvasTex, facadeMesh} from './visuals.mjs';

// Fictional Abuja streetscapes. Each family changes the massing and frontage, not just the paint.
const styles={
  compound: {wall:['#e6d5ae','#f1e4c9','#ddc3a4'], trim:0xe9dac2, roof:[0xb35942,0x853e39,0x534e46], floors:2, bays:3},
  rooms: {wall:['#c7af91','#ddd0a9','#d8b99a'], trim:0xb6a085, roof:[0x934f3c,0x6d7168,0x995748], floors:1, bays:4},
  apartment: {wall:['#dfcfab','#eddbbd','#e5d7c2'], trim:0xf1e4cc, floors:4, bays:4},
  midrise: {wall:['#e9d8b9','#ded3bd','#f0e6d2'], trim:0xf6ebd8, floors:7, bays:5},
  civic: {wall:['#dcd3bf','#e7d8b9','#d3c7b2'], trim:0xd9c9aa, floors:6, bays:6},
  retail: {wall:['#d7c6aa','#decaae','#d9d0b7'], trim:0xe9dbc2, floors:2, bays:4},
};
const paints=new Map(), roofs=new Map();
const hipVertices=[[-.5,0,-.5],[.5,0,-.5],[.5,0,.5],[-.5,0,.5],[-.25,1,0],[.25,1,0]];
const hipFaces=[[0,4,5,1],[1,5,2],[2,5,4,3],[3,4,0],[0,1,2,3]];
const hip=new T.BufferGeometry();
{
  const pos=[], uv=[];
  for(const f of hipFaces)for(let j=1;j<f.length-1;j++)for(const i of [f[0],f[j],f[j+1]]){
    const v=hipVertices[i];pos.push(...v);uv.push(v[0]+v[2]*.5+.75,v[1]);
  }
  hip.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  hip.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  hip.computeVertexNormals();
  hip.userData.courierFaces={vs:hipVertices,fs:hipFaces};
}
const boards=['PROVISIONS','PRINT & COPY','PHARMACY','TAILOR','PHONE REPAIRS','MINI MART','CAFÉ','BAKERY'];
const awnings=[0x245950,0x9d5845,0x405e77,0xc39a4d,0x685473];
const pick=(i,n)=>((i%n)+n)%n;
function wallPaint(kind,seed,floors){
  const st=styles[kind],v=pick(seed,st.wall.length),key=kind+':'+v+':'+floors;
  if(paints.has(key)) return paints.get(key);
  const light=[];
  for(let row=0;row<floors;row++)for(let i=0;i<st.bays;i++)light.push((row*13+i*7+v*17)%23<3);
  const draw=(c,w,h,emit)=>{
    c.fillStyle=emit?'#000':st.wall[v];c.fillRect(0,0,w,h);
    if(!emit){
      for(let i=0;i<820;i++){
        c.fillStyle=i%3?'#4937260b':'#fff7e421';c.fillRect((i*73+i*i*3)%w,(i*127+i*i)%h,1+(i%3),1);
      }
    }
    const ch=h/floors,cw=w/st.bays;
    for(let row=0;row<floors;row++){
      const y=row*ch;
      if(!emit){c.fillStyle='#6a503030';c.fillRect(0,y+ch*.91,w,2);c.fillStyle='#fff5dc';c.fillRect(0,y+ch*.92,w,1);}
      for(let i=0;i<st.bays;i++){
        const narrow=kind==='rooms'||kind==='apartment', pad=narrow?.27:kind==='retail'?.19:.22;
        const x=(i+pad)*cw, width=cw*(1-pad*2), top=y+ch*.23, ht=ch*.47, lit=light[row*st.bays+i];
        if(emit){if(lit){c.fillStyle='#ffe1a2';c.fillRect(x+1,top+1,width-2,ht-2);}continue;}
        c.fillStyle='#735e4d4d';c.fillRect(x-4,top-3,width+8,ht+7);
        c.fillStyle='#f4e6ca';c.fillRect(x-2,top-2,width+4,ht+4);
        c.fillStyle=lit?'#c69b61':i%2?'#344a50':'#4b5657';c.fillRect(x,top,width,ht);
        c.fillStyle=lit?'#e3c28b':'#81948c';c.fillRect(x+1,top+1,width-2,Math.max(1,ht*.12));
        c.fillStyle='#c8c0ab';c.fillRect(x+width*.48,top,1.2,ht);
        if(kind==='compound'||kind==='rooms'){
          c.fillStyle='#262f31a0';for(let k=1;k<4;k++)c.fillRect(x+k*width*.23,top+1,.65,ht-2);
          c.fillRect(x,top+ht*.61,width,.8);
        }
        c.fillStyle='#f8e8c7';c.fillRect(x-3,top+ht+1,width+6,1.3);
      }
    }
  };
  const map=makeCanvasTex('abuja:stucco:'+key,128,256,(c,w,h)=>draw(c,w,h,false),{repeat:false});
  const emissiveMap=makeCanvasTex('abuja:glow:'+key,128,256,(c,w,h)=>draw(c,w,h,true),{repeat:false});
  const normalMap=makeCanvasTex('abuja:normal:'+key,128,256,(c,w,h)=>{
    c.fillStyle='rgb(128,128,255)';c.fillRect(0,0,w,h);
    const ch=h/floors,cw=w/st.bays;
    for(let row=0;row<floors;row++){
      const y=row*ch;
      c.fillStyle='rgb(128,154,248)';c.fillRect(0,y+ch*.91,w,2);
      for(let i=0;i<st.bays;i++){
        const narrow=kind==='rooms'||kind==='apartment', pad=narrow?.27:kind==='retail'?.19:.22;
        const x=(i+pad)*cw, width=cw*(1-pad*2), top=y+ch*.23, ht=ch*.47;
        c.fillStyle='rgb(128,96,242)';c.fillRect(x-1,top-2,width+2,2);
        c.fillStyle='rgb(128,164,242)';c.fillRect(x-2,top+ht,width+4,2.5);
        c.fillStyle='rgb(98,128,244)';c.fillRect(x-2,top,2,ht);
        c.fillStyle='rgb(158,128,244)';c.fillRect(x+width,top,2,ht);
      }
    }
  },{repeat:false,srgb:false});
  const m=new T.MeshStandardMaterial({map,emissiveMap,normalMap,normalScale:new T.Vector2(.48,.48),emissive:0xffd6a0,emissiveIntensity:.22,roughness:.92,envMapIntensity:.45});
  paints.set(key,m);return m;
}
function roofMaterial(color){
  if(roofs.has(color))return roofs.get(color);
  const ink=new T.Color(color).getStyle(T.SRGBColorSpace);
  const map=makeCanvasTex('abuja:roof:'+color,64,64,(c,w,h)=>{
    c.fillStyle=ink;c.fillRect(0,0,w,h);
    for(let y=0;y<h;y+=8){
      c.fillStyle='#170f1850';c.fillRect(0,y,w,.9);
      c.fillStyle='#ffe0ac31';c.fillRect(0,y+1,w,1);
      for(let x=(y%16)*.5;x<w;x+=8){c.fillStyle='#17171934';c.fillRect(x,y+1,.8,7);}
    }
  });
  const normalMap=makeCanvasTex('abuja:roof-n',64,64,(c,w,h)=>{
    c.fillStyle='rgb(128,128,255)';c.fillRect(0,0,w,h);
    for(let y=0;y<h;y+=8){c.fillStyle='rgb(128,164,242)';c.fillRect(0,y,w,3);c.fillStyle='rgb(128,92,242)';c.fillRect(0,y+4,w,3);}
  },{srgb:false});
  const m=new T.MeshStandardMaterial({map,normalMap,normalScale:new T.Vector2(.7,.7),roughness:.66,metalness:.22,envMapIntensity:.75});roofs.set(color,m);return m;
}

export function cityBuildingKind(x,z,seed){
  if(x>210&&z<-330)return x>378&&z>-465?'rooms':'compound';
  if(x<-285&&z>-205&&z<70)return seed%3===0?'retail':'rooms';
  if(x>80&&z>-250&&z<110)return seed%7===0?'glass':seed%3===0?'civic':'midrise';
  if(z>130)return ['apartment','compound','retail','apartment','rooms'][pick(seed,5)];
  if(Math.abs(x)<175&&seed%3===0)return 'midrise';
  return ['compound','apartment','retail','rooms','apartment'][pick(seed,5)];
}

export function abujaBuilding({scene,box,tracked,sign},{x,z,w,d,kind,seed=0,angle=0,side=1,floors,lot=true,shops=false,openGate=false}){
  const sn=Math.sin(angle),cs=Math.cos(angle);
  const at=(a,b)=>[x+a*cs+b*side*sn,z-a*sn+b*side*cs];
  const part=(a,b,sw,sh,sd,y,col)=>{const [px,pz]=at(a,b);box(sw,sh,sd,px,y,pz,col,angle);};
  const add=m=>{scene.add(m);tracked?.push(m);return m;};
  const st=styles[kind];
  if(!st&&kind!=='glass') throw new Error('Unknown architecture: '+kind);
  floors=floors??st?.floors??7;
  const store=shops&&kind==='retail', low=kind==='compound'||kind==='rooms', h=floors*(low?3.0:2.99), front=-d*.5;
  const alt=pick(seed,3), plinth=.24;
  const body=facadeMesh(w,h,d,alt,st?{material:wallPaint(kind,seed,floors),base:st.wall[alt]}:null);
  body.position.set(x,h*.5+plinth,z);body.rotation.y=angle;add(body);
  part(0,0,w+.18,.27,d+.19,.135,0x776d60);
  const top=h+plinth, trim=st?.trim??0x87909a;
  part(0,0,w+.34,.18,d+.35,top+.03,trim);
  if(low){
    const addRoof=(a,b,ww,hh,dd,y,quarter=0)=>{
      const color=st.roof[alt],[rx,rz]=at(a,b),roof=new T.Mesh(hip,roofMaterial(color));
      roof.position.set(rx,y,rz);roof.rotation.y=angle+quarter;roof.scale.set(ww,hh,dd);
      roof.castShadow=true;roof.receiveShadow=true;roof.userData.archRoof=color;add(roof);
    };
    addRoof(0,0,w+.88,Math.min(kind==='rooms'?2:3.45,d*.24),d+.82,top+.10);
    if(kind==='compound'&&seed%3!==1){
      const wing=w*.30, overhang=front-.46;
      part(wing,front+.05,w*.26,5.08,d*.32,2.63,trim);
      addRoof(wing,overhang,d*.43,Math.min(2.35,d*.16),w*.28,5.22,Math.PI/2);
    }
    const ent=w*(kind==='compound'?.28:0);
    part(ent,front-.045,1.02,2.05,.14,1.25,0x694e3c);
    part(ent,front-.49,2.08,.19,1.15,2.66,trim);
    part(ent,front-.51,2.05,.16,1.12,.28,0x9b8a76);
    if(kind==='compound'){
      part(-w*.11,front-.47,w*.46,.22,1.10,3.03,trim);
      part(-w*.11,front-.96,w*.46,.54,.13,3.39,0x454f4c);
    }
  }else{
    part(0,front,w+.38,.46,.27,top+.27,trim);
    part(0,-front,w+.38,.46,.27,top+.27,trim);
    for(const m of [-1,1])part(m*w*.50,0,.26,.46,d,top+.27,trim);
    if(seed%3===0)part(w*.2,d*.19,w*.29,.94,d*.28,top+.55,0x918f81);
    if(kind==='apartment'||kind==='midrise'){
      // The balcony stack gives depth and a readable rhythm from a moving car.
      const length=w*(alt===1?.86:.76), shift=alt===1?0:w*.06;
      for(let i=1;i<floors;i++){
        const y=plinth+i*2.99;
        part(shift,front-.57,length,.17,1.23,y+.03,trim);
        part(shift,front-1.15,length,.44,.13,y+.30,alt===2?0xbbb098:0x9a9586);
      }
      if(kind==='midrise')part(-w*.43,front-.19,w*.09,h,.49,plinth+h*.5,alt===1?0xbaa17e:0xb69976);
    }
    if(kind==='civic'||kind==='glass'){
      part(0,front-.61,w*.57,.25,1.43,3.28,trim);
      for(const a of [-.23,.23])part(w*a,front-1,.28,3.19,.32,1.63,trim);
      part(0,front-.12,w*.31,2.48,.18,1.47,0x3e5355);
    }
    if(store){
      const bays=w>=22?4:3;
      for(let i=0;i<bays;i++){
        const bw=w/bays, a=(i+.5)*bw-w*.5, awn=awnings[pick(seed+i,awnings.length)];
        part(a,front-.047,bw*.73,2.18,.14,1.30,i%3===2?0x8c8070:0x425a58);
        part(a,front-.48,bw*.91,.17,1.06,2.63,awn);
        part(a,front-1,bw*.92,.23,.10,2.54,awn);
        if(sign&&w>13){const [sx,sz]=at(a,front-.15);sign(boards[pick(seed+i,boards.length)],bw*.86,.49,sx,3.00,sz,angle+(side===1?Math.PI:0),'#374d47');}
      }
    }
  }
  if(lot&&kind==='compound'){
    const wallLine=front-3.05, gate=3.3, span=w+1.2, stub=(span-gate)/2;
    part(0,front-1.62,gate,.056,3.30,.05,0xb8ab92);
    for(const s of [-1,1]){
      part(s*(gate/2+stub/2),wallLine,stub,1.14,.25,.60,0xb8a487);
      part(s*gate/2,wallLine,.39,1.72,.44,.9,trim);
    }
    if(!openGate)part(0,wallLine,gate-.34,1.35,.12,.70,0x464944);
    else part(gate*.43,wallLine+1,.12,1.35,2.02,.70,0x464944);
  }else if(lot&&store){
    part(0,front-1.7,w+.4,.115,3.3,.062,0xc3b69b);
  }
  return body;
}
