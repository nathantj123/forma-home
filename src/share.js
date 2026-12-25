// The encrypted snapshot lives in the fragment. The Pages server only serves the app.
const bytes=new TextEncoder()
async function key(password,salt){
 const source=await crypto.subtle.importKey('raw',bytes.encode(password),'PBKDF2',false,['deriveKey'])
 return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',iterations:600000,salt},source,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
async function transform(b,t){return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(t)).arrayBuffer())}
export async function shareURL(data,password){
 const packed=await transform(JSON.stringify(data),new CompressionStream('gzip'))
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12))
 const encrypted=await crypto.subtle.encrypt({name:'AES-GCM',iv},await key(password,salt),packed)
 const result=new Uint8Array(await new Blob([salt,iv,encrypted]).arrayBuffer())
 if(result.length>60000)throw Error('Large file')
 return 'https://nathantj123.github.io/forma-home/#v1.'+btoa(String.fromCharCode(...result)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
}
export async function unlock(payload,password){
 const raw=Uint8Array.from(atob(payload.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
 const data=await crypto.subtle.decrypt({name:'AES-GCM',iv:raw.slice(16,28)},await key(password,raw.slice(0,16)),raw.slice(28))
 return JSON.parse(new TextDecoder().decode(await transform(data,new DecompressionStream('gzip'))))
}
