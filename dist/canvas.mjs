// Perspective canvas renderer for environments without WebGL. Same scene and controls.
import * as T from './three.mjs';
import {smoothHeroPass} from './heroRender.mjs';
import {floorMaterial} from './visuals.mjs';
const vertices=[[-.5,-.5,-.5],[.5,-.5,-.5],[.5,.5,-.5],[-.5,.5,-.5],[-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5]];
const boxFaces=[[0,3,2,1],[4,5,6,7],[0,4,7,3],[1,2,6,5],[3,7,6,2],[0,1,5,4]];
const angles=Array.from({length:7},(_,j)=>j*2*Math.PI/7);
const trees=[...angles.map(a=>[Math.cos(a),-.5,Math.sin(a)]),[0,.5,0]];
const treeFaces=angles.map((_,j)=>[j,(j+1)%7,7]);
const tubes=[...angles.map(a=>[Math.cos(a),-.5,Math.sin(a)]),...angles.map(a=>[Math.cos(a),.5,Math.sin(a)])];
const tubeFaces=[...angles.map((_,j)=>[j+7,(j+1)%7+7,(j+1)%7,j]),[7,8,9,10,11,12,13],[6,5,4,3,2,1,0]];
const circles=Array.from({length:18},(_,j)=>[Math.cos(j*2*Math.PI/18),Math.sin(j*2*Math.PI/18),0]);
const donut=[...circles,...circles.map(([x,y])=>[x*.84,y*.84,0])], donutFaces=circles.map((_,i)=>[i,(i+1)%18,(i+1)%18+18,i+18]);
const sphere=[[0,1,0],[1,0,0],[0,0,1],[-1,0,0],[0,0,-1],[0,-1,0]];
const sphereFaces=[[0,2,1],[0,3,2],[0,4,3],[0,1,4],[5,1,2],[5,2,3],[5,3,4],[5,4,1]];
const planes=[[-.5,-.5,0],[.5,-.5,0],[.5,.5,0],[-.5,.5,0]];
const fog=[216,169,155], vec=new T.Vector3();
const lerp=(a,b,t)=>a+(b-a)*t;
function transform(e,x,y,z){return [e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],-(e[2]*x+e[6]*y+e[10]*z+e[14])];}
function clip(points,near=.22){const p=[];for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length];if(a[2]>=near)p.push(a);if((a[2]>=near)!==(b[2]>=near)){const t=(near-a[2])/(b[2]-a[2]);p.push([lerp(a[0],b[0],t),lerp(a[1],b[1],t),near]);}}return p;}
const rounded=(()=>{const vs=[],fs=[],n=10,k=7;
for(let i=0;i<=k;i++){const phi=Math.PI*i/k;for(let j=0;j<n;j++){const th=2*Math.PI*j/n;vs.push([Math.cos(th)*Math.sin(phi),Math.cos(phi),Math.sin(th)*Math.sin(phi)]);}}
for(let i=0;i<k;i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n;fs.push([a,b,b+n,a+n]);}
return {vs,fs};
})();
export class CanvasRenderer{
  constructor(){this.domElement=document.createElement('canvas');this.ctx=this.domElement.getContext('2d',{alpha:true,desynchronized:true});this.pr=1;this.cache=new WeakMap();this.tick=0;this.cost=0;this.patterns=new WeakMap();this.profile={painted:0};this.heroPass=smoothHeroPass();}
  setPixelRatio(pr){this.pr=Math.min(pr,1.05);}
  setSize(w,h){this.domElement.width=Math.round(w*this.pr);this.domElement.height=Math.round(h*this.pr);this.w=this.domElement.width;this.h=this.domElement.height;}
  render(scene,cam){
    const start=performance.now();
    if(start-this.tick < (this.cost>15?27:0))return;this.tick=start;
    const g=this.ctx,w=this.w,h=this.h;if(!w||!h)return;g.clearRect(0,0,w,h);cam.updateMatrixWorld();scene.updateMatrixWorld(true);
    const light=cam.matrixWorldInverse.elements, f=h*.5/Math.tan(cam.fov*Math.PI/360), near=.22;
    const floors=[], facets=[], signs=[], fakeShadows=[], heroMeshes=[];
    const hazecolor=scene.fog?.color;hazecolor?.getRGB(vec,T.SRGBColorSpace);
    const haze=hazecolor?[vec.r*255,vec.g*255,vec.b*255]:fog;
    const project=p=>[w/2+p[0]*f/p[2],h/2-p[1]*f/p[2]];
    const floorLook={asphalt:[30,38,50],concrete:[196,201,210],zinc:[84,97,113]};
    function castGround(m,height,width,length){
      if(height<2.5||m[13]<.1||m[13]>height*.65+.75)return;
      const x=m[12],z=m[14],c=transform(light,x,0,z);if(c[2]<-.35||c[2]>125||Math.abs(c[0])>c[2]*.95+width+8)return;
      const xx=height*.64,zz=height*.87,ww=width*.5,dd=length*.5;
      const poly=[[x-ww,z-dd],[x+ww,z-dd],[x+ww+xx,z-dd+zz],[x+ww+xx,z+dd+zz],[x-ww+xx,z+dd+zz],[x-ww,z+dd]];
      const points=clip(poly.map(([a,b])=>transform(light,a,.217,b)),near);
      if(points.length>2)fakeShadows.push({coords:points.map(project),depth:c[2],layer:.2005,col:'#131e35',opacity:width<1?.34:.21});
    }
    const add=(m,room,cl,opacity=1,map=null,dim=null,detail=null,finish=null)=>{
      const cm=transform(light,m[12],m[13],m[14]),depth=cm[2];
      const width=dim?.[0]??Math.hypot(m[0],m[1],m[2]), ht=dim?.[1]??Math.hypot(m[4],m[5],m[6]), len=dim?.[2]??Math.hypot(m[8],m[9],m[10]), size=Math.max(width,ht,len);
      if(depth+size<near||depth-size>420||Math.abs(cm[0])>Math.max(0,depth)*w/(2*f)+size*1.9+5||Math.abs(cm[1])>Math.max(0,depth)*h/(2*f)+size*1.9+5||depth>90&&size<.2)return;
      let vs=vertices,fs=boxFaces,flat=false,two=false;
      if(room==='ConeGeometry'&&opacity<.25)return;
      if(room==='ConeGeometry'){vs=trees;fs=treeFaces;}
      if(room==='CylinderGeometry'){vs=tubes;fs=tubeFaces;}
      if(room==='SphereGeometry'||room==='OctahedronGeometry'){vs=sphere;fs=sphereFaces;}
      if(detail){vs=detail.vs;fs=detail.fs;}
      if(room==='PlaneGeometry'){vs=planes;fs=[[0,1,2,3]];two=true;}
      if(room==='CircleGeometry'){vs=circles;fs=[circles.map((_,i)=>i)];flat=true;two=true;}
      if(room==='RingGeometry'){vs=donut;fs=donutFaces;flat=true;two=true;}
      if(vs===vertices && ht<.61 && m[13]<.24){flat=true;fs=[[3,7,6,2]];two=true;}
      if(room==='PlaneGeometry'&&m[13]<.24)flat=true;
      let pts=vs.map(([x,y,z])=>{const xx=x*m[0]+y*m[4]+z*m[8]+m[12], yy=x*m[1]+y*m[5]+z*m[9]+m[13], zz=x*m[2]+y*m[6]+z*m[10]+m[14];return transform(light,xx,yy,zz);});
      if(map&&room==='PlaneGeometry'&&!finish?.radial&&pts.every(p=>p[2]>.82)){
        const p=pts.map(project), span=Math.hypot(p[1][0]-p[0][0],p[1][1]-p[0][1]);
        const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]);
        const visible=Math.max(...xs)>0&&Math.min(...xs)<w&&Math.max(...ys)>0&&Math.min(...ys)<h;
        if(visible&&span>10&&Math.max(...xs)-Math.min(...xs)<w*1.49&&Math.max(...ys)-Math.min(...ys)<h*.68)signs.push({p,map,depth});
      }
      for(let j=0;j<fs.length;j++){
        let p=fs[j].map(i=>pts[i]);if(p.every(v=>v[2]<near))continue;if(p.some(v=>v[2]<near)){p=clip(p);if(p.length<3)continue;}
        const coords=p.map(([x,y,z])=>[w/2+x*f/z,h/2-y*f/z]);
        let area=0;for(let i=0;i<coords.length;i++){let a=coords[i],b=coords[(i+1)%coords.length];area+=a[0]*b[1]-b[0]*a[1];}
        if((!two&&area>=0)||Math.abs(area)<1.15)continue;
        if(coords.every(v=>v[0]<0)||coords.every(v=>v[0]>w)||coords.every(v=>v[1]<0)||coords.every(v=>v[1]>h))continue;
        const fz=p.reduce((a,b)=>a+b[2],0)/p.length;
        const closest=p.reduce((a,b)=>Math.min(a,b[2]),Infinity);
        // A long road reaches the horizon but its near end must not inherit the far-end haze.
        const gradeDist=flat?closest+(fz-closest)*.12:fz;
        const fogMix=room==='SphereGeometry'&&size>10&&m[13]>30?0:Math.min(.77,Math.max(0,(gradeDist-14)/294));
        let shade=vs===vertices?(flat?1.13:[.80,1.03,.87,1.00,1.16,.78][j]):(flat?1:(j%3===0?1.04:.89));
        if(detail&&p.length>=3){
          const a=p[0],b=p[1],c=p[2],u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];
          const normal=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
          const d=Math.hypot(...normal)||1;shade=.72+Math.max(0,(.35*normal[0]-.81*normal[1]+.47*normal[2])/d)*.44;
        }
        const base=finish?.floorKind?floorLook[finish.floorKind]:cl;
        const rgb=base.map((c,i)=>Math.min(255,Math.round(lerp(c*shade,haze[i],fogMix))));
        const layer=m[13]+(vs===vertices?ht*.5:0);
        const facade=finish?.facade;
        const order=j===0||j===3?[1,2,3,0]:[3,2,1,0];
        const tex=facade&&map&&j<4&&coords.length===4&&fs[j].every(i=>pts[i][2]>near)&&Math.abs(area)>72&&fz<(this.cost>15?115:180) ? {im:map,quad:order.map(i=>coords[i]),space:facade.base&&fz<62&&Math.abs(area)>17000?order.map(i=>p[i]):null,nx:j<2?facade.cols:facade.sides,ny:facade.rows,fogMix} : null;
        const floorKind=finish?.floorKind&&(flat||j===4)&&Math.abs(area)>180&&closest<145?finish.floorKind:null;
        (flat?floors:facets).push({coords,col:'rgb('+rgb.join(',')+')',depth:fz,layer,opacity,detail:!!detail,tex,floorKind,radial:finish?.radial,bodyFinish:finish?.bodyFinish?map:null,tactile:finish?.tactile});
      }
    };
    scene.traverseVisible(obj=>{
      if(!obj.isMesh)return;
      if(obj.userData.smoothLead){heroMeshes.push(obj);return;}
      if(obj.isInstancedMesh){
        if(!this.cache.has(obj)){const mat=new T.Matrix4(), c=new T.Color(), rows=[];for(let i=0;i<obj.count;i++){obj.getMatrixAt(i,mat);obj.getColorAt(i,c);c.getRGB(vec,T.SRGBColorSpace);rows.push([Array.from(mat.elements),[vec.r*255,vec.g*255,vec.b*255]]);}this.cache.set(obj,rows);}
        const finish=obj.userData.floorKind?{floorKind:obj.userData.floorKind}:null;
        for(const [m,col] of this.cache.get(obj)){
          add(m,'BoxGeometry',col,1,null,null,null,finish);
          if(obj.castShadow&&!finish)castGround(m,m[5],m[0],m[10]);
        }
      }else{
        let m=obj.matrixWorld.elements;
        const geo=obj.geometry;
        if(geo.type==='PlaneGeometry'&&(geo.parameters.width!==1||geo.parameters.height!==1)){m=Array.from(m);for(let i=0;i<3;i++){m[i]*=geo.parameters.width;m[i+4]*=geo.parameters.height;}}
        if(geo.type==='CylinderGeometry'&&geo.parameters){const gp=geo.parameters,d=Math.max(gp.radiusTop??1,gp.radiusBottom??1),ry=gp.height??1;if(d!==1||ry!==1){m=Array.from(m);for(let i=0;i<3;i++){m[i]*=d;m[i+4]*=ry;m[i+8]*=d;}}}
        if(geo.type==='OctahedronGeometry'&&geo.parameters?.radius!==1){const rad=geo.parameters.radius;m=Array.from(m);for(let i=0;i<11;i++)if(i%4!==3)m[i]*=rad;}
        const c=obj.material.color;c.getRGB(vec,T.SRGBColorSpace);
        const visual=obj.userData.facade?{facade:obj.userData.facade}:obj.userData.radial?{radial:obj.userData.radial}:obj.userData.bodyFinish?{bodyFinish:true}:obj.userData.tactileTint?{tactile:obj.userData.tactileTint}:null;
        add(m,geo.type,obj.userData.facade?(obj.userData.facade.base??[125,139,154]):obj.userData.archRoof!=null?[obj.userData.archRoof>>16,(obj.userData.archRoof>>8)&255,obj.userData.archRoof&255]:[vec.r*255,vec.g*255,vec.b*255],obj.material.opacity,obj.material.map?.image,null,geo.userData.courierFaces??(obj.userData.courierDetail&&geo.type==='SphereGeometry'?rounded:null),visual);
        if(obj.userData.facade)castGround(m,m[5],Math.hypot(m[0],m[2]),Math.hypot(m[8],m[10]));
      }
    });
    const hero=heroMeshes.length?this.heroPass(heroMeshes,cam.matrixWorldInverse,f,w,h):null;
    if(hero)facets.push({hero,depth:hero.depth});
    floors.push(...fakeShadows);floors.sort((a,b)=>a.layer-b.layer||b.depth-a.depth);facets.sort((a,b)=>b.depth-a.depth);
    const horizonFog=g.createLinearGradient(0,h*.36,0,h*.88);
    horizonFog.addColorStop(0,`rgba(${haze.map(x=>Math.round(x)).join(',')},.23)`);
    horizonFog.addColorStop(1,`rgba(${haze.map(x=>Math.round(x)).join(',')},0)`);
    const heightSafe=h, cost=this.cost;
    const trace=p=>{g.beginPath();g.moveTo(...p[0]);for(let i=1;i<p.length;i++)g.lineTo(...p[i]);g.closePath();};
    const patternFor=im=>{if(!this.patterns.has(im))this.patterns.set(im,g.createPattern(im,'repeat'));return this.patterns.get(im);};
    function texFace(t) {
      const {im,quad,nx,ny,fogMix}=t, pattern=patternFor(im), iw=im.width*nx,ih=im.height*ny;
      if(!pattern)return;
      const patch=([a,b,c,d],u,v,du,dv)=>{
        function draw(tri,ux,vy,origin){
          g.save();trace(tri);g.clip();
          const ax=ux[0]/du,ay=ux[1]/du,bx=vy[0]/dv,by=vy[1]/dv;
          g.transform(ax,ay,bx,by,origin[0]-ax*u-bx*v,origin[1]-ay*u-by*v);
          g.globalAlpha=.91*(1-fogMix*.83);g.fillStyle=pattern;g.fillRect(u,v,du,dv);g.restore();
        }
        draw([a,b,d],[b[0]-a[0],b[1]-a[1]],[d[0]-a[0],d[1]-a[1]],a);
        draw([b,c,d],[c[0]-d[0],c[1]-d[1]],[c[0]-b[0],c[1]-b[1]],[b[0]+d[0]-c[0],b[1]+d[1]-c[1]]);
      };
      if(!t.space){patch(quad,0,0,iw,ih);return;}
      const [a,b,c,d]=t.space;
      // Close textured façades need more than two screen-space triangles at oblique angles.
      const n=cost>22?2:3, sample=(u,v)=>project(a.map((x,i)=>lerp(lerp(x,b[i],u),lerp(d[i],c[i],u),v)));
      const grid=Array.from({length:n+1},(_,v)=>Array.from({length:n+1},(_,u)=>sample(u/n,v/n)));
      for(let y=0;y<n;y++)for(let x=0;x<n;x++)patch(
        [grid[y][x],grid[y][x+1],grid[y+1][x+1],grid[y+1][x]],x*iw/n,y*ih/n,iw/n,ih/n);

    }
    function fill(o){
      if(o.hero){
        const h=o.hero;g.globalAlpha=1;
        if(h.sw>5&&h.sh>16&&h.y0+h.sh<heightSafe-1){
          const ry=Math.max(3,h.sh*.047),rx=h.sw*.52;
          g.save();g.translate(h.x0+h.sw*.50,h.y0+h.sh-ry*.75);g.scale(rx,ry);
          const contact=g.createRadialGradient(0,0,0,0,0,1);
          contact.addColorStop(0,'#0b10244c');contact.addColorStop(.54,'#0b102431');contact.addColorStop(1,'#0b102400');
          g.fillStyle=contact;g.fillRect(-1,-1,2,2);g.restore();
        }
        g.drawImage(h.surface,h.x0,h.y0,h.sw,h.sh);return;
      }
      const pts=o.coords;
      if(o.radial){
        const xx=pts.map(x=>x[0]), yy=pts.map(x=>x[1]), x0=Math.min(...xx),y0=Math.min(...yy),rw=Math.max(...xx)-x0,rh=Math.max(...yy)-y0;
        if(rw<1||rh<1||rw>w*3||rh>h*3)return;
        g.save();trace(pts);g.clip();g.translate(x0+rw/2,y0+rh/2);g.scale(rw/2,rh/2);
        const {color,alpha}=o.radial;const red=(color>>16)&255, green=(color>>8)&255, blue=color&255;
        const gr=g.createRadialGradient(0,0,0,0,0,1);gr.addColorStop(0,'rgba('+[red,green,blue,alpha].join(',')+')');gr.addColorStop(1,'rgba('+[red,green,blue,0].join(',')+')');
        g.globalAlpha=1;g.fillStyle=gr;g.fillRect(-1,-1,2,2);g.restore();return;
      }
      trace(pts);g.globalAlpha=o.opacity;g.fillStyle=o.col;g.fill();
      if(o.tactile&&o.depth<16&&cost<26){
        const [a,b]=pts,span=Math.hypot(a[0]-b[0],a[1]-b[1]);
        if(span>6){
          const weave=g.createLinearGradient(a[0],a[1],b[0],b[1]);
          const shine=o.tactile==='brass'?'.25':'.10';
          weave.addColorStop(0,'#211c1b25');weave.addColorStop(.16,'#201e1d00');
          weave.addColorStop(.36,'rgba(255,247,217,'+shine+')');weave.addColorStop(.46,'#21181310');
          weave.addColorStop(.79,'#ffebbe17');weave.addColorStop(1,'#1c191c26');
          g.fillStyle=weave;g.fill();
        }
      }
      if(o.bodyFinish){
        const lo=Math.min(...pts.map(p=>p[1])),hi=Math.max(...pts.map(p=>p[1]));
        if(hi-lo>1){
          const finish=g.createLinearGradient(0,lo,0,hi);
          finish.addColorStop(0,'rgba(227,240,229,.24)');finish.addColorStop(.34,'rgba(191,213,215,.10)');finish.addColorStop(1,'rgba(16,25,35,.27)');
          g.fillStyle=finish;g.fill();
        }
      }
      if(o.floorKind){
        const im=floorMaterial(o.floorKind).map.image,pattern=patternFor(im);
        if(pattern){
          // Fine texture is only a tonal accent in the CPU fallback; geometry carries perspective.
          g.globalAlpha=o.floorKind==='concrete'?.26:.26;g.fillStyle=pattern;g.fill();g.globalAlpha=o.opacity;
        }
      }
      if(o.floorKind==='asphalt'||o.floorKind==='concrete'){g.fillStyle=horizonFog;g.fill();}
      if(o.detail&&o.opacity===1){g.strokeStyle=o.col;g.lineWidth=.68;g.lineJoin='round';g.stroke();}
      if(o.tex)texFace(o.tex);
    }
    for(const o of floors)fill(o);
    // Interleave painted signs and geometry so nearer objects still occlude them.
    signs.sort((a,b)=>b.depth-a.depth);let si=0;
    function texture(sign){const p=sign.p,im=sign.map;g.save();trace(p);g.clip();g.globalAlpha=1;g.transform((p[2][0]-p[3][0])/im.width,(p[2][1]-p[3][1])/im.width,(p[0][0]-p[3][0])/im.height,(p[0][1]-p[3][1])/im.height,p[3][0],p[3][1]);g.drawImage(im,0,0);g.restore();}
    for(const o of facets){while(si<signs.length&&signs[si].depth>o.depth+.1)texture(signs[si++]);fill(o);}while(si<signs.length)texture(signs[si++]);g.globalAlpha=1;
    this.profile.painted++;this.cost=this.cost*.86+(performance.now()-start)*.14;
  }
}
