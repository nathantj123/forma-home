import * as THREE from "three"
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {TextureLoader,Texture,Box3} from 'three'
import {build,defaults,fixtureChoices,finish,options} from '../src/build.js'
import {merge} from '../src/sync.js'
import {review,stairAt,roomAt,controlsFor} from '../src/review.js'
import {wallPlan,itemPlan} from '../src/plan.js'
import demo from '../src/demo.js'

// Exercise real Three.js geometry and materials without a browser image loader.
TextureLoader.prototype.load=function(url,onLoad){
 const map=new Texture()
 map.name=url
 onLoad?.(map)
 return map
}
const sample=demo.floors[0]
function single(kind,height=9){
 return {height,rooms:[],walls:[],slabs:[],ceilings:[],items:[[kind,0,0]]}
}
function render(plan,style={}){
 return build(plan,{...defaults(),...style},true,()=>{})
}
test('every named room has a viewpoint inside it and a complete inventory',()=>{
 const {rooms,notes}=review(sample)
 assert.deepEqual(notes,[])
 for(const [i,[name,x,z]] of sample.rooms.entries()){
  assert.equal(roomAt(sample,x,z),i,name)
  assert.deepEqual(rooms[i].notes,[])
 }
 assert.match(rooms[4].summary,/2 × Vanity/)
 assert.match(rooms[4].summary,/Freestanding tub/)
 assert.match(rooms[9].summary,/Tub & shower/)
 const {root,mats}=render(sample)
 assert.ok(mats['Bath ceramics']&&mats['Shower tile']&&mats['Shower floor'])
 root.traverse(o=>{
  if(o.isMesh)assert.ok(o.geometry.attributes.position.array.every(Number.isFinite),o.material.name)
 })
})
test('a missing or unsupported fixture is visible in the review',()=>{
 const {rooms,notes}=review({...sample,items:[['unknown',41,18],['toilet',-8,-8]]})
 assert.match(rooms[4].notes.join(' '),/Unsupported item.*vanity, toilet, tub or shower/)
 assert.match(notes.join(' '),/outside the floor slabs/)
})
test('explicit bath fixtures retain their identity at any ceiling height',()=>{
 for(const h of [9,10])for(const kind of ['tub','bathtub','freestandingTub','shower','bath']){
  const {mats}=render(single(kind,h))
  assert.equal(!!mats['Bath ceramics'],kind!=='shower',kind)
  assert.equal(!!mats['Shower floor'],['shower','bath'].includes(kind),kind)
  assert.equal(!!mats['Faucet finish'],['freestandingTub','bath'].includes(kind),kind)
  assert.equal(!!mats['Shower fittings'],kind!=='freestandingTub',kind)
 }
})
test('room item translation, rotation and scale are honored',()=>{
 const p=single('tub')
 p.items=[['tub',10,15,1,.5]]
 const bounds=new Box3().setFromObject(render(p).root)
 assert.ok(Math.abs(bounds.min.x-8.81)<.01)
 assert.ok(Math.abs(bounds.max.z-15.78)<.01)
 assert.match(itemPlan(p.items[0]),/translate\(10 15\) rotate\(-90\) scale\(0.5\)/)
 assert.equal(wallPlan([10,0,0,0,[[3,2,0],[7,2,0]]]).match(/<path/g).length,3)
})
test('each fixture selection produces distinct geometry or material assignments',()=>{
 for(const [key,choices] of Object.entries(fixtureChoices)){
  const kind=Object.keys(controlsFor).find(k=>controlsFor[k].includes(key))
  assert.ok(kind,key)
  const signatures=new Set()
  for(const [index,label] of choices.entries()){
   const {root}=render(single(kind),{[key]:index})
   const parts=[]
   root.traverse(o=>{
    if(!o.isMesh)return
    const vertices=o.geometry.attributes.position.array
    let total=0
    for(let i=0;i<vertices.length;i++)total+=vertices[i]*(1+i%73)
    parts.push([o.material.name,vertices.length,total])
   })
   const signature=JSON.stringify(parts)
   assert.ok(!signatures.has(signature),key+' / '+label)
   signatures.add(signature)
  }
 }
})
test('every swatch applies its selected color and texture to the material',()=>{
 const {mats}=render(sample)
 for(const [k,m] of Object.entries(mats)){
  if(!options[k])continue
  for(const value of options[k]){
   finish(m,value,()=>{})
   const [,color,map]=value.split('|')
   assert.equal('#'+m.color.getHexString(),color)
   assert.equal(!!m.map,!!map)
  }
 }
})
test('review flags off-floor corners and possible fixture collisions',()=>{
 const p={...sample,items:[['tub',1,35,1],['vanity',3,35],['toilet',5.4,35]]}
 const room=review(p).rooms.find(r=>r.name==='Study')
 assert.equal(room.notes.length,2)
 assert.match(room.notes[0],/floor edge/)
 assert.match(room.notes[1],/overlap/)
})
test('concurrent changes to separate bath areas merge independently',()=>{
 const state=wetAreas=>({design:{wetAreas},concepts:[]})
 const base=state({'0-1':'tub'})
 const local=state({'0-1':'tub','1-2':'shower'})
 const remote=state({'0-3':'tub'})
 assert.deepEqual(merge(base,local,remote),state({'1-2':'shower','0-3':'tub'}))
})
test('stairs follow a rotated and scaled flight between adjacent floors',()=>{
 const floors=[{items:[]},{items:[['stairs',10,20,1,.5]]},{items:[]}]
 assert.equal(stairAt(floors,0,10,17),undefined)
 assert.equal(stairAt(floors,1,11,17),undefined)
 assert.ok(Math.abs(stairAt(floors,1,10,16.78).progress-.5)<.001)
 assert.equal(stairAt(floors,2,10,13.5).base,1)
 assert.equal(stairAt(floors,2,10,13.5).progress,1)
})

test('the island seating side is one continuous panel without permanent ribs',()=>{
 const {root,mats}=render(single('kitchen',10))
 const pos=root.children.find(o=>o.material===mats.Island).geometry.attributes.position
 const outer=[]
 for(let i=0;i<pos.count;i++)if(pos.getX(i)<-3.41)outer.push(pos.getZ(i))
 assert.equal(new Set(outer).size,2)
 assert.ok(Math.max(...outer)-Math.min(...outer)>8.5)
})

test('reed relief and texture clear when switching to solid and veneer',()=>{
 for(const name of Object.keys(options)){
  const m=new THREE.MeshStandardMaterial()
  finish(m,'Custom|#b7a88e|reed',()=>{},{repeat:2})
  assert.ok(m.map&&m.bumpMap===m.map&&m.bumpScale>0,name)
  finish(m,'Custom|#b7a88e|',()=>{},{relief:.7})
  assert.equal(m.map,null,name)
  assert.equal(m.bumpMap,null,name)
  assert.equal(m.bumpScale,0,name)
  finish(m,'Custom|#b7a88e|wood',()=>{})
  assert.match(m.map.name,/white_oak_veneer/,name)
  assert.equal(m.bumpMap,null,name)
 }
})

test('kitchen finishes are isolated from furniture and laundry in other rooms',()=>{
 for(const [kind,key] of [['bed','Bed frame'],['living','Coffee table'],['desk','Office desk'],['bench','Mudroom bench'],['laundry','Laundry cabinets']]){
  const {mats}=render(single(kind,10))
  assert.ok(mats[key],key)
  assert.ok(!mats.Island&&!mats.Cabinetry,kind)
 }
})

test('all physical finishes have switcher keys except lights and mirror reflections',()=>{
 const kinds=['kitchen','dining','living','bed','desk','closet','shelves','laundry','art','bench','bath','tub','toilet','stairs']
 for(const kind of kinds){
  const {mats}=render(single(kind,10))
  for(const k of Object.keys(mats))assert.ok(options[k]||['Light','#edeff1'].includes(k),kind+' '+k)
 }
})
test('island veneer runs horizontally and solid clears both texture and relief',()=>{
 const {mats}=render(single('kitchen',10))
 const base=mats.Island
 const top=mats['Island top'].map
 assert.equal(base.map.rotation,Math.PI/2)
 assert.equal(mats.Cabinetry.map.rotation,0)
 finish(base,'Custom|#946345|reed',()=>{})
 assert.equal(base.map.rotation,0)
 assert.ok(base.bumpMap)
 finish(base,'Custom|#946345|',()=>{})
 assert.equal(base.map,null)
 assert.equal(base.bumpMap,null)
 assert.equal(mats['Island top'].map,top)
})
