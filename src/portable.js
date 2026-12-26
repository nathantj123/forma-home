// Portable copies are independent projects. Never embed a linked editor's
// Worker token, key, or cache identity in a downloadable viewer.
export function portableProject(home,copy=crypto.randomUUID()){
 const {name,floors,views,angles,drawings,startMode,design,concepts}=home
 return {name,floors,views,angles,drawings,startMode,design,concepts,copy}
}
const marker='<script id="forma-project" type="application/json">'
const end='</script>'
const json=data=>JSON.stringify(data).replaceAll('<','\\u003c')

// Both the CLI and the browser use the same offline format. Re-exporting from
// a standalone viewer replaces only its data, without nesting another viewer.
export function packageHome(project,html,css,js,assets){
 const data=json(portableProject(project))
 const start=html.indexOf(marker)
 if(start!==-1){
  const stop=html.indexOf(end,start)
  if(stop===-1)throw Error('Incomplete viewer')
  return html.slice(0,start+marker.length)+data+html.slice(stop)
 }
 html=html.replace(/(href="style\.css|src="app\.js)\?v=[a-zA-Z0-9.-]+"/g,'$1"')
 const sheet='<link rel="stylesheet" href="style.css">'
 const script='<script type="module" src="app.js"></script>'
 if(!html.includes(sheet)||!html.includes(script)||!assets?.['font.woff2']||!js||!css)
  throw Error('Missing viewer assets')
 const style=css.replace('assets/font.woff2',assets['font.woff2'])
 const boot='globalThis.formaAssets='+json(assets)+';globalThis.formaProject=JSON.parse(document.getElementById("forma-project").textContent);'
 return html.replace(sheet,()=>'<style>'+style+'</style>').replace(script,()=>
  marker+data+end+'<script type="module">'+boot+js.replace(/<\/script/gi,'<\\/script')+end)
}

// Extract only JSON. Opening a previously exported HTML project must never
// execute its scripts or fetch any resources referenced by that file.
export function readProject(text){
 const input=text.trimStart()
 if(input.startsWith('{'))return JSON.parse(input)
 const start=input.indexOf(marker)
 if(start!==-1){
  const stop=input.indexOf(end,start)
  if(stop!==-1)return JSON.parse(input.slice(start+marker.length,stop))
 }
 const legacy='globalThis.formaProject='
 const at=input.indexOf(legacy)
 if(at!==-1){
  const raw=input.slice(at+legacy.length)
  const match=raw.match(/^\{[\s\S]*?\}(?=;)/)
  if(match)return portableProject(JSON.parse(match[0]))
 }
 throw Error('Unrecognized Forma project')
}
