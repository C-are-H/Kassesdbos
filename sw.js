// Hält die App für den Start ohne Internet bereit (Netz zuerst, sonst Kopie)
const CACHE="kasse-v2";
self.addEventListener("install",e=>{ self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c=>c.addAll(["./","./index.html","./manifest.json","./icon-192.png","./icon-512.png"]))); });
self.addEventListener("activate",e=>e.waitUntil(clients.claim()));
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=="GET"||!(u.origin===location.origin||u.href.startsWith("https://www.gstatic.com/firebasejs/"))) return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE), copy=()=>c.match(e.request,{ignoreSearch:true});
    const net=fetch(e.request).then(r=>{ if(r.ok) c.put(e.request,r.clone()); return r; });
    try{
      const r=await Promise.race([net,new Promise((_,no)=>setTimeout(no,4000))]);
      return r.ok?r:(await copy())||r;
    }catch{ return (await copy())||net; }
  })());
});
