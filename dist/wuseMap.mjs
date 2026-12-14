// Original, compressed game geography. Street names and broad corridor relationships
// are factual reference points; no Google images, tiles, coordinates or mesh data.
export const wuseNodes={
  25:[-401,-673],26:[-315,-829],27:[-211,-926],28:[-56,-968],
  29:[147,-936],30:[238,-852],31:[234,-698],
  32:[-225,-749],33:[-99,-723],34:[28,-690],35:[144,-671],
  37:[76,-817],38:[170,-783],39:[-119,-601],40:[52,-587],41:[-266,-607],
  42:[-351,-724],45:[-170,-847],46:[-54,-828]
};
export const wuseLinks=[
  [0,25,10.4,'Nnamdi Azikiwe Approach'],[25,26,9.7,'Aguiyi Ironsi Road'],[26,27,9.7,'Aguiyi Ironsi Road'],
  [27,28,9.7,'Aguiyi Ironsi Road'],[28,29,9.7,'Aguiyi Ironsi Road'],[29,30,9.7,'Aguiyi Ironsi Road'],
  [30,31,9.7,'Shehu Shagari Approach'],[31,3,9.7,'Shehu Shagari Approach'],
  [25,42,10.5,'Ahmadu Bello Way'],[42,32,11.2,'Ahmadu Bello Way'],[32,33,11.2,'Ahmadu Bello Way'],
  [33,34,11.2,'Ahmadu Bello Way'],[34,35,11.2,'Ahmadu Bello Way'],[35,31,11.2,'Ahmadu Bello Way'],
  [1,41,8.3,'Aminu Kano Crescent'],[41,32,9,'Aminu Kano Crescent'],[32,45,8.9,'Aminu Kano Crescent'],
  [45,27,8.5,'Aminu Kano Crescent'],[2,40,8.2,'Adetokunbo Ademola Approach'],
  [40,34,8.7,'Adetokunbo Ademola Crescent'],[34,37,9.0,'Adetokunbo Ademola Crescent'],
  [37,29,8.8,'Adetokunbo Ademola Crescent'],[33,46,7.9,'Kashim Ibrahim Way'],[46,28,7.9,'Kashim Ibrahim Way'],
  [45,46,6.0,'Banjul Street'],[46,37,6.0,'Kumasi Crescent'],[37,38,6.5,'Libreville Crescent'],
  [38,30,6.7,'Libreville Crescent'],[35,38,6.4,'Cairo Crescent'],[41,39,6.1,'Lingu Crescent'],
  [39,40,6.3,'Blantyre Crescent'],[39,33,6.1,'Lingu Crescent'],
];
export const wuseSignals=new Set([32,33,34,35]);
export const wuseTours=[
  [32,45,27,28,46,33,32], [34,37,38,35,34], [39,33,34,40,39],
  [31,30,38,35,31],[28,29,37,46,28]
];
export const wuseTourStart={x:-249.1,z:-651.6,yaw:.28,vel:0};
export const wuseMapReference='https://www.google.com/maps/place/Wuse+2,+Abuja,+Federal+Capital+Territory,+Nigeria/@9.0784499,7.469331,16z/data=!4m6!3m5!1s0x104e0a5637e8c4e5:0x99ee4ca23378005!8m2!3d9.078749!4d7.4701862!16s%2Fg%2F1thnf0fz?entry=ttu&g_ep=EgoyMDI2MTIwOS4wIKXMDSoASAFQAw%3D%3D';

export function signalPhase(node,time,axis){
  const t=((time+node*.71)%28+28)%28;
  if(axis==='h')return t<11?'green':t<13.5?'amber':'red';
  return t>=14 && t<25?'green':t>=25&&t<27.5?'amber':'red';
}
export function edgePoint(e,t,offset=0){
  return {x:e.x+(e.u-e.x)*t-e.dz*offset,z:e.z+(e.v-e.z)*t+e.dx*offset};
}
export function projectEdge(e,p){
  const along=(p.x-e.x)*e.dx+(p.z-e.z)*e.dz;
  const t=Math.max(0,Math.min(1,along/e.length));
  return edgePoint(e,t);
}

export function advanceWuseCar(car,dt,time){
  const leg=car.route[car.leg],end=leg.reverse?leg.edge.a:leg.edge.b;
  const stop=leg.edge.length-13;
  const red=wuseSignals.has(end)&&signalPhase(end,time,leg.edge.signalAxis)!=='green';
  if(red&&car.along<=stop+.001)car.along=Math.min(stop,car.along+dt*car.speed);
  else car.along+=dt*car.speed;
  if(car.along>=leg.edge.length){car.along-=leg.edge.length;car.leg=(car.leg+1)%car.route.length;}
  const {edge,reverse}=car.route[car.leg];
  const p=edgePoint(edge,reverse?1-car.along/edge.length:car.along/edge.length,reverse?-3.3:3.3);
  return {...p,yaw:-Math.atan2(edge.dx*(reverse?-1:1),-edge.dz*(reverse?-1:1))};
}
