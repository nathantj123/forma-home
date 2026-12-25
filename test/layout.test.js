import {test} from 'node:test'
import assert from 'node:assert/strict'
import {bounds,mapSVG} from '../src/plan.js'
import {stairHeight} from '../src/stairs.js'

test('stair starts at grade and reaches the upper floor after the return',()=>{
 const shape={x:2,z:3,width:3,run:12,turn:4,end:17,steps:12,lastSteps:4}
 const at=(x,z)=>stairHeight(shape,10,x,z)
 assert.equal(at(2,4),0)
 assert.equal(at(8,4),3.75)
 assert.equal(at(14,6),7.5)
 assert.equal(at(16,5),7.5)
 assert.equal(at(16,8),8.75)
 assert.equal(at(16,10),10)
 assert.equal(at(8,9),null)
 assert.equal(at(18,5),null)
})

test('plan preserves wall gaps, floor extent, labels and the reference scale',()=>{
 const floor={
  slabs:[[1,3,12,15]],stairOutline:[-2,3,4,6,7],
  walls:[[1,3,12,3,[[6,2,0]]],[1,3,1,15,[[9,4,2]]]],
  rooms:[['Office',3,4,8,7,1,3,12,15,'11′ × 12′']]
 }
 assert.deepEqual(bounds(floor),[-2,3,12,15])
 const svg=mapSVG(floor,0,String)
 for(const part of ['M0 0H4','M6 0H11','M4 0H8','11′ × 12′','10 ft','data-room="0"'])
  assert.ok(svg.includes(part),part)
})
