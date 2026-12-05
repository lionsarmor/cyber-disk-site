'use strict';
const byId=id=>document.getElementById(id);
const outputNames={game:'Game inputs',vcr:'VCR inputs',vga:'VGA out',composite:'Video out',svideo:'S-Video out',audio:'Stereo out'};
const presets={
 Assembled:[[183,290,330],[103,7,70]],'Front controls':[[110,91,282],[110,4,129]],'Onboard selector':[[150,78,156],[145,3,110]],'Input wiring':[[75,265,192],[97,12,56]],'Output paths':[[60,145,80],[60,3,15]],'Storage wiring':[[105,191,241],[98,9,75]],Top:[[98,316,72.05],[98,0,72]],
 Underside:[[185,-249,203],[98,-8,72]],Front:[[111,44,310],[111,4,134]],
 'Storage tray':[[100,298,119],[98,5,75]],'Channel buttons':[[110,71,217],[108,3,136]],'Volume keys':[[91,35,198],[91,2,134]],Rear:[[84,29,-240],[84,18,0]],'Power inlet':[[-70,52,-80],[-8,12,12]],'Capture USB':[[248,188,124],[163,12,48]],'Input banks':[[65,40,-110],[63,29,-2]],'Pi side':[[290,28,58],[194,16,59]],'TV OUT':[[120,30,-78],[116,9,5]],'Pi ports':[[262,85,-92],[165,11,23]],'Tang socket':[[165,96,105],[116,8,30]],Stack:[[162,77,324],[99,-1,77]],'GPIO ribbon':[[68,124,142],[145,13,52]]
};
async function start(){
 const response=await fetch('assets/layout.json?rev=front-controls-1');if(!response.ok)throw Error('Layout unavailable');
 const pcb=await response.json();
 const pathsResponse=await fetch('assets/output-paths.json?rev=front-controls-1');if(!pathsResponse.ok)throw Error('Output routes unavailable');
 const outputPaths=await pathsResponse.json();
 const scene=new THREE.Scene(), canvas=byId('view');
 const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true});
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputEncoding=THREE.sRGBEncoding;
 const camera=new THREE.PerspectiveCamera(38,1,.5,1600),orbit=new THREE.OrbitControls(camera,canvas);
 orbit.minDistance=42;orbit.maxDistance=1350;orbit.enableDamping=false;orbit.addEventListener('change',render);
 // Broad reflections give metal shields, screws and plated contacts readable edges.
 const studio=new THREE.Scene();studio.background=new THREE.Color(0x606963);
 for(const [sx,sy,sz,w,h,tone] of [[-30,45,10,58,24,0xfff2dd],[40,22,-18,20,47,0xd4e4ed],[12,-22,35,38,12,0x9d9b83]]){
  const panel=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:tone,side:THREE.DoubleSide}));
  panel.position.set(sx,sy,sz);panel.lookAt(0,0,0);studio.add(panel);
 }
 const pmrem=new THREE.PMREMGenerator(renderer);scene.environment=pmrem.fromScene(studio,.02).texture;pmrem.dispose();
 studio.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});
 scene.add(new THREE.HemisphereLight(0xfff8e6,0xa7c4cc,.83));
 for(const [x,y,z,power] of [[30,230,120,1.05],[200,60,-130,.62],[85,-150,80,.85]]){
  const l=new THREE.DirectionalLight(0xfff5e3,power);l.position.set(x,y,z);l.target.position.set(98,0,72);scene.add(l.target,l);
  if(y===230){l.castShadow=true;l.shadow.mapSize.set(1024,1024);Object.assign(l.shadow.camera,{left:-135,right:135,top:120,bottom:-120,near:1,far:465});l.shadow.bias=-.0005;l.shadow.normalBias=.20;}
 }
 const colors={mask:'#21573e',gold:'#c49b50',tin:'#bbc1bb',metal:'#9da8a7',black:'#242a29',chip:'#303634',cream:'#dddac1',white:'#ede7d6',ruby:'#b52d22',blue:'#335a97',green:'#51935d',yellow:'#e4ac37'};
 const materials=new Map(),geometries=new Map(),groups=[],portGroups={},pickables=[];
 let current,depth=0,showCopper=false,activeView='Assembled',drawLabels;
 function mat(name){if(!materials.has(name)){const color=colors[name]||name;
  materials.set(name,new THREE.MeshStandardMaterial({color:new THREE.Color(color).convertSRGBToLinear(),envMapIntensity:.55,metalness:['tin','metal','gold'].includes(name)?.72:.06,roughness:['tin','metal','gold'].includes(name)?.31:.68}));}return materials.get(name);}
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
  const a=document.createElement('canvas');const scale=10;a.width=318*scale;a.height=144*scale;const ctx=a.getContext('2d');ctx.scale(scale,scale);ctx.translate(48,0);
  ctx.fillStyle=side==='front'?'#23583e':'#265840';ctx.fillRect(-48,0,318,144);
  ctx.lineCap='round';ctx.strokeStyle=bright?'#e7ad5b':'#387655';
  for(const [from,to,width] of pcb.copper[side]){ctx.lineWidth=bright?Math.max(.39,width):width+.14;ctx.beginPath();ctx.moveTo(...from);ctx.lineTo(...to);ctx.stroke();}
  function dot(x,y,r,color){ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fillStyle=color;ctx.fill();}
  for(const [x,y] of pcb.vias){dot(x,y,.36,bright?'#ddaa69':'#7d8c63');dot(x,y,.14,'#24372b');}
  for(const [x,y,drill,pad] of pcb.drills){if(pad>drill)dot(x,y,pad/2,'#c5a263');dot(x,y,drill/2,'#172b22');}
  if(side==='front'){ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillStyle='#ebe9cc';for(const [x,y,s,h] of pcb.silk){ctx.font='bold '+(h*1.25)+'px monospace';ctx.fillText(s,x,y);}
   for(const p of pcb.parts.filter(p=>!p.ref.startsWith('H'))){ctx.textAlign='left';ctx.font='0.95px monospace';ctx.fillText(p.ref,p.x+1,p.y-2);}}
  const tex=new THREE.CanvasTexture(a);tex.encoding=THREE.sRGBEncoding;tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return tex;
 }
 component('Four-layer carrier · 318 mm front · 196 mm rear · 144 mm deep');
 const shape=new THREE.Shape();pcb.outline.forEach(([x,z],n)=>n?shape.lineTo(x,-z):shape.moveTo(x,-z));shape.closePath();

 for(const [x,y,drill] of pcb.drills.filter(d=>d[2]>=2.7)){const h=new THREE.Path();h.absarc(x,-y,drill/2,0,2*Math.PI,true);shape.holes.push(h);}
 const body=mesh(new THREE.ExtrudeGeometry(shape,{depth:1.6,bevelEnabled:false,curveSegments:10}), 'mask',0,-1.6,0);body.rotation.x=-Math.PI/2;
 for(const [i,side] of ['front','back'].entries()){
  normalTexture[i]=boardTexture(side,false);brightTexture[i]=boardTexture(side,true);const geom=new THREE.ShapeGeometry(shape,12),pos=geom.attributes.position,uv=geom.attributes.uv;
  for(let j=0;j<pos.count;j++)uv.setXY(j,(pos.getX(j)+48)/318,1+pos.getY(j)/144);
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
 for(const [locX,locZ] of [[45.5,53.5],[103.5,53.5],[45.5,102.5],[103.5,102.5]]){
  cyl(locX,-21.76,locZ,1.85,.68,'metal');box(locX,-21.39,locZ,2.1,.08,.45,'#4d514c');
 }
 box(74.5,-18.3,53.5,50.8,8.2,5.1,'black');for(let i=0;i<20;i++)for(const z of [52.23,54.77])box(50.37+i*2.54,-12,z,.62,7,.62,'gold');
 box(57,-21.1,65,9.4,2,10,'chip');print('Raspberry Pi 5',84,-22,99,21);
 for(const px of [87,100]){box(px,-21.2,96,10,2.3,3.5,'cream');box(px,-20.2,96.8,9,1,1.3,'black');}
 for(const [px,pz] of [[54,79],[61,81],[67,63],[104,65],[104,72],[106,92]]){
  box(px,-21.7,pz,4.4,.8,3.4,'chip');
  for(let i=0;i<5;i++){box(px-2+i,-21.77,pz+2.05,.38,.32,.9,'tin');box(px-2+i,-21.77,pz-2.05,.38,.32,.9,'tin');}
 }
 for(let i=0;i<28;i++){
  const px=50+(i%7)*2.1,pz=89+Math.floor(i/7)*1.65;
  box(px,-21.95,pz,1.3,.42,.72,'tin');box(px,-21.68,pz,.73,.23,.71,'#9b795c');
 }
 print('Raspberry Pi 5',82,-22.08,100,18,'#e2e8cf');
 // Underside service features on the Pi, visible through the bottom inspection view.
 box(48.3,-24.3,78,12.4,1.3,12.1,'metal');box(45,-25.05,78,12.5,.4,9.6,'black');
 print('microSD',50,-25.32,78,8.9,'#eee9d7','bottom');
 print('RASPBERRY PI  5',83,-23.87,82,25,'#dfdfc6','bottom');
 for(let i=0;i<20;i++)for(const z of [52.23,54.77])cyl(50.37+i*2.54,-23.94,z,.75,.42,'tin');
 for(const z of [65.7,70.3,83.7,88.3,96.6,103.4])for(const x of [112.3,122.4])cyl(x,-23.96,z,.84,.42,'tin');
 orientPi(component('Pi 5 Active Cooler',29));box(80,-19,80,38,2.4,26,'metal');for(let i=0;i<14;i++)box(63+i*1.32,-15.9,80,.72,4.6,24,'metal');
 cyl(88,-15.6,80,10.5,4.6,'black');ring(88,-12.7,80,9.4,.7,'metal');cyl(88,-12.5,80,3.2,1,'metal');
 for(let i=0;i<11;i++){const a=i*2*Math.PI/11;const leaf=mesh(new THREE.BoxGeometry(6,.6,2),'#626d68',88+Math.cos(a)*6,-12.6,80+Math.sin(a)*6);leaf.rotation.y=-a+.4;}
 component('Pi active cooler to fan header',28);
 for(let i=0;i<4;i++)cable([[169+i*.6,22,42],[174+i*.6,22,44],[179+i*.5,15,48],[182+i*.5,14,50]],.22,['#303638','#b34133','#e0c575','#4874a1'][i]);
 box(183,13,50,4.5,2.8,3.2,'cream');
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
 const outputColors={VGA_R:'#f17b72',VGA_G:'#89cb8b',VGA_B:'#6baef1',VGA_H:'#eceabb',VGA_V:'#c5aaed',CVBS:'#f7bf4c',SV_Y:'#ebde86',SV_C:'#b796e2',LINE_L:'#eeeece',LINE_R:'#ef5955'};
 for(const [net,segments] of Object.entries(outputPaths)){
  const key=net.startsWith('VGA')?'vga':net==='CVBS'?'composite':net.startsWith('SV_')?'svideo':'audio';
  const g=component('PCB trace · '+net,0,'outputTraces');g.userData.population=key;
  const positions=[];for(const [ax,az,bx,bz,layer] of segments){const y=layer==='F.Cu'?.4:.22;positions.push(ax,y,az,bx,y,bz);}
  const geom=new THREE.BufferGeometry();geom.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  g.add(new THREE.LineSegments(geom,new THREE.LineBasicMaterial({color:outputColors[net]})));
 }
 const updateWires=buildBoxAssembly({pcb,component,box,cyl,ring,mesh,mat,print});
 component('Three-wire IR lead',7);
 for(let i=0;i<3;i++)cable([[52+2.5*i,6,134],[49+i,8,137],[49.6+2.4*i,4,140]],.35,['ruby','black','cream'][i]);
 // Millimetre-scale meshes share the STEP fit-model geometry and print-brace generator.
 const loadGLB=url=>new Promise((resolve,reject)=>new THREE.GLTFLoader().load(url,resolve,undefined,reject));
 const [sockets,braceFile,keyModel,ledModel,powerModel]=await Promise.all(['port-models','bezel-ports','tact-switch','status-led','power-latch'].map(file=>loadGLB('assets/'+file+'.glb?rev=front-controls-1')));
 // Single-part STEP exports use the footprint origin and KiCad's board-bottom datum.
 function fittedModel(ref,source,tag,group=''){
  const p=hardware(ref),g=component(tag+' · '+ref,4,group);
  source.scene.updateMatrixWorld(true);
  source.scene.traverse(m=>{
   if(!m.isMesh)return;
   const copy=new THREE.Mesh(m.geometry,m.material);
   copy.applyMatrix4(m.matrixWorld);copy.position.multiplyScalar(1000);copy.scale.multiplyScalar(1000);
   copy.position.add(new THREE.Vector3(p.x,-1.6,p.y));
   if(ref==='D1'&&m.material.color.g>2*m.material.color.r)copy.material=mat('ruby');
   copy.castShadow=copy.receiveShadow=true;g.add(copy);pickables.push(copy);
  });
 }
 const keyNames=['CH −','CH +','VOL −','VOL +','◀◀','■','▶','Ⅱ','▶▶'];
 for(const [i,name] of keyNames.entries()){
  const ref='SW'+(i+2),p=hardware(ref),cx=(p.pads['1'][0]+p.pads['2'][0])/2;
  fittedModel(ref,keyModel,p.name+' · PTS645',i<2?'buttons':'');
  const g=component(p.name+' · cap preview',4,i<2?'buttons':'');g.userData.keycap=true;
  box(cx,3.55,p.y+5, i<4?13.8:12.9,6.4,2.8,'#dfcba6');
  print(name,cx,3.55,p.y+6.44,i<4?11:8,'#322a21',true);
 }
 fittedModel('D1',ledModel,'Red power / status LED');fittedModel('SW11',powerModel,'Maintained POWER pushbutton');
 const powerCap=component('POWER · latching key cap preview',4);powerCap.userData.keycap=true;
 box(-32,4.7,146.2,14,7,3.8,'#cc8f36');print('POWER',-32,4.7,148.14,11,'#352b22',true);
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
 drawLabels=createInspectionLabels(canvas,camera);
 function render(){
  renderer.render(scene,camera);
  if(drawLabels)drawLabels(activeView,depth,key=>portGroups[key]?.some(g=>g.visible),byId('labels').checked&&!byId('bare').checked&&byId('model').value==='assembly');
 }
 function resize(){const w=canvas.clientWidth,h=canvas.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();render();}
 function view(name){
  activeView=name;
  if(['Front controls','Channel buttons','Onboard selector','Input wiring','Capture USB','Power inlet','Storage wiring','Output paths','Storage tray','Channel buttons'].includes(name)){
   byId('model').value='assembly';byId('bare').checked=false;
  }
  if(name==='Power inlet')byId('bezel').checked=true;
  if(['Storage tray','Storage wiring','Power inlet'].includes(name))byId('ssd').checked=true;
  if(name==='Channel buttons'||name==='Front controls')byId('front').value='both';
  if(['Capture USB','Power inlet','Input wiring','Storage wiring'].includes(name))byId('wiring').checked=true;
  if(['Onboard selector','Capture USB','Input wiring'].includes(name))for(const group of ['game','vcr'])byId('ports').querySelector('[data-port="'+group+'"]').checked=true;
  visibility();
  const [eye,target]=presets[name];camera.position.fromArray(eye);orbit.target.fromArray(target);
  const aspect=canvas.clientWidth/canvas.clientHeight, span={Front:355,Stack:360,Top:340,'Front controls':350,'Channel buttons':100,'Onboard selector':86,Assembled:345,'Input wiring':211,'Storage wiring':210,'Storage tray':205,'Output paths':135,Rear:242,'Input banks':123,'Pi side':55}[name];
  if(span){const offset=camera.position.clone().sub(orbit.target);const distance=span/(2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2))*aspect)+14;camera.position.copy(orbit.target).add(offset.setLength(Math.max(offset.length(),distance)));}
  else if(aspect<1.22)camera.position.sub(orbit.target).multiplyScalar(1.35).add(orbit.target);
  camera.lookAt(orbit.target);orbit.update();byId('angle').textContent=name;document.querySelectorAll('#views button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===name));render();}
 for(const name of Object.keys(presets)){const b=document.createElement('button');b.textContent=name;b.onclick=()=>view(name);byId('views').append(b);}
 for(const [key,title] of Object.entries(outputNames)){const l=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.checked=true;c.dataset.port=key;c.oninput=visibility;l.append(c,document.createTextNode(title));byId('ports').append(l);}
 let cadModel,loadingCAD;
 const assemblyInputs=()=>[byId('front'),byId('digits'),byId('bezel'),byId('bare'),byId('ssd'),byId('wiring'),byId('trace'),byId('caps'),byId('explode'),...byId('ports').querySelectorAll('input')];
 byId('model').onchange=async()=>{
  const cad=byId('model').value==='cad';
  if(cad&&!cadModel){
   byId('status').hidden=false;byId('status').textContent='Loading KiCad geometry…';
   try{
    loadingCAD??=new Promise((resolve,reject)=>new THREE.GLTFLoader().load('assets/carrier.glb?rev=front-controls-1',resolve,undefined,reject));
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
  for(const key of ['knob','buttons'])for(const g of portGroups[key])g.visible=!bare&&(byId('front').value===key||byId('front').value==='both');
  bezel.visible=byId('bezel').checked&&!bare;for(const {o,group,blank} of populations){const fitted=group==='storage'?byId('ssd').checked:byId('ports').querySelector('[data-port="'+group+'"]').checked;o.visible=blank?!fitted:fitted;}for(const g of portGroups.ssd)g.visible=byId('ssd').checked&&!bare;
  const inputsFitted=['game','vcr'].some(k=>byId('ports').querySelector('[data-port="'+k+'"]').checked);
  for(const g of portGroups.captureUSB)g.visible=activeView==='Capture USB'&&inputsFitted&&byId('wiring').checked&&!bare;
  for(const g of portGroups.selector)g.visible=inputsFitted&&!bare;
  for(const g of groups)if(g.userData.harness&&!byId('wiring').checked)g.visible=false;
  for(const g of groups)if(g.userData.trim&&!byId('bezel').checked)g.visible=false;
  for(const g of portGroups.outputTraces)g.visible=activeView==='Output paths'&&byId('ports').querySelector('[data-port="'+g.userData.population+'"]').checked;
  for(const g of portGroups.chassis)g.visible=byId('bezel').checked&&!bare;
  for(const g of groups)if(g.userData.keycap&&!byId('caps').checked)g.visible=false;
  if(cad)groups.forEach(g=>g.visible=false);byId('status').hidden=true;render();
 }
 byId('caps').oninput=visibility;byId('wiring').oninput=visibility;byId('labels').oninput=render;byId('front').onchange=visibility;byId('ssd').oninput=visibility;byId('bare').oninput=visibility;
 byId('trace').oninput=e=>{showCopper=e.target.checked;surfaces.forEach((m,i)=>{m.map=showCopper?brightTexture[i]:normalTexture[i];m.needsUpdate=true;});render();};
 byId('explode').oninput=e=>{depth=Number(e.target.value)/100;byId('amount').textContent=e.target.value+'%';groups.forEach(g=>g.position.y=(g.userData.seatedY||0)+depth*g.userData.explode);updateWires(depth);render();};
 byId('reset').onclick=()=>{
  byId('model').value='assembly';for(const id of ['ssd','bezel','labels','wiring','caps'])byId(id).checked=true;
  for(const c of byId('ports').querySelectorAll('input'))c.checked=true;
  byId('bare').checked=false;byId('front').value='both';byId('digits').value='green';byId('digits').dispatchEvent(new Event('change'));
  byId('trace').checked=false;byId('trace').dispatchEvent(new Event('input'));byId('explode').value=0;byId('explode').dispatchEvent(new Event('input'));byId('status').hidden=true;view('Assembled');};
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
start().catch(error=>{console.error(error);const stage=byId('view').parentElement;stage.style.background='center / contain no-repeat url(assets/carrier.webp?rev=front-controls-1), #29312b';byId('status').textContent='Static assembly view · Interactive 3D unavailable';});
