'use strict';
const canvas=document.querySelector('canvas'),stage=canvas.parentElement,statusLine=stage.querySelector('p');
const camera=new THREE.PerspectiveCamera(31,1,.3,2500);
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.outputEncoding=THREE.sRGBEncoding;
const scene=new THREE.Scene(),orbit=new THREE.OrbitControls(camera,canvas);
scene.add(new THREE.HemisphereLight(0xfff8e7,0xc6af99,1.5));
const light=new THREE.DirectionalLight(0xfff5e4,1.55);
light.position.set(-150,300,280);scene.add(light);
const backLight=new THREE.DirectionalLight(0xd9e9ef,.5);
backLight.position.set(150,180,-200);scene.add(backLight);
orbit.enablePan=false;orbit.minDistance=170;orbit.maxDistance=1850;
let model,selection='',view='front',request=0;
const draw=()=>renderer.render(scene,camera);
orbit.addEventListener('change',draw);
function frame(angle){
  view=angle;
  if(model)model.traverse(node=>{if(node.isMesh && node.name.startsWith('Lid'))node.position.y=angle==='inside'?70:0;});
  const focus=new THREE.Vector3(110,angle==='inside'?50:30,74);
  const direction=new THREE.Vector3(...(angle==='rear'?[.34,.28,-1]:angle==='inside'?[.38,.95,1]:[-.36,.34,1])).normalize();
  const distance=Math.max(402,426/(2*Math.tan(camera.fov*Math.PI/360)*camera.aspect));
  orbit.target.copy(focus);camera.position.copy(focus).addScaledVector(direction,distance);orbit.update();draw();
  document.querySelectorAll('[data-camera]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.camera===angle));
}
function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();frame(view);
}
async function choose(variant){
  const id=++request,tape=variant==='tv-vcr';selection=variant;
  document.querySelectorAll('[data-variant]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.variant===selection));
  document.querySelector('#edition-notes').textContent=tape?'Five transport keys across the front for rewind, stop, play, pause and fast-forward.':'A clean tuning panel with orange detailing beside the knob. The rear VCR input stays available.';
  document.querySelector('#case-download').href='assets/RODDY-'+(tape?'TV-VCR':'TV')+'.3mf';
  document.querySelector('#pcb-download').href='assets/'+(tape?'classic-tv-a3':'classic-tv-a3-tv')+'.zip';
  statusLine.hidden=false;
  try{
    const gltf=await new Promise((resolve,reject)=>new THREE.GLTFLoader().load('assets/case-'+variant+'.glb',resolve,undefined,reject));
    if(id!==request)return;
    if(model){scene.remove(model);model.traverse(n=>{if(n.isMesh){n.geometry.dispose();n.material.dispose();}});}
    model=gltf.scene;scene.add(model);statusLine.hidden=true;stage.dataset.ready=variant;frame(view);
  }catch(e){if(id===request)statusLine.textContent='The 3D preview could not load. The print projects are available below.';}
}
document.querySelectorAll('[data-camera]').forEach(b=>b.onclick=()=>frame(b.dataset.camera));
document.querySelectorAll('[data-variant]').forEach(b=>b.onclick=()=>choose(b.dataset.variant));
new ResizeObserver(resize).observe(canvas);resize();choose(new URLSearchParams(location.search).get('edition')==='tv'?'tv':'tv-vcr');
