// Room bounds are navigation hints. Keep unassigned items visible in the review.
export const inventory={
 kitchen:['Range','Hood','Refrigerator','Dishwasher','Sink','Faucet','Island','Pendant','Pendant'],
 dining:['Table','Pendant'],living:['Seating','Fireplace'],desk:['Desk','Built-ins'],
 bed:['Bed'],closet:['Shelving'],shelves:['Shelving'],bench:['Bench'],art:['Art'],plant:['Plant'],
 laundry:['Washer','Dryer'],stairs:['Stairs'],vanity:['Vanity','Basin','Faucet','Mirror'],
 toilet:['Toilet'],tub:['Tub & shower'],bathtub:['Tub & shower'],shower:['Walk-in shower'],
 freestandingTub:['Freestanding tub','Tub filler']
}
export const bathItems=[
 ['freestandingTub',-3.7,-2.4],['shower',-3.7,4],
 ['vanity',4.61,-4.5,-1],['vanity',4.61,.3,-1]
]
inventory.bath=bathItems.flatMap(([k])=>inventory[k])

// Approximate envelopes, in feet. Check corners against the floor and compare
// oriented rectangles on both sets of axes. Touching edges are allowed.
const sizes={tub:[3.12,4.76],bathtub:[3.12,4.76],shower:[3.3,4.8],
 freestandingTub:[3,5.7],vanity:[2.89,1.94],toilet:[1.49,2.37],laundry:[5.5,2.73]}
function footprints([kind,x,z,r=0,s=1,fit]){
 const a=r*Math.PI/2,c=Math.cos(a),t=Math.sin(a)
 const point=(u,v)=>[x+s*(u*c+v*t),z+s*(v*c-u*t)]
 if(kind==='bath')return bathItems.flatMap(([k,u,v,q=0])=>footprints([k,...point(u,v),q+r,s]))
 if(!Object.hasOwn(sizes,kind))return []
 const [w,d]=sizes[kind]
 const corners=[-1,1].flatMap(i=>[-1,1].map(j=>point(w*i*(fit?.x??1)/2,d*j*(fit?.z??1)/2)))
 return [{name:inventory[kind][0],corners,axes:[[c,-t],[t,c]]}]
}
function overlap(a,b){
 return [...a.axes,...b.axes].every(([u,v])=>{
  const project=shape=>shape.corners.map(([x,z])=>u*x+v*z)
  const p=project(a),q=project(b)
  return Math.max(...p)>Math.min(...q)+.01&&Math.max(...q)>Math.min(...p)+.01
 })
}


export function roomAt(plan,x,z){
 return plan.rooms.findIndex(([name,,,,,l,t,r,b])=>{
  const polygon=plan.outlines?.[name]
  if(!polygon)return x>=l&&x<=r&&z>=t&&z<=b
  let inside=false
  for(let i=0,k=polygon.length-1;i<polygon.length;k=i++){
   const [a,c]=polygon[i],[a2,c2]=polygon[k]
   if((c>z)!==(c2>z)&&x<a+(z-c)*(a2-a)/(c2-c))inside=!inside
  }
  return inside
 })
}
export function review(plan){
 const rooms=plan.rooms.map(([name])=>({name,items:[],notes:[]}))
 const notes=[],placed=[]
 const onSlab=(x,z)=>plan.slabs.some(([l,t,r,b])=>x>=l&&x<=r&&z>=t&&z<=b)
 for(const [index,item] of plan.items.entries()){
  const [kind,x,z]=item,room=rooms[roomAt(plan,x,z)]
  if(!Object.hasOwn(inventory,kind)){
   (room?.notes||notes).push('Unsupported item “'+kind+'” is not displayed.')
   continue
  }
  if(!room)notes.push(kind+' at '+x+', '+z+' is outside labeled rooms.')
  else room.items.push({kind,index,item})
  const alerts=room?.notes||notes
  if(!onSlab(x,z)&&kind!=='stairs')alerts.push(kind+' center is outside the floor slabs.')
  for(const shape of footprints(item)){
   if(shape.corners.some(([x,z])=>!onSlab(x,z)))alerts.push(shape.name+' may extend past the floor edge.')
   for(const other of placed)if(overlap(shape,other))alerts.push('Check possible overlap between '+shape.name+' and '+other.name+'.')
   placed.push(shape)
  }
 }
 for(const room of rooms){
  const list=room.items.flatMap(({kind})=>inventory[kind])
  const counts=new Map()
  for(const key of list)counts.set(key,(counts.get(key)||0)+1)
  room.summary=Array.from(counts,([key,n])=>n>1?n+' × '+key:key).join(' · ')
  if(/bath|powder|restroom|toilet|\bwc\b/i.test(room.name)){
   const expected=['Vanity','Toilet']
   if(!/powder|half|1\/2|restroom|toilet|\bwc\b/i.test(room.name)&&!list.some(k=>/tub|shower/i.test(k)))expected.push('Tub or shower')
   const missing=expected.filter(key=>!counts.has(key))
   if(missing.length)room.notes.push('Check for '+missing.join(', ').toLowerCase()+'.')
  }
 }
 return {rooms,notes}
}

// Only offer style choices that affect geometry present in the project.
export const controlsFor={
 kitchen:['Refrigerator','Cooktop','Range hood style','Dishwasher','Sink','Faucet','Pendants','Island edge','Stool style','Cabinet fronts','Upper panels','Cabinet handles','Drawer pulls','Hardware size'],
 vanity:['Mirror','Basin style','Faucet','Vanity pulls','Hardware size','Cabinet fronts'],
 shower:['Shower head'],tub:['Shower head'],bathtub:['Shower head'],freestandingTub:['Tub shape'],
 dining:['Pendants'],laundry:['Laundry style','Cabinet fronts','Cabinet handles','Hardware size'],
 desk:['Cabinet fronts','Cabinet handles','Hardware size']
}
controlsFor.bath=[...controlsFor.freestandingTub,...controlsFor.shower,...controlsFor.vanity]

export const primarySurface={
 kitchen:'Cabinetry',dining:'Dining table',living:'Upholstery',desk:'Office built-ins',
 bed:'Upholstery',closet:'Shelving',shelves:'Shelving',bench:'Upholstery',laundry:'Laundry appliances',
 stairs:'Stair treads',vanity:'Vanity',toilet:'Bath ceramics',tub:'Shower tile',bathtub:'Shower tile',
 shower:'Shower tile',freestandingTub:'Bath ceramics',bath:'Bath ceramics'
}

// Match the local +X stair run to its placement. Only flights adjoining the
// current floor are candidates, even when several flights share a footprint.
export function stairAt(floors,level,x,z){
 let nearest
 for(const base of [level,level-1]){
  if(base<0||!floors[base+1])continue
  for(const [kind,l,t,r=0,s=1] of floors[base].items){
   if(kind!=='stairs'||!s)continue
   const a=r*Math.PI/2,c=Math.cos(a),d=Math.sin(a)
   const along=((x-l)*c-(z-t)*d)/s
   const across=((x-l)*d+(z-t)*c)/s
   if(Math.abs(across)>1.24||along<0||along>13.86)continue
   const progress=Math.min(1,along/12.88)
   // On stacked stairs the nearer landing disambiguates the two runs.
   const distance=Math.abs(base+progress-level)
   if(!nearest||distance<nearest.distance)nearest={base,progress,distance}
  }
 }
 return nearest
}
