// Terre Brûlée : mode hors ligne. Réseau d'abord (pour les mises à jour), copie gardée si pas de réseau.
const CACHE='terre-brulee-v1';
const FICHIERS=['./','manifest.webmanifest','icone-180.png','icone-192.png','icone-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FICHIERS)))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
const r=e.request,u=new URL(r.url);
// seuls les fichiers du jeu et les polices sont gardés, jamais les données en ligne
if(r.method!=='GET'||!(u.origin===location.origin||/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)))return;
const cle=r.mode==='navigate'?'./':r;
const reseau=fetch(r).then(async rep=>{if(rep.ok||rep.type==='opaque'){const c=await caches.open(CACHE);await c.put(cle,rep.clone())}return rep});
e.waitUntil(reseau.catch(()=>{}));
e.respondWith(caches.match(cle).then(garde=>{
if(!garde)return reseau;
// réseau trop lent ou absent : on ouvre la copie gardée
return Promise.race([reseau.then(rep=>rep.ok?rep:garde),new Promise(ok=>setTimeout(()=>ok(garde),6000))]).catch(()=>garde)}))});
