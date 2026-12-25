// Plan coordinates and the scale bar share the same SVG units (feet).
export function bounds(floor){
 const extents=[...floor.slabs]
 if(floor.stairOutline)extents.push(floor.stairOutline)
 return [Math.min(...extents.map(r=>r[0])),Math.min(...extents.map(r=>r[1])),
         Math.max(...extents.map(r=>r[2])),Math.max(...extents.map(r=>r[3]))]
}

function wallPath([x,z,a,b,gaps=[],h,tag,thickness=.375,base]){
 if(base||tag==='clerestory')return ''
 const length=Math.hypot(a-x,b-z)
 const lines=[]
 function line(l,r,width=thickness,color='#374d45'){
 if(r>l)lines.push(`<path d="M${l} 0H${r}" stroke="${color}" stroke-width="${width}"/>`)
 }
 let start=0
 for(let [p,w,s,kind] of gaps){
 const mid=p-(x===a?z:z===b?x:0)
 line(start,mid-w/2)
 if(s||kind)line(mid-w/2,mid+w/2,.15,'#7e9e9d')
 start=mid+w/2
 }
 line(start,length)
 return `<g pointer-events="none" transform="translate(${x} ${z}) rotate(${Math.atan2(b-z,a-x)*180/Math.PI})">${lines.join('')}</g>`
}

export function mapSVG(floor,selected,esc){
 const [l,t,r,u]=bounds(floor)
 const slabs=floor.slabs.map(([x,z,a,b,k])=>
 `<rect x="${x}" y="${z}" width="${a-x}" height="${b-z}" fill="${k==='Concrete'?'#e2ded4':'#fffefa'}"/>`)
 const rooms=floor.rooms.map(([name,,,,,x,z,a,b,size],index)=>{
 const font=Math.min(1.38,(a-x)*1.62/name.length,(b-z)*.43)
 const label=size?Math.min(1.03,(a-x)*1.7/size.length,(b-z)*.34):0
 const [cx,cy]=floor.labelPositions?.[name]||[(x+a)/2,(z+b)/2]
 const outline=floor.outlines?.[name]
 const shape=outline?`polygon points="${outline.map(([px,py])=>Number(px)+','+Number(py)).join(' ')}"`:`rect x="${x}" y="${z}" width="${a-x}" height="${b-z}"`
 return `<g data-room="${index}" tabindex="0" role="button" aria-label="${esc(name)}">
 <${shape} fill="${index===selected?'#cddfd3':'transparent'}"/>
 <text x="${cx}" y="${cy+font*.33-label*.62}" font-size="${font}" font-weight="800">${esc(name)}</text>
 ${size?`<text x="${cx}" y="${cy+label*.98}" font-size="${label}" fill="#48625a">${esc(size)}</text>`:''}</g>`
 })
 const [x,z,a,b,end]=floor.stairOutline||[]
 const stairs=floor.stairOutline?`<path d="M${x} ${z}H${a}V${end}H${a-(b-z)}V${b}H${x}Z" fill="#efebe1" stroke="#acaba1" stroke-width=".1"/>
 ${Array.from({length:Math.min(13,Math.floor(a-x))},(_,i)=>`<path d="M${x+i} ${z}V${b}" stroke="#c8c7bb" stroke-width=".1"/>`).join('')}`:''
 return `<svg viewBox="${l-2} ${t-1} ${r-l+4} ${u-t+7}" text-anchor="middle" fill="#253f36">
 ${slabs.join('')}${stairs}${rooms.join('')}${floor.walls.map(wallPath).join('')}
 <path d="M${l} ${u+2}v1h10v-1m-5 0v1" fill="none" stroke="#374d45" stroke-width=".18"/>
 <text x="${l+5}" y="${u+4.7}" font-size="1.25">10 ft</text></svg>`
}
