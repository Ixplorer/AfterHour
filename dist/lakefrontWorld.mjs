// Rendering only. The road graph, NPC names and objectives live in lakefrontData.mjs.
export function furnishLake({box,mesh,cube,ball,sign,tree,scene,T}){
  box(160,.36,332,-551,-.28,-129,0x546751);
  const water=mesh(cube,162,.09,345,-684,-.16,-128,0x338584);
  water.material=new T.MeshStandardMaterial({color:0x338584,roughness:.2,metalness:.25});
  box(5,.23,321,-607,.02,-126,0x7e867b);
  box(7,.27,256,-605,.09,-124,0x73604f);
  for(let z=-251;z<2;z+=3.2){
    box(6.2,.014,.16,-604.7,.232,z,0x9a8170);
    if(Math.round(z*5)%2===0)box(.12,.77,.12,-608,.53,z,0x3b4d47);
  }
  box(.13,.12,255,-608,.95,-124,0x43564d);
  const lamps=[];
  function lamp(x,z,y){
    box(.14,y,.14,x,y/2,z,0x2b373b);
    lamps.push(mesh(ball,.20,.13,.20,x,y,z,0xeac995,{lit:true}));
  }
  for(let z=-216;z<=-16;z+=25)lamp(-602,z,3.6);
  for(let i=0;i<16;i++){
    const z=-238+i*15, x=i%2?-586:-593;
    if(![-134,-56].some(a=>Math.abs(a-z)<13)&&Math.hypot(x+584.2,z+39.8)>6)tree(x,z,1+(i%4)*.115);
    box(7+(i%5)*2,.015,.061,-620-(i%4)*3,-.109,z,0x6baf9b);
  }
  const stands=[
    [-593,-29,0xc37c4d,'TEA & AKARA'],
    [-588,-74,0x398a77,'ZAINAB · COOPERATIVE'],
    [-595,-83,0xa8544b,'PEPPER & FISH']
  ];
  for(const [x,z,color,name] of stands){
    box(4.3,.95,2.05,x,.49,z,0x97816a);
    box(4.6,.19,2.36,x,1.04,z,0xbfa688);
    box(5,.21,3.02,x,2.67,z,color);
    for(const a of [-2,2])for(const b of [-1,1])box(.16,1.67,.16,x+a,1.82,z+b,0x584a3f);
    sign(name,4.65,.53,x,2.31,z+1.65,0,'#3f4d40');lamp(x-2.9,z+.4,2.83);
  }
  box(20,.29,.36,-566,3.32,-139,0x7b8c84);
  box(.65,3.23,.30,-556,1.61,-139,0xb8a880);
  box(.65,3.23,.30,-576,1.61,-139,0xb8a880);
  // Over-road service sign with clearance; no physical obstacle or invisible stop in the lane.
  sign('SERVICE ACCESS · DRIVE SLOWLY',11.15,.66,-566,4.02,-139,0,'#365e54');
  for(const [x,z] of [[-542,-190],[-590,-56],[-485,-20]])for(let i=0;i<4;i++){
    box(.65,.55,.6,x+i*.67,.29,z+(i%2)*.75,i%2?0xa36d4a:0xcfa66c);
  }
  let last=false;
  return {update(night){
    if(last===night)return;last=night;
    for(const l of lamps)l.scale.y=night?.23:.13;
  }};
}
