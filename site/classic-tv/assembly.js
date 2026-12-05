'use strict';

// Detailed assembly geometry uses PCB coordinates in mm (X, height, frontward Z).
function buildBoxAssembly({pcb,component,box,cyl,ring,mesh,mat,print}) {
 const [x,z]=pcb.storageCenter;
 const wires=[];
 function part(name,lift,group){return component(name,lift,group);}
 function screw(x,y,z,r){
  cyl(x,y,z,r,.7,'metal');
  for(const angle of [.23,.23+Math.PI/2]){
   const slit=mesh(new THREE.BoxGeometry(r*1.35,.08,r*.24), 'black',x,y+.37,z);
   slit.rotation.y=angle;
  }
 }
 function decal(x,y,z,w,d,paint){
  const canvas=document.createElement('canvas');canvas.width=768;canvas.height=Math.max(100,Math.round(768*d/w));
  paint(canvas.getContext('2d'),canvas.width,canvas.height);
  const tex=new THREE.CanvasTexture(canvas);tex.encoding=THREE.sRGBEncoding;tex.anisotropy=4;
  const material=new THREE.MeshStandardMaterial({map:tex,roughness:.77,metalness:.05});
  mesh(new THREE.PlaneGeometry(w,d),material,x,y,z).rotation.x=-Math.PI/2;
 }
 part('Open chassis · cutaway fit concept',-14,'chassis');
 box(84.5,-10,71,235,2.4,157,'#3b4242');
 for(const xx of [-31,200])box(xx,-7.8,71,2,4,157,'#515955');
 for(const p of pcb.parts.filter(p=>['H1','H2','H3','H4'].includes(p.ref)))cyl(p.x,-5.3,p.y,2.8,7.1,'gold','y',6);
 for(const xx of [-24,191])for(const zz of [4,140])cyl(xx,-12,zz,4.2,2.8,'black');
 // Removable front dress panel. The cutaway is a case fit study, independent of the PCB export.
 part('Front faceplate · cutaway enclosure study',-14,'chassis');
 const front=new THREE.Shape();front.moveTo(-31,-9);front.lineTo(200,-9);front.lineTo(200,23);
 front.quadraticCurveTo(200,25,198,25);front.lineTo(-29,25);front.quadraticCurveTo(-31,25,-31,23);front.closePath();
 function aperture(cx,cy,w,h){
  const path=new THREE.Path();path.moveTo(cx-w/2,cy-h/2);path.lineTo(cx-w/2,cy+h/2);
  path.lineTo(cx+w/2,cy+h/2);path.lineTo(cx+w/2,cy-h/2);path.closePath();front.holes.push(path);
 }
 function roundOpening(cx,cy,r){const path=new THREE.Path();path.absarc(cx,cy,r,0,Math.PI*2,true);front.holes.push(path);}
 aperture(30,17,36,14);aperture(52,6.5,6,6);roundOpening(69,2.7,2.1);
 for(const xx of [84.25,101.25,133.75,149.75])roundOpening(xx,3.6,2.65);
 roundOpening(172.5,6.0,9.65);
 mesh(new THREE.ExtrudeGeometry(front,{depth:1.5,bevelEnabled:false}),'#424444',0,0,145.2);
 for(const [name,xx] of [['VOL −',84.25],['VOL +',101.25],['CH −',133.75],['CH +',149.75]]){
  print(name,xx,10.1,146.78,12,'#e6ddc7',true);
 }
 print('RODDY  CLASSIC TV',63,20,146.78,26,'#e0d9bf',true);
 for(const yy of [-5.8,-4.3])box(98,yy,146.86,198,.3,.3,'#535959');
 for(const [xx,group] of [[84.25,'chassis'],[101.25,'chassis'],[133.75,'buttons'],[149.75,'buttons']]){
  const cap=part('Front button extension · case fit study',4,group);cap.userData.trim=true;
  cyl(xx,3.6,144,1.5,5.2,'black','z');cyl(xx,3.6,146.8,2.25,1.8,'#575f5d','z');
 }
 part('MP14 · Waveshare PCIe to 4-CH NVMe Board (B) · optional',18,'ssd');
 const corners=[[-40,-50.9],[40,-50.9],[-40,50.9],[40,50.9]];
 const shape=new THREE.Shape();
 shape.moveTo(-41,-54.4);shape.lineTo(41,-54.4);shape.quadraticCurveTo(44,-54.4,44,-51.4);
 shape.lineTo(44,51.4);shape.quadraticCurveTo(44,54.4,41,54.4);shape.lineTo(-41,54.4);
 shape.quadraticCurveTo(-44,54.4,-44,51.4);shape.lineTo(-44,-51.4);shape.quadraticCurveTo(-44,-54.4,-41,-54.4);
 for(const [dx,dz] of corners){const h=new THREE.Path();h.absarc(dx,-dz,1.4,0,Math.PI*2,true);shape.holes.push(h);}
 mesh(new THREE.ExtrudeGeometry(shape,{depth:1.6,bevelEnabled:false}), '#272c2c',x,16.2,z).rotation.x=-Math.PI/2;
 for(const [dx,dz] of corners){
  cyl(x+dx,8.1,z+dz,2.4,16.2,'#ddd2b1','y',6);ring(x+dx,17.86,z+dz,2.25,.33,'gold');screw(x+dx,18.2,z+dz,1.8);
 }
 // Slot guides and retention stations are visible even with a drive removed.
 for(let i=0;i<4;i++){
  const cz=z+(i-1.5)*24;
  part('M.2 socket '+(i+1)+(i===3?' · spare':' · NVMe 2280'),18,'ssd');
  for(const edge of [-10.8,10.8])box(x,17.85,cz+edge,80,.08,.17,'#a68e57');
  box(x-40,19.5,cz,4.4,3.3,22.9,'#222425');
  box(x-37.84,19.65,cz,.18,1.12,21,'black');
  for(let j=0;j<31;j++)if(j!==24)box(x-37.65,19.45,cz-9.9+j*.65,.4,.22,.28,'gold');
  for(const offset of [-11,1,19,39]){
   ring(x+offset,17.86,cz,1.8,.25,'gold');cyl(x+offset,17.86,cz,.83,.15,'black');
  }
  for(const j of [-1,1])box(x-40.2,18.05,cz+j*11.1,3.2,.48,1.2,'tin');
  if(i===3){
   print('M.2   4',x-25,17.93,cz+7.4,13,'#d6bb85');
   for(const [sx,mark] of [[-11,'30'],[1,'42'],[19,'60'],[39,'80']])print(mark,x+sx,17.93,cz+4,3.9,'#dfcfa7');
   for(let n=0;n<7;n++)cableTrace(n);
   function cableTrace(n){
    const pts=[[-36,-6+n*.55],[-24,-6+n*.55],[-18,-.5+n*.55],[-10,-.5+n*.55],[-4,5.2+n*.55],[22,5.2+n*.55]];
    for(let j=1;j<pts.length;j++){
     const [ax,az]=pts[j-1],[bx,bz]=pts[j],dx=bx-ax,dz=bz-az;
     const strip=mesh(new THREE.BoxGeometry(Math.hypot(dx,dz),.045,.16),'#776344',x+(ax+bx)/2,17.87,cz+(az+bz)/2);
     strip.rotation.y=-Math.atan2(dz,dx);
    }
   }
   continue;
  }
  part('Drive '+(i+1)+' · removable 22 × 80 mm NVMe SSD',18,'ssd');
  box(x,20.15,cz,79.5,.9,21.8,'#25443c');
  for(const off of [-27,-8,12,28])box(x+off,21.05,cz,12.4,.98,14.8,'#303334');
  for(let j=0;j<12;j++){
   const xx=x-32+j*4.7;
   box(xx,20.86,cz+9,.95,.4,.55,'tin');box(xx,21.08,cz+9,.48,.14,.58,'#ad8c6d');
  }
  decal(x-2,21.58,cz,60,15,(g,w,h)=>{
   g.fillStyle='#292d2e';g.fillRect(0,0,w,h);
   g.fillStyle=['#aa825b','#5d968e','#9091a9'][i];g.fillRect(0,0,18,h);g.fillRect(37,30,73,4);
   g.fillStyle='#f4f1df';g.font='bold 51px sans-serif';g.fillText('NVMe',34,91);
   g.font='23px monospace';g.fillText('M.2   /   2280',35,132);
   g.font='bold 63px monospace';g.fillText('0'+(i+1),w-115,92);
   g.fillStyle='#c7c5b8';for(let j=0;j<40;j++)g.fillRect(w-240+j*5,110,(j%3)+1,28);
  });
  screw(x+39,20.95,cz,1.95);
 }
 part('Storage underside · PCIe, 5 V output and 12 V DC input',18,'ssd');
 const flexX=x+34,flexZ=z+24;
 box(flexX,15,flexZ,4.9,2.3,10,'cream');box(flexX+2,14.35,flexZ,1.5,1.0,9.1,'black');
 box(x+29,13.1,z-7,6,4,8,'cream');
 box(x-40,12.3,z-26,10,7.7,8.5,'black');ring(x-45,12.3,z-26,2.5,.55,'metal','x');
 for(const dx of [-17,0,17]){box(x+dx,14.2,z-39,9.6,3.7,9.6,'#515255');print('4R7',x+dx,12.25,z-39,5,'white','bottom');}
 box(x,15.25,z+3,12,1.8,12,'chip');

 // Flexible paths are rebuilt when exploded so the plugs stay on their endpoints.
 function route(label,group,points,color,radius,width=0,stripeOffset=0){
  const g=part(label,0,group);g.userData.harness=true;
  function make(d){
   const curve=new THREE.CatmullRomCurve3(points.map(([a,h,b,lift=0])=>new THREE.Vector3(a,h+d*lift,b)),false,'centripetal');
   if(!width)return new THREE.TubeGeometry(curve,44,radius,7,false);
   const verts=[],indices=[];
   const across=new THREE.Vector3();
   for(let j=0;j<=44;j++){
    const p=curve.getPointAt(j/44),t=curve.getTangentAt(j/44);
    across.set(-t.z,0,t.x).normalize();p.addScaledVector(across,stripeOffset);across.multiplyScalar(width/2);
    verts.push(p.x-across.x,p.y,p.z-across.z,p.x+across.x,p.y,p.z+across.z);
    if(j){const k=j*2;indices.push(k-2,k-1,k,k,k-1,k+1);}
   }
   const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
   geo.setIndex(indices);geo.computeVertexNormals();return geo;
  }
  const material=width?mat(color).clone():mat(color);if(width)material.side=THREE.DoubleSide;
  const item=mesh(make(0),material,0,0,0);wires.push({item,make});return g;
 }
 // 16-pin storage flex and plugs, distinct from the 40-way parallel video ribbon.
 const ffc=[[flexX,14.65,flexZ,18],[99,14,flexZ,15],[113,10,107,13],[137,11,98,18],[152,15,95,22],[157,13,84,25]];
 route('Storage data · 16-pin PCIe Gen 2 flex · longer cable to qualify','ssd',ffc,'#c98c49',0,8.4);
 for(const offset of [-3,-2.4,-1.8,-1.2,0,1.2,1.8,2.4,3]){
   const foil=ffc.map(([px,py,pz,lift])=>[px,py+.055,pz,lift]);
   route('Printed conductors on storage flex','ssd',foil,'#a56b3d',0,.12,offset);
 }
 part('Pi PCIe connector · storage flex',25,'ssd');
 box(157,12.8,84,10,2.3,4.5,'cream');box(157,13.8,84.5,9.3,.6,1.4,'black');
 // Panel-mounted inlet and short extension into the storage board's side-facing jack.
 part('12 V IN · rear panel barrel socket',0,'ssd');
 cyl(-15,14,0,4.9,9,'metal','z');
 cyl(-15,14,1.1,6.1,2.2,'metal','z',6);
 cyl(-15,14,-3.7,6.3,1.4,'black','z');
 ring(-15,14,-4.5,3.4,.52,'metal','z');
 cyl(-15,14,-4.5,2.9,.22,'black','z');
 cyl(-15,14,-4.8,.75,.9,'tin','z');
 for(const offset of [-2,2]){
  box(-15+offset,14,5.3,1.1,.7,3,'tin');
  route('Rear inlet terminals','ssd',[[-15+offset,14,6],[-15+offset,13.9,8],[-15,13,12]],offset<0?'black':'ruby',.55);
 }
 part('12 V barrel plug seated in Waveshare jack',18,'ssd');
 cyl(x-46,12.3,z-26,2.6,3,'metal','x');
 cyl(x-51,12.3,z-26,3.4,9,'black','x');
 for(let n=0;n<4;n++)cyl(x-56-n,12.3,z-26,2.65-n*.23,.8,'black','x');
 route('12 V extension · rear inlet to storage jack','ssd',[[-15,13,12],[-18,11,18],[-20,9,37],[-18,10,49],[-13,12.3,z-26,12],[x-59,12.3,z-26,18]],'#343c40',1.16);
 for(let i=0;i<3;i++){
  const c=i===2?'#303232':'#bb4d3d';
  route('5 V power harness · Waveshare to proposed Pi header pass-through','ssd',[[x+31,13+i*.55,z-9+1.4*i,18],[96,12+i,72+i,17],[111,15+i,70+i,20],[126,21+i,75+i,22],[142,24.4,74+1.3*i,25]],c,.57);
 }
 part('Pi header power takeoff · proposed pass-through at pins 2, 4 and 6',25,'ssd');
 box(142,23.2,76.1,6.4,3.1,6.4,'#3f4541');
 // A proposed selector / USB capture module is a fit envelope with functional connectors.
 part('Proposed two-input selector and USB capture module · part and mount TBD',10,'capture');
 box(157,7.5,108,44,1.5,24,'#364a4d');
 for(const xx of [138,176])for(const zz of [98.5,117.5]){cyl(xx,3.5,zz,1.9,6.7,'#b5ab91','y',6);ring(xx,8.3,zz,1.65,.26,'gold');}
 box(154,9.3,105,7,1.4,8,'chip');box(166,9.3,107,9,1.4,9,'chip');
 print('AV SELECT  /  USB',157,8.33,116,23,'#edf0dd');
 box(177.2,10,109,5,4.1,8,'metal');
 for(const [bank,xs,lane] of [['game',[110,92,74],0],['vcr',[51,33,15],1]]){
  const groupName=bank==='game'?'GAME IN':'VCR IN';
  part(groupName+' · capture-side six-contact plug',10,bank).userData.harness=true;
  box(137.4,10,102+lane*10,4.1,4,8.8,'cream');
  for(let i=0;i<3;i++){
   const sx=xs[i],ex=136,ez=99.4+lane*10+i*2.5;
   const color=['#d6ae42','#e0dcd2','#ad4335'][i],name=groupName+' · '+['composite video','left / mono audio','right audio'][i];
   const stripe=lane*4.5+i*1.05;
   part(name+' · solder and heat shrink at jack lug',0,bank).userData.harness=true;
   cyl(sx,29.5,12.5,.85,4.4,'tin','z');cyl(sx,29.5,15,.94,3.4,color,'z');
   cyl(sx,22.6,9,.65,2.4,'tin','z');
   route(name+' · shielded lead to selector',bank,[[sx,29.5,12],[sx,29.4,18+i],[sx+5,30,21+stripe],[98+stripe,29,25+stripe],[100+stripe,19,51],[100+stripe,9,74],[109+stripe,8,91+lane*5],[127,9.5,ez],[ex,10.2,ez,10]],color,.69);
   route(name+' · shield return to jack ground lug',bank,[[sx,22.5,8.6],[sx,23,13],[sx,27,17],[sx,29.4,18+i]],'#363a39',.43);
   route(name+' · shield termination at selector',bank,[[128,9.6,ez],[131,10.8,ez+.7],[ex,10.2,ez+.95,10]],'#343635',.31);
  }
 }
 // The removable USB lead makes a loop outside the rear port bank.
 part('Capture USB-A plug · Pi USB 2 lower port',25,'captureUSB');
 box(165.9,15.6,-13,10.8,4.6,12,'black');box(165.9,15.6,-4.8,10.6,3.5,5,'metal');
 route('Optional AV capture module → Pi USB 2','captureUSB',[[180,10,109,10],[191,8,116,10],[204,9,100,12],[206,11,20,16],[204,14,-16,20],[189,16,-24,23],[168,16,-23,25],[165.9,15.6,-18,25]],'#617e86',1.15);
 return function updateWires(depth){for(const {item,make} of wires){const old=item.geometry;item.geometry=make(depth);old.dispose();}};
}
