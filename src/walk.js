// Local X/Z extents in feet. Rugs and overhead objects are walkable.
import {bathItems} from './review.js'
const furniture={
 bed:[[0,0,6,7.4],[-4.15,-2.4,1.83,1.75],[4.15,-2.4,1.83,1.75]],
 living:[[0,5,9.3,3.2],[-6,0,3.2,9.3],[0,0,3,3],[0,-9.6,6.1,1.52]],
 dining:[[0,0,7.7,3.45],...[-1,1].flatMap(i=>[-2.46,0,2.46].map(x=>[x,i*2.4,1.4,1.3]))],
 desk:[[0,-1.5,11,2],[0,0,7,2.65],[0,2.2,1.3,1.3]],
 bench:[[0,0,6.9,1.8]],shelves:[[0,0,7,1.75]],closet:[[-6,0,1.75,7],[6,0,1.75,7],[0,0,1.3,1.3]],
 toilet:[[0,0,1.45,2.36]],vanity:[[0,0,2.89,1.94]],laundry:[[0,0,5.5,2.74]],
 tub:[[0,0,3.12,4.76]],freestandingTub:[[0,0,3,5.7]],shower:[[0,0,3.3,4.8]]
}
furniture.bathtub=furniture.tub
export function kitchenParts(plan){
 const south=plan.appliancePlacement==='south-start'
 return {island:[-1.85,0,5.07,8.9],range:[6,south?0:-1.15,2.3,south?14:11.7],
 fridge:south?[-6.205,8.74,2.51,2.27]:[5.66,6,2.27,2.51],
 bar:south?[-2.04,8.74,5.7,2.1]:[-3.39,8.74,8.4,2.1],...plan.kitchenParts}
}
export function obstacles(plan){
 const rects=[]
 function add([kind,x,z,r=0,s=1,fit]){
  const a=r*Math.PI/2,c=Math.cos(a),t=Math.sin(a)
  const sx=s*(fit?.x??1),sz=s*(fit?.z??1)
  const point=(u,v)=>[x+u*sx*c+v*sz*t,z+v*sz*c-u*sx*t]
  if(kind==='bath')for(const [k,u,v,q=0] of bathItems)add([k,...point(u,v),q+r,s])
  let boxes=furniture[kind]||[]
  if(kind==='kitchen'){
   const p=kitchenParts(plan),[ix,iz,w,d]=p.island
   boxes=[...Object.values(p),...[-1,0,1].map(i=>[ix-2.95*w/5.07,iz+i*2.74*d/8.9,1.4,1.4])]
  }
  for(const [u,v,w,d] of boxes)rects.push([...point(u,v),w*sx/2,d*sz/2,c,t])
 }
 for(const item of plan.items)add(item)
 for(const [x,y,z,a,h,b] of plan.blocks||[])if(y<5.1&&h>.25)rects.push([(x+a)/2,(z+b)/2,(a-x)/2,(b-z)/2,1,0])
 return rects
}
export function clearFloor(plan,boxes,x,z){
 if(!plan.slabs.some(([l,t,r,b])=>x>=l&&x<=r&&z>=t&&z<=b))return false
 if(boxes.some(([a,b,w,d,c,s])=>Math.abs((x-a)*c-(z-b)*s)<w+.22&&Math.abs((x-a)*s+(z-b)*c)<d+.22))return false
 return !plan.walls.some(([l,t,r,b,gaps=[],h,tag,thickness=.375,base])=>{
  if(base||tag==='clerestory')return false
  const dx=r-l,dz=b-t,m=dx*dx+dz*dz
  if(!m)return false
  const p=Math.max(0,Math.min(1,((x-l)*dx+(z-t)*dz)/m))
  if(Math.hypot(x-l-p*dx,z-t-p*dz)>thickness/2+.25)return false
  return !gaps.some(([a,w,s,type])=>!s&&(!type||type==='entry')&&Math.abs((dx&&dz?p*Math.sqrt(m):dx?x:z)-a)<w/2-.21)
 })
}
