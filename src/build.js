import {kitchenParts} from './walk.js'
import {asset} from './assets.js'
import {bathItems,roomAt} from './review.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
export const textures={check:'check',onyx:'onyx',wood:'white_oak_veneer',planks:'oak_wood_planks',stone:'quartz',tile:'marble_01',plaster:'clay_plaster'}
Object.assign(textures,{"herringbone":"herringbone_parquet","diagonal":"diagonal_parquet","parquet":"rectangular_parquet","linen":"rough_linen","slate":"slate_floor","terrazzo":"terrazzo_tiles","cement":"smooth_concrete_floor","wool":"poly_wool_herringbone","ash":"grey_oak_veneer_01","pattern":"patterned_slate_tiles","limestone":"stone_tiles","brick":"brick","subway":"subway","stack":"stack","hex":"hex","kitkat":"kitkat","mosaic":"mosaic","carpet":"carpet","reed":"reed","panel":"panel"})
export const options={
 Cabinetry:['Natural oak|#ffe2bb|wood','Walnut|#996644|wood','White oak|#fff7e6|wood','Linen|#eee8dc','Sage|#919983','Olive|#565d46','Slate|#465057','Taupe|#b6a393','Ink|#272621'],
 Island:['Walnut|#946345|wood','Honey oak|#ebb57e|wood','Pale oak|#ffe8c4|wood','Putty|#b6aa98','Forest|#364c41','Midnight|#202629'],
 Walls:['Chalk|#fff9ef|plaster','Sand|#e0c9ad|plaster','Greige|#bfb5a6|plaster','Terracotta|#c98970|plaster','Moss|#8a927f|plaster','Denim|#687e88|plaster'],
 Flooring:['Oak|#f0cc9d|planks','Smoked oak|#ab8160|planks','Ash|#fff4dc|planks','Travertine|#eddac1|tile','Limestone|#f8f6ee|tile','Basalt|#575554|tile'],
 Counters:['Calacatta|#fffdf9|stone','Sandstone|#ddc7ae|stone','Pietra|#585451|stone','Ivory|#fffbf4','Cement|#aaa6a0|plaster','Onyx|#2d2e2c'],
 Backsplash:['Carrara|#fff9ee|stone','Cream tile|#ffeccf|tile','Sage tile|#a4ad93|tile','Dune|#e4cdb3|plaster','Blush|#dca79a|tile','Charcoal|#393835|tile'],
 Hardware:['Brass|#e4b46e','Bronze|#8c5837','Nickel|#d9dadd','Iron|#30302e','Copper|#d88d68','Pewter|#868580'],
 Upholstery:['Oat|#f2e6d2|plaster','Cognac|#ae6940','Olive|#788064|plaster','Mist|#b8c2c1','Rose|#c99788','Onyx|#393833'],
 'Shower tile':['Blue onyx|#91afba|onyx','Black pearl|#797885|onyx','Carrara|#fffaf0|stone','Moss|#869382|onyx','Ivory|#fff9eb|tile','Cement|#939599|plaster'],
 'Bath flooring':['Checker|#f8e9d3|check','White stone|#fffdfa|stone','Charcoal|#626362|tile','Sand|#f2ddbc|tile','Sky|#9bb9c5|check','Cream|#fff6e8|tile'],
 'Office built-ins':['Blue gray|#8d9eab','Moss|#7a8367','Chalk|#eee8df','Walnut|#825539|wood','White oak|#ffe4c3|wood','Taupe|#b6a393'],
 'Interior doors':['Putty|#c5b6a2','Oyster|#e8dfd3','Chalk|#fffbf3','Sage|#808c78','Ink|#303433','White oak|#ffe5c0|wood'],
 'Vanity':['Cashmere|#d2c2b3','Walnut|#80503a|wood','White oak|#ffebce|wood','Linen|#fff7ef','Smoke|#4d4b49','Blue gray|#8d9eab'],
 Ceiling:['Pearl|#fffaf3','Ivory|#fff1da','Snow|#ffffff']
}
const metals=['Stainless|#c5c6c3','Graphite|#4f5152','Matte black|#252528','White|#fffaf2','Cream|#eadac6','Slate|#647477','Brass|#e0b368','Copper|#bc815d','Navy|#283c53']
const woods=[...options.Island,...options.Cabinetry.slice(3,6)]
const stones=[...options.Counters,...options['Shower tile'].slice(0,2),options.Cabinetry[0]]
Object.assign(options,{
 Appliances:metals,'Range hood':[options.Walls[0],...metals.slice(0,4),...woods.slice(0,3)],
 'Island top':stones,'Sink finish':[metals[2],...metals.slice(0,2),metals[3]],'Faucet finish':options.Hardware,
 'Fireplace surround':stones,'Mantel':woods,'Trim':[options.Ceiling[0],...options['Interior doors']],
 'Window frames':[metals[2],metals[3],...woods.slice(0,3)],'Entry doors':[woods[1],...options['Interior doors']],
 'Stair treads':woods,'Stair railing':options.Hardware,'Dining table':woods,'Stool fabric':[...options.Upholstery],
 'Accent pillows':['Umber|#987450|plaster',...options.Upholstery],
 'Rugs':['Jute|#d4c6ad|plaster',...options.Upholstery],
 'Vanity top':stones,'Shower fittings':[metals[2],...options.Hardware],'Bath ceramics':[options.Ceiling[0],...options.Counters],
 'Laundry appliances':[metals[3],...metals.slice(0,3)],'Door hardware':[metals[2],...options.Hardware],
 'Pendant finish':options.Hardware,'Shelving':woods,'Bar cabinet':[...options.Cabinetry],
 'Accent wall':[...options.Walls,woods[0],stones[0],stones[6]]
})
options.Flooring.push('Herringbone|#e3b480|herringbone','Parquet|#d6ac84|parquet','Diagonal|#d8b58e|diagonal','Oak LVP|#cda983|planks','Slate|#777578|slate','Terrazzo|#eadbd0|terrazzo','Concrete|#cac8c1|cement','Wool carpet|#e0cfb6|wool','Loop pile|#dfd5c9|carpet','Checker|#ffe3bd|check','Hexagon|#e1d7c9|hex','Stone|#f1e0ca|limestone')
for(let k of ['Shower tile','Bath flooring','Backsplash','Fireplace surround','Accent wall'])options[k].push('Zellige|#bdcfb9|stack','Subway|#fff7ee|subway','Porcelain|#fdfdfc|hex','Kit Kat|#89a29e|kitkat','Mosaic|#ddd6bc|mosaic','Terrazzo|#eee1d6|terrazzo','Limestone|#ead0ab|limestone','Brick|#be7452|brick','Slate|#536262|pattern')
for(let k of ['Cabinetry','Island','Bar cabinet','Vanity','Office built-ins','Interior doors','Accent wall'])options[k].push('Fluted oak|#e6b17d|reed','Ash|#d8c5b4|ash','Beadboard|#fffaed|panel')
for(let k of ['Upholstery','Rugs','Stool fabric','Accent pillows'])options[k].push('Natural linen|#f4e8da|linen','Tweed|#a0846b|wool','Velvet|#404e45|plaster')
options['Garage & porch']=['Concrete|#c1b8a8',...options.Flooring]

options['Shower floor']=[...options['Bath flooring']]
options['Drawer hardware']=options.Hardware
options['Vanity hardware']=options.Hardware
// Initialize previously linked finishes once when reading an older project.
export const legacySurfaces={
 'Bed frame':'Island','Coffee table':'Island','Nightstands':'Cabinetry',
 'Office desk':'Cabinetry','Mudroom bench':'Cabinetry','Laundry cabinets':'Cabinetry'
}
for(const [surface,prior] of Object.entries(legacySurfaces))options[surface]=[...options[prior]]
export function restoreSurfaces(out,styles){
 for(const [surface,prior] of Object.entries(legacySurfaces)){
  if(Object.hasOwn(styles,surface))continue
  out[surface]=out[prior]
  if(out.settings?.[prior])out.settings[surface]={...out.settings[prior]}
 }
 return out
}
export const defaultRelief=type=>type==='reed'?.65:0
// Finish groups retain the original base colors for existing projects.
const details={
 'Garage doors':'fffaf1','Garage door trim':'252522','Window sills':'fffaf1',
 'Entry grilles':'ae8056','Entry handles':'252522','Stair handrail':'855531',
 'Stool frames':'855531','Pendant shade':'30302b','Pendant cord':'383734',
 'Oven glass':'252522','Range controls':'383734','Cooktop surface':'252522',
 'Appliance pulls':'b4b4b2','Refrigerator handles':'383734','Appliance controls':'252522',
 'Laundry trim':'b4b4b2','Laundry glass':'252522','Plumbing trim':'b4b4b2',
 'Shower glass':'b9e0dd','Firebox':'252522','Bedding':'fffaf1','Bed throw':'967962',
 'Picture frames':'855531','Planters':'bdb19c','Storage baskets':'c9ad83',
 'Storage labels':'252522','Counter canisters':'e6d7bb','Decorative wood':'855531',
 'Serving bowl':'836345','Screens':'383734','Lamp bases':'e4b46e'
}
for(const [name,hex] of Object.entries(details))options[name]=['Original|#'+hex]
// Preserve each accent color while making the decorative meshes selectable.
export const detailNames={
 '#655b4e':'Smoked cabinet glass','#a49c8e':'Light cabinet glass',
 '#946345':'Cutting boards','#645638':'Plant stems','#59622e':'Leaves · olive',
 '#79803b':'Leaves · spring','#405326':'Leaves · deep','#889654':'Leaves · light',
 '#d5a43c':'Fruit · gold','#9d9c36':'Fruit · green','#fffaf1':'Decor · ivory',
 '#584536':'Fireplace logs','#c9b192':'Art · sand','#758076':'Art · sage',
 '#b68a6e':'Art · clay','#b8aa96':'Books · linen','#855531':'Books · leather',
 '#8e7f6c':'Books · taupe','#b4b4b2':'Monitor stand','#252522':'Drain slots',
 '#bc8156':'Art · copper','#54583d':'Art · moss'
}
for(const [color,name] of Object.entries(detailNames))options[name]=['Original|'+color]
export const defaultAngle=(surface,type)=>surface==='Island'&&type==='wood'?90:0
const pulls=['Bar','Round knob','Square knob','Mushroom','T-bar','Cup pull','Edge pull','Ring','Push to open']
export const fixtureChoices={Refrigerator:['French door','Side by side','Panel ready'],Cooktop:['Gas','Induction'],'Range hood style':['Plaster box','Chimney','Paneled'],Dishwasher:['Integrated','Exposed controls'],Sink:['Single bowl','Double bowl'],Pendants:['Dome','Globe','Cone','Brass dome'],Faucet:['Arched','Square'],'Cabinet handles':pulls,'Drawer pulls':pulls,'Vanity pulls':pulls,'Hardware size':['Standard','Small','Large'],'Cabinet fronts':['Flat','Shaker','Slim Shaker','Raised panel','Glass inset'],'Upper panels':['Smoked glass','Solid','Clear glass'],'Tub shape':['Oval','Soft rectangle'],Mirror:['Round','Rectangle'],'Basin style':['Vessel','Undermount'],'Shower head':['Rain','Square rain'],'Island edge':['Waterfall','Overhang'],'Stool style':['Upholstered','Backless'],'Laundry style':['Front load','Top load']}
export const defaults=()=>Object.fromEntries([...Object.entries(options).map(([k,v])=>[k,v[0]]),...Object.keys(fixtureChoices).map(k=>[k,0]),['day',0],['brightness',100],['lamps',true]])
const loader=new T.TextureLoader(),maps={},waiting=new WeakMap()
function requestTexture(type,apply,attempt=0){
 const entry=maps[type]??={queue:new Set()}
 if(entry.ready){apply?.(entry.ready);return}
 if(apply)entry.queue.add(apply)
 if(entry.loading)return
 entry.loading=true
 const url=asset(textures[type]+'.jpg')
 loader.load(url,map=>{
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.anisotropy=8
  map.colorSpace=T.SRGBColorSpace
  entry.ready=map
  for(const fn of entry.queue)fn(map)
  entry.queue.clear()
 },undefined,()=>{
  entry.loading=false
  if(attempt<2)setTimeout(()=>requestTexture(type,null,attempt+1),750*(attempt+1))
  else{
   delete maps[type]
   for(const fn of entry.queue)fn(null)
   entry.queue.clear()
  }
 })
}
export function finish(material,value,render,setting={},fabrics={}){
 const [,color,type]=value.split('|')
 material.color.set(color)
 if(material.userData.base===undefined)material.userData.base=material.roughness
 material.roughness=setting.roughness??material.userData.base
 const photo=fabrics[setting.photo]
 if(material.map?.userData.privateCopy)material.map.dispose()
 // Until the image is decoded, show the tint without an empty WebGL sampler.
 waiting.get(material)?.()
 material.map=material.bumpMap=null
 material.bumpScale=0
 material.needsUpdate=true
 if(!photo&&!Object.hasOwn(textures,type))return
 let active=true
 function cancel(){
  active=false
  waiting.delete(material)
  material.removeEventListener('dispose',cancel)
 }
 function apply(map){
  if(!active){if(photo)map?.dispose();return}
  cancel()
  if(!map)return
  if(photo){
   map.colorSpace=T.SRGBColorSpace
   map.wrapS=map.wrapT=T.RepeatWrapping
   map.userData.privateCopy=true
  }
  const angle=setting.angle??defaultAngle(material.name,type)
  if(setting.repeat||angle){
   if(!photo)map=map.clone()
   map.userData.privateCopy=true
   map.repeat.setScalar(setting.repeat||1)
   map.center.set(.5,.5)
   map.rotation=angle*Math.PI/180
  }
  material.map=map
  const relief=setting.relief??defaultRelief(type)
  material.bumpMap=relief?map:null
  material.bumpScale=relief*.005
  material.needsUpdate=true
  render()
 }
 waiting.set(material,cancel)
 material.addEventListener('dispose',cancel)
 if(photo)loader.load(photo,apply,undefined,()=>apply(null))
 else requestTexture(type,apply)
}
export function build(plan,design,walk,render,level=0,fabrics={}){
 const root=new T.Group(),mirrors=[],mats={},ceil=new T.Group(),batches=new Map(),stairBelow=new T.Group()
 let parent=root,section=root,height=plan.height,seed=41
 const rng=()=> (seed=seed*16807%2147483647)/2147483647
 root.add(ceil)
 function material(k){
 if(!mats[k]){
 let metal=['Appliance pulls','Plumbing trim','Laundry trim','Lamp bases','Drawer hardware','Vanity hardware','Hardware','Appliances','Faucet finish','Pendant finish','Shower fittings','Laundry appliances','Door hardware','Stair railing','Sink finish','Monitor stand','#383734'].includes(k)
 let m=mats[k]=new T.MeshStandardMaterial({roughness:metal?.29:k==='Counters'?.26:.77,metalness:metal?.82:0})
 m.name=k;if(k==='#edeff1'){m.metalness=1;m.roughness=.045}if(k==='Appliances'||k==='Monitor stand'){m.metalness=.55;m.roughness=.35}
 if(k.startsWith('accent:'))finish(m,design.accents[k.slice(7)],render,design.settings?.[k],fabrics);else if(options[k])finish(m,design[k],render,design.settings?.[k],fabrics)
 else if(k==='Light'){m.color.set('#fff7e4');m.emissive.set('#ffda91');m.emissiveIntensity=design.lamps?2:0}
 else m.color.set(k==='Concrete'?'#c1b8a8':k)
 }
 if(k==='Shower glass'){
  const m=mats[k]
  m.transparent=true;m.opacity=.2;m.depthWrite=false;m.side=T.DoubleSide
 }
 return mats[k]}
 function group(x,y,z,r=0){let g=new T.Group();parent.add(g);g.position.set(x,y,z);g.rotation.y=r;return g}
 function mesh(geo,x,y,z,k){let o=new T.Mesh(geo,material(detailNames[k]||k));o.position.set(x,y,z);parent.add(o);return o}
 function box(x,y,z,w,h,d,k,r=0){
 let geo=r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d)
 if(options[k]||detailNames[k]||k.startsWith('accent:')){
 let {uv,position:p,normal:n}=geo.attributes,s=k==='Bath flooring'?8:k==='Shower tile'?8:k==='Flooring'?9:k==='Walls'?6:k==='Cabinetry'||k==='Island'||legacySurfaces[k]||['Vanity','Office built-ins','Bar cabinet'].includes(k)?4:8
 let u=k==='Flooring'?x/s:rng(),v=k==='Flooring'?z/s:rng()
 for(let i=0;i<p.count;i++)uv.setXY(i,u+(Math.abs(n.getX(i))>.6?p.getZ(i):p.getX(i))/s,v+(Math.abs(n.getY(i))>.6?p.getZ(i):p.getY(i))/s)
 }
 return mesh(geo,x,y,z,k)}
 const cyl=(x,y,z,r,h,k,b=r)=>mesh(new T.CylinderGeometry(r,b,h,r<.04?10:32),x,y,z,k)
 function ball(x,y,z,a,b,c,k){let o=mesh(new T.SphereGeometry(1,a<=.07?7:20,a<=.07?5:14),x,y,z,k);o.scale.set(a,b,c);return o}
 function rod(a,b,r,k){let v=new T.Vector3(...b).sub(new T.Vector3(...a)),o=cyl(...a,r,v.length(),k);o.position.addScaledVector(v,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o}
 const brass='Hardware',oak='Cabinetry',top='Counters',linen='Upholstery',dark='#252522',white='#fffaf1',steel='#b4b4b2',brown='#855531',black='#383734'
 for(let [x,z,a,b,k] of plan.slabs)box((x+a)/2,-.08,(z+b)/2,a-x,.16,b-z,k==='Concrete'?'Garage & porch':k||'Flooring')
 for(const [x,y,z,a,h,b,k] of plan.blocks||[]){
  const cx=(x+a)/2,cz=(z+b)/2
  const laundry=k==='Cabinetry'&&/laundry/i.test(plan.rooms[roomAt(plan,cx,cz)]?.[0])
  box(cx,(y+h)/2,cz,a-x,h-y,b-z,laundry?'Laundry cabinets':k)
 }
 if(plan.tiles){
 for(let [x,z,a,b] of plan.tiles)box((x+a)/2,.006,(z+b)/2,a-x,.012,b-z,'Bath flooring')
 }else for(let [name,,,,,l,t,r,u] of plan.rooms)if(/bath|laundry|powder/i.test(name))box((l+r)/2,.006,(t+u)/2,r-l,.012,u-t,'Bath flooring')
 parent=ceil
 for(let [x,z,a,b,h=height] of plan.ceilings){
 box((x+a)/2,h+.09,(z+b)/2,a-x,.18,b-z,'Ceiling')
 if(h>height&&!plan.rise){
 const cy=(h+height)/2
 for(let i of [x,a])box(i,cy,(z+b)/2,.12,h-height,b-z,'Walls')
 if(h<height+4){for(let j of [z,b])box((x+a)/2,cy,j,a-x,h-height,.12,'Walls')}
 else {let length=plan.items.find(i=>i[0]==='stairs');if(length)box((x+length[1])/2,cy,b,length[1]-x,h-height,.12,'Walls')}
 }}

 parent=root
 for(let [wallIndex,[x,z,a,b,gaps=[],h=height,styleTag,thickness=.375,base=0]] of plan.walls.entries()){
 let length=Math.hypot(a-x,b-z)
 if(base)parent=ceil
 parent=group(x,0,z,-Math.atan2(b-z,a-x))
 function wall(l,r,y,t){if(r-l<.001||t<=y)return
 // Batch wall extensions with the ceiling so the cutaway reveals neighboring rooms.
 if(!base&&plan.rise&&t>height&&y<height){
 wall(l,r,y,height)
 const original=parent
 parent=ceil
 parent=group(x,0,z,-Math.atan2(b-z,a-x))
 wall(l,r,height,t)
 parent=original
 return
 }
 box((l+r)/2,(y+t)/2,0,r-l,t-y,thickness,'Walls')
 for(let side of [0,1]){
 let id=level+'-'+wallIndex+'-'+side
 if(design.accents?.[id])box((l+r)/2,(y+t)/2,(side?1:-1)*(thickness/2+.0035),r-l,t-y,.005,'accent:'+id)
 }
 if(!y)box((l+r)/2,.225,0,r-l,.45,thickness+.075,'Trim')
 }
 if(styleTag==='clerestory'){
 let left=0
 for(let center of gaps.length?gaps.map(([p])=>p-x):[3.85,10.16,16.35]){
 wall(left,center-2.5,base||10,h);wall(center-2.5,center+2.5,base||10,12);wall(center-2.5,center+2.5,18,19.5)
 for(let j of [-2.5,0,2.5])box(center+j,15,0,.09,6,.18,'Window frames')
 for(let j of [12,18])box(center,j,0,5,.09,.22,'Window frames')
 left=center+2.5}
 wall(left,length,base||10,h);parent=root;continue}
 let last=0
 for(let [p,w,s=0,style,head=8,swing] of [...gaps].sort(([p],[q])=>(p-q)*(x===a?b-z:z===b?a-x:1))){
 let mid=x===a?(p-z)*Math.sign(b-z):z===b?(p-x)*Math.sign(a-x):p,l=mid-w/2,r=mid+w/2,t=Math.min(h,head)
 wall(last,l,base,h);wall(l,r,t,h);wall(l,r,base,s)
 let k=s?'Window frames':'Trim'
 for(let j of [l,r])box(j,(t+s)/2,0,.105,t-s,.44,k)
 box(mid,t,0,w,.12,.44,k)
 if(s){box(mid,s,0,w,.13,.57,'Window sills');box(mid,t-Math.min(1.65,(t-s)/2),0,w,.06,.11,'Window frames')
 for(let i=1;i<Math.round(w/2.6);i++)box(l+i*w/Math.round(w/2.6),(s+t)/2,0,.085,t-s,.15,'Window frames')}
 if(!s&&!style&&w>2&&w<3.6){
 for(let j of [l,r])box(j,(t-.2)/2,0,.215,t-.2,.485,'Trim',.015)
 box(mid,t-.12,0,w+.24,.24,.48,'Trim',.014)
 let saved=parent
 if(swing!==0){
 let closet=plan.items.some(([kind,bx,bz])=>kind==='bed'&&Math.abs(bx-x-mid)<3&&bz-z>0&&bz-z<5&&z===b);const right=Math.abs(swing)===2
 parent=group(right?r-.1:l+.1,0,0,swing===undefined?(closet?1.49:-1.545):(right?Math.PI:0)+(right?1:-1)*Math.sign(swing)*1.545)
 parent.scale.y=t/8
 box(w/2-.1,3.89,0,w-.22,7.72,.13,'Interior doors')
 for(let j of [-1,1]){
 for(let f of [1.61,4.46,6.77])for(let i of [-1,1]){
 let xx=(w-.2)*(.5+i*.209),hh=f<6?2.46:1.4,ww=(w-.2)*.384
 for(let edge of [-1,1]){
 box(xx+edge*ww/2,f,j*.09,.065,hh,.05,'Interior doors')
 box(xx,f+edge*hh/2,j*.09,ww,.065,.05,'Interior doors')}}
 ball(w-.45,3,j*.19,.104,.104,.11,'Door hardware')}
 parent=saved}}
 if(style==='entry'){
 const jamb=parent
 for(let i of [-1,1]){
 let X=mid+i*w/4
 if(swing){parent=jamb;parent=group(mid+i*w/2,0,0,-i*1.54);X=-i*w/4}
 for(let j of [-1,1])box(X+j*(w/4-.145),4,0,.29,8,.22,'Entry doors')
 box(X,1.04,0,w/2,2.08,.21,'Entry doors');box(X,7.85,0,w/2,.3,.22,'Entry doors')
 box(X,6.4,0,w/2,.075,.17,'Entry grilles');box(X,4.9,0,.065,5.9,.17,'Entry grilles')
 box(swing?X-i*(w/4-.17):mid+i*.17,3.48,-.18,.088,1.25,.12,'Entry handles')}
 parent=jamb
 }else if(style){box(mid,4,0,w,8,.14,'Garage doors');for(let i=1;i<5;i++)box(mid,i*1.6,0,w,.035,.16,'Garage door trim')}
 last=r}
 wall(last,length,base,h);parent=root
 }
 function plant(x,y,z,s=1){
 let save=parent;parent=group(x,y,z);parent.scale.setScalar(s)
 cyl(0,.32,0,.32,.64,'Planters',.26);ball(0,.36,0,.375,.33,.375,'Planters');cyl(0,.67,0,.21,.15,'Planters')
 for(let j=0;j<10;j++){
 let a=j*2.4,r=.25+rng()*.82,X=r*Math.cos(a),Z=r*Math.sin(a),Y=1.45+rng()*1.05
 rod([0,.6,0],[X,Y,Z],.012,'#645638')
 for(let i=0;i<8;i++){let t=.38+i*.09,B=a+(i%2?1:-1)
 let leaf=ball(X*t+.1*Math.cos(B),.6+(Y-.6)*t+.07,Z*t+.1*Math.sin(B),.07,.20,.027,['#59622e','#79803b','#405326','#889654'][i%4]);leaf.rotation.order='YXZ';leaf.rotation.y=-B;leaf.rotation.z=-1.12+rng()*.6}
 }parent=save}
 function pendant(x,z,y=6.4){
 cyl(x,(height+y)/2,z,.023,height-y,'Pendant cord');cyl(x,height-.05,z,.22,.1,'Pendant finish');cyl(x,y+.35,z,.11,.45,'Pendant finish')
 let type=design.Pendants
 if(type===0||type===3){let shade=mesh(new T.SphereGeometry(.78,40,16,0,Math.PI*2,0,1.52),x,y-.28,z,type===3?'Pendant finish':'Pendant shade');shade.scale.y=.82;cyl(x,y-.26,z,.784,.046,'Pendant finish')}
 if(type===2)cyl(x,y,z,.22,.85,'Pendant finish',.75)
 ball(x,y-.26,z,type===1?.57:.28,type===1?.57:.22,type===1?.57:.28,'Light')
 }
 function tap(x,y,z){
 let k='Faucet finish'
 cyl(x,y+.345,z,.065,.69,k);cyl(x,y+.04,z,.12,.08,k)
 if(!design.Faucet)mesh(new T.TorusGeometry(.34,.052,12,28,Math.PI),x,y+.69,z+.34,k).rotation.y=-Math.PI/2
 else {cyl(x,y+.83,z,.06,.34,k);rod([x,y+1,z],[x,y+1,z+.68],.06,k)}
 cyl(x,y+.68,z+.68,.077,design.Faucet?.68:.29,k);rod([x,y+.13,z],[x+.23,y+.46,z],.027,k)}
 function frame(x,y,z,w,h,k){
 let edge=Math.min(design['Cabinet fronts']===2?.077:.165,h*.17,w*.13)
 for(let i of [-1,1]){
 box(x+i*(w-edge)/2,y,z,edge,h,.075,k,.009)
 box(x,y+i*(h-edge)/2,z,w-2*edge,edge,.074,k,.009)}
 }
 function panel(x,y,z,w,h,k=oak,side=0){
 box(x,y,z,w-.018,h-.025,.1,k,.018)
 const upperGlass=(y>8.8||height<=9&&y===6.82&&k===oak)&&design['Upper panels']!==1
 if(design['Cabinet fronts']||upperGlass){
 frame(x,y,z+.076,w-.035,h-.043,k)
 const inset=design['Cabinet fronts']===4&&h>2
 if(upperGlass||inset){
 box(x,y,z+.056,w-.39,h-.41,.012,design['Upper panels']===2?'#a49c8e':'#655b4e')
 if(inset)box(x,y,z+.076,w-.33,.06,.045,k)
 }
 else if(design['Cabinet fronts']===3)box(x,y,z+.072,w-.41,h-.43,.063,k,.03)
 }
 let X=x+side*(w/2-.19),Y=y+(h>4&&side?-1.2:side?(y<3?.79:-.99):h<1.5?0:h/2-.21)
 let vanity=k==='Vanity',drawer=h<1.5&&y<4,key=vanity?'Vanity pulls':drawer?'Drawer pulls':'Cabinet handles'
 let type=design[key],m=vanity?'Vanity hardware':drawer?'Drawer hardware':brass,size=[1,.72,1.28][design['Hardware size']]
 let origin=parent;parent=group(X,Y,z+.11);parent.scale.setScalar(size)
 if(type===0){
 box(0,0,.087,side?.045:.69,side?.72:.045,.054,m,.015)
 for(let d of [-.26,.26])box(side?0:d,side?d:0,.025,.04,.04,.11,m)}
 if(type>0&&type<5||type===7)rod([0,0,-.055],[0,0,.11],.036,m)
 if(type===1)ball(0,0,.1,.073,.073,.075,m)
 if(type===2)box(0,0,.108,.15,.15,.079,m,.015)
 if(type===3)ball(0,0,.113,.1,.1,.052,m)
 if(type===4)rod([-.137,0,.1],[.137,0,.1],.031,m)
 if(type===5)mesh(new T.SphereGeometry(.165,24,12,0,Math.PI,0,Math.PI/2),0,-.06,.01,m).scale.set(1.38,.87,.91)
 if(type===6)box(0,0,.034,side?.09:.48,side?.48:.09,.12,m,.016)
 if(type===7)mesh(new T.TorusGeometry(.105,.018,12,28),0,-.1,.1,m)
 parent=origin
 }
 function stool(x,z,y=2.1){
 cyl(x,y,z,.66,.17,'Stool fabric');ball(x,y+.08,z,.65,.085,.65,'Stool fabric')
 cyl(x,y-.14,z,.63,.13,'Stool frames')
 for(let i of [-1,1])for(let j of [-1,1])rod([x+i*.45,0,z+j*.45],[x+i*.325,y-.16,z+j*.325],.054,'Stool frames')
 for(let i of [-1,1]){rod([x+i*.405,.63,z-.405],[x+i*.405,.63,z+.405],.032,brass);rod([x-.405,.63,z+i*.405],[x+.405,.63,z+i*.405],.032,brass)}
 }
 function kitchen(){
 const south=plan.appliancePlacement==="south-start"
 const topHeight=Math.min(10,height)
 // Range wall faces the island
 let save=parent
 const parts=kitchenParts(plan)
 function fitPart([x,z,w,d],cx,cz,width,depth){
  parent=save
  parent=group(x-w/width*cx,0,z-d/depth*cz)
  parent.scale.set(w/width,1,d/depth)
 }
 if(south)fitPart(parts.range,6,0,2.3,14)
 parent=group(6,0,0,-Math.PI/2)
 const offset=plan.rangeOffset||0,half=(plan.rangeWidth||2)/2
 box(south?0:-1.15,4,-.69,south?14:11.7,2,.13,'Backsplash')
 box(south?0:-1.15,1.58,.02,south?14:11.7,2.72,1.93,oak)
 box(south?0:-1.15,.115,0,south?13.94:11.64,.23,1.58,oak)
 box(south?0:-1.15,2.96,.05,south?14:11.7,.14,2.3,top,.025)
 for(let i of [-3,-2,-1,1,2,3]){
 const bay=(7-half-Math.sign(i)*offset)/3
 const cx=offset+Math.sign(i)*half+(i-Math.sign(i)*.5)*bay
 const before=parent
 if(i===3&&!south)continue
 parent=group(cx-bay*i,0,0);parent.scale.x=bay/2
 for(let j=0;j<3;j++)panel(i*2,.72+j*.862,1.04,2,.856)
 for(let j of [-.5,.5])panel(i*2+j,6.82,.37,1,3.73,oak,-2*j)
 box(i*2,6.82,-.24,1.99,3.74,1.1,oak)
 box(i*2,4.92,.13,1.96,.04,.38,'Light');parent=before
 }
 if(topHeight>9){
 box(0,9.31,-.19,14,1.38,1.25,oak)
 for(let i=-3;i<4;i++)panel(i*2,9.31,.51,2,1.34)
 box(0,9.81,.58,14,.15,.22,oak,.024);box(0,9.955,.58,14,.12,.39,oak,.016)
 }else box(0,8.8,-.14,14,.4,1.42,oak)
 const runRoot=parent
 parent=group(offset,0,0);parent.scale.x=half
 if(design['Range hood style']===1){box(0,7,.08,1.23,3.6,1.16,'Appliances',.045);cyl(0,5.45,.08,.72,.63,'Appliances',1.23)}
 else if(design['Range hood style']===2){box(0,6.83,-.21,2,3.74,1.22,oak);for(let j of [-1,1])panel(j*.5,6.83,.52,1,3.72,oak,-j)}
 else box(0,6.83,.08,2.03,3.74,1.85,'Range hood',.07);box(0,5.04,.12,2.49,.18,2,'Range hood')
 box(0,1.59,.17,2.03,2.9,2.16,'Appliances',.04);box(0,1.39,1.27,1.85,1.84,.05,'Oven glass',.04)
 box(0,2.32,1.38,1.87,.085,.14,'Appliance pulls',.03)
 for(let i=-2;i<3;i++)cyl(i*.381,2.72,1.34,.115,.16,'Range controls').rotation.x=Math.PI/2
 if(design.Cooktop){
 box(0,3.074,0,2,.055,1.95,'Cooktop surface',.018)
 for(let i of [-.49,.49])for(let j of [-.48,.48])mesh(new T.TorusGeometry(.336,.01,6,32),i,3.106,j,'Appliance pulls').rotation.x=Math.PI/2
 }else for(let i of [-.48,.48])for(let j of [-.43,.48]){cyl(i,3.08,j,.365,.08,'Cooktop surface');for(let t of [-.2,.2])box(i+t,3.14,j,.04,.08,.74,'Range controls')}
 const rangeWall=runRoot
 if(south){fitPart(parts.fridge,-6.205,8.74,2.51,2.27);parent=group(-.205,0,8.74,Math.PI)}
 else parent=group(0,0,.34)
 const integrated=design.Refrigerator===2,side=design.Refrigerator===1,finish=integrated?oak:'Appliances'
 box(6,4.33,0,2.51,8.62,2.27,finish,.04)
 for(let i of [-1,1]){
 if(integrated)panel(6+i*.62,5.4,1.23,1.24,6.33,oak,-i)
 else{
 box(6+i*.62,side?4.28:5.4,1.23,1.22,side?8.35:6.33,.11,finish,.03)
 box(6+i*.14,4.6,1.4,.055,side?4.8:2.7,.11,'Refrigerator handles')}
 }
 if(!side)for(let i=0;i<2;i++){
 box(6,.65+i*1.08,1.23,2.46,1.045,.12,finish,.024)
 box(6,.92+i*1.08,1.37,2.15,.062,.12,integrated?brass:'Appliance pulls',.018)}
 else{box(5.33,4.18,1.31,.81,1.36,.04,'Appliance controls');box(5.33,3.56,1.43,.82,.07,.28,'Appliance pulls')}
 
 if(south){
 if(topHeight>9){
 box(6,9.35,.01,2.53,1.23,2.28,oak)
 for(let i of [-1,1])panel(6+i*.63,9.35,1.18,1.24,1.22,oak)
 }else box(6,8.86,0,2.53,.28,2.28,oak)
 box(4.69,topHeight/2,0,.095,topHeight,2.37,oak)
 }
 parent=rangeWall
 for(let i=0;i<3;i++){let x=-4.7+i*.54;cyl(x,3.43,.6,.23,.8-i*.12,'Counter canisters');cyl(x,3.86-i*.06,.6,.24,.08,'Decorative wood')}
 for(let i of [0,1]){box(2.6+i*.63,3.78,-.0+.94-i*.16,1,1.49-i*.36,.09,i?'Decorative wood':'#946345',.04).rotation.x=-.14;cyl(2.6+i*.63,4.6-i*.18,.79-i*.16,.11,.38,'Decorative wood')}
 plant(offset?1.05:-2.35,3.04,.48,.65)
 parent=save
 fitPart(parts.island,-1.85,0,5.07,8.9)
 const islandRoot=parent
 const island='Island top'
 box(-1.5,.08,0,3.55,.16,8.43,'Island')
 box(-1.5,1.14,0,3.8,1.97,8.58,'Island')
 box(.3,2.49,0,.2,.79,8.58,'Island')
 for(let side of [-1,1])box(-.68,2.49,side*4.22,1.92,.79,.14,'Island')
 box(-2.58,2.49,0,1.64,.79,8.58,'Island')
 // One continuous face. Its finish supplies the grain or fluting.
 box(-3.43,1.54,0,.06,2.7,8.58,'Island')
 // Cut the sink aperture through the worktop so the bowls sit below it.
 box(-2.9375,2.967,0,2.895,.19,8.9,island)
 box(.3375,2.967,0,.695,.19,8.9,island)
 for(let s of [-1,1]){
 const depth=3.4-s*.55
 box(-.75,2.967,s*(4.45-depth/2),1.48,.19,depth,island)
 if(!design['Island edge'])box(-1.85,1.49,s*4.36,5.06,2.98,.16,island,.025)
 }
 if(design.Sink){
 for(let i of [-1,1])vessel(-.75,2.28,.55+i*.54,1.65,1.08,.8,'Sink finish',.22)
 box(-.75,3.05,.55,1.61,.06,.09,'Sink finish')
 }else vessel(-.75,2.28,.55,1.65,2.25,.8,'Sink finish',.22)
 let p=parent;parent=group(-1.76,3.06,.55,Math.PI/2);tap(0,0,0);parent=p
 parent=group(.462,0,0,Math.PI/2)
 for(let x of [-3.265,-1.235,.795])panel(x,1.54,0,2.02,2.64,'Island')
 if(design.Dishwasher){
 box(3.05,1.51,0,2.44,2.72,.12,'Appliances',.025)
 box(3.05,2.62,.08,2.38,.18,.1,'Appliance controls')
 box(3.05,2.36,.18,1.9,.08,.13,'Appliance pulls',.02)
 }else panel(3.05,1.54,0,2.44,2.64,'Island')
 parent=islandRoot
 for(let i of [-2.74,0,2.74]){stool(-4.8,i);if(!design['Stool style'])box(-5.44,2.58,i,.34,1.52,1.42,'Stool fabric',.165).rotation.z=.13}
 for(let i of [-2.1,2.1])pendant(-2.05,i,6.67)
 plant(-2.48,3.062,-2.94,1.05)
 cyl(-2.3,3.22,2.85,.63,.29,'Serving bowl',.34)
 for(let j=0;j<6;j++)ball(-2.3+.38*Math.sin(j*2),3.42+rng()*.1,2.85+.32*Math.cos(j*2),.18,.17,.18,j%2?'#9d9c36':'#d5a43c')
 fitPart(parts.bar,south?-2.04:-3.39,8.74,south?5.7:8.4,2.1)
 const barRoot=parent
 const span=south?5.70:8.4,center=.81-span/2
 box(center,.1,8.74,span-.15,.2,1.65,'Bar cabinet')
 box(center,1.55,8.74,span,2.73,1.9,'Bar cabinet');box(center,2.99,8.74,span+.05,.14,2.1,top)

 const count=south?3:4
 parent=group(center,0,7.75,Math.PI)
 for(let j=0;j<count;j++)panel((j-(count-1)/2)*span/count,1.56,0,span/count,2.62,'Bar cabinet')
 parent=barRoot
 if(south){plant(-3.83,3.08,8.6,.68);box(-.6,4.01,8.98,1.85,1.83,1.22,'Appliances',.07);box(-.6,4,8.35,1.65,1.46,.07,'Appliance controls',.045);cyl(-.6,3.41,8.16,.21,.42,white)}
 }
 function bed(){
 for(let i of [-1,0,1]){
 box(i*1.76,6.1,-3.74,1.64,2.27,.075,'Picture frames')
 box(i*1.76,6.1,-3.687,1.53,2.16,.039,white)
 ball(i*1.76,6.23-i*.16,-3.65,.54,.59,.016,['#c9b192','#758076','#b68a6e'][i+1])
 }
 box(0,.58,0,5.8,1.12,7,'Bed frame',.12);box(0,2,-3.53,6,4,.34,linen,.16)
 box(0,1.45,0,5.8,.75,6.97,'Bedding',.25);box(0,1.84,1,6.03,.45,5.38,linen,.2)
 box(0,2.09,2.27,6.07,.16,1.45,'Bed throw',.08)
 for(let i of [-1,1]){box(i*1.4,2,-2.4,2.5,.58,1.56,'Bedding',.27).rotation.x=.16;box(i*4.15,1,-2.4,1.83,2,1.75,'Nightstands',.06);cyl(i*4.15,2.53,-2.4,.14,1,'Lamp bases');cyl(i*4.15,3.17,-2.4,.45,.74,'Light',.64)}
 box(0,.025,1,10,.045,8,'Rugs')}
 function sofa(){box(0,.58,0,9,1.1,3.1,linen,.22)
 for(let i of [-1,0,1]){box(i*2.72,1.22,0,2.7,.6,2.9,linen,.2);box(i*2.72,2,1.26,2.7,2.31,.63,linen,.26).rotation.x=.12}
 for(let i of [-1,1]){box(i*4.36,1,0,.62,2,3.2,linen,.17);box(i*3.3,2,.49,1.52,1.48,.59,'Accent pillows',.26).rotation.z=i*.28}}
 function shelves(){
 for(let i=0;i<6;i++)box(0,.35+i*1.48,0,7,.12,1.73,'Shelving')
 for(let i of [-1,1])box(i*3.44,3.92,0,.14,7.8,1.75,'Shelving')
 for(let i=0;i<14;i++){let y=.42+Math.floor(i/3)*1.48,x=i%3*2.1-2.1;box(x,y+.45,0,1.69,.9,1.52,i%2?'Storage baskets':linen,.08);box(x,y+.63,.77,.48,.09,.03,'Storage labels')}}
 // Revolve the profile from the outside foot over the rim to the drain.
 // A shallow superellipse gives the alcove bath and sink softly squared corners.
 function vessel(x,y,z,w,d,h,k,power=1){
 const points=[],uv=[],indices=[],steps=64
 const profile=[[.78,0],[.87,.04],[.98,.82],[1,.96],[.99,1],[.91,1],[.89,.97],[.87,.84],[.75,.26],[.7,.18],[.61,.15],[0,.15]]
 const curve=n=>Math.sign(n)*Math.abs(n)**power
 for(let [j,[r,t]] of profile.entries()){
 for(let i=0;i<=steps;i++){
 const a=2*Math.PI*i/steps
 points.push(w/2*r*curve(Math.cos(a)),h*t,d/2*r*curve(Math.sin(a)))
 uv.push(i/steps,j/(profile.length-1))
 if(i===steps||j===profile.length-1)continue
 const v=j*(steps+1)+i,next=v+steps+1
 indices.push(v,next,v+1,next,next+1,v+1)
 }}
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(indices);g.computeVertexNormals()
 mesh(g,x,y,z,k)
 cyl(x,y+.15*h+.01,z,Math.min(.115,w*.08),.02,'Plumbing trim')
 }
 function vanity(){
 const under=design['Basin style']===1
 box(0,1.28,0,2.82,2.51,1.7,'Vanity')
 for(let i of [-1,1])panel(i*.7,1.4,.91,1.4,2.68,'Vanity',-i)
 if(under){
 for(let s of [-1,1]){
 box(s*1.165,2.92,0,.56,.2,1.94,'Vanity top')
 box(0,2.92,.13+s*(.75-s*.065),1.77,.2,.44-s*.13,'Vanity top')
 }
 vessel(0,2.48,.13,1.94,1.22,.54,'Bath ceramics',.36)
 }else{
 box(0,2.92,0,2.89,.2,1.94,'Vanity top',.025)
 vessel(0,3.02,.13,1.8,1.1,.42,'Bath ceramics')
 }
 tap(0,3.02,-.65)
 const anchor=new T.Object3D()
 anchor.position.set(0,5.56,design.Mirror?-.745:-.735)
 parent.add(anchor);mirrors.push(anchor)
 const rim='Vanity hardware'
 if(design.Mirror){
 box(0,5.56,-.87,2.52,3.15,.1,rim,.035)
 box(0,5.56,-.79,2.39,3.02,.08,'#edeff1',.03)
 }else{
 cyl(0,5.56,-.87,1.28,.12,rim).rotation.x=Math.PI/2
 cyl(0,5.56,-.78,1.2,.08,'#edeff1').rotation.x=Math.PI/2
 }
 box(0,7.49,-.82,.46,.23,.18,rim,.035)
 rod([-1,7.49,-.67],[1,7.49,-.67],.078,'Light')
 }
 function toilet(){
 const k='Bath ceramics'
 cyl(0,.36,-.09,.44,.7,k,.49).scale.z=1.42
 ball(0,.92,.09,.69,.49,.94,k)
 cyl(0,1.34,.1,.68,.095,k).scale.z=1.37
 cyl(0,1.423,.1,.69,.065,k).scale.z=1.38
 box(0,1.79,-.86,1.44,1.56,.65,k,.12)
 box(0,2.57,-.86,1.49,.09,.7,k,.044)
 cyl(0,2.625,-.86,.1,.03,'Plumbing trim')
 }
 function freestandingTub(){
 vessel(0,.015,0,3,5.7,1.98,'Bath ceramics',design['Tub shape']?.48:1)
 const k='Faucet finish'
 cyl(-1.64,.08,0,.17,.15,k)
 cyl(-1.64,1.35,0,.076,2.68,k)
 rod([-1.64,2.68,0],[-.82,2.68,0],.078,k)
 cyl(-.82,2.6,0,.08,.24,k)
 rod([-1.64,2.36,0],[-1.64,2.36,.29],.044,k)
 }
 function mixer(x,y,z,rotation=0){
 const origin=parent;parent=group(x,y,z,rotation)
 cyl(0,0,0,.215,.105,'Shower fittings').rotation.x=Math.PI/2
 cyl(0,0,.095,.094,.12,'Shower fittings').rotation.x=Math.PI/2
 rod([0,0,.155],[0,-.27,.155],.039,'Shower fittings')
 parent=origin
 }
 function head(x,y,z){
 const k='Shower fittings'
 if(design['Shower head'])box(x,y,z,.93,.09,.93,k,.025)
 else cyl(x,y,z,.46,.1,k)
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)if(i*i+j*j<=6)cyl(x+i*.15,y-.054,z+j*.15,.02,.016,'Plumbing trim')
 }
 function tub(){
 const k='Shower fittings'
 vessel(0,.02,0,3.12,4.76,1.78,'Bath ceramics',.25)
 box(1.48,.87,0,.14,1.71,4.76,'Bath ceramics',.04)
 for(let i of [-1,1])box(0,.87,2.3*i,3.08,1.71,.14,'Bath ceramics',.04)
 box(-1.52,4.9,0,.1,6.24,4.76,'Shower tile')
 for(let i of [-1,1])box(0,4.9,i*2.34,3.12,6.24,.08,'Shower tile')
 rod([0,2.2,-2.21],[0,7,-2.21],.04,k)
 rod([0,7,-2.21],[0,7,-1.3],.045,k)
 head(0,6.93,-1.3)
 rod([0,2.44,-2.27],[0,2.44,-1.67],.077,k)
 cyl(0,2.36,-1.67,.078,.2,k)
 mixer(0,3.36,-2.23)
 }
 function shower(){
 const k='Shower fittings'
 box(0,.12,0,3.3,.23,4.8,'Shower tile')
 box(-1.59,4,0,.09,8,4.8,'Shower tile')
 for(let s of [-1,1])box(0,4,s*2.36,3.26,8,.07,'Shower tile')
 box(0,.255,0,3.2,.02,4.6,'Shower floor')
 box(.2,.28,.3,.38,.03,.38,'Plumbing trim')
 for(let i=-2;i<=2;i++)box(.2+i*.063,.298,.3,.024,.01,.29,dark)
 rod([-1.44,3.6,0],[-1.44,7,0],.05,k)
 rod([-1.44,7,0],[0,7,0],.05,k)
 head(0,6.91,0);mixer(-1.475,3.6,0,Math.PI/2)
 for(let s of [-1,1])rod([1.59,0,s*2.31],[1.59,7.7,s*2.31],.045,k)
 box(1.59,7.7,0,.08,.08,4.7,k)
 box(1.55,.34,0,.17,.2,4.65,'Shower tile')
 box(1.59,4,-1.16,.035,7.2,2.28,'Shower glass')
 box(1.59,4,1.16,.035,7.2,2.28,'Shower glass')
 for(let y of [3,4.25])rod([1.52,y,.24],[1.74,y,.24],.033,k)
 rod([1.74,3,.24],[1.74,4.25,.24],.035,k)
 }
 function bench(){box(0,.83,0,6.9,1.64,1.75,'Mudroom bench');box(0,1.76,0,6.93,.22,1.82,linen,.09);for(let i=-2;i<=2;i++)cyl(i*1.27,5.67,-.83,.08,.29,brass).rotation.x=Math.PI/2}
 function art(){box(0,5.3,0,4,4.8,.1,'Picture frames');box(0,5.3,.07,3.8,4.6,.04,linen);ball(-.42,5.79,.1,1.12,1.12,.02,'#bc8156');box(.67,4.2,.13,1.7,2.1,.04,'#54583d')}
 const items={kitchen,bed,shelves,vanity,toilet,shower,tub,bathtub:tub,freestandingTub,bench,art,plant:()=>plant(0,0,0,2.28),
 dining(){
 box(0,2.54,0,7.7,.26,3.45,'Dining table',.12)
 for(let i of [-1,1]){cyl(i*2.43,1.23,0,.65,2.46,'Dining table',.84)
 for(let j of [-2.46,0,2.46]){stool(j,2.27*i,1.44);box(j,2.3,i*2.88,1.37,1.9,.24,linen,.12)}}
 plant(0,2.68,0,.76);pendant(0,0,6)},
 living(){
 box(0,.04,1,13,.08,11,'Rugs');let save=parent;parent=group(0,0,5);sofa();parent=save;parent=group(-6,0,0,-Math.PI/2);sofa();parent=save
 cyl(0,1.2,0,2.1,.23,'Coffee table');cyl(0,.55,0,1.44,1.1,'Coffee table');plant(0,1.32,0,.6)
 box(0,4.9,-9.6,6.1,9.8,1.52,'Fireplace surround');box(0,2,-8.8,5.7,2.5,.16,'Firebox')
 for(let j=0;j<9;j++)rod([-2.3+j*.5,1.04,-8.63],[-1.62+j*.4,1.23,-8.58],.1,'#584536')
 box(0,3.66,-8.69,6.3,.26,.68,'Mantel');box(0,6.57,-8.74,5.86,3.3,.21,'Screens')
 plant(8,0,7,2.2)},
 closet(){for(let i of [-1,1]){let s=parent;parent=group(i*6,0,0,-i*Math.PI/2);shelves();parent=s}stool(0,0,1.5)},
 bath(){
 for(const [kind,x,z,r=0] of bathItems){
 const origin=parent
 parent=group(x,0,z,r*Math.PI/2)
 items[kind]()
 parent=origin
 }},
 desk(){
 let blue='Office built-ins'
 box(0,4.95,-2.45,11,9.9,.22,blue);box(0,7,-2.18,5.2,.18,.82,blue);box(0,8.65,-2.18,5.2,.18,.82,blue)
 for(let i of [-1,1]){
 box(i*3.97,1.38,-1.43,2.96,2.76,1.97,blue)
 for(let j of [-1,1]){
 panel(i*3.97+j*.72,1.42,-.4,1.45,2.66,blue,-j)
 box(i*3.97+j*1.44,6.36,-1.69,.14,7.25,1.38,blue)}
 for(let n=0;n<5;n++){let y=2.86+n*1.63;box(i*3.97,y,-1.68,2.88,.12,1.37,blue)
 for(let j=0;j<4;j++)box(i*3.97-.98+j*.18,y+.48,-1.64,.168,.83+rng()*.22,.72,[white,'#b8aa96',brown,'#8e7f6c'][j])
 ball(i*3.97+.59,y+.39,-1.6,.36,.34,.35,linen)}}
 box(0,2.51,0,7,.19,2.65,'Office desk');for(let i of [-1,1])box(i*2.72,1.2,0,1.43,2.4,2.6,'Office desk')
 box(0,3.99,0,2.74,1.68,.15,'Screens');cyl(0,2.93,0,.1,.8,steel);plant(2.55,2.61,0,.52);stool(0,2.2,1.55)},
 laundry(){for(let i of [-1,1]){box(i*1.4,1.58,0,2.7,3.16,2.73,'Laundry appliances',.08);if(design['Laundry style']&&i===-1){box(i*1.4,3.18,.08,2.38,.07,2.12,'Laundry glass',.03);box(i*1.4,3.4,-1.13,2.54,.44,.28,'Laundry trim')}else{box(i*1.4,2.84,1.37,2.53,.44,.065,'Laundry trim',.02);cyl(i*1.4,2.84,1.46,.14,.13,'Laundry glass').rotation.x=Math.PI/2;cyl(i*1.4,1.43,1.38,.93,.18,'Laundry trim').rotation.x=Math.PI/2;cyl(i*1.4,1.43,1.49,.77,.12,'Laundry glass').rotation.x=Math.PI/2}box(i*1.4,6,-.55,2.74,3,1.52,'Laundry cabinets');for(let j of [-1,1])panel(i*1.4+j*.685,6,.265,1.37,2.98,'Laundry cabinets',-j)}},
 stairs(){
 const stair=plan.stair||plan.stairBelow
 if(stair){
 const {run,width,turn,end,x,steps,lastSteps}=stair
 const step=(plan.rise||stair.rise)/(steps+lastSteps),depth=run/steps,landing=end-x-run
 for(let i=0;i<steps;i++){
 const h=(i+1)*step,mid=(i+.5)*depth
 box(mid,h-step/2,0,depth,step,width,'Stair treads')
 if(stair.skirt)box(mid,(h-step)/2,-width/2+.06,depth,Math.max(.01,h-step),.12,'Walls')
 for(let j=0;j<2;j++)cyl(mid+(j-.5)*depth/2,h+1.5,-width/2+.09,.036,3.1,'Stair railing')
 }
 rod([0,3.36,-width/2+.09],[run,steps*step+3.36,-width/2+.09],.095,'Stair handrail')
 box(run+landing/2,steps*step-.09,0,landing,.18,width,'Stair treads')
 for(let i=0;i<10;i++)cyl(run+landing*i/10,steps*step+1.6,-width/2+.09,.036,3.2,'Stair railing')
 rod([run,steps*step+3.2,-width/2+.09],[run+landing,steps*step+3.2,-width/2+.09],.095,'Stair handrail')
 const back=end-(stair.returnX??(x+run))
 for(let i=0;i<lastSteps;i++)box(end-x-back/2,(steps+i+.5)*step,width/2+(i+.5)*turn/lastSteps,back,step,turn/lastSteps,'Stair treads')
 return
 }
 for(let i=0;i<17;i++){let h=(i+1)*11.33/17;box(i*.758+.38,h-.34,0,.765,.68,3.24,'Stair treads');if(i<13)cyl(i*.758+.38,h+1.56,-1.6,.034,3.12,'Stair railing')}
 box(13.36,11.24,0,1,.18,3.24,'Stair treads');
 box(-.035,15.42,0,.12,8.21,3.7,'Walls');box(6.47,10.76,1.77,13.12,1.45,.21,'Walls')
 box(6.47,10.76,-1.77,13.12,1.45,.21,'Walls')
 rod([0,3.45,-1.6],[9.7,11.97,-1.6],.092,'Stair handrail')}
 }
 for(let [name,x,z,r=0,s=1,fit] of plan.items){
 if(!Object.hasOwn(items,name))continue
 parent=group(x,0,z,r*Math.PI/2)
 parent.scale.setScalar(name==='plant'?s*.68:s)
 if(fit){parent.scale.x*=fit.x??1;parent.scale.z*=(fit.z??1)*(fit.reverse?-1:1)}
 if(name==='stairs')parent.scale.y=1 // The rise is fixed by the spacing between floors.
 items[name]()
 parent=root
 }
 if(plan.stairBelow){
 const {x,z,width,rise}=plan.stairBelow
 parent=stairBelow
 parent=group(x,-rise,z+width/2)
 items.stairs()
 stairBelow.updateMatrixWorld()
 }
 // Batch the static geometry by material to reduce the number of draw calls.
 root.updateMatrixWorld()
 root.remove(ceil);for(let g of [root,ceil,stairBelow]){
 batches.clear()
 g.traverse(o=>{if(!o.isMesh)return
 let geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry
 geo.applyMatrix4(o.matrixWorld)
 if(!batches.has(o.material))batches.set(o.material,[])
 batches.get(o.material).push(geo)})
 g.clear()
 for(let [m,list] of batches){let o=new T.Mesh(mergeGeometries(list),m);o.castShadow=o.receiveShadow=!m.transparent;g.add(o)}
 }
 root.add(ceil);ceil.visible=walk
 root.add(stairBelow);stairBelow.visible=!walk
 return {root,ceil,mats,stairBelow,mirrorPlanes:mirrors.map(o=>o.matrixWorld.clone())}
}
