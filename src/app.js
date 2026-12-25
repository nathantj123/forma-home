import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js'
import {SMAAPass} from 'three/addons/postprocessing/SMAAPass.js'
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js'
import {N8AOPass} from 'n8ao'
import {Undo2,Redo2,Camera,Download,Footprints,Box,Map,ChevronDown,X,SlidersHorizontal,Plus,Minus,RotateCcw,Maximize,Move,HelpCircle,Upload,Pipette,MapPin,Check,ChevronRight,ImagePlus,ArrowUp,ArrowDown,ArrowLeft,ArrowRight,Sun} from 'lucide'
import {textures,options,fixtureChoices,defaults,build,finish} from './build'
import demo from './demo'
const $=id=>document.getElementById(id),html=(id,h)=>$(id).innerHTML=h,click=(id,f)=>$(id).onclick=f
const icon=(data,size=18)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+data.map(([tag,attrs])=>'<'+tag+' '+Object.entries(attrs).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')+'</svg>'
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
let home=demo,level=0,room=0,mode=0,tab=0,target='Cabinetry',design=defaults(),model,history=[],future=[],saved=false,timer,cacheKey,angle,pitch,frame,env
const plan=()=>home.floors[level],here=()=>plan().rooms[room],mobile=()=>innerWidth<=760
function toast(s){$('toast').textContent=s;$('toast').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,2600)}
function modal(s,h){$('title').textContent=s;html('modal',h);document.querySelector('dialog').showModal()}
const close=()=>document.querySelector('dialog').close()
html('close',icon(X));click('close',close)
for(let [id,i,s=''] of [['undo',Undo2],['redo',Redo2],['shot',Camera],['save',Download,'Save design'],['hide',X],['openStudio',SlidersHorizontal,'Design']])html(id,icon(i)+s)
const scene=new T.Scene(),camera=new T.PerspectiveCamera(63,1,.08,300),renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
const canvas=renderer.domElement
$('scene').append(canvas)
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
const sun=new T.DirectionalLight(0xffedcb,3),sky=new T.HemisphereLight(0xfff7ed,0xf9debb,1.3)
scene.add(sun,sun.target,sky)
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-35,right:35,top:35,bottom:-35,near:1,far:200});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.026;sun.shadow.bias=-.00012
const controls=new OrbitControls(camera,canvas);controls.enabled=false;controls.minDistance=3;controls.maxDistance=145;controls.maxPolarAngle=1.55
const composer=new EffectComposer(renderer),ao=new N8AOPass(scene,camera,1,1)
Object.assign(ao.configuration,{aoRadius:1.75,intensity:3.2,distanceFalloff:1,gammaCorrection:false,halfRes:true})
ao.setQualityMode('Medium');composer.addPass(ao);composer.addPass(new OutputPass());composer.addPass(new SMAAPass())
function draw(){if(!frame)frame=requestAnimationFrame(()=>{frame=null;if(mode!==2)composer.render()})}
controls.addEventListener('change',draw)
new HDRLoader().load('./assets/garden.hdr',t=>{t.mapping=T.EquirectangularReflectionMapping;env=t;scene.environment=t;light()})
function light(){
 let n=design.day,b=design.brightness/100
 scene.background=mode||!env?new T.Color(0xe6e3dc):env
 scene.backgroundBlurriness=.045;scene.backgroundIntensity=[1.45,.66,.045][n]
 scene.environmentIntensity=[.6,.24,.06][n]*b
 renderer.toneMappingExposure=1.05
 sun.position.copy(sun.target.position).add(new T.Vector3(...[[-10,19,-54],[18,16,-48],[20,45,40]][n]))
 sun.color.set([0xffeed4,0xffad65,0x96aaff][n]);sun.intensity=[4.3,4,.18][n]*b
 sky.intensity=([1.33,.75,.14][n]+(design.lamps?.59:0))*b
 sky.color.set([0xfffaf3,0xffddba,0xb4c7ff][n])
 if(model?.mats.Light)model.mats.Light.emissiveIntensity=design.lamps?2.4:0
 draw()}
function rebuild(){
 if(model){scene.remove(model.root);model.root.traverse(o=>o.geometry?.dispose());Object.values(model.mats).forEach(m=>m.dispose())}
 model=build(plan(),design,!mode,draw);scene.add(model.root);light()}
function resize(){
 let w=$('scene').clientWidth,h=$('scene').clientHeight
 const ratio=Math.min(devicePixelRatio,1.5,Math.sqrt(3100000/(w*h)))
 renderer.setPixelRatio(ratio);renderer.setSize(w,h);composer.setPixelRatio(ratio);composer.setSize(w,h)
 let pad=document.querySelector('aside').hidden?0:mobile()?h*.38:document.querySelector('aside').offsetWidth+20
 camera.setViewOffset(w,h,mobile()?0:pad/2,mobile()?pad/2:0,w,h)
 camera.updateProjectionMatrix();draw()}
addEventListener('resize',resize)
function face(){camera.rotation.order='YXZ';camera.rotation.set(pitch,angle,0);draw()}
function position(){
 let [,x,z,a,b]=here()
 controls.enabled=mode===1
 model.ceil.visible=!mode
 camera.fov=mobile()?80:63
 sun.target.position.set(x,1,z)
 if(mode===0){camera.position.set(x,5.1,z);angle=Math.atan2(x-a,z-b);pitch=-.125;face()}
 if(mode===1){
 let s=plan().slabs,l=Math.min(...s.map(r=>r[0])),r=Math.max(...s.map(r=>r[2])),t=Math.min(...s.map(r=>r[1])),u=Math.max(...s.map(r=>r[3])),span=Math.max(u-t,r-l)
 controls.target.set((l+r)/2,1,(t+u)/2);camera.position.copy(controls.target).add(new T.Vector3(.34,1,.55).multiplyScalar(span*(mobile()?1.55:1)));controls.update()
 }
 light();resize()}
function studio(on){document.querySelector('aside').hidden=!on;$('openStudio').hidden=on||mode===2;document.body.classList.toggle('free',!on);resize()}
click('hide',()=>studio(false));click('openStudio',()=>studio(true))
function segment(id,labels,index,fn){
 html(id,labels.map(([s,i],j)=>'<button title="'+s+'" class="'+(j===index?'active':'')+'">'+(i?icon(i,17):'')+s+'</button>').join(''))
 Array.from($(id).children).forEach((o,i)=>o.onclick=()=>fn(i))}
function change(m=mode,l=level,r=room){
 if(l!==level){level=l;rebuild()}
 room=r;mode=m;$('picker').hidden=true
 document.body.classList.toggle('flat',m===2)
 studio(m!==2&&!mobile())
 segment('modes',[['Walkthrough',Footprints],['Dollhouse',Box],['Floor plan',Map]],mode,i=>change(i))
 html('room',icon(MapPin)+esc(mode?'Rooms':here()[0])+'<span>Floor '+(level+1)+'</span>'+icon(ChevronDown,16))
 if(m===2)floorPlan()
 position();tools()}
function floorPlan(){
 let s=plan().slabs,l=Math.min(...s.map(r=>r[0])),r=Math.max(...s.map(r=>r[2])),t=Math.min(...s.map(r=>r[1])),u=Math.max(...s.map(r=>r[3]))
 html('plan','<svg viewBox="'+[l-3,t-6,r-l+6,u-t+13].join(' ')+'">'+s.map(([x,z,a,b])=>'<rect x="'+x+'" y="'+z+'" width="'+(a-x)+'" height="'+(b-z)+'" fill="#fffefa"/>').join('')+plan().rooms.map(([name,,,,,x,z,a,b])=>'<g><rect x="'+x+'" y="'+z+'" width="'+(a-x)+'" height="'+(b-z)+'" fill="'+(name===here()[0]?'#c7d6c9':'transparent')+'"/><text text-anchor="middle" font-weight="700" font-size="'+Math.min(1.18,(a-x)*1.65/name.length)+'" x="'+(x+a)/2+'" y="'+(z+b)/2+'">'+esc(name)+'</text></g>').join('')+plan().walls.map(([x,z,a,b])=>'<path d="M'+x+' '+z+'L'+a+' '+b+'" stroke="#425149" stroke-width=".32"/>').join('')+'</svg>')
 document.querySelectorAll('#plan g').forEach((o,i)=>o.onclick=()=>change(0,level,i))}
click('room',()=>{
 let p=$('picker');p.hidden=!p.hidden;p.innerHTML=home.floors.map((floor,i)=>'<div class="label">FLOOR '+(i+1)+'</div>'+floor.rooms.map(([s],j)=>'<button data-l="'+i+'" data-r="'+j+'">'+esc(s)+(i===level&&j===room?icon(Check):'')+'</button>').join('')).join('')
 p.querySelectorAll('button').forEach(o=>o.onclick=()=>change(mode===2&&+o.dataset.l!==level?2:0,+o.dataset.l,+o.dataset.r))})
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#picker,#room'))$('picker').hidden=true})
function move(f,r){camera.position.x+=-f*Math.sin(angle)+r*Math.cos(angle);camera.position.z+=-f*Math.cos(angle)-r*Math.sin(angle);draw()}
function zoom(sign){if(mode===1){camera.position.sub(controls.target).multiplyScalar(sign>0?.85:1.15).add(controls.target);controls.update()}else{camera.fov=T.MathUtils.clamp(camera.fov-sign*5,30,95);camera.updateProjectionMatrix()}draw()}
function tools(){
 html('tools','')
 for(let t of [...(!mode?[[ArrowLeft,'Step left',()=>move(0,-1)],[ArrowUp,'Forward',()=>move(1,0)],[ArrowDown,'Back',()=>move(-1,0)],[ArrowRight,'Step right',()=>move(0,1)],null]:[]),[Minus,'Zoom out',()=>zoom(-1)],[Plus,'Zoom in',()=>zoom(1)],null,[RotateCcw,'Reset view',position],[Maximize,'Full screen',()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()],[HelpCircle,'Controls',()=>modal('Explore your space','<p>Drag to look around. Use W A S D, arrow keys, or the on-screen arrows to move. Scroll to zoom. Movement passes through walls for quick exploration.</p><p>Click a finish to edit it throughout the model. Choose a room from the upper left to jump to another view or floor.</p><p>In Dollhouse, drag to orbit and right-drag to pan. Select a labeled room on the floor plan to enter it.</p>')]]){
 if(!t){$('tools').append(document.createElement('i'));continue}
 const el=document.createElement('button');el.title=t[1];el.innerHTML=icon(t[0],19);el.onclick=t[2];$('tools').append(el)}}
let drag,keys=new Set(),lastTime
canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,angle,pitch];canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{if(!drag||mode)return;angle=drag[2]+(e.clientX-drag[0])*.004;pitch=T.MathUtils.clamp(drag[3]+(e.clientY-drag[1])*.004,-1.51,1.51);face()}
canvas.onpointerup=e=>{
 if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<5){
 let ray=new T.Raycaster(),b=canvas.getBoundingClientRect();ray.setFromCamera({x:e.clientX/b.width*2-1,y:1-(e.clientY-b.top)/b.height*2},camera)
 let k=ray.intersectObject(model.root)[0]?.object.material.name
 if(options[k]){target=k;panel(0);studio(true)}else if(k==='Light'){panel(1);studio(true)}else toast('Select a surface, or choose a finish in Design studio')}
 drag=null}
canvas.onpointercancel=()=>drag=null
canvas.onwheel=e=>{if(!mode)zoom(-Math.sign(e.deltaY))}
function step(time){let dt=Math.min((time-lastTime)*.006,.2);lastTime=time
 if(!mode&&keys.size){let has=(a,b)=>+(keys.has(a)||keys.has(b));move(dt*(has('w','arrowup')-has('s','arrowdown')),dt*(has('d','arrowright')-has('a','arrowleft')));requestAnimationFrame(step)}}
onkeydown=e=>{if(document.querySelector('dialog').open||['INPUT','SELECT'].includes(e.target.tagName))return
 let k=e.key.toLowerCase()
 if((e.metaKey||e.ctrlKey)&&k==='z'){e.preventDefault();$(e.shiftKey?'redo':'undo').click();return}
 if(!mode&&['w','a','s','d','arrowup','arrowleft','arrowright','arrowdown'].includes(k)){e.preventDefault();if(!keys.size){lastTime=performance.now();requestAnimationFrame(step)}keys.add(k)}}
onkeyup=e=>keys.delete(e.key.toLowerCase());onblur=()=>keys.clear()
function persist(){
 $('undo').disabled=!history.length;$('redo').disabled=!future.length
 try{localStorage.setItem(cacheKey,JSON.stringify(design))}catch{}}
function set(k,v){
 if(design[k]===v)return
 history.push({...design});future=[];design[k]=v
 if(fixtureChoices[k])rebuild()
 else if(options[k]){if(model.mats[k])finish(model.mats[k],v,draw);draw()}
 else light()
 persist();panel(tab)}
for(let id of ['undo','redo'])click(id,()=>{let [a,b]=id==='undo'?[history,future]:[future,history];if(a.length){b.push(design);design=a.pop();rebuild();persist();panel(tab)}})
function dropdown(id,list,value){return '<div class="select"><select id="'+id+'">'+list.map((s,i)=>'<option '+(i===value?'selected':'')+'>'+s+'</option>').join('')+'</select>'+icon(ChevronDown,16)+'</div>'}
function panel(i){
 tab=i;segment('tabs',[['Finishes'],['Fixtures'],['Lighting']],tab,panel)
 if(!i){
 let list=Object.keys(options),value=design[target],current=value.split('|')
 html('inside','<label class="label" for="surface">Surface</label>'+dropdown('surface',list,list.indexOf(target))+'<div class="line label">Material <span>'+current[0]+'</span></div><div class="grid">'+options[target].map(v=>{let [s,c,t]=v.split('|');return '<button class="swatch '+(value===v?'picked':'')+'"><span class="sample" style="background-color:'+c+';'+(t?'background-image:url(assets/'+textures[t]+'.jpg)':'')+'"></span>'+s+'</button>'}).join('')+'</div><label class="color"><input id="custom" type="color" value="'+current[1]+'">Custom color'+icon(Pipette,16)+'</label><div class="split"><button id="inspire" class="outline">'+icon(ImagePlus)+'Match from an image</button></div>')
 $('surface').onchange=e=>{target=e.target.value;panel(0)}
 document.querySelectorAll('.swatch').forEach((o,j)=>o.onclick=()=>set(target,options[target][j]))
 $('custom').onchange=e=>custom(e.target.value)
 click('inspire',()=>$('photo').click())
 }else if(i===1){
 html('inside',Object.entries(fixtureChoices).map(([s,v])=>'<label class="label" for="'+s+'">'+s+'</label>'+dropdown(s,v,design[s])).join('')+'<div class="split"><button class="outline" id="metal">Change hardware finish '+icon(ChevronRight)+'</button></div>')
 for(let k in fixtureChoices)$(k).onchange=e=>set(k,e.target.selectedIndex)
 click('metal',()=>{target='Hardware';panel(0)})
 }else{
 html('inside','<div class="label">Time of day</div>'+dropdown('time',['Daylight','Golden hour','Evening'],design.day)+'<div class="label">Brightness · <span id="percent">'+design.brightness+'</span>%</div><input type="range" id="bright" min="35" max="185" value="'+design.brightness+'"><div class="split"><button id="lamps" class="outline">'+icon(Sun)+' Interior lights '+(design.lamps?'on':'off')+'</button></div>')
 $('time').onchange=e=>set('day',e.target.selectedIndex)
 $('bright').oninput=e=>{$('percent').textContent=e.target.value}
 $('bright').onchange=e=>set('brightness',+e.target.value)
 click('lamps',()=>set('lamps',!design.lamps))}}
function custom(c){set(target,'Custom|'+c+'|'+(design[target].split('|')[2]||''))}
$('photo').onchange=async e=>{
 let f=e.target.files[0];if(!f)return;e.target.value=''
 try{let im=await createImageBitmap(f);modal('Match '+target.toLowerCase(),'<p>Click a color in your photo to apply it to this finish.</p><canvas id="sample"></canvas>')
 let c=$('sample');let s=Math.min(800/im.width,800/im.height);c.width=im.width*s;c.height=im.height*s;c.style.maxHeight='55vh';c.style.width='auto';c.style.maxWidth='100%';let ctx=c.getContext('2d');ctx.drawImage(im,0,0,c.width,c.height);im.close()
 c.onclick=e=>{let rgb=ctx.getImageData(e.offsetX*c.width/c.clientWidth,e.offsetY*c.height/c.clientHeight,1,1).data;custom('#'+Array.from(rgb.slice(0,3)).map(n=>n.toString(16).padStart(2,'0')).join(''));close()}
 }catch{toast('Choose a readable image file')}}
function download(name,url){let a=document.createElement('a');a.href=url;a.download=name;a.click()}
click('shot',()=>{if(mode===2)return toast('Choose Walkthrough or Dollhouse for a snapshot');composer.render();download(here()[0]+'.png',canvas.toDataURL())})
click('save',()=>{let url=URL.createObjectURL(new Blob([JSON.stringify({...home,design})],{type:'application/json'}));download(home.name+'.forma',url);setTimeout(()=>URL.revokeObjectURL(url),5000);toast('Design exported to your device')})
click('project',()=>{modal('Projects','<button class="row" id="load">Open local .forma file '+icon(Upload)+'</button><button class="row" id="demo">Sample studio '+icon(Box)+'</button><p>Plans and inspiration photos stay on this device. Finish changes are saved in this browser. Save design downloads a copy with the layout and finishes.</p>');click('load',()=>$('file').click());click('demo',()=>{close();init(demo)})})
function init(data){
 if(!data.floors?.length||typeof data.name!=='string'||!data.floors.every(f=>f.rooms?.length&&f.slabs?.length&&f.walls&&f.items&&f.ceilings))throw Error()
 home=data;cacheKey='forma-v1-'+home.name;level=room=0;history=[];future=[];design=defaults()
 let styles=data.design||JSON.parse(localStorage.getItem(cacheKey)||'{}')
 for(let k in design){
 let v=styles[k]
 if(typeof v!==typeof design[k])continue
 if(options[k]&&!options[k].includes(v)&&!/^Custom\|#[\da-f]{6}\|[a-z]*$/i.test(v))continue
 design[k]=v}
 html('project',esc(home.name)+icon(ChevronDown,15));rebuild();change(0);panel(0);persist()}
$('file').onchange=async e=>{let f=e.target.files[0];if(!f)return;e.target.value='';let before=home
 try{init(JSON.parse(await f.text()));close()}catch{init(before);toast('Unable to open this .forma file');close()}}
async function start(){
 if(location.hostname==='127.0.0.1'||location.hostname==='localhost'){
 try{return init(await (await fetch('./model.json')).json())}catch(e){console.warn(e)}}
 init(demo)
 html('project',icon(Upload,16)+'Open plan'+icon(ChevronDown,14))}
start()
