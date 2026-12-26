import {test} from 'node:test'
import assert from 'node:assert/strict'
import {TextureLoader,Texture,MeshStandardMaterial} from 'three'
import {finish} from '../src/build.js'

test('late textures respect newer styles, solid tint, and disposed surfaces',()=>{
 const requests=[]
 TextureLoader.prototype.load=(url,onLoad)=>requests.push(onLoad)
 const [a,b,c,d]=Array.from({length:4},()=>new MeshStandardMaterial())
 const reed='Custom|#887766|reed'
 for(const m of [a,b,c,d])finish(m,reed,()=>{},{repeat:3})
 assert.equal(requests.length,1)
 assert.equal(a.map,null)
 assert.equal(a.color.getHexString(),'887766')
 finish(a,'Custom|#887766|',()=>{})
 finish(b,'Custom|#887766|wood',()=>{})
 c.dispose()
 const wood=new Texture()
 requests[1](wood)
 requests[0](new Texture())
 assert.equal(a.map,null)
 assert.equal(b.map,wood)
 assert.equal(b.bumpMap,null)
 assert.equal(c.map,null)
 assert.equal(d.map.repeat.x,3)
 assert.equal(d.map,d.bumpMap)
})
