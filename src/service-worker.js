// The complete game (models, sounds, styles and code) is in one document.
// New workers can take over without hot-swapping any running game's assets.
const version='__RELEASE__'
const files=__CHECKSUMS__
const prefix='svenskerne-spil-'
const name=prefix+version
const base=self.registration.scope
const path=file=>new URL(file,base).href

async function verified(file){
  // Revalidate the first navigation so an unchanged 20 MB page can use a 304.
  const response=await fetch(path(file),{cache:'no-cache',redirect:'error'})
  if(!response.ok)throw Error('Kunne ikke hente '+file)
  const hash=await crypto.subtle.digest('SHA-256',await response.clone().arrayBuffer())
  const hex=Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')
  if(hex!==files[file])throw Error('Ufuldstændig udgave')
  return response
}

self.addEventListener('install',event=>event.waitUntil((async()=>{
  // The old release stays active if even one download fails. Do not mix
  // responses when the server is updated in the middle of installation.
  try{
    const cache=await caches.open(name)
    for(const file of Object.keys(files)){
      const response=await verified(file)
      await cache.put(path(file),response)
    }
  }catch(error){
    await caches.delete(name)
    throw error
  }
  await self.skipWaiting()
})()))

self.addEventListener('activate',event=>event.waitUntil((async()=>{
  await self.clients.claim()
  const keys=await caches.keys()
  await Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==name).map(k=>caches.delete(k)))
})()))

self.addEventListener('message',event=>{
  if(event.data==='sk-version')event.source?.postMessage({type:'sk-version',version})
})

const urls=new Map(Object.keys(files).map(file=>[path(file),file]))
urls.set(path('index.html'),'./')
self.addEventListener('fetch',event=>{
  const req=event.request
  if(req.method!=='GET'||req.headers.has('range'))return
  const url=new URL(req.url)
  url.search='';url.hash=''
  const file=urls.get(url.href)
  if(!file)return
  event.respondWith((async()=>{
    try{
      const cached=await caches.match(path(file),{cacheName:name,ignoreVary:true})
      if(cached)return cached
    }catch{}
    return fetch(req)
  })())
})
