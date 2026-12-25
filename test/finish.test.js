import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {finish} from '../src/build.js'

test('finish adjustments keep filtering and leave the shared texture unchanged', t=>{
  t.mock.method(T.TextureLoader.prototype,'load',()=>new T.Texture())
  const wood='Oak|#ffffff|wood'
  const base=new T.MeshStandardMaterial()
  const edited=new T.MeshStandardMaterial()
  finish(base,wood)
  finish(edited,wood,undefined,{repeat:3,angle:90,relief:.5})
  assert.equal(edited.map.anisotropy,16)
  assert.equal(edited.map.rotation,Math.PI/2)
  assert.deepEqual(edited.map.repeat.toArray(),[3,3])
  assert.equal(edited.bumpMap,edited.map)
  assert.equal(base.map.rotation,0)
  assert.deepEqual(base.map.repeat.toArray(),[1,1])

  finish(edited,wood,undefined,{photo:'sample'},{sample:'synthetic'})
  assert.equal(edited.map.anisotropy,16)
  assert.equal(edited.map.colorSpace,T.SRGBColorSpace)
  assert.equal(edited.map.wrapS,T.RepeatWrapping)
  assert.equal(edited.map.wrapT,T.RepeatWrapping)
  assert.equal(edited.bumpMap,null)
  let disposed=false
  edited.map.addEventListener('dispose',()=>{disposed=true})
  finish(edited,wood)
  assert.ok(disposed)
  assert.equal(edited.map,base.map)
})
