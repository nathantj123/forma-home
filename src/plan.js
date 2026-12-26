import {kitchenParts} from './walk.js'
import {bathItems} from './review.js'
// Plan coordinates and the scale bar share the same SVG units (feet).
export function bounds(floor){
 const extents=[...floor.slabs]
 if(floor.stairOutline)extents.push(floor.stairOutline)
 return [Math.min(...extents.map(r=>r[0])),Math.min(...extents.map(r=>r[1])),
         Math.max(...extents.map(r=>r[2])),Math.max(...extents.map(r=>r[3]))]
}

export function wallPlan([x,z,a,b,gaps=[],,tag,thickness=.375,base]){
 if(base||tag==='clerestory')return ''
 const length=Math.hypot(a-x,b-z)
 const angle=Math.atan2(b-z,a-x)*180/Math.PI
 const line=(l,r,width=thickness)=>'<path stroke-width="'+width+'" d="M'+l+' 0H'+r+'"/>'
 let result='',last=0
 const openings=gaps.map(([p,w,s,type])=>{
  const mid=x===a?(p-z)*Math.sign(b-z):z===b?(p-x)*Math.sign(a-x):p
  return [mid-w/2,mid+w/2,s,type]
 }).sort(([l],[r])=>l-r)
 for(const [l,r,s,type] of openings){
  if(l>last)result+=line(last,l)
  if(s||type)result+=line(l,r,.08)
  last=r
 }
 if(last<length)result+=line(last,length)
 return '<g pointer-events="none" transform="translate('+x+' '+z+') rotate('+angle+')" stroke="#40574e">'+result+'</g>'
}
export function mapSVG(floor,selected,esc){
 const [l,t,r,u]=bounds(floor)
 const slabs=floor.slabs.map(([x,z,a,b,k])=>
 `<rect x="${x}" y="${z}" width="${a-x}" height="${b-z}" fill="${k==='Concrete'?'#e2ded4':'#fffefa'}"/>`)
 const items=(floor.items||[]).filter(([k])=>k!=='stairs'||!floor.stairOutline).map(item=>itemPlan(item,floor)).join('')
 const rooms=floor.rooms.map(([name,,,,,x,z,a,b,size],index)=>{
 const font=Math.min(1.38,(a-x)*1.62/name.length,(b-z)*.43)
 const label=size?Math.min(1.03,(a-x)*1.7/size.length,(b-z)*.34):0
 const [cx,cy]=floor.labelPositions?.[name]||[(x+a)/2,(z+b)/2]
 const outline=floor.outlines?.[name]
 const shape=outline?`polygon points="${outline.map(([px,py])=>Number(px)+','+Number(py)).join(' ')}"`:`rect x="${x}" y="${z}" width="${a-x}" height="${b-z}"`
 return `<g data-room="${index}" tabindex="0" role="button" aria-label="${esc(name)}">
 <${shape} fill-opacity=".54" fill="${index===selected?'#cddfd3':'transparent'}"/>
 <text x="${cx}" y="${cy+font*.33-label*.62}" font-size="${font}" font-weight="800">${esc(name)}</text>
 ${size?`<text x="${cx}" y="${cy+label*.98}" font-size="${label}" fill="#48625a">${esc(size)}</text>`:''}</g>`
 })
 const [x,z,a,b,end]=floor.stairOutline||[]
 const flight=floor.stair||floor.stairBelow
 const left=flight?.returnX??a-(b-z)
 const stairs=flight&&floor.stairOutline?`<path d="M${x} ${z}H${a}V${end}H${left}V${b}H${x}Z" fill="#efebe1" stroke="#acaba1" stroke-width=".1"/>
 ${Array.from({length:Math.min(200,flight.steps+1)},(_,i)=>`<path d="M${x+flight.run*i/flight.steps} ${z}V${b}" stroke="#acaba1" stroke-width=".09"/>`).join('')}
 ${Array.from({length:Math.min(200,flight.lastSteps)},(_,i)=>`<path d="M${left} ${b+flight.turn*i/flight.lastSteps}H${a}" stroke="#acaba1" stroke-width=".09"/>`).join('')}`:floor.stairOutline?`<path d="M${x} ${z}H${a}V${end}H${a-(b-z)}V${b}H${x}Z" fill="#efebe1" stroke="#acaba1" stroke-width=".1"/>
 ${Array.from({length:Math.min(13,Math.floor(a-x))},(_,i)=>`<path d="M${x+i} ${z}V${b}" stroke="#c8c7bb" stroke-width=".1"/>`).join('')}`:''
 return `<svg viewBox="${l-2} ${t-1} ${r-l+4} ${u-t+7}" text-anchor="middle" fill="#253f36">
 ${slabs.join('')}${stairs}<g pointer-events="none" stroke="#95a79d" stroke-width=".09" fill="#e9ede6">${items}</g>${rooms.join('')}${floor.walls.map(wallPlan).join('')}
 <path d="M${l} ${u+2}v1h10v-1m-5 0v1" fill="none" stroke="#374d45" stroke-width=".18"/>
 <text x="${l+5}" y="${u+4.7}" font-size="1.25">10 ft</text></svg>`
}
function rect(x,z,w,d,r=.12){
 return '<rect x="'+(x-w/2)+'" y="'+(z-d/2)+'" width="'+w+'" height="'+d+'" rx="'+r+'"/>'
}
const symbols={
 vanity:rect(0,0,2.89,1.94)+rect(0,.13,1.8,1.1,.55),
 toilet:rect(0,-.86,1.44,.65)+rect(0,.1,1.38,1.87,.7),
 shower:rect(0,0,3.3,4.8)+'<path d="M-1.6 -2.4L1.6 2.4M-1.6 2.4L1.6 -2.4"/>',
 tub:rect(0,0,3.12,4.76)+rect(0,0,2.63,4.3,.43),
 freestandingTub:rect(0,0,3,5.7,1.5)+rect(0,0,2.5,5.2,1.25),
 laundry:rect(-1.4,0,2.7,2.73)+rect(1.4,0,2.7,2.73),
 kitchen:rect(-1.85,0,5.07,8.9)+rect(-.75,.55,1.65,2.25)+rect(6,0,2.3,14),
 bed:rect(0,0,5.8,7)+rect(-1.4,-2.4,2.5,1.56)+rect(1.4,-2.4,2.5,1.56),
 desk:rect(0,0,7,2.65),bench:rect(0,0,6.9,1.75),dining:rect(0,0,7.7,3.45),
 living:rect(0,5,9,3.1)+rect(-6,0,3.1,9)+rect(0,0,4.2,4.2,2.1)+rect(0,-9.6,6.1,1.52),
 stairs:rect(6.93,0,13.86,3.24)+Array.from({length:17},(_,i)=>'<path d="M'+(i*.758)+' -1.62v3.24"/>').join('')
}
symbols.bathtub=symbols.tub
symbols.bath=bathItems.map(item=>itemPlan(item)).join('')
export function itemPlan([kind,x,z,r=0,s=1,fit],floor){
 if(!Object.hasOwn(symbols,kind))return ''
 if(kind==='stairs'&&floor?.stair){
  const {run,width,steps}=floor.stair
  const length=Math.min(run,floor.stair.visibleRun??run)
  return '<g transform="translate('+x+' '+z+')">'+rect(length/2,0,length,width,0)+Array.from({length:Math.min(200,Math.ceil(steps*length/run))},(_,i)=>'<path d="M'+(i*run/steps)+' '+(-width/2)+'v'+width+'"/>').join('')+'</g>'
 }
 const symbol=kind==='kitchen'&&floor?Object.values(kitchenParts(floor)).map(p=>rect(...p)).join('')+rect(-.75,.55,1.65,2.25):symbols[kind]
 const scale=fit?[s*(fit.x??1),s*(fit.z??1)].join(' '):s
 return '<g transform="translate('+x+' '+z+') rotate('+(-r*90)+') scale('+scale+')">'+symbol+'</g>'
}
