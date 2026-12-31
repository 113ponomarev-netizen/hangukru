/* Хранит в телефоне только картинки этого сайта. Показывает сохранённую сразу и тихо проверяет, не обновилась ли она. */
const BOX='img-1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==BOX)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin||!u.pathname.startsWith('/img/'))return;
  e.respondWith((async()=>{
    const box=await caches.open(BOX).catch(()=>null),old=box&&await box.match(e.request).catch(()=>null);
    const fresh=fetch(e.request).then(r=>{if(box&&r.status===200)e.waitUntil(box.put(e.request,r.clone()).catch(()=>{}));return r});
    if(old){e.waitUntil(fresh.catch(()=>{}));return old}
    return fresh;
  })());
});
