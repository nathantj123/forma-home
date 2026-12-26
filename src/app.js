import {offlineFile} from './offline'
import {readProject} from './portable'
import {projectKey,saveProject,savedProject,listProjects,recentProject} from './projects'
import {roomAt,stairAt,review as reviewRooms,controlsFor,primarySurface} from './review'
import {ScanEye} from 'lucide'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {obstacles,clearFloor,kitchenParts} from './walk.js'
let barriers=[]
import {walkingHeight} from './stairs'
import {asset} from './assets.js'
import {bounds,mapSVG} from './plan'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js'
import {SMAAPass} from 'three/addons/postprocessing/SMAAPass.js'
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js'
import {N8AOPass} from 'n8ao'
import {Undo2,Redo2,Camera,Download,Footprints,Box,Map,ChevronDown,X,SlidersHorizontal,Plus,Minus,RotateCcw,Maximize,HelpCircle,Upload,ListChecks,Paintbrush,MapPin,Check,ChevronRight,ImagePlus,ArrowUp,ArrowDown,ArrowLeft,ArrowRight,Sun} from 'lucide'
import {detailNames,defaultAngle,restoreSurfaces,defaultRelief,textures,options,fixtureChoices,defaults,build,finish} from './build'
import {families,styleNames,parseFinish,composeFinish,suggestedStyles,surfaceColors,colorGroups,suggestedColors,relatedFixture} from './finishes'
import demo from './demo'
const $=id=>document.getElementById(id),html=(id,h)=>$(id).innerHTML=h,click=(id,f)=>$(id).onclick=f
const icon=(data,size=18)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+data.map(([tag,attrs])=>'<'+tag+' '+Object.entries(attrs).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')+'</svg>'
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
let reports=[],moreFixtures=false
let selectedFace=null,models=[],home=demo,level=0,room=0,mode=0,tab=0,target='Cabinetry',design=defaults(),model,history=[],future=[],saved=false,timer,cacheKey,angle,pitch,frame,env
const plan=()=>home.floors[level],here=()=>plan().rooms[room],mobile=()=>matchMedia('(max-width:760px) and (orientation:portrait), (max-width:760px) and (min-height:511px)').matches
function toast(s){$('toast').textContent=s;$('toast').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,2600)}
function modal(s,h){keys.clear();$('title').textContent=s;html('modal',h);const d=document.querySelector('dialog');d.showModal();d.scrollTop=0}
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
// The path tracer uses the silver backing. The live view needs a planar
// reflection, otherwise each bathroom mirror shows the outdoor environment.
function installMirrors(m){
 m.mirrors=m.mirrorPlanes.map(matrix=>{
 const geometry=design.Mirror?new T.PlaneGeometry(2.38,3.01):new T.CircleGeometry(1.195,48)
 const mirror=new Reflector(geometry,{textureWidth:640,textureHeight:640,multisample:0})
 mirror.applyMatrix4(matrix)
 const update=mirror.onBeforeRender
 mirror.onBeforeRender=function(renderer,scene,viewer){
 if(viewer===camera&&!scene.overrideMaterial)update.call(this,renderer,scene,viewer)
 }
 mirror.raycast=()=>{}
 mirror.visible=false
 m.root.add(mirror)
 return mirror
 })
}
function renderScene(){
 const visible=mode===0?model.mirrors.filter(o=>o.position.distanceTo(camera.position)<16):[]
 for(const o of visible)o.visible=true
 try{composer.render()}finally{for(const o of visible)o.visible=false}
}
function draw(){if(!document.body.classList.contains("rendering")&&!frame)frame=requestAnimationFrame(()=>{frame=null;if(mode!==2&&model)renderScene()})}
controls.addEventListener('change',draw)
new HDRLoader().load(asset('garden.hdr'),t=>{t.mapping=T.EquirectangularReflectionMapping;env=t;scene.environment=t;light()})
function light(brightness=design.brightness){
 let n=design.day,b=brightness/100
 scene.background=mode||!env?new T.Color(mode===1?0xabb9b6:0xe6e3dc):env
 scene.backgroundBlurriness=.045;scene.backgroundIntensity=[1.45,.66,.045][n]
 scene.environmentIntensity=[.6,.24,.06][n]*b
 renderer.toneMappingExposure=1.05
 sun.position.copy(sun.target.position).add(new T.Vector3(...[[-10,19,-54],[18,16,-48],[20,45,40]][n]))
 sun.color.set([0xffeed4,0xffad65,0x96aaff][n]);sun.intensity=[4.3,4,.18][n]*b
 sky.intensity=([1.33,.75,.14][n]+(design.lamps?.59:0))*b
 sky.color.set([0xfffaf3,0xffddba,0xb4c7ff][n])
 for(const m of models)if(m.mats.Light)m.mats.Light.emissiveIntensity=design.lamps?2.4:0
 draw()}
let rise=11.33,overview=false,extent
function floors(){
 model=models[level]
 rise=home.floors[0].rise||11.33
 extent=bounds(plan())
 const [,top,,bottom]=extent
 models.forEach((m,i)=>{
 m.root.visible=!mode||overview||i===level
 m.ceil.visible=!mode
 m.stairBelow.visible=mode===1
 m.root.position.set(0,(i-level)*rise,0)
 if(overview&&i){
 const [x,z,a,b]=bounds(home.floors[i])
 m.root.position.set(extent[2]+8-x,0,(top+bottom-z-b)/2)
 extent[2]=a+m.root.position.x
 extent[1]=Math.min(extent[1],z+m.root.position.z)
 extent[3]=Math.max(extent[3],b+m.root.position.z)
 }
 })
}
function layout(floor,index){
 return {...floor,items:floor.items.map((item,i)=>{
 const replacement=design.wetAreas?.[index+'-'+i]
 if(!replacement||!['tub','bathtub','shower'].includes(item[0]))return item
 return [replacement,...item.slice(1)]
 })}
}
function rebuild(){
 const plans=home.floors.map(layout)
 barriers=plans.map(obstacles)
 reports=plans.map(reviewRooms)
 for(let m of models){scene.remove(m.root);m.mirrors.forEach(o=>o.dispose());m.root.traverse(o=>o.geometry?.dispose());Object.values(m.mats).forEach(v=>{if(v.map?.userData.privateCopy)v.map.dispose();v.dispose()})}
 models=plans.map((p,i)=>build(p,design,!mode,draw,i))
 for(let m of models){installMirrors(m);scene.add(m.root)}
 floors();light();if(mode===2)floorPlan()}
function resize(){
 let w=$('scene').clientWidth,h=$('scene').clientHeight
 const ratio=Math.min(devicePixelRatio,1.5,Math.sqrt(3100000/(w*h)))
 renderer.setPixelRatio(ratio);renderer.setSize(w,h);composer.setPixelRatio(ratio);composer.setSize(w,h)
 const aside=document.querySelector('aside')
 let pad=aside.hidden?0:mobile()?aside.offsetHeight+8:w-aside.offsetLeft
 camera.setViewOffset(w,h,mobile()?0:pad/2,mobile()?pad/2:0,w,h)
 camera.updateProjectionMatrix();draw()
 revealStyle()
}
addEventListener('resize',resize)
function face(){camera.rotation.order='YXZ';camera.rotation.set(pitch,angle,0);draw()}
function position(view){
 let [x,z,a,b]=Array.isArray(view)?view:home.views?.[level]?.[room]||here().slice(1,5)
 controls.enabled=mode===1
 model.ceil.visible=!mode
 camera.near=mode===1?1.2:.08
 camera.fov=mobile()?80:63
 sun.target.position.set(x,1,z)
 if(mode===0){camera.position.set(x,5.1,z);angle=Math.atan2(x-a,z-b);pitch=/bath|laundry|powder/i.test(here()[0])?-.245:-.125;face()}
 if(mode===1){
 const [l,t,r,u]=extent
 camera.fov=32
 const aspect=$('scene').clientWidth/$('scene').clientHeight
 const span=Math.max((r-l+(u-t)*.14)/aspect,u-t+(r-l)*.14)
 const distance=span*.59/Math.tan(camera.fov*Math.PI/360)+7
 camera.far=Math.max(300,distance*4)
 sun.target.position.set((l+r)/2,1,(t+u)/2)
 controls.target.set((l+r)/2,1,(t+u)/2)
 controls.maxDistance=Math.max(145,distance*2)
 camera.position.copy(controls.target).add(new T.Vector3(.035,1,.27).normalize().multiplyScalar(distance))
 controls.update()
 }
 light();resize()}
let studioVisible=!mobile()
function studio(on){
 if(mode===0)studioVisible=on
 document.querySelector('aside').hidden=!on
 $('openStudio').hidden=on||mode===2
 document.body.classList.toggle('free',!on)
 resize()
}
click('hide',()=>studio(false));click('openStudio',()=>studio(true))
function segment(id,labels,index,fn){
 html(id,labels.map(([s,i],j)=>'<button aria-pressed="'+(j===index)+'" title="'+s+'" class="'+(j===index?'active':'')+'">'+(i?icon(i,17):'')+s+'</button>').join(''))
 Array.from($(id).children).forEach((o,i)=>o.onclick=()=>{fn(i);$(id)?.children[i]?.focus({preventScroll:true})})}
function roomChanged(){
 selectedFace=null
 const items=reports[level].rooms[room].items
 target=items.map(({kind})=>primarySurface[kind]).find(Boolean)||'Walls'
 if(!model.mats[target])target=Object.keys(options).find(k=>model.mats[k])||'Flooring'
 panel(tab)
 $('inside').scrollTop=0
}
function reviewHome(){
 $('picker').hidden=true
 modal('Room review','<p>'+esc(home.name)+' · Select a room to inspect it. Items are grouped by their center points. Check fit and clearances against your drawings.</p>'+reports.map(({rooms,notes},i)=>
 '<div class="sectionTitle">Floor '+(i+1)+'</div>'+notes.map(n=>'<p class="note">'+esc(n)+'</p>').join('')+
 rooms.map(({name,summary,notes},j)=>'<button class="row report" data-floor="'+i+'" data-room="'+j+'"><span><strong>'+esc(name)+'</strong><small>'+esc(summary||'No listed furnishings')+'</small>'+notes.map(n=>'<small class="note">'+esc(n)+'</small>').join('')+'</span>'+icon(ChevronRight,16)+'</button>').join('')).join(''))
 for(const b of document.querySelectorAll('.report'))b.onclick=()=>{close();change(0,+b.dataset.floor,+b.dataset.room)}
}
function change(m=mode,l=level,r=room,all=false){
 overview=m===1&&all&&home.floors.length>1
 if(overview){l=0;r=0}
 keys.clear()
 const changed=l!==level||room!==r
 level=l
 room=r;mode=m;floors();$('picker').hidden=true
 $('reference')?.remove();document.body.classList.toggle('flat',m===2)
 studio(m===0&&studioVisible)
 if(changed)roomChanged();else if(tab===1)panel(1)
 $('shot').disabled=m===2
 const switcher=$('levels')
 switcher.hidden=!m||home.floors.length<2
 const levels=home.floors.map((_,i)=>['Floor '+(i+1)])
 if(m===1)levels.push(['All floors'])
 segment('levels',levels,overview?home.floors.length:level,i=>change(mode,i,0,i===home.floors.length))
 segment('modes',[['Walkthrough',Footprints],['Dollhouse',Box],['Floor plan',Map]],mode,i=>change(i))
 html('room',icon(MapPin)+esc(mode?'Rooms':here()[0])+(overview?'':'<span>Floor '+(level+1)+'</span>')+icon(ChevronDown,16))
 if(m===2)floorPlan()
 position();tools()}
function floorPlan(){
 $('reference')?.remove()
 const drawing=home.drawings?.[level]
 if(drawing&&/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(drawing)){
 const button=document.createElement('button')
 button.id='reference';button.className='card';button.innerHTML=icon(Map)+'Original drawing'
 button.onclick=()=>{
 modal('Original drawing · Floor '+(level+1),'<div id="paper"><img alt="Dimensioned floor plan"></div>')
 const img=$('paper').firstChild;img.src=drawing
 img.onclick=e=>{
 const x=e.offsetX/img.clientWidth,y=e.offsetY/img.clientHeight
 img.classList.toggle('large')
 $('paper').scrollTo(img.clientWidth*x-$('paper').clientWidth/2,img.clientHeight*y-$('paper').clientHeight/2)}
 }
 document.querySelector('main').append(button)
 }
 html('plan',mapSVG(layout(plan(),level),room,esc))
 for(const el of $('plan').querySelectorAll('[data-room]')){
 el.onclick=()=>change(0,level,Number(el.dataset.room))
 el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();el.onclick()}}
 }
}
click('room',()=>{
 let p=$('picker');p.hidden=!p.hidden;p.innerHTML=home.floors.map((floor,i)=>'<div class="label">FLOOR '+(i+1)+'</div>'+floor.rooms.map(([s],j)=>'<button data-l="'+i+'" data-r="'+j+'">'+esc(s)+(i===level&&j===room?icon(Check):'')+'</button>').join('')).join('')
 p.querySelectorAll('button').forEach(o=>o.onclick=()=>change(mode===2&&+o.dataset.l!==level?2:0,+o.dataset.l,+o.dataset.r))
 if(home.angles?.length){
 let group=document.createElement('div')
 group.innerHTML='<div class="label">SAVED VIEWS</div>'
 for(let v of home.angles){
 const floor=v.level??0
 if(!home.floors[floor]?.rooms[v.room])continue
 let button=document.createElement('button');button.textContent=v.label;button.onclick=()=>{change(0,floor,v.room);position(v.view)};group.append(button)}
 p.prepend(group)}
 p.insertAdjacentHTML('afterbegin','<button class="reviewLink" id="reviewAll">'+icon(ListChecks,17)+'Review all rooms'+icon(ChevronRight,15)+'</button>');click('reviewAll',reviewHome)
 p.scrollTop=0})

document.addEventListener('pointerdown',e=>{if(!e.target.closest('#picker,#room'))$('picker').hidden=true})
function clearAt(x,z){
 const shape=home.floors[0].stair
 if(shape&&home.floors.length>1){
 const y=walkingHeight(shape,rise,x,z,camera.position.y-5.1+level*rise)
 if(y!==null){
 const nearRail=z<shape.z+.22||x<shape.x+shape.run&&z>shape.z+shape.width-.22
 const nearReturn=x>shape.end-.22||z>shape.z+shape.width&&x<(shape.returnX??shape.x+shape.run)+.22
 return !nearRail&&!nearReturn&&Math.abs(y-level*rise-(camera.position.y-5.1))<.5
 }
 if(Math.abs(camera.position.y-5.1)>.5)return false
 }
 if(!shape&&stairAt(home.floors,level,x,z))return true
 return clearFloor(plan(),barriers[level],x,z)
}
function shapeForWalk(){
 const {x,y,z}=camera.position,shape=home.floors[0].stair
 if(!shape||level!==0||walkingHeight(shape,rise,x,z,y-5.1)===null)return
 return roomAt(plan(),shape.x+.05,shape.z+shape.width/2)
}
function move(f,r){
 const oldLevel=level,oldRoom=room
 const pos=camera.position,steps=Math.ceil(Math.hypot(f,r)*6)
 for(let i=0;i<steps;i++){
 let x=pos.x+(-f*Math.sin(angle)+r*Math.cos(angle))/steps,z=pos.z+(-f*Math.cos(angle)-r*Math.sin(angle))/steps
 if(clearAt(x,pos.z))pos.x=x
 if(clearAt(pos.x,z))pos.z=z
 const shape=home.floors[0].stair
 let y=shape?walkingHeight(shape,rise,pos.x,pos.z,pos.y-5.1+level*rise):null
 const flight=shape?null:stairAt(home.floors,level,pos.x,pos.z)
 if(flight)y=(flight.base+flight.progress)*rise
 if(y!==null&&home.floors.length>1){
 const next=(flight?.base||0)+(y/rise-(flight?.base||0)>.54?1:0)
 if(next!==level){level=next;floors();room=0}
 pos.y=5.1+y-level*rise
 }else pos.y=5.1
 }
 const onFlight=shapeForWalk()
 const j=onFlight ?? roomAt(plan(),pos.x,pos.z)
 if(j>=0)room=j
 if(oldRoom!==room||oldLevel!==level){
 roomChanged()
 html('room',icon(MapPin)+esc(here()[0])+'<span>Floor '+(level+1)+'</span>'+icon(ChevronDown,16))
 }
 draw()}
function zoom(sign){if(mode===1){camera.position.sub(controls.target).multiplyScalar(sign>0?.85:1.15).add(controls.target);controls.update()}else{camera.fov=T.MathUtils.clamp(camera.fov-sign*5,30,95);camera.updateProjectionMatrix()}draw()}
function tools(){
 html('tools','');$('tools').hidden=mode===2;if(mode===2)return
 for(let t of [...(!mode?[[ArrowLeft,'Step left',()=>move(0,-1)],[ArrowUp,'Forward',()=>move(1,0)],[ArrowDown,'Back',()=>move(-1,0)],[ArrowRight,'Step right',()=>move(0,1)],null]:[]),[Minus,'Zoom out',()=>zoom(-1)],[Plus,'Zoom in',()=>zoom(1)],null,[RotateCcw,'Reset view',position],[Maximize,'Full screen',()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()],[HelpCircle,'Controls',()=>modal('Explore your space','<p>Drag to look around. Use W A S D, arrow keys, or the on-screen arrows to move. Scroll to zoom. Follow open doorways and walk up or down the stairs between floors.</p><p>Click a surface, choose a style, then pick a color. Matching surfaces update throughout the home. Click a wall for one face, or select Walls to paint all unaccented walls. Choose a room from the upper left to jump to another view or floor.</p><p>In Dollhouse, use All floors to compare stories at the same scale. Select a floor to inspect it, drag to orbit and right-drag to pan. Select a labeled room on the floor plan to enter it.</p>')]]){
 if(!t){$('tools').append(document.createElement('i'));continue}
 const el=document.createElement('button');el.title=t[1];el.innerHTML=icon(t[0],19);el.onclick=t[2];$('tools').append(el)}}
const fixtureHit={'#edeff1':'Mirror'}
const ray=new T.Raycaster()
function pick(e){
 // Room jumps can be followed by a tap before the next animation frame.
 camera.updateMatrixWorld()
 scene.updateMatrixWorld()
 const b=canvas.getBoundingClientRect()
 ray.setFromCamera({x:(e.clientX-b.left)/b.width*2-1,y:1-(e.clientY-b.top)/b.height*2},camera)
 return ray.intersectObjects(models.filter(m=>m.root.visible).map(m=>m.root)).find(h=>h.object.parent.visible&&h.object.material.name!=='Shower glass')
}
let drag,keys=new Set(),lastTime,hoverTimer
function hideHint(){clearTimeout(hoverTimer);$('hover').hidden=true}
canvas.onpointerleave=hideHint
canvas.addEventListener('pointermove',e=>{
 hideHint()
 if(drag||e.pointerType!=='mouse')return
 hoverTimer=setTimeout(()=>{
  const key=pick(e)?.object.material.name
  const name=overview&&key?'Floor':key?.startsWith('accent:')||key==='Walls'?'Wall':key==='Light'?'Lighting':fixtureHit[key]|| (options[key]?key:null)
  if(!name)return
  const hint=$('hover'),box=canvas.getBoundingClientRect()
  hint.textContent=overview?'Open floor':'Edit '+name.toLowerCase()
  hint.hidden=false
  hint.style.left=Math.min(e.clientX+14,box.width-hint.offsetWidth-8)+'px'
  hint.style.top=Math.max(6,e.clientY-box.top-42)+'px'
 },140)
})
canvas.onpointerdown=e=>{hideHint();drag=[e.clientX,e.clientY,angle,pitch];canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{if(!drag||mode)return;angle=drag[2]+(e.clientX-drag[0])*.004;pitch=T.MathUtils.clamp(drag[3]+(e.clientY-drag[1])*.004,-1.51,1.51);face()}
canvas.onpointerup=e=>{
 if(e.button===0&&drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<5){
 const hit=pick(e)
 if(overview&&hit){
 const index=models.findIndex(m=>m.root.getObjectById(hit.object.id))
 if(index>=0)change(1,index,0)
 drag=null
 return
 }
 let k=hit?.object.material.name
 if(k==='Walls'||k?.startsWith('accent:')){
  if(hit.object.parent!==model.root&&hit.object.parent!==model.ceil){
   drag=null
   return toast('Open that floor to edit its walls')
  }
 }
 if(k?.startsWith('accent:')){selectedFace=k.slice(7);k='Accent wall'}
 if(k==='Walls'){
 const {x,z}=hit.point
 let nearest=.02
 selectedFace=null
 plan().walls.forEach(([l,t,r,u,gaps,h,tag,thickness=.375,base=0],j)=>{
 if(tag||hit.point.y<base||hit.point.y>(h||plan().height))return
 let dx=r-l,dz=u-t,length=Math.hypot(dx,dz)
 if(!length)return
 let offset=((x-l)*dx+(z-t)*dz)/length,dist=((z-t)*dx-(x-l)*dz)/length
 const distanceToFace=Math.abs(Math.abs(dist)-thickness/2)
 if(offset>=0&&offset<=length&&distanceToFace<nearest){nearest=distanceToFace;selectedFace=level+'-'+j+'-'+(dist>0?1:0)}
 })
 if(selectedFace)k='Accent wall'
 }
 if(options[k]){studio(true);chooseSurface(k)}
 else if(k==='Light'){panel(2);studio(true)}
 else if(fixtureHit[k]&&hasFixture(fixtureHit[k])){studio(true);showFixture(fixtureHit[k])}
 else toast('Select a surface, or choose a finish in Design studio')}
 drag=null}
canvas.onpointercancel=()=>drag=null
canvas.onwheel=e=>{if(!mode)zoom(-Math.sign(e.deltaY))}
function step(time){let dt=Math.min((time-lastTime)*.006,.2);lastTime=time
 if(!mode&&keys.size){let has=(a,b)=>+(keys.has(a)||keys.has(b));move(dt*(has('w','arrowup')-has('s','arrowdown')),dt*(has('d','arrowright')-has('a','arrowleft')));requestAnimationFrame(step)}}
onkeydown=e=>{if(document.querySelector('dialog').open||['INPUT','SELECT'].includes(e.target.tagName))return
 let k=e.key.toLowerCase()
 if((e.metaKey||e.ctrlKey)&&k==='z'){e.preventDefault();$(e.shiftKey?'redo':'undo').click();return}
 if(e.key==='Escape'){$('picker').hidden=true;return}
 if(e.ctrlKey||e.metaKey||e.altKey||e.target.tagName==='SUMMARY')return
 if(!mode&&['w','a','s','d','arrowup','arrowleft','arrowright','arrowdown'].includes(k)){e.preventDefault();if(!keys.size){lastTime=performance.now();requestAnimationFrame(step)}keys.add(k)}}
onkeyup=e=>keys.delete(e.key.toLowerCase());onblur=()=>keys.clear()
let saveRevision=0
async function persist(send=true){
 if(send)cloud?.edited()
 $('undo').disabled=!history.length;$('redo').disabled=!future.length
 const revision=++saveRevision
 try{
  await saveProject(structuredClone(snapshot()),!location.hash.startsWith('#v1.')||home!==demo)
  if(revision===saveRevision)saved=true
 }catch{
  if(revision!==saveRevision)return
  saved=false
  toast('Browser storage unavailable. Download a backup.')
 }
}
function set(k,v){
 if(k==='Accent wall'){
  if(!selectedFace)return
  const accents={...design.accents},settings={...design.settings}
  if(v){
   if(inherited()&&settings.Walls)settings[settingKey()]={...settings.Walls}
   accents[selectedFace]=v
  }else{
   delete accents[selectedFace]
   delete settings[settingKey()]
  }
  return edit({accents,settings})
 }
 if(design[k]!==v)edit({[k]:v})
}
function edit(patch){
 history.push(design)
 future=[]
 design={...design,...patch}
 const [k]=Object.keys(patch)
 if(fixtureChoices[k]||k==='wetAreas'||k==='accents'||k==='settings')rebuild()
 else if(options[k]){
  for(let m of models)if(m.mats[k])finish(m.mats[k],design[k],draw,design.settings?.[k])
  draw()
 }else light()
 persist()
 panel(tab)
}
for(let id of ['undo','redo'])click(id,()=>{let [a,b]=id==='undo'?[history,future]:[future,history];if(a.length){b.push(design);design=a.pop();rebuild();persist();panel(tab)}})
function dropdown(id,list,value){return '<div class="select"><select id="'+id+'">'+list.map((s,i)=>'<option '+(i===value?'selected':'')+'>'+s+'</option>').join('')+'</select>'+icon(ChevronDown,16)+'</div>'}

const dayNames=['Daylight','Golden hour','Evening']
const inHome=k=>models.some(m=>m.mats[k])
const surfaces=()=>Object.keys(options).filter(k=>inHome(k)).sort()
function hasFixture(k){
 return home.floors.some(f=>f.items.some(([kind])=>controlsFor[kind]?.includes(k)))
}
const wall=()=>target==='Accent wall'
const settingKey=()=>wall()?'accent:'+selectedFace:target
const materialValue=()=>wall()?design.accents?.[selectedFace]||design.Walls:design[target]
const inherited=()=>wall()&&!design.accents?.[selectedFace]
const adjustments=()=>design.settings?.[inherited()?'Walls':settingKey()]||{}
function updateFinish(change){
 const value=composeFinish(target,{...parseFinish(materialValue()),...change})
 if(value!==materialValue())set(target,value)
}
function custom(color){updateFinish({color:color.toLowerCase()})}
function adjust(patch){
 const settings={...design.settings}
 if(patch)settings[settingKey()]={...adjustments(),...patch}
 else delete settings[settingKey()]
 if(inherited())edit({settings,accents:{...design.accents,[selectedFace]:design.Walls}})
 else set('settings',settings)
}
function sample(style,color,surface=target){
 const image=style?'background-image:url('+asset(textures[style]+'.jpg')+')':''
 const horizontal=surface==='Island'&&style==='wood'&&(design.settings?.Island?.angle??90)===90
 return '<span class="sample" style="background-color:'+color+';'+image+(horizontal?';background-size:0 0':'')+'">'+(horizontal?'<i style="background-color:'+color+';'+image+'"></i>':'')+'</span>'
}
function styleLabel(surface,style){
 if(style==='plaster'&&['Stool fabric','Rugs','Accent pillows','Upholstery'].includes(surface))return 'Fine texture'
 return styleNames[style]
}
function styleGrid(list,current){
 return '<div class="styleGrid">'+list.map(k=>
  '<button class="styleChoice" data-style="'+k+'" aria-pressed="'+(k===current.style)+'">'+sample(k,current.color)+styleLabel(target,k)+'</button>').join('')+'</div>'
}
function swatches(entries,color){
 return '<div class="colors">'+entries.map(([name,hex])=>{
  const label=name+' · '+hex.toUpperCase()
  return '<button data-color="'+hex+'" aria-label="'+label+'" title="'+label+'" aria-pressed="'+(hex===color)+'" style="--tint:'+hex+'">'+(hex===color?icon(Check,14):'')+'</button>'
 }).join('')+'</div>'
}
function bindChoices(container){
 container.querySelectorAll('[data-style],[data-color]').forEach(button=>{
  button.onclick=()=>{
   if(container===$('modal'))close()
   updateFinish({...button.dataset})
   if(button.hasAttribute('data-style')&&mobile())$('inside').scrollTop=0
  }
 })
}
function browseStyles(){
 const current=parseFinish(materialValue())
 modal('Styles for '+target.toLowerCase(),Object.entries(families).map(([group,styles])=>
  '<h3>'+group+'</h3>'+styleGrid(Object.keys(styles),current)).join(''))
 bindChoices($('modal'))
}
function browseColors(){
 const {color,style}=parseFinish(materialValue())
 const local=surfaceColors(target)
 const groups={[target]:local}
 for(const [name,entries] of Object.entries(colorGroups)){
  groups[name]=entries.filter(([,value])=>!local.some(([,hex])=>hex===value))
 }
 modal('Colors for '+styleLabel(target,style).toLowerCase(),Object.entries(groups).map(([group,list])=>
  '<h3>'+group+'</h3>'+swatches(list,color)).join(''))
 bindChoices($('modal'))
}
function fixtureSelect(k){
 return '<label class="fixture"><span>'+k+'</span>'+dropdown(k,fixtureChoices[k],design[k])+'</label>'
}
function showFixture(key){
 panel(1)
 if($(key)?.closest('details'))$(key).closest('details').open=true
 $(key)?.scrollIntoView({block:'center'})
 $(key)?.focus({preventScroll:true})
}
function bindFixtures(){
 for(const k in fixtureChoices){
  const input=$(k)
  if(input)input.onchange=()=>{
   const surface=target
   set(k,input.selectedIndex)
   // Some shapes remove their paintable part, such as handleless drawers.
   if(tab===0&&!inHome(surface))showFixture(k)
  }
 }
}
function chooseSurface(k){
 target=k
 panel(0)
 $('inside').scrollTop=0
}
function stepTitle(n,title,id,action){
 return '<div class="stepTitle line"><h3><span>'+n+'</span>'+title+'</h3><button class="browse" id="'+id+'">'+action+icon(ChevronRight,15)+'</button></div>'
}
const decorative=new Set(Object.values(detailNames))
function surfaceMenu(list){
 const groups=[['Finishes',list.filter(k=>!decorative.has(k))],['Details',list.filter(k=>decorative.has(k))]]
 const option=k=>'<option value="'+esc(k)+'" '+(k===target?'selected':'')+'>'+esc(k==='Island'?'Island base':k)+'</option>'
 return '<div class="select"><select id="surface">'+groups.filter(([,keys])=>keys.length).map(([name,keys])=>'<optgroup label="'+name+'">'+keys.map(option).join('')+'</optgroup>').join('')+'</select>'+icon(ChevronDown,17)+'</div>'
}
function viewBase(){
 const item=plan().items.find(([k])=>k==='kitchen')
 if(!item)return
 if(mode)change(0)
 const [,x,z,r=0,s=1]=item
 const [cx,cz,width,depth]=kitchenParts(plan()).island
 const a=r*Math.PI/2
 const world=(u,v)=>[x+s*(u*Math.cos(a)+v*Math.sin(a)),z+s*(v*Math.cos(a)-u*Math.sin(a))]
 const faceX=cx-width*1.55/5.07
 const aim=world(faceX,cz+depth*.15)
 for(const gap of [5,4,3.2,6]){
  const eye=world(faceX-gap,cz+depth*.15)
  if(!clearAt(...eye))continue
  position([...eye,...aim])
  pitch=Math.atan2(1.55*s-5.1,gap*s)
  face()
  return
 }
 toast('No clear view from the seating side')
}
const kitchenPartsUI=['Island','Island top','Cabinetry']
function finishesPanel(){
 const list=surfaces()
 if(!list.length){html('inside','<p>This home has no editable surfaces.</p>');return}
 if(selectedFace)list.splice(list.indexOf('Walls')+1,0,'Accent wall')
 if(!list.includes(target))target=list.includes('Cabinetry')?'Cabinetry':list[0]
 const current=parseFinish(materialValue()),{color,style}=current
 const {name,list:palette}=suggestedColors(target,color)
 const fixture=relatedFixture[target]
 const metal=!style&&['Hardware','Drawer hardware','Vanity hardware','Appliances','Faucet finish','Pendant finish','Shower fittings','Laundry appliances','Door hardware','Stair railing','Sink finish'].includes(target)
 const kitchen=reports[level].rooms[room].items.some(i=>i.kind==='kitchen')
 const scope=target==='Island'?'Base, seating side and fronts':target==='Island top'?'Worktop and waterfall ends':wall()?'Floor '+(level+1)+' · Wall '+(+selectedFace.split('-')[1]+1)+' · Side '+(+selectedFace.split('-')[2]+1)+' only':target==='Walls'?'All walls except accents':'Throughout the home'
 const sheen=adjustments().roughness??models.find(m=>m.mats[target])?.mats[target].roughness
 html('inside',
  '<div class="surfaceRow">'+sample(style,color)+surfaceMenu(list)+'<small>'+scope+'</small></div>'+
  (kitchen?'<div class="seg" id="parts" aria-label="Kitchen surfaces"></div>':'')+
  (wall()||target==='Walls'?'<div id="wallScope" class="line">'+(wall()?'<button id="allWalls">Edit all walls</button><button id="clearAccent" '+(inherited()?'disabled':'')+'>Remove accent '+icon(RotateCcw,14)+'</button>':'<small>Click a wall in the room to edit just that face.</small>')+'</div>':'')+
  (target==='Island'&&plan().items.some(([k])=>k==='kitchen')?'<button id="viewBase" class="outline">'+icon(ScanEye,17)+'View island base</button>':'')+
  stepTitle(1,'Style','styles','All styles')+
  (fixture&&hasFixture(fixture)?fixtureSelect(fixture):'')+
  (metal?'<div class="seg" id="sheen"></div>':styleGrid(suggestedStyles(target,style),current))+
  (target==='Island'?'<button class="outline" id="plainBase" '+(!style?'disabled':'')+'>'+(style?'Remove texture · keep color':'Smooth base · no texture')+'</button>':'')+
  '<section class="colorStep">'+stepTitle(2,'Color','palette','All colors')+
  swatches(palette,color)+
  '<form class="customColor"><input type="color" id="custom" title="Pick a custom color" aria-label="Pick a custom color" value="'+color+'"><label for="hex">'+name+'</label><input id="hex" aria-label="Hex color" spellcheck="false" maxlength="7" value="'+color.toUpperCase()+'"><button id="applyHex" title="Apply hex color" type="submit" hidden>'+icon(Check,17)+'</button></form>'+
  '<button id="inspire">'+icon(ImagePlus,17)+'Match from an image</button></section>'+
  '<details class="editor"><summary>'+icon(SlidersHorizontal,16)+'Finish adjustments'+icon(ChevronDown,15)+'</summary><div id="sliders"></div></details>')
 if(kitchen)segment('parts',[['Island base'],['Island top'],['Cabinets']],kitchenPartsUI.indexOf(target),i=>chooseSurface(kitchenPartsUI[i]))
 $('surface').setAttribute('aria-label','Surface')
 $('surface').onchange=e=>chooseSurface(e.target.value)
 if(wall()){
  click('clearAccent',()=>set('Accent wall',null))
  click('allWalls',()=>chooseSurface('Walls'))
 }
 if(metal){
  const values=[.1,.3,.8]
  segment('sheen',[['Polished'],['Satin'],['Matte']],sheen<.2?0:sheen<.6?1:2,i=>adjust({roughness:values[i]}))
 }
 bindFixtures()
 if($('viewBase'))click('viewBase',viewBase)
 if($('plainBase'))click('plainBase',()=>updateFinish({style:''}))
 bindChoices($('inside'))
 click('styles',browseStyles)
 click('palette',browseColors)
 $('custom').onchange=e=>custom(e.target.value)
 const hex=$('hex')
 hex.oninput=()=>{$('applyHex').hidden=false;hex.setCustomValidity('')}
 hex.onfocus=()=>hex.select()
 hex.form.onsubmit=e=>{
  e.preventDefault()
  const value=hex.value.trim().replace(/^#/,'')
  if(!/^[0-9a-f]{6}$/i.test(value)){hex.setCustomValidity('Use six hex digits, for example #8C9B78');hex.reportValidity();return}
  $('applyHex').hidden=true
  custom('#'+value)
 }
 click('inspire',()=>$('photo').click())
 settingsPanel(style)
}
function settingsPanel(style){
 const settings=adjustments()
 const material=models.find(m=>m.mats[settingKey()])?.mats[settingKey()]||model.mats.Walls
 const controls=[
  ['roughness','Roughness',.05,1,.05,material?.roughness??.75],
  ['repeat','Pattern repeats',.25,6,.25,1],
  ['angle','Rotation',0,360,15,defaultAngle(target,style)],
  ['relief','Surface relief',0,1,.05,defaultRelief(style)]
 ].filter(([k])=>style||k==='roughness')
 html('sliders',controls.map(([k,name,min,max,step,def])=>{
  const value=settings[k]??def
  return '<label for="'+k+'" class="line label">'+name+'<span id="v'+k+'">'+value+'</span></label><input type="range" id="'+k+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'">'
 }).join('')+'<button id="resetFinish" class="row" '+(Object.keys(settings).length?'':'disabled')+'>Reset adjustments '+icon(RotateCcw,16)+'</button>')
 for(const [k] of controls){
  $(k).oninput=e=>$('v'+k).textContent=e.target.value
  $(k).onchange=e=>adjust({[k]:+e.target.value})
 }
 const details=$('sliders').parentElement
 details.querySelector('summary').onclick=()=>{
  if(!details.open)requestAnimationFrame(()=>details.scrollIntoView({block:'nearest'}))
 }
 click('resetFinish',()=>adjust(null))
}
function fixturesPanel(){
 const local=reports[level].rooms[room]
 const controls=items=>new Set(items.flatMap(({kind})=>controlsFor[kind]||[]))
 const nearby=controls(local.items)
 const all=controls(home.floors.flatMap((f,i)=>layout(f,i).items.map(([kind])=>({kind}))))
 const wet=local.items.filter(({kind})=>['shower','tub','bathtub'].includes(kind))
 const areas=wet.map(({index,kind},j)=>{
 const id='wet-'+index
 return '<label class="label" for="'+id+'">Bath area'+(wet.length>1?' '+(j+1):'')+' · this room</label>'+dropdown(id,['Walk-in shower','Tub & shower'],kind==='shower'?0:1)
 }).join('')
 const row=k=>{
 const surface=Object.keys(relatedFixture).find(s=>relatedFixture[s]===k&&inHome(s))
 return '<div class="fixtureRow">'+fixtureSelect(k)+
 (nearby.has(k)&&!mode?'<button data-focus="'+k+'" title="View '+k.toLowerCase()+'">'+icon(ScanEye,17)+'</button>':'')+
 (surface?'<button title="Edit '+surface.toLowerCase()+'" data-surface="'+surface+'">'+icon(Paintbrush,16)+'</button>':'')+'</div>'
 }
 const others=[...all].filter(k=>!nearby.has(k))
 html('inside','<div class="roomSummary"><strong>'+esc(local.name)+'</strong><small>'+esc(local.summary||'No listed furnishings')+'</small>'+local.notes.map(n=>'<small class="note">'+esc(n)+'</small>').join('')+'</div>'+
 '<button class="row reviewLink" id="roomReview">'+icon(ListChecks,17)+'Review all rooms'+icon(ChevronRight,15)+'</button>'+
 areas+(nearby.size?'<p class="hint">Fixture styles below apply throughout the home.</p>':'')+
 [...nearby].map(row).join('')+
 (others.length?'<details id="moreFixtures" '+(moreFixtures||!nearby.size?'open':'')+'><summary>Other rooms</summary>'+others.map(row).join('')+'</details>':'')+
 (model.mats.Hardware||model.mats['Vanity hardware']?'<div class="split"><button class="outline" id="metal">Change hardware finish '+icon(ChevronRight)+'</button></div>':''))
 click('roomReview',reviewHome)
 for(const {index} of wet)$('wet-'+index).onchange=e=>{
 const key=level+'-'+index,changes={...design.wetAreas}
 const value=e.target.selectedIndex?'tub':'shower'
 if((plan().items[index][0]==='shower')===(value==='shower'))delete changes[key]
 else changes[key]=value
 set('wetAreas',changes)
 }
 if($('moreFixtures'))$('moreFixtures').ontoggle=e=>{if(e.target.isConnected)moreFixtures=e.target.open}
 bindFixtures()
 $('inside').querySelectorAll('button[data-surface]').forEach(button=>button.onclick=()=>chooseSurface(button.dataset.surface))
 for(const el of document.querySelectorAll('[data-focus]'))el.onclick=()=>focusFixture(el.dataset.focus,local.items)
 if($('metal'))click('metal',()=>{target=nearby.has('Vanity pulls')?'Vanity hardware':model.mats.Hardware?'Hardware':'Vanity hardware';chooseSurface(target)})
}
// Eye and target in local item coordinates, transformed just like the model.
function focusFixture(key,items){
 const {item}=items.find(({kind})=>controlsFor[kind]?.includes(key))
 const [kind,x,z,r=0,s=1]=item
 const kitchen={
 Refrigerator:[1,4,6,6,4],Dishwasher:[3,-1.6,.4,-2.88,1.7],
 Cooktop:[2.4,-1,6,0,3.2],'Range hood style':[1,0,6,0,6.5],
 Sink:[2.4,1.2,-.75,.55,2.9],Faucet:[2.4,1.2,-1,.55,3.4],
 'Island edge':[-1,7,-1,3,1.8],'Stool style':[-8,4,-4.8,0,2],
 Pendants:[-7,4,-2,0,6.5],'Upper panels':[0,0,6,0,8],
 'Drawer pulls':[2.5,-3,6,-3,1.6]
 }
 const view={
 kitchen:kitchen[key]||[1,-1,6,-2,5],desk:[0,5,0,0,4],
 vanity:[0,4.6,0,0,key==='Mirror'?5:key==='Vanity pulls'?2:3.3],
 bath:key==='Tub shape'?[2,-2,-3.7,-2.4,1.6]:key==='Shower head'?[2,4,-3.7,4,5]:[-.8,.3,4.61,.3,4],
 dining:[0,4,0,0,6],freestandingTub:[5,1,0,0,1.4],laundry:[0,6,0,0,2.7]
 }[kind]||[5,0,0,0,4.4]
 if(kind==='kitchen'&&key==='Refrigerator'&&plan().appliancePlacement==='south-start')view.splice(0,5,-6,5,-6.2,8.74,4)
 const [u,v,a,b,h]=view
 const world=(i,j)=>[x+s*(i*Math.cos(r*Math.PI/2)+j*Math.sin(r*Math.PI/2)),z+s*(j*Math.cos(r*Math.PI/2)-i*Math.sin(r*Math.PI/2))]
 const aim=world(a,b)
 let eye=world(u,v)
 if(!clearAt(...eye)||roomAt(plan(),...eye)!==room)eye=here().slice(1,3)
 position([...eye,...aim])
 pitch=Math.atan2(h*s-5.1,Math.hypot(aim[0]-eye[0],aim[1]-eye[1]))
 face()
}
function lightingPanel(){
 html('inside','<h3>Time of day</h3><div class="day">'+dayNames.map((name,j)=>'<button aria-pressed="'+(design.day===j)+'"><span></span>'+name+'</button>').join('')+'</div><label for="bright" class="line label">Brightness <span id="percent">'+design.brightness+'%</span></label><input type="range" id="bright" min="35" max="185" value="'+design.brightness+'"><button id="lamps" class="outline" aria-pressed="'+design.lamps+'">'+icon(Sun)+' Interior lights '+(design.lamps?'on':'off')+'</button>')
 $('inside').querySelectorAll('.day button').forEach((button,j)=>button.onclick=()=>set('day',j))
 $('bright').oninput=e=>{$('percent').textContent=e.target.value+'%';light(+e.target.value)}
 $('bright').onchange=e=>set('brightness',+e.target.value)
 click('lamps',()=>set('lamps',!design.lamps))
}
function revealStyle(offset){
 const grid=$('inside').querySelector('.styleGrid')
 if(!grid||grid.scrollWidth<=grid.clientWidth)return
 if(offset!==undefined)grid.scrollLeft=offset
 const picked=grid.querySelector('[aria-pressed=true]')
 const left=picked.getBoundingClientRect().left-grid.getBoundingClientRect().left
 if(left<0||left+picked.offsetWidth>grid.clientWidth)grid.scrollLeft+=left-(grid.clientWidth-picked.offsetWidth)/2
}
function panel(i){
 const inside=$('inside'),active=document.activeElement
 const restore=i===tab&&inside.contains(active)
 const scroll=i===tab?inside.scrollTop:0
 const strip=inside.querySelector('.styleGrid')?.scrollLeft||0
 const expanded=i===tab&&inside.querySelector('.editor')?.open
 tab=i
 segment('tabs',[['Finishes'],['Fixtures'],['Lighting']],tab,panel)
 const renderPanel=[finishesPanel,fixturesPanel,lightingPanel][i]
 renderPanel()
 if(expanded&&inside.querySelector('.editor'))inside.querySelector('.editor').open=true
 inside.scrollTop=scroll
 revealStyle(strip)
 if(restore){
  const key=Object.keys(active.dataset)[0]
  const next=active.id?$(active.id):key?inside.querySelector('[data-'+key+'="'+active.dataset[key]+'"]'):null
  next?.focus({preventScroll:true})
 }
}
html('review',icon(ListChecks,17)+'<span>Review</span>')
click('review',review)
function review(){
 const note='Hex codes show the base color. Texture and lighting affect how it looks in the room.'
 const lines=[home.name,note,'','Finishes']
 const faces=Object.keys(design.accents||{}).filter(id=>inHome('accent:'+id))
 const finishes=[...surfaces(),...faces].map(key=>{
  const accent=faces.includes(key)
  const [floor,index,side]=key.split('-')
  const title=key==='Island'?'Island base':accent?'Floor '+(+floor+1)+' · Wall '+(+index+1)+' · Side '+(+side+1):key
  const {color,style}=parseFinish(accent?design.accents[key]:design[key])
  const {name}=suggestedColors(accent?'Accent wall':key,color)
  const detail=[styleLabel(key,style),name,color.toUpperCase()].join(' · ')
  const special=Object.entries(design.settings?.[accent?'accent:'+key:key]||{}).filter(([k])=>style||k==='roughness').map(([k,v])=>k+' '+v).join(' · ')
  lines.push([title,detail,special].filter(Boolean).join(' — '))
  return '<button class="row selection" data-key="'+key+'">'+sample(style,color,key)+'<span><b>'+title+'</b><small>'+detail+'</small>'+(special?'<small>'+special+'</small>':'')+'</span>'+icon(ChevronRight,16)+'</button>'
 }).join('')
 lines.push('','Fixtures')
 const fixtures=Object.keys(fixtureChoices).filter(hasFixture).map(k=>{
  const label=fixtureChoices[k][design[k]]
  lines.push(k+' — '+label)
  return '<div class="line"><span>'+k+'</span><b>'+label+'</b></div>'
 }).join('')
 const lighting=[dayNames[design.day],design.brightness+'%','Interior lights '+(design.lamps?'on':'off')].join(' · ')
 lines.push('','Lighting',lighting)
 modal('Home selections','<button id="finishList" class="outline">'+icon(Download)+'Download selection list</button><p>'+note+'</p><h3>Finishes</h3>'+finishes+(fixtures?'<h3>Fixtures</h3>'+fixtures:'')+'<h3>Lighting</h3><p>'+lighting+'</p>')
 click('finishList',()=>download(home.name+' selections.txt','data:text/plain;charset=utf-8,'+encodeURIComponent(lines.join('\n'))))
 $('modal').querySelectorAll('[data-key]').forEach(button=>button.onclick=()=>{
  close()
  const key=button.dataset.key
  if(faces.includes(key)){
   const floor=+key.split('-')[0]
   if(floor!==level)change(mode,floor,0)
   selectedFace=key
  }
  if(mode===2||overview)change(0)
  studio(true)
  chooseSurface(faces.includes(key)?'Accent wall':key)
 })
}
$('photo').onchange=async e=>{
 let f=e.target.files[0];if(!f)return;e.target.value=''
 try{let im=await createImageBitmap(f);modal('Match '+target.toLowerCase(),'<p>Click a color in your photo to apply it to this finish.</p><canvas id="sample"></canvas>')
 let c=$('sample');let s=Math.min(800/im.width,800/im.height);c.width=im.width*s;c.height=im.height*s;c.style.maxHeight='55vh';c.style.width='auto';c.style.maxWidth='100%';let ctx=c.getContext('2d');ctx.drawImage(im,0,0,c.width,c.height);im.close()
 c.onclick=e=>{let rgb=ctx.getImageData(e.offsetX*c.width/c.clientWidth,e.offsetY*c.height/c.clientHeight,1,1).data;custom('#'+Array.from(rgb.slice(0,3)).map(n=>n.toString(16).padStart(2,'0')).join(''));close()}
 }catch{toast('Choose a readable image file')}}
function download(name,url){let a=document.createElement('a');a.href=url;a.download=name;a.click()}
function downloadFile(name,blob){
 const url=URL.createObjectURL(blob)
 download(name,url)
 setTimeout(()=>URL.revokeObjectURL(url),30000)
}
click('save',()=>{
 downloadFile(home.name+'.forma',new Blob([JSON.stringify(snapshot())],{type:'application/json'}))
 toast('Design exported to your device')
})
async function exportViewer(){
 const button=$('offline')
 const label=button.innerHTML
 button.disabled=true
 button.textContent='Packing home and materials…'
 try{
  const data=structuredClone(snapshot())
  const file=await offlineFile(data)
  downloadFile(data.name+'.private.html',new Blob([file],{type:'text/html'}))
  if(button.isConnected)close()
  toast('Offline copy exported. Keep it private.')
 }catch{
  if(button.isConnected)$('exportNote').textContent='Could not load all viewer files. Reconnect and retry, or download the project backup.'
 }finally{
  button.disabled=false
  button.innerHTML=label
 }
}
async function projectsDialog(){
 const count=home.floors.reduce((n,f)=>n+f.rooms.length,0)
 const drawings=Object.values(home.drawings||{}).filter(Boolean).length
 const units=(n,label)=>n+' '+label+(n===1?'':'s')
 const summary=[units(count,'room'),units(drawings,'original drawing'),units(concepts.length,'saved concept')].join(' · ')
 modal('Projects','<div class="projectSummary"><strong>'+esc(home.name)+'</strong><small>'+summary+'</small></div>'+
 '<button class="row" id="load">Open a project or offline copy '+icon(Upload)+'</button>'+
 '<button class="row" id="offline">Download complete offline copy '+icon(Download)+'</button>'+
 '<p id="exportNote">One HTML file contains the viewer, plans, included drawings, materials and saved designs. It opens offline without sync access. Keep it private.</p>'+
 '<button class="row" id="backupProject">Save .forma backup '+icon(Download)+'</button>'+
 (home.sync?'<p>The .forma backup includes shared editing access. Sync only updates designs and concepts.</p>':'')+
 '<button class="row" id="shareProject">'+(home.sync?'Invite an editor':'Share a snapshot')+' '+icon(Share2)+'</button>'+
 '<h3>On this device</h3><div id="projectList"></div><p>Browser storage belongs to this site on this device. Download an offline copy to move everything together.</p>')
 click('load',()=>$('file').click())
 click('offline',exportViewer)
 click('backupProject',()=>{close();$('save').click()})
 click('shareProject',share)
 const list=$('projectList')
 const all=await listProjects()
 if(!list.isConnected)return
 if(!all.some(h=>projectKey(h)===projectKey(demo)))all.push(demo)
 if(!all.some(h=>projectKey(h)===cacheKey))all.unshift(snapshot())
 for(const entry of all){
  const button=document.createElement('button')
  button.className='row'
  button.disabled=projectKey(entry)===cacheKey
  button.innerHTML=esc(entry.name)+(button.disabled?icon(Check):icon(ChevronRight))
  button.onclick=()=>{
   try{
    init(projectKey(entry)===projectKey(demo)?demo:entry,false,entry)
    close()
   }catch{toast('This project could not be restored. Try its backup.')}
  }
  list.append(button)
 }
}
click('project',projectsDialog)
import {shareURL,unlock} from './share'
import {Share2,Layers,BookmarkPlus} from 'lucide'
let concepts=[]
const cloudTag=document.createElement('span');cloudTag.id='cloud';cloudTag.hidden=true;$('project').after(cloudTag)
const library=document.createElement('button')
library.id='concepts';library.title='Saved concepts';library.innerHTML=icon(Layers)+'<span>Concepts</span>'
$('save').before(library)
$('save').title='Download project backup'
function snapshot(){return {...home,design,concepts}}
function share(){
 modal(home.sync?'Invite an editor':'Share a snapshot','<p>'+(home.sync?'This encrypted link grants ongoing editing access to this home and its concepts. Changes sync across devices.':'This encrypted link opens an independent copy with the current design and concepts.')+' Original drawings and photos are excluded.</p><label class="label" for="password">New passphrase · 12 characters minimum</label><input class="outline" type="password" autocomplete="new-password" id="password" minlength="12"><p>Use a unique passphrase. Send it separately. Anyone with both can open a copy, and links cannot be revoked.</p><button id="make" class="primary">Create private link</button><div id="linkbox"></div>')
 click('make',async()=>{
 let password=$('password').value
 if(password.length<12)return $('password').focus()
 $('make').disabled=true
 try{
 const {floors,name,views,angles,sync,startMode}=home
 const url=await shareURL({floors,name,views,angles,sync,startMode,concepts,design,copy:crypto.randomUUID()},password)
 html('linkbox','<p>Copy the entire link. Some messaging apps shorten long links.</p><textarea id="url" class="outline" readonly></textarea><button id="copy" class="outline">Copy link</button>')
 $('url').value=url
 click('copy',async()=>{try{await navigator.clipboard.writeText(url);$('copy').textContent='Copied'}catch{$('url').select();$('copy').textContent='Use Copy on the selected link'}})
 }catch{html('linkbox','<p>Could not create a link. Download a backup instead.</p>')}
 finally{if($('make'))$('make').disabled=false}
 })}
function openShared(){
 const payload=location.hash.slice(4)
 modal('Open shared home','<p>Enter the passphrase from the sender. This browser remembers your project. Shared changes upload when sync is enabled.</p><input type="password" id="pass" class="outline" placeholder="Passphrase"><p id="error"></p><button id="decrypt" class="primary">Open home</button>')
 click('decrypt',async()=>{
 $('decrypt').disabled=true
 try{let data=await unlock(payload,$('pass').value);init(data,false,await savedProject(data));close();window.history.replaceState(null,'',location.pathname)}
 catch{if($('error'))$('error').textContent='Check the passphrase and make sure the full link was copied.'}
 finally{if($('decrypt'))$('decrypt').disabled=false}
 })
 $('pass').onkeydown=e=>{if(e.key==='Enter')$('decrypt').click()}
}
function libraryDialog(){
 modal('Design concepts','<p id="saveState">'+(saved?(home.sync?'Changes save here and sync across devices. The most recent edit to a finish wins.':'Your current edits are saved in this browser.'):'Use Save design for a backup.')+' Named concepts stay unchanged until you replace them.</p><div class="line"><input class="outline" id="name" placeholder="Concept name" maxlength="70"><button class="primary" id="add">'+icon(BookmarkPlus)+'Save</button></div><div id="versions"></div><div class="split"><button id="reviewConcept" class="row">Review home selections '+icon(ListChecks)+'</button><button id="share" class="outline">'+icon(Share2)+(home.sync?'Invite an editor':'Share a snapshot')+'</button><button id="backup" class="row">Download private backup '+icon(Download)+'</button></div>')
 if(window.localGallery&&home!==demo){$('backup').insertAdjacentHTML('afterend','<button class="row" id="gallery">AI concept photos '+icon(Camera)+'</button>');click('gallery',()=>{modal('AI concept photos','<p>Static interpretations of the starting design. Use the 3D view to review edits and dimensions.</p>'+window.localGallery.map((url,i)=>'<p>'+(i?'Family room':'Kitchen')+'</p><img style="width:100%" src="'+url+'">').join(''))})}
 click('reviewConcept',review);click('backup',()=>{close();$('save').click()});click('share',share)
 click('add',()=>{
 let name=$('name').value.trim()||'Concept '+(concepts.length+1)
 if(concepts.some(c=>c.name===name)){ $('saveState').textContent='Choose another name or replace the existing version below.';return}
 concepts.push({name,design:structuredClone(design)})
 persist();libraryDialog()})
 $('name').onkeydown=e=>{if(e.key==='Enter')$('add').click()}
 concepts.forEach((c,j)=>{
 let item=document.createElement('div');item.className='version'
 item.innerHTML='<strong>'+esc(c.name)+'</strong><div><button>Load</button><button>Replace</button><button>Delete</button></div>'
 let [load,replace,remove]=item.querySelectorAll('button')
 load.onclick=()=>{history.push(design);future=[];design=normalize(c.design);rebuild();panel(tab);persist();close();toast('Loaded '+c.name)}
 replace.onclick=()=>{if(confirm('Replace “'+c.name+'” with your current design?')){c.design=structuredClone(design);persist();libraryDialog()}}
 remove.onclick=()=>{if(confirm('Delete “'+c.name+'” from this browser?')){concepts.splice(j,1);persist();libraryDialog()}}
 $('versions').append(item)})
}
library.onclick=libraryDialog
function normalize(styles={}){
 const out=defaults()
 for(let k in out){
 let v=styles[k]
 if(typeof v!==typeof out[k])continue
 if(fixtureChoices[k]&&(!Number.isInteger(v)||!fixtureChoices[k][v]))continue
 if(options[k]&&!options[k].includes(v)&&!/^Custom\|#[\da-f]{6}\|[a-z]*$/i.test(v))continue
 out[k]=v}
 out.day=[0,1,2].includes(out.day)?out.day:0
 out.brightness=T.MathUtils.clamp(out.brightness,35,185)
 if(styles.wetAreas)out.wetAreas=Object.fromEntries(Object.entries(styles.wetAreas).filter(([id,k])=>/^\d+-\d+$/.test(id)&&['shower','tub'].includes(k)))
 if(styles.accents)out.accents=Object.fromEntries(Object.entries(styles.accents).filter(([id,c])=>/^\d+-\d+-[01]$/.test(id)&&typeof c==='string'&&(/^Custom\|#[\da-f]{6}\|[a-z]*$/i.test(c)||options['Accent wall'].includes(c)||options.Walls.includes(c))))
 if(styles.settings){
 out.settings={}
 for(let [k,config] of Object.entries(styles.settings)){
 if(!Object.hasOwn(options,k)&&!/^accent:\d+-\d+-[01]$/.test(k))continue
 out.settings[k]={}
 for(let [name,min,max] of [['angle',0,360],['repeat',.25,6],['roughness',.05,1],['relief',0,1]])if(Number.isFinite(config?.[name]))out.settings[k][name]=T.MathUtils.clamp(config[name],min,max)
 }}
 return restoreSurfaces(out,styles)
}
import {connect} from './sync'
let cloud
function mountSync(){
 const dot=$('cloud')
 dot.hidden=!home.sync
 if(!home.sync)return
 const current=()=>structuredClone({design,concepts})
 const key=cacheKey+'-base'
 let base
 try{base=JSON.parse(localStorage.getItem(key))}catch{}
 if(!base){base=current();try{localStorage.setItem(key,JSON.stringify(base))}catch{}}
 const status=s=>{dot.title=s==='Synced'?'Saved to shared storage. Other devices refresh every 12 seconds.':'Local changes are retained while waiting for the server.';dot.textContent=s;dot.dataset.ok=String(s==='Synced')}
 try{
 cloud=connect(home.sync,current,data=>{
 const active=normalize(data.design)
 const changed=JSON.stringify(active)!==JSON.stringify(design)
 concepts=data.concepts.map(c=>({name:String(c.name),design:normalize(c.design)}))
 if(changed){design=active;history=[];future=[];rebuild();panel(tab);toast('Design updated from another device')}
 if($('versions')&&document.querySelector('dialog').open&&!$('name')?.value)libraryDialog()
 persist(false)
 },status,base,key)
 }catch{status('Sync unavailable')}
}

function validateProject(data){
 const numbers=(a,n)=>Array.isArray(a)&&a.length>=n&&a.slice(0,n).every(Number.isFinite)
 const rectangle=a=>numbers(a,4)&&a[2]>a[0]&&a[3]>a[1]
 if(typeof data?.name!=='string'||!Array.isArray(data.floors)||!data.floors.length)throw Error('Missing floor plan')
 if(data.concepts&&!Array.isArray(data.concepts))throw Error('Invalid concepts')
 for(const f of data.floors){
 if(!Number.isFinite(f.height)||f.height<=0||!f.rooms?.length||!f.slabs?.length||
 !f.rooms.every(r=>typeof r[0]==='string'&&numbers(r.slice(1),8)&&rectangle(r.slice(5)))||
 !f.slabs.every(rectangle)||!f.ceilings.every(rectangle)||
 !f.walls.every(w=>numbers(w,4)&&(w[4]===undefined||w[4].every(g=>numbers(g,2))))||
 !f.items.every(i=>typeof i[0]==='string'&&numbers(i.slice(1),2)&&Number.isFinite(i[3]??0)&&Number.isFinite(i[4]??1)))
 throw Error('Invalid floor')
 }
}
function init(data,asNew=false,stored=null){
 validateProject(data)

 // Preserve existing edits when the same private project receives a revised drawing.
 if((stored?.floors?.[0]?.revision||0)>(data.floors[0].revision||0))data=stored
 cloud?.stop();cloud=null;home=data
 if(asNew){home.copy=crypto.randomUUID();delete home.sync}
 cacheKey=projectKey(home)
 saved=false
 level=room=0;history=[];future=[];target='Cabinetry';selectedFace=null
 design=normalize(stored?.design||data.design)
 concepts=(stored?.concepts||data.concepts||[]).map(c=>({name:String(c.name),design:normalize(c.design)}))
 html('project','<span>'+(home===demo?'Projects':esc(home.name))+'</span>'+icon(ChevronDown,15))
 $('project').title='Projects · '+home.name
 document.body.classList.toggle('sample',home===demo)
 tab=0;moreFixtures=false
 rebuild();change(data.startMode===1?1:0,0,0,!mobile());roomChanged();persist(false);mountSync()
 if(reports.some(f=>f.notes.length||f.rooms.some(r=>r.notes.length)))toast('Check flagged items in Rooms → Review all rooms')
}
$('file').onchange=async e=>{
 const f=e.target.files[0]
 if(!f)return
 e.target.value=''
 try{
  const incoming=readProject(await f.text())
  validateProject(incoming)
  const prior=await savedProject(incoming)
  if(prior&&(incoming.floors[0].revision||0)>(prior.floors[0]?.revision||0)){
   init(incoming,false,prior);close();toast('Updated layout and kept saved selections');return
  }
  if(prior){
   modal('Saved project found','<p>Resume the complete version saved here or keep the imported file as a separate project.</p><button id="resume" class="row">Resume saved project</button><button id="separate" class="row">Import as independent copy</button>')
   click('resume',()=>{init(prior);close()})
   click('separate',()=>{init(incoming,true);close()})
  }else{init(incoming);close()}
 }catch{close();toast('Choose a valid .forma, model.json or Forma offline file.')}
}
async function start(){
 const open=async home=>init(home,false,await savedProject(home))
 if(globalThis.formaProject)return open(globalThis.formaProject)
 if(location.hash.startsWith('#v1.')){await open(demo);openShared();return}
 if(location.hostname==='127.0.0.1'||location.hostname==='localhost'){
  try{
   const response=await fetch('./model.json',{cache:'no-store'})
   if(response.ok&&response.status!==204)return await open(await response.json())
  }catch{toast('Local project could not open. Check model.json.')}
 }
 const recent=await recentProject()
 if(recent?.floors){
  try{return init(projectKey(recent)===projectKey(demo)?demo:recent,false,recent)}
  catch{toast('Unable to restore the recent project. Open a saved backup.')}
 }
 return open(demo)
}

start()
addEventListener('hashchange',()=>{if(location.hash.startsWith('#v1.'))openShared()})


import {WebGLPathTracer,DenoiseMaterial} from 'three-gpu-pathtracer'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'
let tracer,denoise,renderId=0
function stopRender(){
 renderId++
 document.body.classList.remove('rendering')
 if(tracer){
 // three-gpu-pathtracer 0.0.23 creates _quad, but dispose() expects
 // _renderQuad and omits the secondary rendering target.
 if(!tracer._renderQuad&&tracer._quad){
 tracer._renderQuad=tracer._quad
 tracer._lowResPathTracer?.dispose()
 }
 tracer.dispose()
 tracer=null
 }
 if(denoise){denoise.material.dispose();denoise.dispose();denoise=null}
 renderer.toneMappingExposure=1.05
 resize()}
const bar=document.createElement('div');bar.id='renderbar';bar.className='card';document.querySelector('main').append(bar)
function photoMode(){
 if(mode!==0)return toast('Enter a room to render a photo')
 if(!env)return toast('The environment is still loading')
 if(!renderer.extensions.has('EXT_color_buffer_float'))return toast('Photo mode requires floating-point WebGL support')
 let id=++renderId
 document.body.classList.add('rendering')
 bar.innerHTML='<span id="status">Preparing photo…</span><button class="primary" id="capture" disabled>Save PNG</button><button id="stop">Exit</button>'
 click('stop',stopRender);click('capture',()=>download(here()[0]+' render.png',canvas.toDataURL()))
 keys.clear()
 let cam=camera.clone();cam.clearViewOffset();cam.aspect=canvas.width/canvas.height;cam.updateProjectionMatrix()
 const lights=[]
 function area(x,y,z,w,h,i,color){
 let a=new T.RectAreaLight(color,i,w,h);a.position.set(x,y,z);a.rotation.x=-Math.PI/2
 lights.push(a);scene.add(a)}
 function fail(e){console.error(e);stopRender();toast('Photo rendering unavailable on this GPU')}
 setTimeout(()=>{
 if(id!==renderId)return
 const old=scene.environmentIntensity,power=sun.intensity
 try{
 tracer=new WebGLPathTracer(renderer)
 tracer.bounces=6;tracer.tiles.set(3,3);tracer.filterGlossyFactor=.48;tracer.minSamples=1;tracer.fadeDuration=0;tracer.renderDelay=0;tracer.rasterizeScene=false
 denoise=new FullScreenQuad(new DenoiseMaterial({sigma:2.5,kSigma:1.55,threshold:.55}))
 tracer.renderToCanvasCallback=(t,r)=>{denoise.material.map=t.texture;denoise.render(r)}
 scene.environmentIntensity=old*2.6;sun.intensity=power*1.45
 if(design.lamps){
 for(let [name,x,z,r=0,s=1] of plan().items){
 const localArea=(u,y,v,w,h,i,color)=>{
 const a=r*Math.PI/2
 area(x+s*(u*Math.cos(a)+v*Math.sin(a)),y*s,z+s*(v*Math.cos(a)-u*Math.sin(a)),w*s,h*s,i,color)
 lights.at(-1).rotateZ(a)
 }
 if(name==='kitchen'){
 for(let d of [-2.1,2.1])localArea(-2.05,6.06,d,1.15,1.15,7,0xffdfae)
 localArea(5.95,4.84,0,1,9,2,0xffe4bf)}
 if(name==='dining')localArea(0,5.75,0,1,1,6,0xffe3c5)}
 let [,x,z,a,b,l,t,r,u]=here();area((l+r)/2,plan().height-.16,(t+u)/2,(r-l)*.58,(u-t)*.55,2.95,0xfff3e6)
 }
 cam.updateMatrixWorld();tracer.setScene(scene,cam)
 }catch(e){fail(e);return}finally{scene.environmentIntensity=old;sun.intensity=power;lights.forEach(a=>scene.remove(a))}
 function sample(){
 if(id!==renderId)return
 try{
 tracer.renderSample()
 const n=Math.floor(tracer.samples)
 if(n>0){$('capture').disabled=false;$('status').textContent=n>=256?'Photo ready':'Refining · '+n+' / 256'}
 if(n<256)requestAnimationFrame(sample)
 }catch(e){fail(e)}}
 requestAnimationFrame(sample)
 },80)}
onkeydownCapture()
function onkeydownCapture(){addEventListener('keydown',e=>{if(document.body.classList.contains('rendering')){if(e.key==='Escape')stopRender();e.stopImmediatePropagation()}},true)}
click('shot',()=>{
 if(mode===2)return toast('Enter a room or open Dollhouse for a snapshot')
 modal('Capture view','<button class="row" id="quick">Download current view '+icon(Download)+'</button>'+(mode===0?'<button class="row" id="quality">Render photo '+icon(Camera)+'</button><p>Photo mode uses GPU path tracing. The image sharpens over time as light bounces and reflections accumulate. Save at any point or wait for 256 samples.</p>':''))
 click('quick',()=>{
 close()
 const view={...camera.view}
 camera.clearViewOffset()
 try{renderScene();download((mode?'Dollhouse':here()[0])+'.png',canvas.toDataURL())}
 finally{camera.view=view;camera.updateProjectionMatrix();draw()}
 })
 if(!mode)click('quality',()=>{close();photoMode()})})
$('shot').title='Capture view or render photo'
