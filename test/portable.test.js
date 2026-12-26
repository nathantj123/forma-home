import test from 'node:test'
import assert from 'node:assert/strict'
import {packageHome,readProject} from '../src/portable.js'
import demo from '../src/demo.js'

const home={
 ...demo,name:'House </script> & garden',
 drawings:['data:image/png;base64,AA=='],angles:[{room:1,view:[1,2,3,4]}],
 concepts:[{name:'Bright',design:{Mirror:1}}],startMode:1,
 design:{wetAreas:{'0-10':'tub'}},sync:{token:'excluded-worker-token'},copy:'source-id'
}
const shell='<link rel="stylesheet" href="style.css"><script type="module" src="app.js"></script>'
const pack=()=>packageHome(home,shell,'body{background:url(assets/font.woff2)}','start()',{'font.woff2':'data:font/woff2;base64,eA=='})

test('standalone export includes the full home without linked editing access',()=>{
 const html=pack()
 const data=readProject(html)
 const {sync,copy,...expected}=home
 assert.notEqual(data.copy,copy)
 assert.deepEqual(data,{...expected,copy:data.copy})
 assert.doesNotMatch(html,/excluded-worker-token|source-id|House <\/script>|src="app.js"|href="style.css"/)
 assert.match(html,/data:font\/woff2/)
})
test('offline re-export updates the project exactly once',()=>{
 const html=pack()
 const next=packageHome({...home,name:'Updated'},html)
 assert.equal(readProject(next).name,'Updated')
 assert.equal(next.match(/id="forma-project"/g).length,1)
 assert.equal(next.match(/start\(\)/g).length,1)
 assert.doesNotMatch(next,/excluded-worker-token/)
})
test('open existing backups and legacy offline files without evaluating scripts',()=>{
 assert.deepEqual(readProject(JSON.stringify(home)),home)
 const legacy='<script>globalThis.formaProject='+JSON.stringify(demo)+';throw Error()</script>'
 assert.deepEqual(readProject(legacy).floors,demo.floors)
 assert.throws(()=>readProject('<script>globalThis.formaProject=alert(0)</script>'))
 assert.throws(()=>packageHome(home,'incomplete'))
})

test('versioned viewer assets still produce a standalone project',()=>{
 const tagged=shell.replace('style.css','style.css?v=rev3').replace('app.js','app.js?v=rev3')
 const html=packageHome(home,tagged,'body{}','start()',{'font.woff2':'data:font/woff2;base64,eA=='})
 assert.doesNotMatch(html,/\?v=rev3/)
 assert.equal(readProject(html).name,home.name)
})
