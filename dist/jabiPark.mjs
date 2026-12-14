export function buildJabi({S,box,mesh,cbox,cy,sign,tree,build,makePad,car,shade,asphalt,concrete,zinc}) {
  // Ground and props are visual only. The playable walking bounds and interaction coordinates stay intact.
  box(38,.10,43,120,.015,57,asphalt);
  box(5.3,.16,40,129.8,.07,57,concrete);
  box(2.15,.15,35.5,116.0,.067,61,concrete);
  box(3.2,.14,36,104.8,.06,56,concrete);
  for(const x of [127.15,132.45,114.93,117.07]){
    box(.14,.18,31,x,.084,60,0x86929d);
    for(let i=0;i<13;i+=2)box(.15,.025,1.16,x,.178,46+i*2.35,0xf0ce72);
  }
  for(let i=0;i<6;i++)box(2.64,.018,.12,123.5,.078,48+i*4.3,0xf0e6cb);
  for(let i=0;i<8;i++)box(.47,.021,2.5,119.3+i*.74,.078,45.0,0xf7f2e5);
  box(.14,.014,13,118.0,.078,53,0xf6c968);
  box(.14,.014,13,121.85,.078,53,0xf6c968);
  box(18,.29,.32,119,4.6,43,0x3b4654);
  for(const x of [110,128]){
    box(.31,4.7,.32,x,2.33,43,0x404b56);
    box(.57,.28,.52,x,.14,43,0x949aa5);
    box(.25,.44,.33,x,.73,43,0xe8b953);
  }
  sign('JABI MOTOR PARK · ABUJA',12.9,1.06,119,4.04,43.22,'#184339','#fbebcb');
  sign('TAXI / ALONG',4.3,.62,130,3.1,49.93,'#1a433b','#e6dbac');
  for(const z of [50.2,56,62.9])for(const x of [127.35,132.15]){
    box(.21,3.30,.23,x,1.8,z,0x4f5967);
    box(.38,.11,.39,x,.205,z,0x566175);
  }
  box(6.1,.18,15.4,129.55,3.48,56.24,zinc);
  box(6.04,.19,.16,129.55,3.35,48.5,0x323d4b);
  box(.12,.32,15.15,126.5,3.41,56.24,0x4c5a65);
  box(.12,.32,15.15,132.6,3.41,56.24,0x4c5a65);
  for(const z of [51,56.4,61.55]){
    box(4.85,.14,.18,129.54,3.25,z,0x444c5b);
    mesh(cbox,2.8,.09,.16,129.54,3.14,z,0xffdba4,S,true);
    S.add(makePad(129.55,.169,z,5.1,5.2,0xffc385,.23));
  }
  for(const z of [52.3,60.3]){
    box(.40,.50,2.3,131.25,.41,z,0x635a4d);box(.48,.1,2.4,131.25,.69,z,0xd5a176);
  }
  shade(129.55,.159,56.2,6.2,15,.18);
  for(const z of [46.15,47.2,52.9,62.3,65.5]){box(.25,.74,.25,127.37,.41,z,0x263541);box(.27,.11,.27,127.37,.67,z,0xe6b750);}
  // Low-poly coach: dark glazing, an upper cream shell, green belt, baggage doors and front board.
  const b=114.05,q=63.75;
  box(3.3,.44,12.7,b,.66,q,0x293540);
  box(3.32,1.15,12.9,b,1.29,q,0x22634c);
  box(3.36,.26,12.96,b,1.965,q,0xe9be79);
  box(3.26,.89,12.72,b,2.44,q,0xddd5bc);
  box(3.19,.19,12.3,b,2.98,q,0xf3e7c8);
  box(1.76,.14,2.74,b,3.10,65.1,0x77838c);
  for(const x of [112.38,115.72]){
    for(let i=0;i<6;i++){
      const z=58.67+i*1.91;
      box(.054,.63,1.66,x,2.45,z,0x273e4d);
      box(.06,.12,1.62,x,2.75,z,0x435970);
      if(i<5)box(.048,.55,1.64,x,1.26,z+.24,0x2f7959);
    }
    for(const z of [59.85,67.91]){
      mesh(cy,.46,.44,.46,x,.48,z,0x222936).rotation.z=Math.PI/2;
      mesh(cy,.23,.48,.23,x,.48,z,0xa2a8ad).rotation.z=Math.PI/2;
    }
  }
  box(2.78,.56,.065,b,2.46,57.36,0x2e485c);
  box(2.66,.49,.065,b,2.41,70.15,0x243b50);
  box(3.23,.27,.23,b,.69,57.22,0x87929b);
  box(3.23,.23,.24,b,.67,70.24,0x303c4d);
  for(const x of [112.92,115.20]){
    mesh(cbox,.49,.18,.06,x,.88,57.085,0xffe8bf,S,true);
    mesh(cbox,.43,.15,.07,x,.88,70.28,0xff8066,S,true);
  }
  sign('LAGOS → ABUJA (JABI)',2.68,.30,b,2.12,57.27,'#182b31','#ffd280',Math.PI);
  sign('LAGOS → ABUJA (JABI)',2.68,.30,b,2.01,70.30,'#182b31','#ffd280');
  sign('LAGOS → ABUJA (JABI)',3.05,.38,115.76,1.98,62.1,'#182b31','#ffd280',Math.PI/2);
  shade(b,.077,q,4.25,13.6,.52);
  const taxis=[49.45,54.54,59.62].map((z,i)=>{
    const g=car(0xf4b942,false,{stripe:0x1b5e43,taxi:true});
    g.position.set(125.08,.075,z);g.rotation.y=.04*(i-1);
    return g;
  });
  // Extra Jabi Park life: second northern coach bay, stacked luggage drums/cases, drinks cooler stand & commuters.
  const b2=107.2,q2=60.5;
  box(3.2,1.1,11.6,b2,1.25,q2,0x2b506c);box(3.25,.24,11.65,b2,1.9,q2,0xe8bd66);
  box(3.12,.85,11.4,b2,2.38,q2,0xeae2ce);box(3.05,.18,11.0,b2,2.9,q2,0xf3ebd2);
  sign('KANO → ABUJA (JABI)',2.8,.32,108.85,1.95,q2,'#192f3b','#ffd484',Math.PI/2);
  shade(b2,.077,q2,4.0,12.4,.44);
  for(const [lx,lz,lw,lh,ld,col] of [[116.2,59.2,.62,.42,.5,0x9d5347],[116.2,60.1,.55,.36,.46,0x2d6856],[116.2,60.9,.58,.44,.48,0xd19449],[116.1,64.8,.64,.38,.52,0x3c5875],[128.6,47.8,.56,.34,.44,0xb87643]]){
    box(lw,lh,ld,lx,.16+lh*.5,lz,col);
    box(lw+.04,.07,ld+.04,lx,.16+lh*.6,lz,0xe7c57c);
  }
  // Shaded drinks cooler & snack table under apron canopy + waiting commuters & porters along concourse.
  box(1.9,1.0,1.05,129.4,.62,48.2,0x7d5139);box(2.0,.12,1.15,129.4,1.18,48.2,0xd99e57);
  box(.68,.54,.48,130.6,.42,48.2,0xd4493b);box(.68,.07,.48,130.6,.72,48.2,0xf4f0e6);
  sign('DRINKS & SNACKS',2.0,.42,129.4,2.45,48.2,'#2d233a','#ffd588',-Math.PI/2);
  const parkFolk=[];
  for(const [i,[px,pz,rot,col]] of [[0,[130.5,51.6,-1.6,0x3b6e5c]],[1,[130.7,54.8,-1.5,0xa45448]],[2,[130.3,59.4,-1.7,0x4d688a]],[3,[128.4,63.2,-2.1,0x8b6e3f]],[4,[111.6,55.2,1.2,0x67527c]]]){
    box(.36,.64,.22,px,1.08,pz,col,rot);
    mesh(cy,.13,.22,.13,px,1.56,pz,0x784830);
    for(const lx of [-.09,.09])box(.13,.68,.15,px+lx*.7,.50,pz,0x2d3541,rot);
    parkFolk.push([px,pz,col,i]);
  }
  tree(132.9,65,1.15);tree(131.6,44,.94);
  build(144,57,15,19,9);build(97,47,13,15,10);build(143,77,19,13,10);
  return { update(t){for(let i=0;i<taxis.length;i++){
    const g=taxis[i];g.position.y=.075+.007*Math.sin(t*(23+i*2)+i*2.3);g.rotation.z=.0026*Math.sin(t*18+i);
  }} };
}
