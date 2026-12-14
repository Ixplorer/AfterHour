const rad=Math.PI/180, deg=180/Math.PI;
const bound=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
export function screenLean(beta,gamma,angle){
  if(![beta,gamma,angle].every(Number.isFinite))return null;
  const b=beta*rad,g=gamma*rad,a=angle*rad;
  // Gravity projected along the visible screen's right edge, in either landscape orientation.
  return Math.asin(bound(Math.cos(b)*Math.sin(g)*Math.cos(a)+Math.sin(b)*Math.sin(a),-1,1))*deg;
}
export function tiltAxis(current,neutral){
  if(current===null||neutral===null)return 0;
  const difference=current-neutral, f=bound((Math.abs(difference)-3.5)/19,0,1);
  return Math.sign(difference)*Math.pow(f,1.15);
}
export function stickVector(dx,dy,radius){
  const length=Math.hypot(dx,dy);
  if(!length||radius<=0)return {x:0,y:0,px:0,py:0};
  const display=Math.min(radius,length), norm=bound((length/radius-.12)/.88,0,1);
  return {x:dx/length*norm,y:dy/length*norm,px:dx/length*display,py:dy/length*display};
}
export function controlsFor(keys,touch,stick,tilt,drive){
  const up=Boolean(keys.up||touch.up),down=Boolean(keys.down||touch.down);
  const horizontal=Number(!!keys.right)-Number(!!keys.left),vertical=Number(up)-Number(down);
  return {up,down,space:Boolean(keys.space||touch.space),turn:horizontal||stick.x||(drive?tilt:0),straight:vertical||(drive?0:-stick.y)};
}
