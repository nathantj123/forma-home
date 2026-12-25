// One record per complete home. IndexedDB can store floor drawings that exceed
// localStorage's quota. Read old v3 autosaves in place until they are reopened.
const recentKey='forma-recent-v3'
export const projectKey=home=>'forma-v3-'+(home.copy||home.name)
let connection
function database(){
 return connection??=new Promise((resolve,reject)=>{
  const request=indexedDB.open('forma-homes',1)
  request.onupgradeneeded=()=>request.result.createObjectStore('projects')
  request.onsuccess=()=>resolve(request.result)
  request.onerror=()=>reject(request.error)
 })
}
async function read(key){
 try{
  const db=await database()
  const request=db.transaction('projects').objectStore('projects').get(key)
  const value=await new Promise((resolve,reject)=>{
   request.onsuccess=()=>resolve(request.result)
   request.onerror=()=>reject(request.error)
  })
  if(value!==undefined)return value
 }catch{}
 try{
  const value=localStorage.getItem(key)
  return key===recentKey?value:JSON.parse(value)
 }catch{return null}
}
export const savedProject=home=>read(projectKey(home))
export async function recentProject(){
 const key=await read(recentKey)
 return key?read(key):null
}
export async function listProjects(){
 const projects=new Map()
 try{
  for(let i=0;i<localStorage.length;i++){
   const key=localStorage.key(i)
   if(!key?.startsWith('forma-v3-'))continue
   try{
    const home=JSON.parse(localStorage.getItem(key))
    if(home?.floors&&projectKey(home)===key)projects.set(key,home)
   }catch{}
  }
 }catch{}
 try{
  const db=await database()
  const request=db.transaction('projects').objectStore('projects').openCursor()
  await new Promise((resolve,reject)=>{
   request.onsuccess=()=>{
    const cursor=request.result
    if(!cursor)return resolve()
    if(cursor.key!==recentKey)projects.set(cursor.key,cursor.value)
    cursor.continue()
   }
   request.onerror=()=>reject(request.error)
  })
 }catch{}
 return [...projects.values()]
}
export async function saveProject(home,remember=true){
 const key=projectKey(home)
 const db=await database().catch(()=>null)
 if(!db){
  localStorage.setItem(key,JSON.stringify(home))
  if(remember)localStorage.setItem(recentKey,key)
  return
 }
 const transaction=db.transaction('projects','readwrite')
 const store=transaction.objectStore('projects')
 store.put(home,key)
 if(remember)store.put(key,recentKey)
 await new Promise((resolve,reject)=>{
  transaction.oncomplete=resolve
  transaction.onabort=()=>reject(transaction.error)
 })
}
