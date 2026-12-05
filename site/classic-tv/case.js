'use strict';
const stage=document.querySelector('.case-stage'), canvas=stage.querySelector('canvas');
const poster=stage.querySelector('.poster'),statusLine=stage.querySelector('[role=status]');
const query=new URLSearchParams(location.search);
if(query.get('angle')==='lcd')query.set('angle','display');
let edition='compact-a4',angle=['front','rear','inside','exploded','underside','fascia','frontparts','piside','coveroff','inserts','display','window','windowoff'].includes(query.get('angle'))?query.get('angle'):'front';
let renderer,scene,camera,orbit,model,lid,request=0;
const displaySelect=document.querySelector('#display-color');
const ledColors={purple:0xb15aff,green:0x9be94f,red:0xff2515,yellow:0xffce22,blue:0x438bff,white:0xf6f8ff};
if(Object.hasOwn(ledColors,query.get('led')))displaySelect.value=query.get('led');
function lightDisplay(){
 if(!model)return;
 model.traverse(mesh=>{
  if(!mesh.isMesh||!/^Display_[0-3][0-6]$/.test(mesh.name))return;
  // The active LED segments emit light. Only the acrylic in front should dim its RGB.
  if(!mesh.userData.ledMaterial){
   mesh.material=new THREE.MeshBasicMaterial({toneMapped:false});
   mesh.userData.ledMaterial=true;
  }
  mesh.material.color.setHex(ledColors[displaySelect.value]).convertSRGBToLinear();
 });
}
function frontSuffix(){return displaySelect.value==='green'?'':'-'+displaySelect.value;}
displaySelect.onchange=()=>{
 const url=new URL(location.href);url.searchParams.set('led',displaySelect.value);if(angle!=='front')url.searchParams.set('angle',angle);
 history.replaceState(null,'',url);
 lightDisplay();links();frame(angle);
};
const posterURL=(tag,view)=>'assets/compact-a4-'+view+(['front','window','windowoff'].includes(view)?frontSuffix():'')+'.webp?v=window-fit-v2';
const displayParts={
 "white": [
  "LCS-5612TW1C",
  "https://www.lc-led.com/item/625/single-digit-white-led-display-056-inch-1420mm-cathode"
 ],
 "green": [
  "LCS-5612YG1C",
  "https://www.lc-led.com/item/676/7-segment-green-led-single-056-inch-1420mm-cathode"
 ],
 "blue": [
  "LCS-5612TB1C",
  "https://www.lc-led.com/item/679/7-segment-blue-led-single-056-inch-1420mm-cathode"
 ],
 "red": [
  "LCS-5612AUR1C",
  "https://www.lc-led.com/item/680/7-segment-red-led-single-056-inch-1420mm-cathode"
 ],
 "yellow": [
  "LCS-5612UY1C",
  "https://www.lc-led.com/item/681/7-segment-yellow-led-single-056-inch-1420mm-cathode"
 ],
 "purple": [
  "LCS-5612TP1C",
  "https://www.lc-led.com/item/682/7-segment-purple-led-single-056-inch-1420mm-cathode"
 ]
};
function links(){
 const [sku,url]=displayParts[displaySelect.value];
 const part=document.querySelector(".display-part");part.href=url;part.textContent="LC LED · "+sku+" ↗";
 for(const a of document.querySelectorAll('[data-image]')){a.href=posterURL(edition,a.dataset.image);a.querySelector('img').src=a.href;}
}
function frame(next){
 angle=next;poster.src=posterURL(edition,angle);poster.alt='RODDY Classic TV + VCR'+', '+{window:'flush smoked acrylic window over four digits and the IR receiver',windowoff:'acrylic lifted forward from its adhesive seat',display:'rear four-digit PCB mounting detail',inserts:'fourteen M3 and sixteen M2.5 brass heat-set inserts in their installed positions',front:'front panel',rear:'rear ports',inside:'installed electronics',exploded:'raised lid',underside:'feet and underside',fascia:'rear face of the button panel',frontparts:'separate cream bezel and walnut faceplate',piside:'Pi side with HDMI and power cover fitted',coveroff:'Pi HDMI and power cover removed'}[angle];
 document.querySelectorAll('[data-camera]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.camera===angle));
 if(!model)return;
 model.traverse(m=>{
  if(!m.isMesh)return;
  const support=/^(Tray_|Spacer_)/.test(m.name);
  const windowPart=m.name==='Smoked_lens'||m.name==='Window_backprint';
  if(windowPart)m.position.z=angle==='windowoff'?.016:0;
  const displayMount=/^(Segment_|Window_backprint|Smoked_lens|IR_receiver_|IR_lead_|Insert_display_|Display_[0-3][0-6]$)/.test(m.name);
  if(support){
   if(!m.userData.solidMaterial){
    m.userData.solidMaterial=m.material;
    m.userData.inspectionMaterial=m.material.clone();
    Object.assign(m.userData.inspectionMaterial,{transparent:true,opacity:.15,depthWrite:false});
   }
   m.material=angle==='inserts'?m.userData.inspectionMaterial:m.userData.solidMaterial;
  }
  if(angle==='inserts'){m.visible=support||m.name.startsWith('Insert_');return;}
  if(m.name.startsWith('Pi_HDMI_cover')){
   const removed=angle==='coveroff',center=new THREE.Vector3(.2054,.0328,.0598);
   m.rotation.y=removed?2.27:0;
   m.position.copy(center).sub(center.clone().applyQuaternion(m.quaternion));
   if(removed){m.position.x+=.036;m.position.y+=.076;}
  }
  const bezel=m.name.startsWith('Sculpted_bezel');
  if(bezel)m.position.y=angle==='frontparts'?.080:0;
  if(angle==='display'){m.visible=displayMount||m.name.startsWith('Fascia');return;}
  if(angle==='frontparts'){m.visible=bezel||windowPart||m.name==='Segment_perimeter_tape'||m.name.startsWith('Fascia');return;}
  m.visible=angle!=='fascia'||displayMount||/^(Fascia|Dial|CH[+−]|VOL[+−]|POWER[_ ]?[23]$|REW|STOP|PLAY|PAUSE|FF[_ ]|Smoked[_ ]lens|Power[_ ]pilot)/.test(m.name);
 });
 lid.visible=angle!=='inside';lid.position.set(0,angle==='exploded'?.09:0,angle==='exploded'?-.043:0);
 const views={window:[-.24,.12,1],windowoff:[-.72,.47,1],display:[.18,.40,-1],inserts:[-.39,1.18,1],front:[-.26,.113,1],rear:[.31,.34,-1],inside:[.13,1.8,.85],exploded:[-.65,.6,1],underside:[-.25,-1.3,.67],fascia:[.38,.43,-1],frontparts:[-.20,.22,1],piside:[1,.32,.80],coveroff:[1,.26,-.38]};
 const target=new THREE.Vector3(.085,angle==='exploded'?.072:angle==='inside'?.018:.030,.072);
 const rays=new THREE.Vector3(...views[angle]).normalize();
 if(angle==='window'||angle==='windowoff'){
  const extent=new THREE.Vector3(.043,.023,angle==='windowoff'?.012:.004);
  orbit.target.set(.0193,.033425,angle==='windowoff'?.163:.1592);
  camera.position.copy(orbit.target).addScaledVector(rays,.15);
  camera.lookAt(orbit.target);
  const viewRotation=camera.quaternion.clone().invert();
  const slope=Math.tan(camera.fov*Math.PI/360);
  let fit=orbit.minDistance;
  for(const x of [-extent.x,extent.x])for(const y of [-extent.y,extent.y])for(const z of [-extent.z,extent.z]){
   const point=new THREE.Vector3(x,y,z).applyQuaternion(viewRotation);
   fit=Math.max(fit,point.z+Math.abs(point.x)/(.89*slope*camera.aspect),point.z+Math.abs(point.y)/(.80*slope));
  }
  camera.position.copy(orbit.target).addScaledVector(rays,fit);
  orbit.update();draw();return;
 }
 const vertical=angle==='exploded'?.245:angle==='inside'?.225:.161;
 const distance=Math.max(vertical,.395/camera.aspect)/(2*Math.tan(camera.fov*Math.PI/360))+.057;
 camera.position.copy(target).addScaledVector(rays,distance);orbit.target.copy(target);orbit.update();
 // Fit the projected assembly, including the raised cover, on any aspect ratio.
 model.updateMatrixWorld(true);
 const corners=[];
 model.traverseVisible(mesh=>{
  if(!mesh.isMesh)return;
  const geo=mesh.geometry;if(!geo.boundingBox)geo.computeBoundingBox();
  const {min,max}=geo.boundingBox;
  for(const x of [min.x,max.x])for(const y of [min.y,max.y])for(const z of [min.z,max.z])
   corners.push(new THREE.Vector3(x,y,z).applyMatrix4(mesh.matrixWorld));
 });
 if(angle==='display'){
  corners.length=0;
  for(const x of [-.022,.058])for(const y of [.014,.065])for(const z of [.139,.160])corners.push(new THREE.Vector3(x,y,z));
 }
 if(angle==='coveroff'){
  corners.length=0;
  for(const x of [.19,.23])for(const y of [.016,.116])for(const z of [.014,.10])
   corners.push(new THREE.Vector3(x,y,z));
 }
 for(let pass=0;pass<4;pass++){
  camera.updateMatrixWorld();const bounds=new THREE.Box2();
  for(const corner of corners){const p=corner.clone().project(camera);bounds.expandByPoint(p);}
  const center=bounds.getCenter(new THREE.Vector2()),size=bounds.getSize(new THREE.Vector2());
  const range=camera.position.distanceTo(orbit.target),half=range*Math.tan(camera.fov*Math.PI/360);
  const shift=new THREE.Vector3(center.x*half*camera.aspect,center.y*half,0).applyQuaternion(camera.quaternion);
  orbit.target.add(shift);camera.position.copy(orbit.target).addScaledVector(rays,range*Math.max(size.x/1.79,size.y/1.64));orbit.update();
 }
 draw();
}
function draw(){renderer.render(scene,camera);}
function resize(){
 if(!renderer)return;
 const w=stage.clientWidth,h=stage.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();frame(angle);
}
function init3D(){
 renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputEncoding=THREE.sRGBEncoding;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.93;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(30,1,.002,4);
 orbit=new THREE.OrbitControls(camera,canvas);orbit.enablePan=false;orbit.minDistance=.04;orbit.maxDistance=1.9;orbit.maxPolarAngle=Math.PI*.96;
 orbit.addEventListener('change',draw);
 scene.add(new THREE.HemisphereLight(0xfff7e9,0xb2bac1,.68));
 const studio=new THREE.Scene();studio.background=new THREE.Color(0x7e7870);
 for(const [x,y,z,w,h,c] of [[-1,1,2,2,1,0xffefd5],[2,.6,-1,1,2,0xc8dbea]]){
  const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide}));p.position.set(x,y,z);p.lookAt(0,0,0);studio.add(p);
 }
 const pmrem=new THREE.PMREMGenerator(renderer);scene.environment=pmrem.fromScene(studio).texture;pmrem.dispose();
 const key=new THREE.DirectionalLight(0xfff3df,.91);key.position.set(-.24,.49,.35);key.target.position.set(.11,0,.07);scene.add(key,key.target);
 key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-.32,right:.32,top:.29,bottom:-.29,near:.05,far:1.3});key.shadow.normalBias=.00018;key.shadow.bias=-.00012;
 const fill=new THREE.DirectionalLight(0xe6efff,.38);fill.position.set(.4,.3,-.3);scene.add(fill);
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(3,3),new THREE.ShadowMaterial({opacity:.075}));floor.rotation.x=-Math.PI/2;floor.position.y=-.00045;floor.receiveShadow=true;scene.add(floor);
 new ResizeObserver(resize).observe(stage);resize();
}
function free(obj){
 const geometries=new Set(),materials=new Set(),textures=new Set();
 obj.traverse(m=>{if(m.isMesh){geometries.add(m.geometry);for(const mat of [].concat(m.material)){materials.add(mat);if(mat.map)textures.add(mat.map);}}});
 for(const r of [...geometries,...materials,...textures])r.dispose();
}
function finishWindow(mesh){
 const glass=mesh.material;
 glass.roughness=.12;
 glass.depthWrite=false;
 mesh.renderOrder=2;
 // The rectangular studio light is reflected in the polished outside face.
 // Its soft edge travels across the sheet as the camera moves.
 glass.onBeforeCompile=shader=>{
  const end='#include <tonemapping_fragment>';
  shader.fragmentShader=shader.fragmentShader.replace(end,`
   vec3 direction=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
   float band=dot(direction,normalize(vec3(.55,1.,0.)));
   float reflection=smoothstep(-.17,-.10,band)*(1.-smoothstep(.02,.19,band));
   gl_FragColor.rgb+=vec3(.095,.107,.122)*reflection*max(direction.z,0.);
   ${end}`);
 };
}
async function choose(tag){
 const id=++request;edition=tag;stage.classList.remove('live');delete stage.dataset.ready;
 if(model){scene.remove(model);free(model);model=null;}
 links();frame(angle);
 if(!renderer){statusLine.hidden=true;return;}
 statusLine.textContent='Loading interactive model…';statusLine.hidden=false;
 try{
  const gltf=await new Promise((ok,fail)=>new THREE.GLTFLoader().load('assets/compact-a4.glb?v=window-fit-v2',ok,undefined,fail));
  if(id!==request){free(gltf.scene);return;}
  model=gltf.scene;lid=model.getObjectByName('Removable_lid');
  model.traverse(m=>{if(m.isMesh){m.castShadow=m.name!=='Smoked_lens';m.receiveShadow=true;
   if(m.name==='Smoked_lens')finishWindow(m);if(m.material.isMeshStandardMaterial)m.material.envMapIntensity=.48;}});
  scene.add(model);lightDisplay();frame(angle);stage.classList.add('live');statusLine.hidden=true;stage.dataset.ready=tag;
 }catch(error){console.error(error);if(id===request){stage.classList.remove('live');statusLine.textContent='Showing rendered views.';}}
}
for(const b of document.querySelectorAll('[data-camera]'))b.onclick=()=>frame(b.dataset.camera);
for(const b of document.querySelectorAll('[data-variant]'))b.onclick=()=>{if(b.dataset.variant!==edition)choose(b.dataset.variant);};
try{init3D();}catch(error){renderer=null;}
choose(edition);
