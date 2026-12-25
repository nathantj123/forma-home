// Package only an explicitly local project, never the public JS bundle.
import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
const read=file=>readFileSync(file,'utf8')
const project=JSON.parse(read('model.json'))
const assets={}
for(const file of readdirSync('assets')){
 const mime={jpg:'image/jpeg',hdr:'application/octet-stream',woff2:'font/woff2'}[file.split('.').pop()]
 if(mime)assets[file]='data:'+mime+';base64,'+readFileSync('assets/'+file).toString('base64')
}
const css=read('style.css').replace('assets/font.woff2',assets['font.woff2'])
const data=JSON.stringify(project).replaceAll('<','\\u003c')
const js=read('app.js').replace(/<\/script/gi,'<\\/script')
const html=read('index.html')
 .replace('<link rel="stylesheet" href="style.css">',()=>`<style>${css}</style>`)
 .replace('<script type="module" src="app.js"></script>',()=>
  `<script type="module">globalThis.formaAssets=${JSON.stringify(assets)};globalThis.formaProject=${data};${js}</script>`)
writeFileSync('Home.private.html',html,{mode:0o600})
