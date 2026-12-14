import * as T from './three.mjs';

const textureCache = new Map();
function random(seed) {
  return () => { seed = (Math.imul(1664525, seed) + 1013904223) >>> 0; return seed / 4294967296; };
}

export function makeCanvasTex(key, width, height, paint, { repeat = true, srgb = true } = {}) {
  if (textureCache.has(key)) return textureCache.get(key);
  const canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  paint(canvas.getContext('2d'), width, height);
  const texture = new T.CanvasTexture(canvas);
  texture.name = key;
  if (srgb) texture.colorSpace = T.SRGBColorSpace;
  if (repeat) texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.anisotropy = 4;
  textureCache.set(key, texture);
  return texture;
}

function grain(ctx, w, h, base, amount, seed) {
  const rnd = random(seed);
  const im = ctx.createImageData(w, h);
  for (let i = 0; i < im.data.length; i += 4) {
    const fleck = rnd(), delta = (rnd() - .5) * amount + (fleck > .974 ? amount * .63 : 0);
    im.data[i] = base[0] + delta; im.data[i + 1] = base[1] + delta; im.data[i + 2] = base[2] + delta; im.data[i + 3] = 255;
  }
  ctx.putImageData(im, 0, 0);
}

const floorMats = new Map();
export function floorMaterial(kind) {
  if (floorMats.has(kind)) return floorMats.get(kind);
  const texture = makeCanvasTex(kind + ':albedo', 128, 128, (c, w, h) => {
    if (kind === 'asphalt') {
      grain(c, w, h, [35, 40, 50], 20, 22);
      const rnd = random(777);
      for (let i = 0; i < 620; i++) {
        c.fillStyle = i % 5 === 0 ? '#a8a29330' : i % 3 ? '#6b707826' : '#0f141f68';
        c.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 1.4, 1 + rnd() * 1.2);
      }
      c.fillStyle = '#181c2620';
      c.fillRect(18, 0, 26, h);
      c.fillRect(84, 0, 26, h);
    } else if (kind === 'concrete') {
      grain(c, w, h, [205, 211, 221], 15, 11);
      for (let y = 0; y < 128; y += 32) {
        c.fillStyle = '#5c6b7c92'; c.fillRect(0, y, 128, 1.6);
        c.fillStyle = '#f8fafca3'; c.fillRect(0, y + 2, 128, 1);
        for (let x = (y % 64) / 2; x < 128; x += 32) {
          c.fillStyle = '#6f7c8ca8'; c.fillRect(x, y + 2, 1.5, 30);
          c.fillStyle = '#f1f7f789'; c.fillRect(x + 1.5, y + 3, 1, 28);
        }
      }
    } else {
      grain(c, w, h, [92, 102, 117], 11, 43);
      for (let x = 0; x < w; x += 16) {
        c.fillStyle = '#242e3ec0'; c.fillRect(x, 0, 4, h);
        c.fillStyle = '#c4c9cf82'; c.fillRect(x + 4, 0, 3, h);
        c.fillStyle = '#dce3e740'; c.fillRect(x + 7, 0, 2, h);
      }
      c.fillStyle = '#252d3b45'; c.fillRect(0, 63, 128, 2);
    }
  });
  const mat = new T.MeshStandardMaterial({
    map: texture,
    color: 0xffffff,
    roughness: kind === 'asphalt' ? .93 : kind === 'zinc' ? .48 : .86,
    metalness: kind === 'zinc' ? .32 : 0,
    envMapIntensity: kind === 'asphalt' ? .42 : kind === 'zinc' ? 1.05 : .55
  });
  floorMats.set(kind, mat); return mat;
}

const facadeMats = new Map();
export function facadeMaterial(variant) {
  if (facadeMats.has(variant)) return facadeMats.get(variant);
  const frame = [[131, 146, 163], [154, 148, 147], [102, 121, 141]][variant];
  const rnd = random(381 + variant * 79);
  // Same coordinates and lit flags for albedo and emission, with a narrow border reserved for roof UVs.
  const windows = Array.from({length: 20}, (_, i) => ({x: (i % 4) * 32 + 5, y: Math.floor(i / 4) * 51 + 8, lit: rnd() < .32, veil: rnd()}));
  const map = makeCanvasTex('facade:' + variant, 128, 256, (c,w,h) => {
    grain(c,w,h,frame,15,319 + variant);
    const streak=random(1023+variant*31);
    for(let i=0;i<48;i++){
      const x=streak()*w,y=streak()*h;
      c.fillStyle=i%3?'#22303d1f':'#ede8da2b';c.fillRect(x,y,.6+streak()*2,4+streak()*52);
    }
    for(let y=0;y<h;y+=51){c.fillStyle='#aeb1ac60';c.fillRect(0,y+1,w,1.5);c.fillStyle='#31415165';c.fillRect(0,y+3,w,2.5);}
    for(let x=0;x<w;x+=32){c.fillStyle='#d6d4c542';c.fillRect(x+2,0,1.2,h);}

    for (const {x,y,lit,veil} of windows) {
      c.fillStyle = '#242e3e'; c.fillRect(x-1,y-1,25,36);
      c.fillStyle='#19212a88';c.fillRect(x+2,y+33,22,4+(veil*4));
      c.fillStyle = '#b4b8bd'; c.fillRect(x+1,y+33,24,2);
      const g = c.createLinearGradient(x,y,x+22,y+32);
      g.addColorStop(0,lit?'#ffd992':veil>.5?'#4b687d':'#354d63');
      g.addColorStop(1,lit?'#b07244':'#18273e');
      c.fillStyle = g; c.fillRect(x+1,y+1,21,31);
      c.fillStyle = lit?'#fff4c69a':'#9ec0c96e'; c.fillRect(x+2,y+2,19,3);
      c.fillStyle = '#242e4290'; c.fillRect(x+11,y+1,1.3,31);
      c.fillStyle = lit?'#8d684452':'#89aeb124'; c.fillRect(x+2,y+17,20,1.2);
    }
  });
  const em = makeCanvasTex('facade:emission:' + variant, 128, 256, (c,w,h) => {
    c.fillStyle='#000'; c.fillRect(0,0,w,h);
    for(const {x,y,lit} of windows)if(lit){c.fillStyle='#ffd280';c.fillRect(x+2,y+2,19,27);c.fillStyle='#65482e';c.fillRect(x+11,y+2,1,27);}
  });
  const normalMap = makeCanvasTex('facade:normal:' + variant, 128, 256, (c,w,h) => {
    c.fillStyle='rgb(128,128,255)'; c.fillRect(0,0,w,h);
    for(let y=0;y<h;y+=51){c.fillStyle='rgb(128,158,248)';c.fillRect(0,y+1,w,2);c.fillStyle='rgb(128,96,248)';c.fillRect(0,y+3,w,2);}
    for(const {x,y} of windows){
      c.fillStyle='rgb(128,94,242)'; c.fillRect(x,y-1,24,2);
      c.fillStyle='rgb(128,166,242)'; c.fillRect(x,y+33,24,2.5);
      c.fillStyle='rgb(96,128,242)'; c.fillRect(x-1,y,2,34);
      c.fillStyle='rgb(160,128,242)'; c.fillRect(x+22,y,2,34);
    }
  }, {srgb: false});
  const roughMap = makeCanvasTex('facade:rough:' + variant, 128, 256, (c,w,h) => {
    c.fillStyle='#e2e2e2'; c.fillRect(0,0,w,h);
    for(const {x,y} of windows){c.fillStyle='#242424';c.fillRect(x+1,y+1,21,31);}
  }, {srgb: false});
  const material = new T.MeshStandardMaterial({map, emissiveMap:em, normalMap, normalScale: new T.Vector2(.55,.55), roughnessMap: roughMap, emissive:0xffd4a2, emissiveIntensity:.51, roughness:.86, metalness:.16, envMapIntensity: .95});
  facadeMats.set(variant, material); return material;
}

// One material and one BoxGeometry per tower core. Roof trim and utility equipment are instanced separately.
const block = new T.BoxGeometry(1,1,1);
export function facadeMesh(w,h,d,variant,architectural=null) {
  const geo = block.clone();
  const attr = geo.getAttribute('uv'), cols = architectural?1:Math.max(1, Math.round(w/10.6)), rows = architectural?1:Math.max(1,Math.round(h/13.4)), sides = architectural?1:Math.max(1,Math.round(d/10.6));
  for (let i=0;i<attr.count;i++){
    const face = Math.floor(i/4);
    if(face===2||face===3)attr.setXY(i,.008+attr.getX(i)*.012,.025+attr.getY(i)*.09);
    else attr.setXY(i,attr.getX(i)*(face<2?sides:cols),attr.getY(i)*rows);
  }
  const m=new T.Mesh(geo,architectural?.material??facadeMaterial(variant));
  m.scale.set(w,h,d);m.castShadow=true;m.receiveShadow=true;
  m.userData.facade={cols,rows,sides,base:architectural?.base?.match(/[a-f0-9]{2}/gi).map(x=>parseInt(x,16))};
  return m;
}

export function groundBatch(kind, boxes) {
  if(!boxes.length)return null;
  const positions=[],uv=[],idx=[];
  const tile=kind==='asphalt'?5.7:kind==='concrete'?3.2:2.7;
  for(const [w,h,d,x,y,z,,angle] of boxes) {
    const id=positions.length/3, c=Math.cos(angle), s=Math.sin(angle), top=y+h/2+.001;
    for(const [px,pz] of [[-w/2,-d/2],[-w/2,d/2],[w/2,d/2],[w/2,-d/2]]){
      const xx=x+px*c+pz*s, zz=z+pz*c-px*s;
      positions.push(xx,top,zz);uv.push(xx/tile,-zz/tile);
    }
    idx.push(id,id+1,id+2,id,id+2,id+3);
  }
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geometry.setIndex(idx);geometry.computeVertexNormals();
  const m=new T.Mesh(geometry,floorMaterial(kind));m.receiveShadow=true;return m;
}

const glowMats=new Map();
export function radialPad(x,y,z,w,d,color,alpha){
  const key=color+':'+alpha;
  if(!glowMats.has(key)){
    const map=makeCanvasTex('radial:'+color,64,64,(c,w,h)=>{
      const rgb=new T.Color(color).getStyle(T.SRGBColorSpace);const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);
      g.addColorStop(0,rgb);g.addColorStop(.32,rgb.replace('rgb(','rgba(').replace(')',',0.78)'));g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,w,h);
    },{repeat:false});
    glowMats.set(key,new T.MeshBasicMaterial({map,color:0xffffff,transparent:true,depthWrite:false,opacity:alpha,polygonOffset:true,polygonOffsetFactor:-1,toneMapped:false}));
  }
  const mesh=new T.Mesh(new T.PlaneGeometry(1,1),glowMats.get(key));mesh.rotation.x=-Math.PI/2;mesh.position.set(x,y,z);mesh.scale.set(w,d,1);
  mesh.userData.radial={color,alpha};
  return mesh;
}

// Guard the renderer capability rather than assuming WebGL on phones or managed browsers.
export function installLighting(scene, renderer) {
  scene.add(new T.HemisphereLight(0xe1efff,0x5e6581,1.58));
  const sun=new T.DirectionalLight(0xffd7ab,2.60);
  sun.position.set(-38,58,-52);scene.add(sun,sun.target);
  const rim=new T.DirectionalLight(0x96c6ff,.55);rim.position.set(24,19,20);scene.add(rim,rim.target);
  if(renderer.shadowMap){
    renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
    sun.castShadow=true; sun.shadow.mapSize.set(1024,1024);
    Object.assign(sun.shadow.camera,{left:-55,right:55,top:55,bottom:-55,near:1,far:192});
    sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-0.0005;sun.shadow.normalBias=.025;
  }
  return {sun,follow(x,z){
    rim.position.set(x+24,19,z+20);rim.target.position.set(x,0,z);
    if(!renderer.shadowMap)return;
    sun.position.set(x-38,58,z-52);sun.target.position.set(x,0,z);
  }};
}
