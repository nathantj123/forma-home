const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const encode=b=>{let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(s)}
const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
const buffer=async(s,pipe)=>new Uint8Array(await new Response(new Blob([s]).stream().pipeThrough(pipe)).arrayBuffer())
async function seal(data,key){
 const iv=crypto.getRandomValues(new Uint8Array(12))
 const packed=await buffer(JSON.stringify(data),new CompressionStream('gzip'))
 const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,packed)
 return encode(new Uint8Array(await new Blob([iv,cipher]).arrayBuffer()))
}
async function read(str,key){
 const raw=decode(str)
 const packed=await crypto.subtle.decrypt({name:'AES-GCM',iv:raw.slice(0,12)},key,raw.slice(12))
 return JSON.parse(new TextDecoder().decode(await buffer(packed,new DecompressionStream('gzip'))))
}
function mergeFields(base={},local={},remote={}){
 const out={...remote}
 for(const k of new Set([...Object.keys(base),...Object.keys(local)])){
   if(same(base[k],local[k]))continue
   if(Object.hasOwn(local,k))out[k]=local[k];else delete out[k]
 }
 return out
}
export function merge(base,local,remote){
 const design=mergeFields(base.design,local.design,remote.design)
 for(const field of ['accents','settings','wetAreas']){
 const merged=mergeFields(base.design[field],local.design[field],remote.design[field])
 if(Object.keys(merged).length)design[field]=merged;else delete design[field]}
 const dict=a=>Object.fromEntries(a.map(c=>[c.name,c]))
 const concepts=Object.values(mergeFields(dict(base.concepts),dict(local.concepts),dict(remote.concepts)))
 return {design,concepts}
}
export function connect(config,current,apply,status,previous,keyName){
 const url=new URL(config.endpoint)
 if(!((url.protocol==='https:'&&url.hostname.endsWith('.workers.dev'))||(url.hostname==='127.0.0.1'&&location.hostname==='127.0.0.1')))throw Error('Unsupported sync host')
 const key=crypto.subtle.importKey('raw',decode(config.secret),{name:'AES-GCM'},false,['encrypt','decrypt'])
 let base=previous||current(),closed=false,timer,busy=false,again=false,version=-1
 const schedule=ms=>{clearTimeout(timer);if(!closed)timer=setTimeout(poll,ms)}
 async function call(method,body){
 const r=await fetch(url.href+'?version='+version,{method,headers:{Authorization:'Bearer '+config.token,'Content-Type':'application/json'},body:body&&JSON.stringify(body),redirect:'error',cache:'no-store',signal:AbortSignal.timeout(17000)})
 if(!r.ok&&r.status!==409)throw Error('Unable to sync')
 return [await r.json(),r.status]
 }
 async function poll(){
 if(closed)return
 if(busy){again=true;return}
 busy=true;again=false
 try{
 let [remote]=await call('GET')
 for(let i=0;i<4&&!closed;i++){
 let server=remote.data?await read(remote.data,await key):base
 if(closed)return
 const local=current()
 const next=remote.version?merge(base,local,server):local
 if(remote.version&&!same(local,next))apply(next)
 if(remote.version&&same(next,server)){version=remote.version;base=server;break}
 status('Saving…')
 const sealed=await seal(next,await key)
 if(closed)return
 let [result,code]=await call('PUT',{version:remote.version,data:sealed})
 if(code===409){remote=result;continue}
 version=result.version;base=next;break
 }
 if(!closed){
 localStorage.setItem(keyName,JSON.stringify(base))
 if(!same(current(),base))again=true
 status(again?'Saving…':'Synced')
 }
 }catch(e){if(!closed)status('Sync pending')}
 finally{busy=false;schedule(again?800:document.hidden?60000:12000)}
 }
 const refresh=()=>{if(!document.hidden)poll()}
 document.addEventListener('visibilitychange',refresh)
 window.addEventListener('online',refresh)
 status('Connecting…');poll()
 return {edited(){status('Saving…');schedule(450)},stop(){closed=true;clearTimeout(timer);document.removeEventListener('visibilitychange',refresh);window.removeEventListener('online',refresh)}}
}
