// Explicit local packaging only. The public build never reads a private project.
import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
import {packageHome,readProject} from './src/portable.js'
const read=file=>readFileSync(file,'utf8')
const project=readProject(read(process.argv[2]||'model.json'))
const assets={}
for(const file of readdirSync('assets')){
 const mime={jpg:'image/jpeg',hdr:'application/octet-stream',woff2:'font/woff2'}[file.split('.').pop()]
 if(mime)assets[file]='data:'+mime+';base64,'+readFileSync('assets/'+file).toString('base64')
}
const html=packageHome(project,read('index.html'),read('style.css'),read('app.js'),assets)
writeFileSync('Home.private.html',html,{mode:0o600,flag:'wx'})
