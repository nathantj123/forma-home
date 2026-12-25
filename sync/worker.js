import { DurableObject } from 'cloudflare:workers'
const headers={
 'Content-Type':'application/json',
 'Access-Control-Allow-Origin':'*',
 'Access-Control-Allow-Methods':'GET, PUT, OPTIONS',
 'Access-Control-Allow-Headers':'authorization, content-type',
 'Access-Control-Max-Age':'3600','Cache-Control':'no-store'
}
const reply=(value,status=200)=>Response.json(value,{status,headers})
export class Project extends DurableObject {
 async fetch(request){
   const sql=this.ctx.storage.sql
   sql.exec('CREATE TABLE IF NOT EXISTS state (id INTEGER PRIMARY KEY, version INTEGER, data TEXT)')
   let current=()=>sql.exec('SELECT version,data FROM state WHERE id=1').toArray()[0]||{version:0}
   if(request.method==='GET'){
     const state=current()
     return reply(String(state.version)===new URL(request.url).searchParams.get('version')?{version:state.version}:state)
   }
   if(request.method!=='PUT')return reply({},405)
   if(Number(request.headers.get('content-length'))>120000)return reply({},413)
   let body=await request.json().catch(()=>null)
   if(!body||typeof body.data!=='string'||body.data.length>115000||!/^[A-Za-z0-9+/=]+$/.test(body.data))return reply({},400)
   const state=current()
   if(body.version!==state.version)return reply(state,409)
   sql.exec('INSERT OR REPLACE INTO state VALUES(1,?,?)',state.version+1,body.data)
   return reply({version:state.version+1})
 }
}
export default {
 async fetch(request,env){
   if(request.method==='OPTIONS')return new Response(null,{status:204,headers})
   const key=request.headers.get('Authorization')
   if(!env.ACCESS||!key)return reply({},401)
   const enc=new TextEncoder(),a=enc.encode('Bearer '+env.ACCESS),b=enc.encode(key)
   if(a.length!==b.length||!crypto.subtle.timingSafeEqual(a,b))return reply({},401)
   return env.PROJECT.getByName('designs').fetch(request)
 }
}
