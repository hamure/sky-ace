function buildTank(w,fr,nb){const h=w?'#3a3a36':'#6b7a3c',d=w?'#262624':'#4b5629',t=w?'#1d1d1d':'#2e2e2e';
  const o=[R(-34,2,68,12,t,{rx:6,ry:6})];for(let i=0;i<6;i++)o.push(C(-26+i*10.4,8,4,w?'#333':'#5a5a5a'));
  o.push(P('M -30 2 L -24 -8 L 26 -8 L 32 2 Z',h),P('M -14 -8 L -10 -18 L 12 -18 L 16 -8 Z',d));if(!nb)o.push(R(14,-15,w?16:26,4,d,{angle:w?14:0}));
  if(!w&&!fr)o.push(C(-2,-13,2.2,'#d9c27a'));if(fr)o.push(L(-26,-8,-26,-28,'#ddd',1.5),PG([{x:-26,y:-28},{x:-40,y:-24},{x:-26,y:-20}],'#2b6fd6'),C(-2,-13,2.4,'#2b6fd6'));return grp(o,84,fr?60:40);}
function buildTruck(w,fr){const cab=w?'#363633':'#7a6a3c',bed=w?'#2c2c2a':'#5f6b3a';
  const o=[R(-34,-2,46,8,bed)];
  o.push(w?R(-34,-10,3,8,bed):P('M -34 -2 L -34 -16 Q -11 -26 12 -16 L 12 -2 Z','#8a8a62'));
  o.push(P('M 12 -2 L 12 -18 L 26 -18 L 34 -8 L 34 4 L 12 4 Z',cab),R(17,-16,8,7,w?'#111':'#bfe3f0'));
  for(const x of [-22,-8,24])o.push(C(x,8,6,'#222'),C(x,8,2.5,w?'#333':'#777'));
  if(fr)o.push(L(30,-18,30,-32,'#ddd',1.5),PG([{x:30,y:-32},{x:18,y:-28},{x:30,y:-24}],'#2b6fd6'));return grp(o,80,fr?68:40);}
const buildFlakBase=()=>grp([E(0,7,32,7,'#8c7b55'),E(-20,2,11,6.5,'#a8966a'),E(20,2,11,6.5,'#a8966a'),E(0,1,13,7,'#a8966a'),R(-9,-12,18,12,'#4d5a35',{rx:3,ry:3})],72,30);
const buildFlakBarrel=()=>grp([R(0,-4.6,36,3.4,'#2a2a2a'),R(0,1.2,36,3.4,'#2a2a2a'),R(30,-5.6,8,11.2,'#1a1a1a'),C(0,0,7,'#55603d')],84,22);
const buildCrate=()=>{const can=P('M -14 -22 Q 0 -38 14 -22 Z','#f4f4f4',{stroke:'#999',strokeWidth:1}),l1=L(-13,-22,-6,0,'#666',0.8),l2=L(13,-22,6,0,'#666',0.8);
  const g=grp([can,l1,l2,R(-8,0,16,14,'#2f8f46',{stroke:'#1d5a2c',strokeWidth:1.5}),R(-1.6,2,3.2,10,'#fff'),R(-5,5.4,10,3.2,'#fff')],34,64);g.chute=[can,l1,l2];return g;};
const buildMissile=()=>grp([R(-9,-2.5,16,5,'#eeeeee'),P('M 7 -2.5 L 12 0 L 7 2.5 Z','#d33'),P('M -9 -2.5 L -13 -6 L -6 -2.5 Z','#888'),P('M -9 2.5 L -13 6 L -6 2.5 Z','#888')],28,14);
const buildStick=()=>grp([P('M -1 -5 L -14 -9 L -12 -2 Z','#ff5a3c'),L(0,-6,0,5,'#111',2.4),L(0,5,-4.5,15,'#111',2.4),L(0,5,4.5,15,'#111',2.4),C(0,-10.5,4.4,'#ffffff',{stroke:'#111',strokeWidth:2}),R(-4.5,-16.5,9,3,'#ff5a3c',{rx:1.5,ry:1.5}),R(0.5,-12,4,2,'#222')],32,38);
const buildGun=()=>grp([L(0,0,8,0,'#111',2.2),R(4,-1.7,14,3.4,'#3a3a3a'),R(17,-1.1,4,2.2,'#222'),R(7,1.5,3,4,'#3a3a3a')],46,12);
const buildChute=()=>grp([P('M -20 -6 Q 0 -32 20 -6 Q 10 -10 0 -6 Q -10 -10 -20 -6 Z','#ff5a3c',{stroke:'#a83420',strokeWidth:1}),L(-19,-6,-2,18,'#555',0.8),L(19,-6,2,18,'#555',0.8),L(0,-6,0,18,'#555',0.8)],44,64);
const buildBomb=(c,s)=>grp([E(0,0,10,4.5,c),P('M -9 -4 L -15 -7 L -15 7 L -9 4 Z',c),R(-2,-4.6,2.2,9.2,s)],34,18);
function buildCloud(rng,s){const o=[],n=4+Math.floor(rng()*4),pf=[];
  for(let k=0;k<n;k++){const off=k-(n-1)/2;pf.push([off*34*s+(rng()-0.5)*14*s,-(rng()*20*s)-(Math.abs(off)<1.2?14*s:0),(26+rng()*20)*s]);}
  for(const [x,y,r] of pf)o.push(C(x,y+8*s,r,'#cdd7e6'));
  for(const [x,y,r] of pf)o.push(C(x,y,r,'#ffffff'));
  o.push(E(0,14*s,n*19*s,10*s,'#f3f6fb'));
  return new fabric.Group(o,{originX:'center',originY:'center'});}

