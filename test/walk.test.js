import {test} from 'node:test'
import assert from 'node:assert/strict'
import {obstacles,clearFloor} from '../src/walk.js'
import {walkingHeight} from '../src/stairs.js'
import {mapSVG} from '../src/plan.js'

test('a walk under the upper landing stays at grade and the return can be narrower',()=>{
 const flight={x:0,z:0,width:3,run:12,end:16,returnX:13,turn:3,steps:12,lastSteps:3}
 assert.equal(walkingHeight(flight,10,14,2,0),null)
 assert.equal(walkingHeight(flight,10,14,2,8),8)
 assert.equal(walkingHeight(flight,10,12.5,4,8),null)
 assert.equal(walkingHeight(flight,10,14,6,9.9),10)
})
test('fitted and rotated fixtures, walls, doorways and slab edges restrict movement',()=>{
 const plan={items:[['bench',6,6,1,1,{x:1.5,z:1}]],slabs:[[0,0,16,16]],walls:[[0,12,16,12,[[8,3,0]]]]}
 const free=(x,z)=>clearFloor(plan,obstacles(plan),x,z)
 assert.equal(free(6,10),false)
 assert.equal(free(9,6),true)
 assert.equal(free(8,12),true)
 assert.equal(free(3,12),false)
 assert.equal(free(0,-1),false)
})
test('custom island and refrigerator locations appear in the map and block walking',()=>{
 const floor={rooms:[],walls:[],slabs:[[0,0,30,30]],items:[['kitchen',12,12]],
 kitchenParts:{island:[-3,1,4,7],fridge:[-6,9,3,3]}}
 assert.equal(clearFloor(floor,obstacles(floor),6,21),false)
 assert.equal(clearFloor(floor,obstacles(floor),9,13),false)
 assert.match(mapSVG(floor,0,String),/x="-7.5" y="7.5" width="3"/)
})
