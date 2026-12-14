import * as T from './three.mjs';

const normals=new T.Matrix3(), rgb=new T.Color();
// Dedicated small Z-buffer for the leads. Town geometry stays on the inexpensive painter.
const maxPixels=410;
export function smoothHeroPass(){
  const surface=document.createElement('canvas'), ctx=surface.getContext('2d');
  let frame=null,depthBuffer=null;
  return function drawHero(meshes,view,f,w,h){
    const rows=[];
    let left=Infinity, right=-Infinity, top=Infinity, bottom=-Infinity, depth=0,count=0;
    const eye=view.elements;
    for(const mesh of meshes){
      const geometry=mesh.geometry;
      const verts=geometry.attributes.position, ns=geometry.attributes.normal;
      if(!verts||!ns)continue;
      const e=mesh.matrixWorld.elements;
      normals.getNormalMatrix(mesh.matrixWorld);
      const n=normals.elements, base=mesh.material.color.getRGB(rgb,T.SRGBColorSpace);
      const color=[base.r*255,base.g*255,base.b*255], points=new Float32Array(verts.count*6);
      for(let i=0;i<verts.count;i++){
        const x=verts.getX(i),y=verts.getY(i),z=verts.getZ(i);
        const wx=e[0]*x+e[4]*y+e[8]*z+e[12],wy=e[1]*x+e[5]*y+e[9]*z+e[13],wz=e[2]*x+e[6]*y+e[10]*z+e[14];
        const dz=-(eye[2]*wx+eye[6]*wy+eye[10]*wz+eye[14]);
        const k=i*6;
        if(dz<.23){points[k+2]=-1;continue;}
        const sx=w/2+(eye[0]*wx+eye[4]*wy+eye[8]*wz+eye[12])*f/dz;
        const sy=h/2-(eye[1]*wx+eye[5]*wy+eye[9]*wz+eye[13])*f/dz;
        left=Math.min(left,sx);right=Math.max(right,sx);top=Math.min(top,sy);bottom=Math.max(bottom,sy);
        const nx=ns.getX(i),ny=ns.getY(i),nz=ns.getZ(i);
        const xx=n[0]*nx+n[3]*ny+n[6]*nz,yy=n[1]*nx+n[4]*ny+n[7]*nz,zz=n[2]*nx+n[5]*ny+n[8]*nz;
        const d=Math.hypot(xx,yy,zz)||1;
        const key=Math.max(0,(-.48*xx+.67*yy-.56*zz)/d), rim=Math.max(0,(.65*xx+.38*yy+.66*zz)/d);
        points[k]=sx;points[k+1]=sy;points[k+2]=1/dz;
        points[k+3]=.69+.40*key+.16*rim;
        points[k+4]=.62+.34*key+.24*rim;
        points[k+5]=.65+.24*key+.28*rim;
      }
      depth+=-(eye[2]*e[12]+eye[6]*e[13]+eye[10]*e[14]+eye[14]);count++;
      rows.push({points,color,index:geometry.index?.array});
    }
    const x0=Math.max(0,Math.floor(left)-1), y0=Math.max(0,Math.floor(top)-1);
    const sw=Math.min(w,Math.ceil(right)+1)-x0,sh=Math.min(h,Math.ceil(bottom)+1)-y0;
    if(!(sw>0&&sh>0&&count))return null;
    const sample=Math.min(1.35,maxPixels/Math.max(sw,sh));
    const rw=Math.max(1,Math.ceil(sw*sample)),rh=Math.max(1,Math.ceil(sh*sample));
    if(!frame||frame.width!==rw||frame.height!==rh){
      surface.width=rw;surface.height=rh;frame=ctx.createImageData(rw,rh);depthBuffer=new Float32Array(rw*rh);
    }else{frame.data.fill(0);depthBuffer.fill(0);}
    const pix=frame.data, ratioX=rw/sw, ratioY=rh/sh;
    for(const {points:v,color:c,index:ix} of rows){
      for(let k=0;k<(ix?.length??v.length/6);k+=3){
        const a=6*(ix?ix[k]:k),b=6*(ix?ix[k+1]:k+1),c0=6*(ix?ix[k+2]:k+2);
        if(v[a+2]<=0||v[b+2]<=0||v[c0+2]<=0)continue;
        const ax=(v[a]-x0)*ratioX,ay=(v[a+1]-y0)*ratioY,bx=(v[b]-x0)*ratioX,by=(v[b+1]-y0)*ratioY,cx=(v[c0]-x0)*ratioX,cy=(v[c0+1]-y0)*ratioY;
        const det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);
        if(Math.abs(det)<.001)continue;
        const minX=Math.max(0,Math.floor(Math.min(ax,bx,cx))),maxX=Math.min(rw-1,Math.ceil(Math.max(ax,bx,cx)));
        const minY=Math.max(0,Math.floor(Math.min(ay,by,cy))),maxY=Math.min(rh-1,Math.ceil(Math.max(ay,by,cy)));
        for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){
          const wa=((by-cy)*(x+.5-cx)+(cx-bx)*(y+.5-cy))/det;
          const wb=((cy-ay)*(x+.5-cx)+(ax-cx)*(y+.5-cy))/det,wc=1-wa-wb;
          if(wa<-.0001||wb<-.0001||wc<-.0001)continue;
          const z=wa*v[a+2]+wb*v[b+2]+wc*v[c0+2], i=y*rw+x;
          if(z<=depthBuffer[i])continue;depthBuffer[i]=z;
          for(let j=0;j<3;j++)pix[i*4+j]=c[j]*(wa*v[a+3+j]+wb*v[b+3+j]+wc*v[c0+3+j]);
          pix[i*4+3]=255;
        }
      }
    }
    ctx.putImageData(frame,0,0);
    return {surface,x0,y0,sw,sh,depth:depth/count};
  };
}
