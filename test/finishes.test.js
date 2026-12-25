import test from 'node:test'
import assert from 'node:assert/strict'
import {options,textures} from '../src/build.js'
import {parseFinish,composeFinish,styleNames,suggestedStyles,suggestedColors} from '../src/finishes.js'

test('existing presets survive separating style and color',()=>{
  for(const [surface,presets] of Object.entries(options)){
    for(const value of presets){
      assert.equal(composeFinish(surface,parseFinish(value)),value)
    }
  }
})

test('changing the color preserves the pattern and vice versa',()=>{
  const tint = parseFinish('Sage|#919983').color
  const value = composeFinish('Cabinetry',{...parseFinish(options.Cabinetry[0]),color:tint})
  assert.equal(value,'Custom|#919983|wood')
  assert.equal(composeFinish('Cabinetry',{...parseFinish(value),style:'reed'}),'Custom|#919983|reed')
  assert.equal(composeFinish('Cabinetry',{...parseFinish(value),style:''}),'Sage|#919983')
})

test('every style is available and custom selections stay in the compact palettes',()=>{
  assert.deepEqual(Object.keys(styleNames).sort(),['',...Object.keys(textures)].sort())
  for(const surface of Object.keys(options)){
    for(const style of Object.keys(styleNames)){
      const color='#0987ac'
      const finish=composeFinish(surface,{color,style})
      assert.deepEqual(parseFinish(finish),{color,style})
      assert.ok(suggestedStyles(surface,style).includes(style))
    }
    for(const value of [...options[surface],'Custom|#afd234|']){
      const {color}=parseFinish(value)
      const {list}=suggestedColors(surface,color)
      assert.equal(list.length,12)
      assert.equal(list.filter(entry=>entry[1]===color).length,1)
    }
  }
})
