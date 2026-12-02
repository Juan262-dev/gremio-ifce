// Network first apenas para arquivos públicos do Portal. Nunca cachear
// documentos privados, telas de gestão, URLs com parâmetros nem erros HTTP.
const CACHE = 'gremio-portal-v3';
const CACHE_PREFIX = 'gremio-';
const SCOPE = new URL(self.registration.scope);
const JS_PUBLICOS = new Set([
  'laboratorio-quimica.js', 'laboratorio-avancado.js', 'ifce-runtime.js',
  'portal-navegacao.js', 'portal-notas.js', 'portal-frequencia.js', 'portal-academico.js', 'portal-academico-extras.js', 'portal-eventos-v2.js', 'portal-experiencia-2027.js', 'portal-central-ajuda.js', 'acessibilidade-ifce.js', 'carteirinha-aluno.js'
]);
const CSS_PUBLICOS = new Set(['acessibilidade-ifce.css']);
function portalDocument(relativo) {
  return relativo === '' || relativo === 'index.html';
}
function arquivoPublico(relativo) {
  return JS_PUBLICOS.has(relativo) || CSS_PUBLICOS.has(relativo) ||
    relativo === 'manifest.webmanifest' ||
    /^icon-(?:192|512)\.png$/.test(relativo) ||
    /^imagens\/[a-zA-Z0-9_./-]+\.(?:png|jpg|jpeg|webp|svg)$/.test(relativo);
}
function podeCachear(request) {
  if (request.method !== 'GET') return false;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.search || url.hash ||
      !url.pathname.startsWith(SCOPE.pathname) || request.headers.has('range')) return false;
  const relativo = url.pathname.slice(SCOPE.pathname.length);
  return portalDocument(relativo) || arquivoPublico(relativo);
}
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith(CACHE_PREFIX) && k !== CACHE)
      .map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (!podeCachear(request)) return;
  event.respondWith((async () => {
    try {
      const response = await fetch(request);
      if (response.ok && response.type === 'basic') {
        const clone = response.clone();
        event.waitUntil(caches.open(CACHE)
          .then(cache => cache.put(request, clone))
          .catch(() => {}));
      }
      return response;
    } catch (error) {
      const saved = await caches.match(request,{cacheName:CACHE});
      if (saved) return saved;
      // Nunca servir HTML como substituto de arquivos .js ou .png ausentes.
      const url = new URL(request.url);
      const relativo = url.pathname.slice(SCOPE.pathname.length);
      if (request.mode === 'navigate' && portalDocument(relativo)) {
        const page = await caches.match(new URL('index.html', SCOPE).href,{cacheName:CACHE});
        if (page) return page;
      }
      throw error;
    }
  })());
});

/* A solicitação não contém URLs: somente o conjunto fixo de arquivos públicos. */
self.addEventListener('message', event => {
  const port=event.ports?.[0],from=event.source?.url;
  if(event.data?.tipo!=='IFCE_PREPARAR_OFFLINE'||!port||!from)return;
  let u;try{u=new URL(from);}catch{return;}
  if(u.origin!==SCOPE.origin||!u.pathname.startsWith(SCOPE.pathname)||!portalDocument(u.pathname.slice(SCOPE.pathname.length))||u.search||u.hash)return;
  const assets=['index.html',...JS_PUBLICOS,...CSS_PUBLICOS,'manifest.webmanifest','icon-192.png','icon-512.png'];
  event.waitUntil((async()=>{
    let ok=true;try{const cache=await caches.open(CACHE);
      for(let i=0;i<assets.length;i+=4){
        const batch=assets.slice(i,i+4);
        const res=await Promise.allSettled(batch.map(async path=>{
          const url=new URL(path,SCOPE).href;
          const req=new Request(url,{credentials:'omit',cache:'reload',redirect:'error'});
          if(!podeCachear(req))throw Error('Arquivo não permitido');
          const response=await fetch(req);
          const tipo=response.headers.get('content-type')||'';
          if(!response.ok||response.type!=='basic'||(path.endsWith('.js')&&!/javascript|ecmascript/i.test(tipo))||(path.endsWith('.css')&&!/text\/css/i.test(tipo)))throw Error('Arquivo indisponível');
          await cache.put(req,response);
        }));
        if(res.some(r=>r.status!=='fulfilled'))ok=false;
      }
    }catch{ok=false;}
    port.postMessage({tipo:'IFCE_OFFLINE_RESULT',ok});
  })());
});
