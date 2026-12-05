'use strict';
const byId=id=>document.getElementById(id);
const outputNames={game:'Game inputs',vcr:'VCR inputs',vga:'VGA out',composite:'Video out',svideo:'S-Video out',audio:'Stereo out'};
const presets={
 Assembled:[[192,201,-162],[99,4,64]],Top:[[98,316,72.05],[98,0,72]],
 Underside:[[185,-249,203],[98,-8,72]],Front:[[144,83,247],[95,5,124]],
 'Storage tray':[[100,298,119],[98,5,75]],'Channel buttons':[[126,43,244],[116,2,132]],'Volume keys':[[91,35,198],[91,2,134]],Rear:[[99,29,-212],[99,18,0]],'Input banks':[[65,40,-110],[63,29,-2]],'Pi side':[[290,28,58],[194,16,59]],'TV OUT':[[120,30,-78],[116,9,5]],'Pi ports':[[262,85,-92],[165,11,23]],'Tang socket':[[165,96,105],[116,8,30]],Stack:[[162,77,324],[99,-1,77]],'GPIO ribbon':[[68,124,142],[145,13,52]]
};
async function start(){
 const response=await fetch('assets/layout.json?rev=a3-channel-bay');if(!response.ok)throw Error('Layout unavailable');
 const pcb=await response.json(), scene=new THREE.Scene(), canvas=byId('view');
 const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true});
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputEncoding=THREE.sRGBEncoding;
 const camera=new THREE.PerspectiveCamera(38,1,.5,1600),orbit=new THREE.OrbitControls(camera,canvas);
 orbit.minDistance=42;orbit.maxDistance=550;orbit.enableDamping=false;orbit.addEventListener('change',render);
 scene.add(new THREE.HemisphereLight(0xfff8e6,0xa7c4cc,.83));
 for(const [x,y,z,power] of [[30,230,120,1.05],[200,60,-130,.62],[85,-150,80,.85]]){
  const l=new THREE.DirectionalLight(0xfff5e3,power);l.position.set(x,y,z);l.target.position.set(98,0,72);scene.add(l.target,l);
  if(y===230){l.castShadow=true;l.shadow.mapSize.set(1024,1024);Object.assign(l.shadow.camera,{left:-135,right:135,top:120,bottom:-120,near:1,far:465});l.shadow.bias=-.0005;l.shadow.normalBias=.20;}
 }
 const colors={mask:'#21573e',gold:'#c49b50',tin:'#bbc1bb',metal:'#9da8a7',black:'#242a29',chip:'#303634',cream:'#dddac1',white:'#ede7d6',ruby:'#b52d22',blue:'#335a97',green:'#51935d',yellow:'#e4ac37'};
 const materials=new Map(),geometries=new Map(),groups=[],portGroups={},pickables=[];
 let current,depth=0,showCopper=false;
 function mat(name){if(!materials.has(name)){const color=colors[name]||name;
  materials.set(name,new THREE.MeshStandardMaterial({color:new THREE.Color(color).convertSRGBToLinear(),metalness:['tin','metal','gold'].includes(name)?.48:.08,roughness:['tin','metal','gold'].includes(name)?.31:.68}));}return materials.get(name);}
 function geometry(id,make){if(!geometries.has(id))geometries.set(id,make());return geometries.get(id);}
 function component(label,explode=0,port=''){current=new THREE.Group();current.userData={label,explode};scene.add(current);groups.push(current);if(port)(portGroups[port]??=[]).push(current);return current;}
 function mesh(g,m,x,h,z){const obj=new THREE.Mesh(g,typeof m==='string'?mat(m):m);obj.position.set(x,h,z);obj.castShadow=true;obj.receiveShadow=true;current.add(obj);pickables.push(obj);return obj;}
 function box(x,h,z,w,t,d,c){return mesh(geometry('box',()=>new THREE.BoxGeometry(1,1,1)),c,x,h,z).scale.set(w,t,d);}
 function cyl(x,h,z,r,len,c,axis='y',sides=24){const o=mesh(geometry('c'+sides,()=>new THREE.CylinderGeometry(1,1,1,sides)),c,x,h,z);o.scale.set(r,len,r);if(axis==='z')o.rotation.x=Math.PI/2;if(axis==='x')o.rotation.z=Math.PI/2;return o;}
 function ring(x,h,z,r,t,c,axis='y'){const o=mesh(geometry('r'+r+','+t,()=>new THREE.TorusGeometry(r,t,9,36)),c,x,h,z);if(axis==='y')o.rotation.x=-Math.PI/2;if(axis==='x')o.rotation.y=Math.PI/2;}
 function print(s,x,h,z,w,c='#dedec8',face=false){const a=document.createElement('canvas');a.width=512;a.height=72;const ctx=a.getContext('2d');ctx.fillStyle=c;ctx.font='600 52px monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(s,256,36,500);const tex=new THREE.CanvasTexture(a);tex.encoding=THREE.sRGBEncoding;
  const m=new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:THREE.DoubleSide});const p=mesh(new THREE.PlaneGeometry(w,w*72/512),m,x,h,z);if(face==='bottom'){p.rotation.x=Math.PI/2;}else if(!face)p.rotation.x=-Math.PI/2;}
 function cable(points,r,c){const curve=new THREE.CatmullRomCurve3(points.map(a=>new THREE.Vector3(...a)));mesh(new THREE.TubeGeometry(curve,52,r,9,false),c,0,0,0);}
 const normalTexture=[],brightTexture=[],surfaces=[];
 function boardTexture(side,bright){
  const a=document.createElement('canvas');const scale=10;a.width=196*scale;a.height=144*scale;const ctx=a.getContext('2d');ctx.scale(scale,scale);
  ctx.fillStyle=side==='front'?'#23583e':'#265840';ctx.fillRect(0,0,196,144);
  ctx.lineCap='round';ctx.strokeStyle=bright?'#e7ad5b':'#387655';
  for(const [from,to,width] of pcb.copper[side]){ctx.lineWidth=bright?Math.max(.39,width):width+.14;ctx.beginPath();ctx.moveTo(...from);ctx.lineTo(...to);ctx.stroke();}
  function dot(x,y,r,color){ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fillStyle=color;ctx.fill();}
  for(const [x,y] of pcb.vias){dot(x,y,.36,bright?'#ddaa69':'#7d8c63');dot(x,y,.14,'#24372b');}
  for(const [x,y,drill,pad] of pcb.drills){if(pad>drill)dot(x,y,pad/2,'#c5a263');dot(x,y,drill/2,'#172b22');}
  if(side==='front'){ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillStyle='#ebe9cc';for(const [x,y,s,h] of pcb.silk){ctx.font='bold '+(h*1.25)+'px monospace';ctx.fillText(s,x,y);}
   for(const p of pcb.parts.filter(p=>!p.ref.startsWith('H'))){ctx.textAlign='left';ctx.font='0.95px monospace';ctx.fillText(p.ref,p.x+1,p.y-2);}}
  const tex=new THREE.CanvasTexture(a);tex.encoding=THREE.sRGBEncoding;tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return tex;
 }
 component('Four-layer carrier · 196 × 144 mm');
 const shape=new THREE.Shape();pcb.outline.forEach(([x,z],n)=>n?shape.lineTo(x,-z):shape.moveTo(x,-z));shape.closePath();

 for(const [x,y,drill] of pcb.drills.filter(d=>d[2]>=2.7)){const h=new THREE.Path();h.absarc(x,-y,drill/2,0,2*Math.PI,true);shape.holes.push(h);}
 const body=mesh(new THREE.ExtrudeGeometry(shape,{depth:1.6,bevelEnabled:false,curveSegments:10}), 'mask',0,-1.6,0);body.rotation.x=-Math.PI/2;
 for(const [i,side] of ['front','back'].entries()){
  normalTexture[i]=boardTexture(side,false);brightTexture[i]=boardTexture(side,true);const geom=new THREE.ShapeGeometry(shape,12),pos=geom.attributes.position,uv=geom.attributes.uv;
  for(let j=0;j<pos.count;j++)uv.setXY(j,pos.getX(j)/196,1+pos.getY(j)/144);
  const material=new THREE.MeshStandardMaterial({map:normalTexture[i],side:THREE.DoubleSide,roughness:.6,metalness:.12});
  const face=mesh(geom,material,0,i?-1.63:.03,0);face.rotation.x=-Math.PI/2;surfaces.push(material);
 }
 const parts=Object.fromEntries(pcb.parts.map(p=>[p.ref,p]));
 function hardware(ref){return parts[ref];}
 function female(x,z,count,back=false){
  const h=back?-6:3.9,sign=back?-1:1;box(x,h,z,2.55,8,count*2.54,'black');
  for(let i=0;i<count;i++){const y=z+(i-(count-1)/2)*2.54;box(x,h+sign*4.02,y,1.25,.12,1.25,'gold');box(x,h+sign*4.1,y,.8,.12,.8,'black');}
 }
 component('Tang removable sockets · J2 / J3');female(106,29.13,20);female(126.32,29.13,20);
 component('J1 · keyed 40-pin GPIO ribbon header');
 const idcX=134.27,idcZ=52.5;
 box(idcX,2.1,idcZ,8.8,4.2,55.4,'black');
 for(const side of [-1,1]){
  box(idcX,5.5,idcZ+side*27.2,8.8,6.7,1,'black');
  box(idcX+side*4,5.5,idcZ-15,.8,6.7,25,'black');
  box(idcX+side*4,5.5,idcZ+15,.8,6.7,25,'black');
 }
 for(const [x,z] of Object.values(parts.J1.pads))box(x,5.5,z,.64,6,.64,'gold');
 for(const p of pcb.parts){
  const {ref,x,y:z,pads,group}=p;
  if(ref.startsWith('H')){component(p.name);if(Number(ref.slice(1))>4 && Number(ref.slice(1))<9){cyl(x,5,z,2.45,10,'gold','y',6);cyl(x,12.2,z,2.4,1.1,'metal');box(x,12.8,z,2,.15,.38,'black');}continue;}
  if(p.fp.startsWith('Connector_JST:')){
   component(p.name+' · '+ref,3,outputNames[group]?group:'');const count=Object.keys(pads).length;
   const w=2.5*(count-1)+4.8,cx=x+(count-1)*1.25;
   box(cx,1,z,w,2,5.7,'cream');box(cx,3.9,z-2.5,w,6,.8,'cream');box(cx,2.7,z+2.5,w,4,.75,'cream');
   for(const d of [-1,1])box(cx+d*(w/2-.4),3.7,z,.8,6,5.6,'cream');
   for(const [px,pz] of Object.values(pads))box(px,3.5,pz,.61,4.3,.61,'tin');
  }else if(ref[0]==='R'){
   component(p.name+' resistor · '+ref);const cx=x+3.81;cyl(cx,1.25,z,.36,7.62,'tin','x');cyl(cx,1.25,z,1.12,5.3,'#bfa47b','x');
   for(const [i,c] of (ref==='R4'?['blue','#84725c','#543726','gold']:['#956634','#222727','#a84131','gold']).entries())cyl(cx-1.75+i*1.06,1.25,z,1.14,.36,c,'x');
  }}
 component('Socketed Tang Nano 20K · TV OUT',24).position.set(-31,0,-45.74);box(147.16,9,74.87,23,1.4,55,'#32343d');
 for(const x of [137,157.32])for(let i=0;i<20;i++){cyl(x,9.78,50.74+i*2.54,.92,.2,'gold');box(x,8.4,50.74+i*2.54,.58,4.7,.58,'tin');}
 box(147,10.4,77,10.6,1.5,10.6,'chip');print('GOWIN',147,11.18,77,8);
 for(let i=0;i<15;i++)for(const s of [-1,1]){box(147+s*5.55,10.15,72.15+i*.68,1,.4,.28,'tin');box(142.2+i*.68,10.15,77+s*5.55,.28,.4,1,'tin');}
 box(147,10.5,63,7,1.3,8,'chip');box(145,10.55,90,5.6,1.35,5,'chip');print('TANG 20K',147,9.77,57.6,14);
 for(let i=0;i<20;i++){const x=140+(i%3)*4.1,z=66+(i%10)*2.8;if(x>141&&x<153&&z>70&&z<84)continue;box(x,10,z,1.8,.75,1,'tin');box(x,10.44,z,.9,.2,1,'#a39772');}
 box(147,11.7,99,9,3.6,7,'metal');box(147,11.6,102.6,7,2.2,.4,'black');
 for(const x of [141.8,152]){box(x,10.3,94,3.2,1.2,3.5,'tin');cyl(x,11.1,94,1.05,1,'black');}
 // Both modules mount component-side up. Rotate the Pi to put its header beside J1.
 function orientPi(g){g.rotation.y=Math.PI/2;g.position.set(89,33.8,127);g.userData.seatedY=33.8;}
 orientPi(component('Raspberry Pi 5 · top-mounted on M2.5 standoffs',25));box(84.5,-23,78,85,1.6,56,'#386648');
 for(const [x,z] of [[45.5,53.5],[103.5,53.5],[45.5,102.5],[103.5,102.5]]){ring(x,-22.1,z,1.8,.4,'gold');}
 box(74.5,-18.3,53.5,50.8,8.2,5.1,'black');for(let i=0;i<20;i++)for(const z of [52.23,54.77])box(50.37+i*2.54,-12,z,.62,7,.62,'gold');
 box(57,-21.1,65,9.4,2,10,'chip');print('Raspberry Pi 5',84,-22,99,21);
 // Underside service features on the Pi, visible through the bottom inspection view.
 box(48.3,-24.3,78,12.4,1.3,12.1,'metal');box(45,-25.05,78,12.5,.4,9.6,'black');
 print('microSD',50,-25.32,78,8.9,'#eee9d7','bottom');
 print('RASPBERRY PI  5',83,-23.87,82,25,'#dfdfc6','bottom');
 for(let i=0;i<20;i++)for(const z of [52.23,54.77])cyl(50.37+i*2.54,-23.94,z,.75,.42,'tin');
 for(const z of [65.7,70.3,83.7,88.3,96.6,103.4])for(const x of [112.3,122.4])cyl(x,-23.96,z,.84,.42,'tin');
 orientPi(component('Pi 5 Active Cooler',29));box(80,-19,80,38,2.4,26,'metal');for(let i=0;i<14;i++)box(63+i*1.32,-15.9,80,.72,4.6,24,'metal');
 cyl(88,-15.6,80,10.5,4.6,'black');ring(88,-12.7,80,9.4,.7,'metal');cyl(88,-12.5,80,3.2,1,'metal');
 for(let i=0;i<11;i++){const a=i*2*Math.PI/11;const leaf=mesh(new THREE.BoxGeometry(6,.6,2),'#626d68',88+Math.cos(a)*6,-12.6,80+Math.sin(a)*6);leaf.rotation.y=-a+.4;}
 component('40-way straight-through ribbon · RGB565 and sync',30);
 box(142.5,20.6,idcZ,7.6,5.8,51.3,'black');box(idcX,9.4,idcZ,6.9,5.8,51.3,'black');
 for(let i=0;i<40;i++){
  const z=77.265-i*1.27;
  cable([[142.5,23.4,z],[143,27,z],[139,30,z],[135,26,z],[idcX,18,z],[idcX,12.4,z]],.65,i===0?'ruby':'#a6aaa3');
 }
 component('JP1 · removable Tang 5 V run shunt');
 box(120.27,3.5,66,4.98,6.7,2.58,'black');
 component('Pi dedicated UART · TX, ground and RX to J6',6);
 box(191,14.1,52.6,4,3,4.6,'cream');
 for(const [i,c] of ['cream','black','ruby'].entries()){
  const dx=i*.8;
  cable([[191+dx,15,52.6],[190+dx,18,63],[187+dx,17,84],[165+dx,15,93],[140+dx,13,88],[113+2.5*i,8,81]],.43,c);
 }
 for(const [ref,c] of [['J9','yellow'],['J19','white'],['J20','ruby']]){
  const p=hardware(ref);component(p.name+' RCA · '+ref,8,p.group);box(p.x,5,5.9,10,10,9.9,'black');cyl(p.x,5,-2.8,4.15,9.3,'metal','z');ring(p.x,5,-7.5,3.66,.55,'tin','z');cyl(p.x,5,-7.54,3.3,.35,c,'z');cyl(p.x,5,-7.77,1.65,.23,'black','z');
 }
 component('S-Video · MD-40S',8,'svideo').position.x=hardware('J10').x-84;box(84,6.4,7.2,14,12.8,12.4,'black');cyl(84,6.4,.8,4.8,1,'metal','z');cyl(84,6.4,.18,4.15,.48,'black','z');for(const [dx,dy] of [[-2,-1],[2,-1],[-1.3,1.25],[1.3,1.25]])cyl(84+dx,6.4+dy,-.08,.5,.24,'tin','z');
 component('VGA · DE-15 socket',8,'vga').position.x=-13;box(32.3,6.2,4,30.8,11.5,14,'metal');box(32.3,6.2,-3.4,19.5,8.5,2.3,'blue');for(let row=0;row<3;row++)for(let i=0;i<5;i++)cyl(27.3+i*2.3+(row%2)*1,4.15+row*2,-4.7,.58,.42,'black','z');for(const x of [19.8,44.8])cyl(x,6,-3.5,2.5,5,'tin','z',6);
 component('Tuning knob and push switch · SW1',7,'knob');box(172.5,6,131.3,12,12,13,'metal');cyl(172.5,6,143,3.4,10,'gold','z');cyl(172.5,6,149,9.1,8,'black','z');for(let i=0;i<32;i++){const a=i*Math.PI/16;box(172.5+8.9*Math.cos(a),6+8.9*Math.sin(a),149,.6,.6,7,'#495049');}ring(172.5,6,153.2,7.8,.41,'gold','z');box(172.5,11.2,153.35,.85,3.7,.4,'cream');
 for(const ref of ['SW2','SW3','SW4','SW5']){
  const p=hardware(ref),x=p.x+2.25;
  component(p.name+' · '+ref,4,ref==='SW2'||ref==='SW3'?'buttons':'');
  box(x,3.5,p.y+1,7.1,6.8,5.3,'metal');cyl(x,3.6,p.y+5.2,1.75,3.9,'black','z');
  for(const [px,pz] of Object.values(p.pads))box(px,1,pz,.55,2,.55,'tin');
 }
 component('Status LED · D1',4);cyl(70,2.6,137,1.5,4,'ruby');cyl(70,.8,137,1.85,.65,'ruby');
 component('J4 · four-pin display socket',0);
 box(29.81,3.8,135,10.16,7.6,2.54,'black');
 for(const [x,z] of Object.values(parts.J4.pads))box(x,7.64,z,1.12,.12,1.12,'gold');
 component('Four-digit TM1637 · right-angle plug',13);
 box(30,17,137,42,17,1.5,'mask');box(30,17,139,33,12.6,2.8,'black');
 for(const [x,z] of Object.values(parts.J4.pads)){
  box(x,9.2,z,.64,4.5,.64,'tin');box(x,11.2,136,.64,.64,2.6,'tin');
 }
 const seven=['1111110','0110000','1101101','1111001','0110011'];const segs=[[0,4,4.2,.8],[2.4,2.1,.8,3.5],[2.4,-2.1,.8,3.5],[0,-4,4.2,.8],[-2.4,-2.1,.8,3.5],[-2.4,2.1,.8,3.5],[0,0,4.2,.8]];
 const litDigits=[];
 [0,0,4,2].forEach((digit,i)=>segs.forEach(([dx,dy,w,h],seg)=>{
  const lit=seven[digit][seg]==='1';
  box(19.7+i*7+dx,17+dy,140.5,w,h,.26,lit?'#49ef57':'#243427');
  if(lit)litDigits.push(current.children[current.children.length-1]);
 }));
 byId('digits').onchange=e=>{litDigits.forEach(m=>m.material=mat(e.target.value==='red'?'#ff4935':'#49ef57'));render();};
 component('IR receiver · wired to J5',10);box(52,6.2,140,6.4,7.2,3.7,'black');cyl(52,6.4,142,2.15,1.5,'#352429','z');for(let i=0;i<3;i++)box(49.6+i*2.4,2,140,.45,4,.4,'tin');
 // Socket face up. The measured 108.8 x 88 mm board is rotated across the left bay.
 // The four corner anchors use Waveshare's 101.8 x 80 mm pattern.
 component('Top-access NVMe module · three installed, fourth socket open',18,'ssd');
 const [bayX,bayZ]=pcb.storageCenter, storageHeight=17;
 box(bayX,storageHeight,bayZ,88,1.6,108.8,'#242829');
 for(const x of [bayX-40,bayX+40])for(const z of [bayZ-50.9,bayZ+50.9]){
  cyl(x,storageHeight/2,z,2.3,storageHeight-1,'gold','y',6);
  ring(x,storageHeight+.83,z,2.1,.4,'gold');
  cyl(x,storageHeight+1.1,z,1.65,.5,'metal');
 }
 for(let slot=0;slot<4;slot++){
  const z=bayZ+(slot-1.5)*24;
  box(bayX-40,storageHeight+2.15,z,4.2,2.7,22.8,'black');
  for(const offset of [-13,0,20,40])ring(bayX+offset,storageHeight+.85,z,1.6,.32,'gold');
  if(slot===3)continue;
  box(bayX,storageHeight+2.85,z,80,1.1,22,'#21483e');
  for(const x of [bayX-24,bayX-6,bayX+12,bayX+29])box(x,storageHeight+4.15,z,11,1.5,14,'chip');
  print('NVMe '+(slot+1),bayX,storageHeight+4.94,z,17);
  cyl(bayX+39,storageHeight+3.65,z,1.8,.8,'metal');
 }
 print('M.2   4',bayX,storageHeight+.85,bayZ+36,12,'#d1bb89');
 // Barrel jack and both cable sockets sit below the storage module.
 box(bayX-40,storageHeight-4.7,bayZ-26,10,7.5,8.5,'black');
 box(bayX+34,storageHeight-2,bayZ+24,4.5,2.3,10,'cream');
 box(bayX+29,storageHeight-3.1,bayZ-7,6,4,8,'cream');
 portGroups.ssd[0].visible=false;
 component('Three-wire IR lead',7);
 for(let i=0;i<3;i++)cable([[52+2.5*i,6,134],[48+i,8,137],[50+i,4,140]],.35,['ruby','black','cream'][i]);
 // Millimetre-scale meshes share the STEP fit-model geometry and print-brace generator.
 const loadGLB=url=>new Promise((resolve,reject)=>new THREE.GLTFLoader().load(url,resolve,undefined,reject));
 const [sockets,braceFile]=await Promise.all(['port-models','bezel-ports'].map(file=>loadGLB('assets/'+file+'.glb?rev=a3-channel-bay')));
 function jack(model,label,x,h,z,rotation,lift,group='',accent=''){
  const holder=component(label,lift,group);holder.position.set(x,h,z);holder.userData.seatedY=h;holder.rotation.y=rotation;
  const prefix=model+'_';
  sockets.scene.traverse(part=>{
   if(!part.isMesh||!part.name.startsWith(prefix))return;
   const copy=part.clone(),id=Number(part.name.slice(prefix.length));
   if(accent&&((model==='REAN-NYS367'&&[1,6].includes(id))||(model==='Pi-USB-A-stack'&&[1,2].includes(id)))){copy.material=mat(accent).clone();copy.material.flatShading=true;}
   copy.castShadow=true;copy.receiveShadow=true;holder.add(copy);pickables.push(copy);
  });
 }
 jack('HDMI-A','TV OUT · Tang HDMI',116.16,12,-.74,0,24);
 for(const [x,name,accent] of [[148,'USB 3','blue'],[165.9,'USB 2','black']])jack('Pi-USB-A-stack',name+' · Pi double USB-A',x,18.5,-1.65,0,25,'',accent);
 jack('Pi-Ethernet','LAN · Pi Ethernet',184.8,18.5,-1.65,0,25);
 for(const [y,name,model] of [[73.8,'POWER','Pi-USB-C'],[59.2,'HDMI 0','Pi-Micro-HDMI'],[45.8,'HDMI 1','Pi-Micro-HDMI']])jack(model,name+' · Pi',196.2,13.3,y,-Math.PI/2,25);
 for(const [group,xs] of [['game',[110,92,74]],['vcr',[51,33,15]]]){
  xs.forEach((x,i)=>jack('REAN-NYS367',group.toUpperCase()+' IN · '+['VIDEO','L/MONO','R'][i],x,29.5,-3,0,0,group,['yellow','white','ruby'][i]));
 }
 const bezel=component('Rear and side brace · raised port legends');bezel.add(braceFile.scene);
 const populations=[];
 braceFile.scene.traverse(o=>{
  if(!o.isMesh)return;
  const [kind,group]=o.name.split('_');
  if((kind==='Blank'||kind==='Legend')&&group!=='base')populations.push({o,group,blank:kind==='Blank'});
 });
 byId('bezel').oninput=visibility;
 function render(){renderer.render(scene,camera);}
 function resize(){const w=canvas.clientWidth,h=canvas.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();render();}
 function view(name){if(name==='Channel buttons'){byId('front').value='buttons';byId('bare').checked=false;visibility();}if(name==='Storage tray'){byId('ssd').checked=true;visibility();}const [eye,target]=presets[name];camera.position.fromArray(eye);orbit.target.fromArray(target);
  const aspect=canvas.clientWidth/canvas.clientHeight, span={Rear:207,'Input banks':123,'Pi side':55}[name];
  if(span){const offset=camera.position.clone().sub(orbit.target);const distance=span/(2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2))*aspect)+14;camera.position.copy(orbit.target).add(offset.setLength(Math.max(offset.length(),distance)));}
  else if(aspect<1.22)camera.position.sub(orbit.target).multiplyScalar(1.35).add(orbit.target);
  camera.lookAt(orbit.target);orbit.update();byId('angle').textContent=name;document.querySelectorAll('#views button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===name));render();}
 for(const name of Object.keys(presets)){const b=document.createElement('button');b.textContent=name;b.onclick=()=>view(name);byId('views').append(b);}
 for(const [key,title] of Object.entries(outputNames)){const l=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.checked=true;c.dataset.port=key;c.oninput=visibility;l.append(c,document.createTextNode(title));byId('ports').append(l);}
 let cadModel,loadingCAD;
 const assemblyInputs=()=>[byId('front'),byId('digits'),byId('bezel'),byId('bare'),byId('ssd'),byId('trace'),byId('explode'),...byId('ports').querySelectorAll('input')];
 byId('model').onchange=async()=>{
  const cad=byId('model').value==='cad';
  if(cad&&!cadModel){
   byId('status').hidden=false;byId('status').textContent='Loading KiCad geometry…';
   try{
    loadingCAD??=new Promise((resolve,reject)=>new THREE.GLTFLoader().load('assets/carrier.glb?rev=a3-channel-bay',resolve,undefined,reject));
    const gltf=await loadingCAD;
    if(!cadModel){cadModel=gltf.scene;cadModel.scale.setScalar(1000);scene.add(cadModel);}
   }catch(error){loadingCAD=null;byId('model').value='assembly';visibility();byId('status').hidden=false;byId('status').textContent='Could not load CAD. Select KiCad again to retry.';return;}
  }
  visibility();
 };
 function visibility(){
  const cad=byId('model').value==='cad'&&Boolean(cadModel);
  if(cadModel)cadModel.visible=cad;
  assemblyInputs().forEach(el=>el.disabled=cad);
  const bare=byId('bare').checked;
  for(const g of groups)g.visible=!bare || g===groups[0];
  for(const c of byId('ports').querySelectorAll('input'))for(const g of portGroups[c.dataset.port])g.visible=c.checked&&!bare;
  for(const key of ['knob','buttons'])for(const g of portGroups[key])g.visible=!bare&&byId('front').value===key;
  bezel.visible=byId('bezel').checked&&!bare;for(const {o,group,blank} of populations){const fitted=byId('ports').querySelector('[data-port="'+group+'"]').checked;o.visible=blank?!fitted:fitted;}portGroups.ssd[0].visible=byId('ssd').checked&&!bare;if(cad)groups.forEach(g=>g.visible=false);byId('status').hidden=true;render();
 }
 byId('front').onchange=visibility;byId('ssd').oninput=()=>{if(byId('ssd').checked)view('Storage tray');else visibility();};byId('bare').oninput=visibility;
 byId('trace').oninput=e=>{showCopper=e.target.checked;surfaces.forEach((m,i)=>{m.map=showCopper?brightTexture[i]:normalTexture[i];m.needsUpdate=true;});render();};
 byId('explode').oninput=e=>{depth=Number(e.target.value)/100;byId('amount').textContent=e.target.value+'%';groups.forEach(g=>g.position.y=(g.userData.seatedY||0)+depth*g.userData.explode);render();};
 byId('reset').onclick=()=>{byId('explode').value=0;byId('explode').dispatchEvent(new Event('input'));byId('status').hidden=true;view('Assembled');};
 byId('full').onclick=async()=>{const el=canvas.parentElement;if(document.fullscreenElement)await document.exitFullscreen();else if(el.requestFullscreen){try{await el.requestFullscreen();}catch{el.classList.toggle('expanded');}}else el.classList.toggle('expanded');resize();};
 const ray=new THREE.Raycaster();let start;
 canvas.addEventListener('pointerdown',e=>{start=[e.clientX,e.clientY];});
 canvas.addEventListener('pointerup',e=>{if(!start||Math.hypot(e.clientX-start[0],e.clientY-start[1])>5)return;const r=canvas.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),camera);const hit=ray.intersectObjects(pickables.filter(o=>o.parent.visible),false)[0];byId('status').hidden=!hit;if(hit)byId('status').textContent=hit.object.parent.userData.label;});
 for(const button of document.querySelectorAll('[data-detail]'))button.onclick=()=>{
  byId('model').value='assembly';byId('bare').checked=false;if(button.dataset.detail==='Rear')byId('ports').querySelectorAll('input').forEach(c=>c.checked=true);visibility();
  byId('explode').value=button.dataset.lift||0;byId('explode').dispatchEvent(new Event('input'));
  view(button.dataset.detail);canvas.parentElement.scrollIntoView({block:'center'});
 };
 new ResizeObserver(resize).observe(canvas.parentElement);resize();visibility();const requested=new URLSearchParams(location.search).get('view');view(Object.hasOwn(presets,requested)?requested:'Assembled');byId('status').hidden=true;canvas.dataset.ready='true';
}
start().catch(error=>{console.error(error);const stage=byId('view').parentElement;stage.style.background='center / contain no-repeat url(assets/carrier.webp?rev=a3-channel-bay), #29312b';byId('status').textContent='Static assembly view · Interactive 3D unavailable';});
