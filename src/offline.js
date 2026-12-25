import {packageHome} from './portable.js'
import {textures} from './build.js'

// Capture the pristine template before the app adds user data and WebGL nodes.
const embedded=!!document.getElementById('forma-project')
const template=embedded?'<!doctype html>\n'+document.documentElement.outerHTML:null

async function get(path){
 const response=await fetch('./'+path,{cache:'no-store'})
 if(!response.ok)throw Error('Missing '+path)
 return response
}
async function dataURL(file){
 const blob=await (await get('assets/'+file)).blob()
 return new Promise((resolve,reject)=>{
  const reader=new FileReader()
  reader.onload=()=>resolve(reader.result)
  reader.onerror=()=>reject(reader.error)
  reader.readAsDataURL(blob)
 })
}
export async function offlineFile(project){
 if(embedded)return packageHome(project,template)
 const assets={}
 const files=['font.woff2','garden.hdr',...new Set(Object.values(textures).map(name=>name+'.jpg'))]
 const [html,css,js]=await Promise.all(['index.html','style.css','app.js'].map(async path=>(await get(path)).text()))
 await Promise.all(files.map(async file=>assets[file]=await dataURL(file)))
 return packageHome(project,html,css,js,assets)
}
