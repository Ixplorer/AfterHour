export const arrivalRides={
  maitama:{vehicle:'prado',label:'Uncle Benson’s Prado',place:'benson',area:'Maitama',fare:0,color:0x374348,hint:'Musa is waiting by the gate with the Prado.'},
  mpape:{vehicle:'taxi',label:'Abuja Along taxi',place:'mpape',area:'Mpape',fare:800,color:0xe3b84e,hint:'Your seat in the green-and-white Along is ready.'},
  solo:{vehicle:'bike',label:'Okada to Dakibiyu',place:'dakibiyu',area:'Dakibiyu',fare:600,color:0x9b5745,hint:'The rider at the gate will take you behind Jabi Park.'},
};
export const arrivalSpot={x:121.4,z:45.6,r:3.05,name:'JABI MAIN GATE',objective:'Board your ride',hint:'Meet your driver at the gate.',label:'BOARD'};
export function arrivalFrame(t){
  const v=Math.max(0,Math.min(1,t/5.9)),l=v*v*(3-2*v),turn=Math.max(0,(v-.65)/.35);
  const u=turn*turn*(3-2*turn);
  return {x:121.4+u*15.2,z:45.6-l*20.0-u*3.0,yaw:-Math.atan2(u*13,8),speed:4+v*5,finished:v===1};
}
