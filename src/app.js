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
let selectedFace=null,models=[],home=demo,level=0,room=0,mode=0,tab=0,target='Cabinetry',design=defaults(),model,history=[],future=[],saved=false,timer,cacheKey,angle,pitch,frame,env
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
function draw(){if(!document.body.classList.contains("rendering")&&!frame)frame=requestAnimationFrame(()=>{frame=null;if(mode!==2)composer.render()})}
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
 for(const m of models)if(m.mats.Light)m.mats.Light.emissiveIntensity=design.lamps?2.4:0
 draw()}
const rise=11.33
function floors(){
 model=models[level]
 models.forEach((m,i)=>{m.root.visible=!mode||i===level;m.ceil.visible=!mode;m.root.position.y=(i-level)*rise})
}
function rebuild(){
 for(let m of models){scene.remove(m.root);m.root.traverse(o=>o.geometry?.dispose());Object.values(m.mats).forEach(v=>{if(v.map?.userData.privateCopy)v.map.dispose();v.dispose()})}
 models=home.floors.map((p,i)=>build(p,design,!mode,draw,i))
 for(let m of models)scene.add(m.root)
 floors();light()}
function resize(){
 let w=$('scene').clientWidth,h=$('scene').clientHeight
 const ratio=Math.min(devicePixelRatio,1.5,Math.sqrt(3100000/(w*h)))
 renderer.setPixelRatio(ratio);renderer.setSize(w,h);composer.setPixelRatio(ratio);composer.setSize(w,h)
 let pad=document.querySelector('aside').hidden?0:mobile()?h*.38:document.querySelector('aside').offsetWidth+20
 camera.setViewOffset(w,h,mobile()?0:pad/2,mobile()?pad/2:0,w,h)
 camera.updateProjectionMatrix();draw()}
addEventListener('resize',resize)
function face(){camera.rotation.order='YXZ';camera.rotation.set(pitch,angle,0);draw()}
function position(view){
 let [x,z,a,b]=Array.isArray(view)?view:home.views?.[level]?.[room]||here().slice(1,5)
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
 if(l!==level||room!==r){selectedFace=null;if(target==='Accent wall'){target='Walls';panel(tab)}}
 level=l
 room=r;mode=m;floors();$('picker').hidden=true
 $('reference')?.remove();document.body.classList.toggle('flat',m===2)
 studio(m!==2&&!mobile())
 segment('modes',[['Walkthrough',Footprints],['Dollhouse',Box],['Floor plan',Map]],mode,i=>change(i))
 html('room',icon(MapPin)+esc(mode?'Rooms':here()[0])+'<span>Floor '+(level+1)+'</span>'+icon(ChevronDown,16))
 if(m===2)floorPlan()
 position();tools()}
function floorPlan(){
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
 let s=plan().slabs,l=Math.min(...s.map(r=>r[0])),r=Math.max(...s.map(r=>r[2])),t=Math.min(...s.map(r=>r[1])),u=Math.max(...s.map(r=>r[3]))
 html('plan','<svg viewBox="'+[l-3,t-6,r-l+6,u-t+13].join(' ')+'">'+s.map(([x,z,a,b])=>'<rect x="'+x+'" y="'+z+'" width="'+(a-x)+'" height="'+(b-z)+'" fill="#fffefa"/>').join('')+plan().rooms.map(([name,,,,,x,z,a,b])=>'<g><rect x="'+x+'" y="'+z+'" width="'+(a-x)+'" height="'+(b-z)+'" fill="'+(name===here()[0]?'#c7d6c9':'transparent')+'"/><text text-anchor="middle" font-weight="700" font-size="'+Math.min(1.18,(a-x)*1.65/name.length)+'" x="'+(x+a)/2+'" y="'+(z+b)/2+'">'+esc(name)+'</text></g>').join('')+plan().walls.map(([x,z,a,b])=>'<path d="M'+x+' '+z+'L'+a+' '+b+'" stroke="#425149" stroke-width=".32"/>').join('')+'</svg>')
 document.querySelectorAll('#plan g').forEach((o,i)=>o.onclick=()=>change(0,level,i))}
click('room',()=>{
 let p=$('picker');p.hidden=!p.hidden;p.innerHTML=home.floors.map((floor,i)=>'<div class="label">FLOOR '+(i+1)+'</div>'+floor.rooms.map(([s],j)=>'<button data-l="'+i+'" data-r="'+j+'">'+esc(s)+(i===level&&j===room?icon(Check):'')+'</button>').join('')).join('')
 p.querySelectorAll('button').forEach(o=>o.onclick=()=>change(mode===2&&+o.dataset.l!==level?2:0,+o.dataset.l,+o.dataset.r))
 if(home.angles?.length){
 let group=document.createElement('div')
 group.innerHTML='<div class="label">SAVED VIEWS</div>'
 for(let v of home.angles){
 let button=document.createElement('button');button.textContent=v.label;button.onclick=()=>{change(0,0,v.room);position(v.view)};group.append(button)}
 p.prepend(group)}
 p.scrollTop=0})

document.addEventListener('pointerdown',e=>{if(!e.target.closest('#picker,#room'))$('picker').hidden=true})
function clearAt(x,z){
 const stair=home.floors[0].items.find(i=>i[0]==='stairs')
 if(stair&&home.floors.length>1&&x>=stair[1]&&x<=stair[1]+13.85&&Math.abs(z-stair[2])<=1.24)return true
 if(!plan().slabs.some(([l,t,r,b])=>x>=l&&x<=r&&z>=t&&z<=b))return false
 return !plan().walls.some(([l,t,r,b,gaps=[],h,tag])=>{
 if(tag==='clerestory')return false
 let dx=r-l,dz=b-t,m=dx*dx+dz*dz
 if(!m)return false
 const p=T.MathUtils.clamp(((x-l)*dx+(z-t)*dz)/m,0,1)
 if(Math.hypot(x-l-p*dx,z-t-p*dz)>.46)return false
 return !gaps.some(([a,w,s,type])=>!s&&!type&&Math.abs((dx?x:z)-a)<w/2-.21)
 })
}
function move(f,r){
 const pos=camera.position,steps=Math.ceil(Math.hypot(f,r)*6)
 for(let i=0;i<steps;i++){
 let x=pos.x+(-f*Math.sin(angle)+r*Math.cos(angle))/steps,z=pos.z+(-f*Math.cos(angle)-r*Math.sin(angle))/steps
 if(clearAt(x,pos.z))pos.x=x
 if(clearAt(pos.x,z))pos.z=z
 const stair=home.floors[0].items.find(i=>i[0]==='stairs')
 if(stair&&home.floors.length>1&&Math.abs(pos.z-stair[2])<=1.25&&pos.x>=stair[1]-.1&&pos.x<stair[1]+13.91){
 const t=T.MathUtils.clamp((pos.x-stair[1])/12.88,0,1)
 let next=t>.54?1:0
 if(next!==level){level=next;floors();room=0}
 pos.y=5.1+(t-level)*rise
 }else pos.y=5.1
 }
 let j=plan().rooms.findIndex(([n,a,b,c,d,l,t,r,u])=>pos.x>=l&&pos.x<=r&&pos.z>=t&&pos.z<=u)
 if(j>=0)room=j
 html('room',icon(MapPin)+esc(here()[0])+'<span>Floor '+(level+1)+'</span>'+icon(ChevronDown,16))
 draw()}
function zoom(sign){if(mode===1){camera.position.sub(controls.target).multiplyScalar(sign>0?.85:1.15).add(controls.target);controls.update()}else{camera.fov=T.MathUtils.clamp(camera.fov-sign*5,30,95);camera.updateProjectionMatrix()}draw()}
function tools(){
 html('tools','');$('tools').hidden=mode===2;if(mode===2)return
 for(let t of [...(!mode?[[ArrowLeft,'Step left',()=>move(0,-1)],[ArrowUp,'Forward',()=>move(1,0)],[ArrowDown,'Back',()=>move(-1,0)],[ArrowRight,'Step right',()=>move(0,1)],null]:[]),[Minus,'Zoom out',()=>zoom(-1)],[Plus,'Zoom in',()=>zoom(1)],null,[RotateCcw,'Reset view',position],[Maximize,'Full screen',()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()],[HelpCircle,'Controls',()=>modal('Explore your space','<p>Drag to look around. Use W A S D, arrow keys, or the on-screen arrows to move. Scroll to zoom. Follow open doorways and walk up or down the stairs between floors.</p><p>Click a finish to edit it throughout the model. Choose a room from the upper left to jump to another view or floor.</p><p>In Dollhouse, drag to orbit and right-drag to pan. Select a labeled room on the floor plan to enter it.</p>')]]){
 if(!t){$('tools').append(document.createElement('i'));continue}
 const el=document.createElement('button');el.title=t[1];el.innerHTML=icon(t[0],19);el.onclick=t[2];$('tools').append(el)}}
let drag,keys=new Set(),lastTime
canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,angle,pitch];canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{if(!drag||mode)return;angle=drag[2]+(e.clientX-drag[0])*.004;pitch=T.MathUtils.clamp(drag[3]+(e.clientY-drag[1])*.004,-1.51,1.51);face()}
canvas.onpointerup=e=>{
 if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<5){
 let ray=new T.Raycaster(),b=canvas.getBoundingClientRect();ray.setFromCamera({x:e.clientX/b.width*2-1,y:1-(e.clientY-b.top)/b.height*2},camera)
 let hit=ray.intersectObjects(models.filter(m=>m.root.visible).map(m=>m.root)).find(h=>h.object.parent.visible)
 let k=hit?.object.material.name
 if(k?.startsWith('accent:')){selectedFace=k.slice(7);k='Accent wall'}
 if(k==='Walls'){
 const {x,z}=hit.point
 let nearest=.235
 selectedFace=null
 plan().walls.forEach(([l,t,r,u,gaps,h,tag],j)=>{
 if(tag||hit.point.y>(h||plan().height))return
 let dx=r-l,dz=u-t,length=Math.hypot(dx,dz)
 if(!length)return
 let offset=((x-l)*dx+(z-t)*dz)/length,dist=((z-t)*dx-(x-l)*dz)/length
 if(offset>=0&&offset<=length&&Math.abs(dist)<nearest){nearest=Math.abs(dist);selectedFace=level+'-'+j+'-'+(dist>0?1:0)}
 })
 if(selectedFace)k='Accent wall'
 }
 if(options[k]){target=k;panel(0);studio(true);document.querySelector('aside').scrollTop=0}else if(k==='Light'){panel(1);studio(true)}else toast('Select a surface, or choose a finish in Design studio')}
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
function persist(send=true){
 if(send)cloud?.edited()
 $('undo').disabled=!history.length;$('redo').disabled=!future.length
 try{
 localStorage.setItem(cacheKey,JSON.stringify(snapshot()))
 if(home!==demo)localStorage.setItem(activeKey,cacheKey)
 saved=true
 }catch{saved=false;toast('Browser storage unavailable. Download a backup.')}}
function set(k,v){
 if(k==='Accent wall'){
 if(!selectedFace)return toast('Click a wall in the room first')
 const accents={...design.accents}
 if(v)accents[selectedFace]=v;else delete accents[selectedFace]
 return set('accents',accents)}
 if(design[k]===v)return
 history.push({...design});future=[];design[k]=v
 if(fixtureChoices[k]||k==='accents'||k==='settings')rebuild()
 else if(options[k]){for(let m of models)if(m.mats[k])finish(m.mats[k],v,draw,design.settings?.[k]);draw()}
 else light()
 persist();panel(tab)}
for(let id of ['undo','redo'])click(id,()=>{let [a,b]=id==='undo'?[history,future]:[future,history];if(a.length){b.push(design);design=a.pop();rebuild();persist();panel(tab)}})
function dropdown(id,list,value){return '<div class="select"><select id="'+id+'">'+list.map((s,i)=>'<option '+(i===value?'selected':'')+'>'+s+'</option>').join('')+'</select>'+icon(ChevronDown,16)+'</div>'}
const textureLabels={none:'Solid paint',wood:'Oak veneer',ash:'Ash veneer',planks:'Wide planks',herringbone:'Herringbone',parquet:'Basket parquet',diagonal:'Diagonal parquet',stone:'Veined quartz',tile:'Travertine',limestone:'Limestone',onyx:'Veined onyx',plaster:'Lime plaster',slate:'Slate',pattern:'Patterned slate',cement:'Cast concrete',terrazzo:'Terrazzo',subway:'Subway tile',stack:'Stacked tile',kitkat:'Finger tile',mosaic:'Mosaic',hex:'Hexagonal tile',check:'Diagonal checker',brick:'Brick',panel:'Beadboard',reed:'Fluted surface',linen:'Linen',wool:'Wool',carpet:'Carpet'}
const shades=['ffffff','faf8ef','efebe3','e7ded2','cec4b6','ad9988','705f51','483930','eee5ce','d8bd96','c7925d','995c39','c88269','954a39','6a3134','563440','dce5d3','bdc6aa','8c9b78','626f57','364a3b','2c443e','446d6b','295765','d5e2e7','9caebd','67819a','3d5168','1d2e42','6f797b','474748','1e1d1c']
let expanded=false
function settingKey(){return target==='Accent wall'&&selectedFace?'accent:'+selectedFace:target}
function settingsPanel(){
 const key=settingKey(),settings=design.settings?.[key]||{},value=materialValue().split('|')
 const data=Object.keys(textureLabels),labels=Object.values(textureLabels)
 const el=document.createElement('details');el.className='editor';el.open=expanded
 el.innerHTML='<summary>Texture, sheen & color</summary><div class="tints">'+shades.map(c=>'<button title="#'+c+'" style="background:#'+c+'"></button>').join('')+'</div><div class="line"><input class="outline" id="hex" aria-label="Hex color" maxlength="7" value="'+value[1]+'"><button id="applyHex">Apply</button></div><label class="label" for="pattern">Texture</label>'+dropdown('pattern',labels,Math.max(0,data.indexOf(value[2])))+
 [['repeat','Pattern repeats',.25,6,.25,1],['angle','Rotation',0,360,15,0],['roughness','Roughness',.05,1,.05,model.mats[key]?.roughness??.75],['relief','Surface relief',0,1,.05,0]].map(([k,name,min,max,step,def])=>'<label class="line label">'+name+'<span id="v'+k+'">'+(settings[k]??def)+'</span></label><input type="range" aria-label="'+name+'" id="'+k+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+(settings[k]??def)+'">').join('')+
 '<button id="resetFinish" class="row">Reset finish adjustments '+icon(RotateCcw,16)+'</button>'
 $('inside').insertBefore(el,$('inside').querySelector('.line.label'))
 el.ontoggle=()=>{if(el.isConnected)expanded=el.open}
 el.querySelectorAll('.tints button').forEach(o=>o.onclick=()=>custom(o.title))
 click('applyHex',()=>{let c=$('hex').value.replace('#','');if(/^[0-9a-f]{6}$/i.test(c))custom('#'+c);else toast('Enter six hexadecimal digits')})
 $('hex').onkeydown=e=>{if(e.key==='Enter')$('applyHex').click()}
 $('pattern').onchange=e=>set(target,'Custom|'+value[1]+'|'+(e.target.selectedIndex?data[e.target.selectedIndex]:''))
 for(let k of ['repeat','angle','roughness','relief']){
 $(k).oninput=e=>$('v'+k).textContent=e.target.value
 $(k).onchange=e=>{if(target==='Accent wall'&&!selectedFace)return toast('Click a wall first');set('settings',{...design.settings,[key]:{...settings,[k]:+e.target.value}})}
 }
 click('resetFinish',()=>{let x={...design.settings};delete x[key];set('settings',x)})}

function panel(i){
 expanded=$("inside").querySelector(".editor")?.open??expanded
 tab=i;segment('tabs',[['Finishes'],['Fixtures'],['Lighting']],tab,panel)
 if(!i){
 let list=Object.keys(options).sort((x,y)=>x.localeCompare(y)),value=materialValue(),current=value.split('|')
 html('inside','<label class="label" for="surface">Surface</label>'+dropdown('surface',list,list.indexOf(target))+'<div class="line label">Material <span>'+current[0]+'</span></div><div class="grid">'+options[target].map(v=>{let [s,c,t]=v.split('|');return '<button class="swatch '+(value===v?'picked':'')+'"><span class="sample" style="background-color:'+c+';'+(t?'background-image:url(assets/'+textures[t]+'.jpg)':'')+'"></span>'+s+'</button>'}).join('')+'</div><label class="color"><input id="custom" type="color" value="'+current[1]+'">Custom color'+icon(Pipette,16)+'</label><div class="split"><button id="inspire" class="outline">'+icon(ImagePlus)+'Match from an image</button></div>')
 if(target==='Accent wall'){
 $('surface').parentElement.insertAdjacentHTML('afterend',selectedFace?'<button class="row" id="clearAccent">Use default wall paint '+icon(RotateCcw,16)+'</button>':'<p>Click a wall in the model to select one face.</p>')
 if(selectedFace)click('clearAccent',()=>set('Accent wall',null))}
 $('surface').onchange=e=>{target=e.target.value;panel(0)}
 document.querySelectorAll('.swatch').forEach((o,j)=>o.onclick=()=>set(target,options[target][j]))
 $('custom').onchange=e=>custom(e.target.value)
 click('inspire',()=>$('photo').click());settingsPanel()
 }else if(i===1){
 html('inside',Object.entries(fixtureChoices).map(([s,v])=>({Refrigerator:'Kitchen appliances',Sink:'Plumbing & lighting','Cabinet handles':'Cabinet details',Mirror:'Bathroom','Island edge':'Island & laundry'}[s]?'<div class="sectionTitle">'+({Refrigerator:'Kitchen appliances',Sink:'Plumbing & lighting','Cabinet handles':'Cabinet details',Mirror:'Bathroom','Island edge':'Island & laundry'}[s])+'</div>':'')+'<label class="label" for="'+s+'">'+s+'</label>'+dropdown(s,v,design[s])).join('')+'<div class="split"><button class="outline" id="metal">Change hardware finish '+icon(ChevronRight)+'</button></div>')
 for(let k in fixtureChoices)$(k).onchange=e=>set(k,e.target.selectedIndex)
 click('metal',()=>{target='Hardware';panel(0)})
 }else{
 html('inside','<div class="label">Time of day</div>'+dropdown('time',['Daylight','Golden hour','Evening'],design.day)+'<div class="label">Brightness · <span id="percent">'+design.brightness+'</span>%</div><input type="range" id="bright" min="35" max="185" value="'+design.brightness+'"><div class="split"><button id="lamps" class="outline">'+icon(Sun)+' Interior lights '+(design.lamps?'on':'off')+'</button></div>')
 $('time').onchange=e=>set('day',e.target.selectedIndex)
 $('bright').oninput=e=>{$('percent').textContent=e.target.value}
 $('bright').onchange=e=>set('brightness',+e.target.value)
 click('lamps',()=>set('lamps',!design.lamps))}}
function materialValue(){return target==='Accent wall'?design.accents?.[selectedFace]||design.Walls:design[target]}
function custom(c){set(target,'Custom|'+c+'|'+(materialValue().split('|')[2]||''))}
$('photo').onchange=async e=>{
 let f=e.target.files[0];if(!f)return;e.target.value=''
 try{let im=await createImageBitmap(f);modal('Match '+target.toLowerCase(),'<p>Click a color in your photo to apply it to this finish.</p><canvas id="sample"></canvas>')
 let c=$('sample');let s=Math.min(800/im.width,800/im.height);c.width=im.width*s;c.height=im.height*s;c.style.maxHeight='55vh';c.style.width='auto';c.style.maxWidth='100%';let ctx=c.getContext('2d');ctx.drawImage(im,0,0,c.width,c.height);im.close()
 c.onclick=e=>{let rgb=ctx.getImageData(e.offsetX*c.width/c.clientWidth,e.offsetY*c.height/c.clientHeight,1,1).data;custom('#'+Array.from(rgb.slice(0,3)).map(n=>n.toString(16).padStart(2,'0')).join(''));close()}
 }catch{toast('Choose a readable image file')}}
function download(name,url){let a=document.createElement('a');a.href=url;a.download=name;a.click()}
click('save',()=>{let url=URL.createObjectURL(new Blob([JSON.stringify(snapshot())],{type:'application/json'}));download(home.name+'.forma',url);setTimeout(()=>URL.revokeObjectURL(url),5000);toast('Design exported to your device')})
click('project',()=>{if(home===demo)return $('file').click();modal('Projects','<button class="row" id="shareProject">'+(home.sync?'Invite an editor':'Share a snapshot')+' '+icon(Share2)+'</button><button class="row" id="load">Open local .forma file '+icon(Upload)+'</button><button class="row" id="demo">Sample studio '+icon(Box)+'</button><p>Edits are saved in this browser. The Share option includes the layout and concepts. Save design downloads a private backup with the layout, saved concepts, and any shared editing access. Keep the backup private.</p>');click('shareProject',share);click('load',()=>$('file').click());click('demo',()=>{close();init(demo)})})
import {shareURL,unlock} from './share'
import {Share2,Layers,BookmarkPlus} from 'lucide'
let concepts=[],activeKey='forma-recent-v3'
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
 const {floors,name,views,angles,sync}=home
 const url=await shareURL({floors,name,views,angles,sync,concepts,design,copy:crypto.randomUUID()},password)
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
 try{let data=await unlock(payload,$('pass').value);init(data);close();window.history.replaceState(null,'',location.pathname)}
 catch{if($('error'))$('error').textContent='Check the passphrase and make sure the full link was copied.'}
 finally{if($('decrypt'))$('decrypt').disabled=false}
 })
 $('pass').onkeydown=e=>{if(e.key==='Enter')$('decrypt').click()}
}
function libraryDialog(){
 modal('Design concepts','<p id="saveState">'+(saved?(home.sync?'Changes save here and sync across devices. The most recent edit to a finish wins.':'Your current edits are saved in this browser.'):'Use Save design for a backup.')+' Named concepts stay unchanged until you replace them.</p><div class="line"><input class="outline" id="name" placeholder="Concept name" maxlength="70"><button class="primary" id="add">'+icon(BookmarkPlus)+'Save</button></div><div id="versions"></div><div class="split"><button id="share" class="outline">'+icon(Share2)+(home.sync?'Invite an editor':'Share a snapshot')+'</button><button id="backup" class="row">Download private backup '+icon(Download)+'</button></div>')
 if(window.localGallery&&home!==demo){$('backup').insertAdjacentHTML('afterend','<button class="row" id="gallery">AI concept photos '+icon(Camera)+'</button>');click('gallery',()=>{modal('AI concept photos','<p>Static interpretations of the starting design. Use the 3D view to review edits and dimensions.</p>'+window.localGallery.map((url,i)=>'<p>'+(i?'Family room':'Kitchen')+'</p><img style="width:100%" src="'+url+'">').join(''))})}
 click('backup',()=>{close();$('save').click()});click('share',share)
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
 if(styles.accents)out.accents=Object.fromEntries(Object.entries(styles.accents).filter(([id,c])=>/^\d+-\d+-[01]$/.test(id)&&typeof c==='string'&&(/^Custom\|#[\da-f]{6}\|[a-z]*$/i.test(c)||options['Accent wall'].includes(c))))
 if(styles.settings){
 out.settings={}
 for(let [k,config] of Object.entries(styles.settings)){
 if(!Object.hasOwn(options,k)&&!/^accent:\d+-\d+-[01]$/.test(k))continue
 out.settings[k]={}
 for(let [name,min,max] of [['angle',0,360],['repeat',.25,6],['roughness',.05,1],['relief',0,1]])if(Number.isFinite(config?.[name]))out.settings[k][name]=T.MathUtils.clamp(config[name],min,max)
 }}
 return out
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

function init(data,asNew=false){
 if(!data.floors?.length||typeof data.name!=='string'||!data.floors.every(f=>f.rooms?.length&&f.slabs?.length&&f.walls&&f.items&&f.ceilings))throw Error()
 cloud?.stop();cloud=null;home=data
 if(asNew){home.copy=crypto.randomUUID();delete home.sync}
 cacheKey='forma-v3-'+(home.copy||home.name)
 let stored
 try{stored=JSON.parse(localStorage.getItem(cacheKey))}catch{}
 level=room=0;history=[];future=[];target='Cabinetry';selectedFace=null
 design=normalize(stored?.design||data.design)
 concepts=(stored?.concepts||data.concepts||[]).map(c=>({name:String(c.name),design:normalize(c.design)}))
 html('project',home===demo?icon(Upload,16)+'Open plan'+icon(ChevronDown,14):esc(home.name)+icon(ChevronDown,15))
 rebuild();change(0);panel(0);persist(false);mountSync()
}
$('file').onchange=async e=>{
 let f=e.target.files[0];if(!f)return;e.target.value='';let before=home
 try{
 const incoming=JSON.parse(await f.text())
 let prior=null;try{prior=localStorage.getItem('forma-v3-'+(incoming.copy||incoming.name))}catch{}
 if(prior){
 modal('Saved project found','<p>Resume your edits on this device or open the imported version as a separate copy.</p><button id="resume" class="row">Resume saved edits</button><button id="separate" class="row">Import as independent copy</button>')
 click('resume',()=>{init(incoming);close()});click('separate',()=>{init(incoming,true);close()})
 }else{init(incoming);close()}
 }catch{init(before);toast('Unable to open this .forma file');close()}}
async function start(){
 if(location.hash.startsWith('#v1.')){init(demo);openShared();return}
 if(location.hostname==='127.0.0.1'||location.hostname==='localhost'){
 try{return init(await (await fetch('./model.json')).json())}catch(e){console.warn(e)}}
 let recent=null
 try{recent=JSON.parse(localStorage.getItem(localStorage.getItem(activeKey)))}catch{}
 if(recent?.floors){init(recent);return}
 init(demo)}
start()
addEventListener('hashchange',()=>{if(location.hash.startsWith('#v1.'))openShared()})


import {WebGLPathTracer,DenoiseMaterial} from 'three-gpu-pathtracer'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'
let tracer,denoise,renderId=0
function stopRender(){
 renderId++
 document.body.classList.remove('rendering')
 if(tracer){tracer.dispose();tracer=null}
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
 for(let [name,x,z] of plan().items){
 if(name==='kitchen'){
 for(let d of [-2.1,2.1])area(x-2.05,6.06,z+d,1.15,1.15,7,0xffdfae)
 area(x+5.95,4.84,z,1,9,2,0xffe4bf)}
 if(name==='dining')area(x,5.75,z,1,1,6,0xffe3c5)}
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
 click('quick',()=>{close();composer.render();download(here()[0]+'.png',canvas.toDataURL())})
 if(!mode)click('quality',()=>{close();photoMode()})})
$('shot').title='Capture view or render photo'
