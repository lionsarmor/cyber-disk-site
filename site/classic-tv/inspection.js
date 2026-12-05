'use strict';

// Labels attach to positions in the assembly, then move with the orbit and explode controls.
function createInspectionLabels(canvas,camera) {
 const labels={
  storage:['NVMe · 3 drives',[51,22,82],18,'ssd'],
  pi:['Pi 5',[169,22,41],25],
  tang:['Tang Nano 20K',[116,13,30],24],
  game:['GAME IN · CH 3',[92,31,-3],0,'game'],
  vcr:['VCR IN · CH 4',[33,31,-3],0,'vcr'],
  selector:['K1 · composite relay',[138,11.5,109],0,'selector'],
  stereo:['K2 · stereo relay',[163,11.5,109],0,'selector'],
  driver:['Q1 · coil driver',[125,7,116],0,'selector'],
  fly:['D2 · flyback',[166,2,121],0,'selector'],
  out:['Selected A/V out',[166,6,96],0,'selector'],
  usb:['Capture → Pi USB 2',[165.9,16,-14],25,'captureUSB'],
  data:['16-pin PCIe flex',[126,11,102],16,'ssd'],
  five:['5 V → Pi header',[125,22,76],22,'ssd'],
  dc:['12 V IN',[-15,14,-4],0,'ssd'],
  plug:['Waveshare DC jack',[6,12.3,54.6],18,'ssd'],
  gpio:['GPIO video · Pi → Tang',[138,28,54],30],
  hdmi:['Tang HDMI out',[116,12,-2],24],
  analog:['Analog outputs',[63,6,-4],8,'composite'],
  display:['4-digit display',[30,19,139],13],
  controls:['CH − / +',[90.75,4,140],4,'buttons'],
  knob:['Tuning knob',[172.5,6,150],7,'knob'],
  latch:['POWER · push to latch',[-32,4.7,145],4],
  lamp:['Red status LED',[-11.73,2,143],4],
  tape:['Five VCR keys',[229,4,141],4],
  vol:['VOL − / +',[124.75,5,140],4],
  ir:['IR receiver',[52,7,141],10],
  spare:['Slot 4 · available',[51,18,116.6],18,'ssd'],
  gVideo:['Video',[110,29.5,0],0,'game'],gLeft:['L / mono',[92,29.5,0],0,'game'],gRight:['R audio',[74,29.5,0],0,'game'],
  vVideo:['Video',[51,29.5,0],0,'vcr'],vLeft:['L / mono',[33,29.5,0],0,'vcr'],vRight:['R audio',[15,29.5,0],0,'vcr'],
  gLoom:['Game loom',[106,23,44],0,'game'],vLoom:['VCR loom',[103.5,29,31],0,'vcr']
 };
 const destinations=[
  ['vga','J15 → VGA OUT',[19,7,6],'vga'],['composite','J16 → VIDEO OUT',[63,7,6],'composite'],
  ['svideo','J17 → S-VIDEO OUT',[45,7,6],'svideo'],['audio','J21 → L / R OUT',[83,7,6],'audio'],
  ['uart','J6 · UART',[115.5,7,81]],['aux','J7 · GPIO27',[121,6,126]],
  ['pwr','USB-C · service power',[196,13,74]],['h0','Micro HDMI 0',[196,13,59]],['h1','Micro HDMI 1',[196,13,46]],
  ['ether','Ethernet',[185,18,0]],['usb3','USB 3',[148,18,0]],['usb2','USB 2',[166,18,0]]
 ];
 for(const [id,title,position,group] of destinations)labels[id]=[title,position,0,group];
 const over=['storage','game','vcr','tang','pi','gpio'];
 const views={Assembled:over,Top:over,'Front controls':['latch','lamp','display','controls','vol','knob','tape'],'Onboard selector':['selector','stereo','driver','fly','out'],'Input wiring':['game','vcr','gLoom','vLoom','selector'],'Capture USB':['out','usb'],'Power inlet':['dc','plug'],'Input banks':['gVideo','gLeft','gRight','vVideo','vLeft','vRight'],'Output paths':['vga','composite','svideo','audio'],Rear:['dc','game','vcr','hdmi','analog'],'Storage tray':['storage','spare','data','five','dc','pi'],'Storage wiring':['dc','storage','five','data','pi'],'GPIO ribbon':['gpio','pi','tang'],Front:['display','ir','vol','controls'],'Channel buttons':['controls','vol'],'Volume keys':['vol'],Stack:['storage','selector','gpio','pi','tang'],'TV OUT':['hdmi'],'Pi ports':['usb2','usb3','ether'],'Pi side':['pwr','h0','h1'],'Tang socket':['tang']};
 const svg=document.querySelector('#leaders'),layer=document.querySelector('#partLabels');
 const entries={};
 for(const [id,[name,pos,lift,group]] of Object.entries(labels)){
  const text=document.createElement('span');text.textContent=(id.match(/^[gv](Video|Left|Right)$/)?(id[0]==='g'?'GAME · ':'VCR · '):'')+name;text.className='part-label';text.dataset.label=id;layer.append(text);
  const line=document.createElementNS('http://www.w3.org/2000/svg','path');svg.append(line);
  const dot=document.createElementNS(svg.namespaceURI,'circle');dot.setAttribute('r','2.3');
  if(/Video$|Left$|Right$/.test(id))dot.style.fill=id.endsWith('Video')?'#ffcb36':id.endsWith('Left')?'#fff9e7':'#ff6355';
  svg.append(dot);
  entries[id]={text,line,dot,pos,lift,group};
 }
 return (view,depth,visible,enabled)=>{
  const w=canvas.clientWidth,h=canvas.clientHeight,small=w<510;
  const selected=enabled?(views[view]||[]):[];
  const active=[];
  for(const [id,e] of Object.entries(entries)){
   let show=selected.includes(id)&&(!e.group||visible(e.group));
   if(['gLoom','vLoom','five','data','usb'].includes(id)&&!document.getElementById('wiring').checked)show=false;
   if(show){
    const v=new THREE.Vector3(e.pos[0],e.pos[1]+e.lift*depth,e.pos[2]).project(camera);
    e.x=(1+v.x)*w/2;e.y=(1-v.y)*h/2;
    show=v.z>=-1&&v.z<=1&&e.x>=0&&e.x<=w&&e.y>=0&&e.y<=h;
   }
   e.text.hidden=!show;e.line.style.display=e.dot.style.display=show?'':'none';if(show)active.push(e);
  }
  // Keep the pointing ends at the hardware and distribute the text in the margins.
  active.sort((a,b)=>a.x-b.x);
  const half=Math.ceil(active.length/2);
  for(const [side,stack] of [active.slice(0,half),active.slice(half)].entries()){
   const frontJacks=view==='Input banks';
   stack.sort(frontJacks?(a,b)=>side?a.x-b.x:b.x-a.x:(a,b)=>a.y-b.y);
   const gap=small?24:29,min=58,max=h-63;
   const firstJack=Math.min(...stack.map(e=>e.y));
   const ys=stack.map((e,i)=>Math.min(max-gap*(stack.length-1-i),Math.max(min,frontJacks?firstJack-18-(stack.length-i)*gap:e.y-20)));
   for(let i=1;i<ys.length;i++)ys[i]=Math.max(ys[i],ys[i-1]+gap);
   stack.forEach((e,i)=>{
    const width=e.text.offsetWidth,left=side?w-width-9:9,y=ys[i],lead=side?left:left+width;
    e.text.style.transform='translate('+left+'px,'+(y-e.text.offsetHeight/2)+'px)';
    e.line.setAttribute('d','M'+lead+' '+y+' L'+(lead+(side?-7:7))+' '+y+' L'+e.x.toFixed(1)+' '+e.y.toFixed(1));
    e.dot.setAttribute('cx',e.x);e.dot.setAttribute('cy',e.y);
   });
  }
 };
}
