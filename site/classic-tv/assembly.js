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
 // This population is a fit study on the next carrier. All component leads enter the main PCB.
 function lead(x,z,r=.34){
  ring(x,.12,z,.73,.19,'gold');cyl(x,-1.15,z,r,4.3,'tin');
  cyl(x,-1.75,z,.69,.35,'tin');
 }
 function header6(x,name,group){
  part(name+' · six-pin through-hole JST XH',0,group);
  box(x,1.4,96,17.5,2.6,5.75,'cream');
  for(const side of [-1,1])box(x+side*8.25,4,96,.85,5,5.75,'cream');
  box(x,4,98.4,17.5,5,.8,'cream');
  for(let i=0;i<6;i++){const xx=x-6.25+i*2.5;lead(xx,96);box(xx,4,96,.64,5,.64,'gold');}
  print(name,x,.18,101.1,15);
  part(name+' · removable six-way plug',4,group).userData.harness=true;
  box(x,6.2,96,15,4,3.9,'#eee8d5');
  for(let i=0;i<6;i++)box(x-6.25+i*2.5,8.23,96,1.15,.12,1.7,'black');
 }
 header6(118,'GAME IN','game');header6(140,'VCR IN','vcr');header6(166,'CAPTURE OUT','selector');
 for(const [rx,tag,role] of [[138,'K1','VIDEO'],[163,'K2','STEREO']]){
  part(tag+' · Omron G5V-2-H1-DC5 · '+role,0,'selector');
  for(const offset of [-8.89,-1.27,3.81,8.89])for(const dz of [-3.81,3.81])lead(rx+offset,109+dz);
  box(rx,5.78,109,20.3,11.4,9.9,'#272626');
  print('OMRON',rx,11.52,107.4,12);print('G5V-2-H1  DC5',rx,11.52,110.1,17);
  print(tag+'  '+role,rx,.17,115.9,17);
 }
 function axial(x,z,label,body,bands){
  part(label+' · axial through-hole',0,'selector');
  for(const d of [-3.81,3.81]){lead(x+d,z);cyl(x+d,1.05,z,.28,2.1,'tin');}
  cyl(x,2.05,z,.28,7.62,'tin','x');cyl(x,2.05,z,1.22,5.7,body,'x');
  bands.forEach(([offset,c])=>cyl(x+offset,2.05,z,1.25,.43,c,'x'));
  print(label.split(' · ')[0],x,.16,z+2.9,8);
 }
 axial(137,121,'R7 · 470 Ω','#a2b0ad',[[-1.7,'yellow'],[-.8,'#654580'],[.1,'black'],[1.3,'#835734']]);
 axial(150,121,'R8 · 100 kΩ','#c4ab86',[[-1.7,'#835734'],[-.8,'black'],[.1,'yellow'],[1.6,'gold']]);
 axial(166,121,'D2 · 1N4001 flyback','black',[[-1.95,'tin']]);
 part('Q1 · PN2222A · through-hole coil driver',0,'selector');
 for(const d of [-1.27,0,1.27]){lead(125+d,116,.23);cyl(125+d,1.7,116,.25,3.4,'tin');}
 const outline=new THREE.Shape();outline.moveTo(-2.4,-1.1);outline.lineTo(2.4,-1.1);outline.bezierCurveTo(2.8,3.3,-2.8,3.3,-2.4,-1.1);
 mesh(new THREE.ExtrudeGeometry(outline,{depth:4.8,bevelEnabled:false}),'chip',125,2.6,116).rotation.x=-Math.PI/2;
 print('Q1',125,.16,120,5.5);
 for(const [bank,xs,header,lane] of [['game',[110,92,74],118,0],['vcr',[51,33,15],140,1]]){
  for(let i=0;i<3;i++){
   const sx=xs[i],ex=header-6.25+5*i,stripe=lane*4.5+i*1.05;
   const color=['#d6ae42','#e0dcd2','#ad4335'][i],name=bank.toUpperCase()+' · '+['composite','left audio','right audio'][i];
   part(name+' · jack terminals',0,bank).userData.harness=true;
   cyl(sx,29.5,12.5,.85,4.4,'tin','z');cyl(sx,29.5,15,.94,3.4,color,'z');
   route(name+' · center conductor',bank,[[sx,29.5,12],[sx,29.4,18+i],[sx+5,30,21+stripe],[98+stripe,29,25+stripe],[100+stripe,19,51],[100+stripe,9,74],[106+stripe,8,84+lane*3],[ex,12,92,4],[ex,8.2,96,4]],color,.65);
   route(name+' · jack shield',bank,[[sx,22.5,8.6],[sx,23,13],[sx,27,17],[sx,29.4,18+i]],'#363a39',.43);
   route(name+' · shield return',bank,[[ex,12,92,4],[ex+2.5,10.8,94,4],[ex+2.5,8.2,96,4]],'#343635',.36);
  }
 }
 // Only the capture inspection view shows the downstream device, outside the carrier.
 part('External USB capture interface · connection example',0,'captureUSB');
 box(226,4.5,95,23,8,22,'#414745');print('CAPTURE',226,8.58,95,19);
 for(let i=0;i<3;i++){
  const xx=166-6.25+i*5,zz=88+i*6;
  const c=['yellow','white','ruby'][i];
  cyl(214.3,4.7,zz,2.1,2,'metal','x');
  route('Selected '+['video','left audio','right audio'][i]+' to capture','captureUSB',[[xx,8.2,96,4],[xx,12,92,4],[185,9,90+i*2],[204,6,zz],[214,4.7,zz]],c,.58);
  route('Capture shield return','captureUSB',[[xx+2.5,8.2,96,4],[xx+1.2,11.5,93,4],[xx,12,92,4]],'#363a39',.35);
 }
 // The removable USB lead makes a loop outside the rear port bank.
 part('Capture USB-A plug · Pi USB 2 lower port',25,'captureUSB');
 box(165.9,15.6,-13,10.8,4.6,12,'black');box(165.9,15.6,-4.8,10.6,3.5,5,'metal');
 route('Optional AV capture module → Pi USB 2','captureUSB',[[229,5,84],[229,7,79],[212,9,69,8],[206,11,20,16],[204,14,-16,20],[189,16,-24,23],[168,16,-23,25],[165.9,15.6,-18,25]],'#617e86',1.15);
 return function updateWires(depth){for(const {item,make} of wires){const old=item.geometry;item.geometry=make(depth);old.dispose();}};
}
