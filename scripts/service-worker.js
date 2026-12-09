const appCache = 'dmt-shell-' + 'APP_VERSION'
const audioCache = 'dmt-audio-v1'
const shell = APP_SHELL

self.addEventListener('install', event => {
  event.waitUntil(caches.open(appCache).then(cache => cache.addAll(shell)).then(() => self.skipWaiting()))
})
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith('dmt-shell-') && key !== appCache)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()))
})
async function media(request){
  const cache=await caches.open(audioCache)
  const cached=await cache.match(request.url,{ignoreVary:true})
  if(cached){
    const range=request.headers.get('range')
    if(!range)return cached
    const bytes=await cached.arrayBuffer()
    const match=/^bytes=(\d+)-(\d*)$/.exec(range)
    const start=match?Number(match[1]):NaN
    const end=match?.[2]?Math.min(Number(match[2]),bytes.byteLength-1):bytes.byteLength-1
    if(!Number.isSafeInteger(start)||start<0||start>end) return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+bytes.byteLength}})
    return new Response(bytes.slice(start,end+1),{status:206,headers:{
      'Content-Type':cached.headers.get('Content-Type')||'audio/mpeg',
      'Accept-Ranges':'bytes','Content-Range':`bytes ${start}-${end}/${bytes.byteLength}`,
      'Content-Length':String(end-start+1),
    }})
  }
  const response=await fetch(request)
  if(response.ok&&response.status===200) await cache.put(request.url,response.clone())
  return response
}
self.addEventListener('fetch',event=>{
  const req=event.request
  const url=new URL(req.url)
  if(req.method!=='GET'||url.origin!==self.location.origin||!url.href.startsWith(self.registration.scope))return
  if(url.pathname.endsWith('.mp3')){
    event.respondWith(media(req))
    return
  }
  if(req.mode==='navigate'){
    event.respondWith(fetch(req).catch(async()=>await caches.match(new URL('./index.html',self.registration.scope),{ignoreVary:true})||Response.error()))
    return
  }
  if(url.pathname.endsWith('/conteudo-local.json')||url.pathname.endsWith('/audio/index.json')){
    event.respondWith(fetch(req).catch(async()=>await caches.match(req.url,{ignoreVary:true})||Response.error()))
    return
  }
  // The files are static. A module request may include Origin even when precaching did not.
  event.respondWith(caches.match(req.url,{ignoreVary:true}).then(response=>response||fetch(req)))
})
