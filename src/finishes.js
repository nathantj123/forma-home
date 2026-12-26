import {options, textures} from './build.js'

// Keep the existing project format. A named preset is just one style/color pair.
export function parseFinish(value) {
  const [,color,texture] = value.split('|')
  return {color: color.toLowerCase(), style: Object.hasOwn(textures,texture) ? texture : ''}
}

export function composeFinish(surface, {color, style}) {
  return options[surface].find(value => {
    const preset = parseFinish(value)
    return preset.color === color && preset.style === style
  }) || `Custom|${color}|${style}`
}

export const families = {
  'Paint & plaster': {'':'Solid', plaster:'Lime plaster', cement:'Concrete'},
  'Wood & paneling': {wood:'Oak veneer', ash:'Ash veneer', reed:'Fluted oak', panel:'Beadboard', planks:'Wide planks', herringbone:'Herringbone', parquet:'Basket parquet', diagonal:'Diagonal parquet'},
  'Stone': {stone:'Veined quartz', tile:'Travertine', limestone:'Limestone', onyx:'Veined onyx', slate:'Slate', terrazzo:'Terrazzo'},
  'Tile & brick': {subway:'Subway tile', stack:'Stacked tile', kitkat:'Finger tile', mosaic:'Mosaic', hex:'Hexagonal tile', check:'Checker', pattern:'Patterned slate', brick:'Brick'},
  'Textiles': {linen:'Linen', wool:'Wool', carpet:'Carpet'}
}
const known = new Set(Object.values(families).flatMap(group=>Object.keys(group)))
const additional = Object.keys(textures).filter(key=>!known.has(key))
if (additional.length) {
  families['Other materials'] = Object.fromEntries(additional.map(key=>[key,key.replaceAll('_',' ')]))
}
export const styleNames = Object.assign({}, ...Object.values(families))

export function suggestedStyles(surface, current) {
  const presets = options[surface].map(value => parseFinish(value).style)
  const extras = presets.includes('stone') ? ['onyx','tile','terrazzo'] :
    presets.includes('linen') ? ['carpet','reed'] : ['wood','ash','reed','panel','planks']
  const choices = [...new Set([...presets, '', ...extras])]
  const list = choices.slice(0,6)
  if (!list.includes(current)) list[5] = current
  return list
}

const palette = {
  'Neutrals': ['White|#ffffff','Milk|#faf8ef','Shell|#efebe3','Bone|#e7ded2','Linen|#cec4b6','Taupe|#ad9988','Mocha|#705f51','Espresso|#483930'],
  'Warm tones': ['Cream|#eee5ce','Sand|#d8bd96','Honey|#c7925d','Chestnut|#995c39','Clay|#c88269','Rust|#954a39','Wine|#6a3134','Plum|#563440'],
  'Greens': ['Mist|#dce5d3','Pear|#bdc6aa','Sage|#8c9b78','Olive|#626f57','Forest|#364a3b','Pine|#2c443e','Teal|#446d6b','Lagoon|#295765'],
  'Blues & grays': ['Sky|#d5e2e7','Fog|#9caebd','Denim|#67819a','Slate|#3d5168','Navy|#1d2e42','Zinc|#6f797b','Charcoal|#474748','Ink|#1e1d1c']
}
export const colorGroups = Object.fromEntries(Object.entries(palette).map(([name,entries]) =>
  [name,entries.map(entry => entry.split('|'))]))

// Some old preset names describe the pattern, not the tint.
const tintNames = {
  'Fluted oak':'Caramel', Beadboard:'Porcelain', Herringbone:'Wheat', Parquet:'Biscuit',
  Diagonal:'Tan', 'Oak LVP':'Camel', 'Wool carpet':'Almond', 'Loop pile':'Flax',
  Checker:'Butter', Hexagon:'Pebble', Zellige:'Celadon', Subway:'Ivory', 'Kit Kat':'Eucalyptus',
  Mosaic:'Pearl', Brick:'Clay', 'Natural linen':'Alabaster', Tweed:'Fawn', Velvet:'Spruce',
  'Cream tile':'Cream', 'Sage tile':'Sage'
}
export function surfaceColors(surface) {
  return options[surface].map(value => {
    const [name,hex] = value.split('|')
    return [tintNames[name] || name, hex]
  })
}

export function suggestedColors(surface, color) {
  const entries = surfaceColors(surface)
  const extras = ['#ffffff','#d8bd96','#ad9988','#705f51','#bdc6aa','#626f57','#446d6b','#3d5168','#1e1d1c','#c88269','#954a39','#563440']
  const all = Object.values(colorGroups).flat()
  const name = [...entries,...all].find(([,hex]) => hex === color)?.[0] || 'Custom'
  const list = entries.slice(0,12)
  for (const hex of extras) {
    if (list.length === 12) break
    const entry = all.find(item => item[1] === hex)
    if (!list.some(([label,value])=>label===entry[0]||hex===value)) list.push(entry)
  }
  if (!list.some(([,hex])=>hex===color)) list[11] = [name,color]
  return {name,list}
}

export const relatedFixture = {
  'Smoked cabinet glass':'Upper panels','Light cabinet glass':'Upper panels','Pendant shade':'Pendants',
  Cabinetry:'Cabinet fronts', 'Office built-ins':'Cabinet fronts', 'Bar cabinet':'Cabinet fronts',
  'Island top':'Island edge', 'Sink finish':'Sink', 'Faucet finish':'Faucet',
  'Shower fittings':'Shower head', 'Laundry appliances':'Laundry style',
  'Stool fabric':'Stool style', 'Bath ceramics':'Basin style', Appliances:'Refrigerator',
  Hardware:'Cabinet handles', 'Drawer hardware':'Drawer pulls', 'Vanity hardware':'Vanity pulls',
  'Pendant finish':'Pendants', 'Range hood':'Range hood style'
}
