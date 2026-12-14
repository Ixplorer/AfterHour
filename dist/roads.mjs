// Shared world geometry: alignment, route detection, markings and traffic use these coordinates.
export const avenue={half:14.8,median:2.45,start:-318,end:44};
export const bypass={x:-73,half:7.6,start:-269,end:-39};
export const junctions=[-67,-245], junctionHalf=10;
export const medians=[[-53,12],[-230,-82],[-275,-260],[-318,-305]];
export const channel={z:-150,width:12};
export const kiosk={x:17.8,z:-10}, parked={x:8.65,z:-23.5}, market={x:8.65,z:-290};
export const trafficPlan=[
  [8.65,-103,-2.2,0xb26955],[8.65,-161,-2.8,0x7b858f],[8.65,-217,-2.5,0x526e68],
  [4.55,-123,-4,0xbfa16c],[4.55,-187,-3.2,0x748ea3],[4.55,-231,-3.8,0x756381],
  [-4.55,-98,4.1,0x95804c],[-4.55,-164,4.8,0x536d75],[-4.55,-215,4.4,0x928989],
  [-8.65,-115,3.7,0x837a8e],[-8.65,-171,4.2,0x9e6347],[-8.65,-226,3,0x496d6a],
  [-12.55,-136,3.6,0x918276],[-12.55,-203,3.4,0x695975],[-70.7,-130,4.4,0xa57355],
];
export const zOfTraffic=(origin,x,v,t)=>{
  const [start,end]=x<-60?[-226,-91]:[-235,-86];
  return start+(((origin-start+v*t)%(end-start)+(end-start))%(end-start));
};
export const within=(n,a,b)=>n>=a&&n<=b;
export const inMedian=(x,z,padding=0)=>Math.abs(x)<avenue.median+padding&&medians.some(([a,b])=>within(z,a-padding,b+padding));
export const onRoad=(x,z)=>{
  if(inMedian(x,z,.72))return false;
  if(Math.abs(x)<=avenue.half-.8&&within(z,avenue.start+6,avenue.end-5))return true;
  if(Math.abs(x-bypass.x)<=bypass.half-.8&&within(z,bypass.start+7,bypass.end-6))return true;
  return within(x,bypass.x-bypass.half+.8,avenue.half-.8)&&junctions.some(c=>Math.abs(z-c)<=junctionHalf-.9);
};
