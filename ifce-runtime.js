/* Resiliência de interface, leitura com retry limitado e versão do PWA. */
(function runtime(root){
"use strict";
const transient=new Set(["unavailable","deadline-exceeded","aborted","resource-exhausted","internal","unknown"]);
const codigo=e=>{const raw=String(e?.code||"").split("/").pop();return transient.has(raw)||["permission-denied","unauthenticated","not-found","failed-precondition","cancelled"].includes(raw)?raw:"erro-local";};
function observar(query,callback,onError,ativa,opts={}){
 const agendar=opts.agendar||((fn,ms)=>root.setTimeout(fn,ms)),cancelar=opts.cancelar||(id=>root.clearTimeout(id));
 const atrasos=[1000,3000,10000];let fechado=false,stop=null,timer=null,tentativas=0,geracao=0;
 const vivo=()=>!fechado&&ativa();
 function informar(e){if(vivo())try{onError(e);}catch(_){}}
 function iniciar(){
  if(!vivo())return;
  const id=++geracao;
  function falhou(e){
   if(!vivo()||id!==geracao)return;
   geracao++;if(stop){try{stop();}catch{}stop=null;}
   informar(e);
   if(transient.has(codigo(e))&&tentativas<atrasos.length&&vivo()){
    timer=agendar(()=>{timer=null;iniciar();},atrasos[tentativas++]);
   }
  }
  try{
   const off=query.onSnapshot(snap=>{
    if(!vivo()||id!==geracao)return;tentativas=0;
    try{Promise.resolve(callback(snap)).catch(e=>{if(id===geracao)informar(e);});}catch(e){informar(e);}
   },falhou);
   if(!vivo()||id!==geracao){try{off();}catch{}}else stop=off;
  }catch(e){falhou(e);}
 }
 iniciar();
 return ()=>{fechado=true;geracao++;if(timer!==null)cancelar(timer);if(stop)try{stop();}catch{}stop=null;};
}
function iniciarVersao(doc,nav){
 const banner=doc.getElementById("ifce-atualizacao"),msg=doc.getElementById("ifce-atualizacao-msg"),botao=doc.getElementById("ifce-atualizar-agora"),offline=doc.getElementById("ifce-offline-preparar"),resultado=doc.getElementById("ifce-offline-resultado");
 if(!banner||!msg||!botao||!nav.serviceWorker)return;
 if(banner.dataset.pronto)return;banner.dataset.pronto="1";
 let controlador=nav.serviceWorker.controller;
 nav.serviceWorker.addEventListener("controllerchange",()=>{
   const novo=nav.serviceWorker.controller;
   if(controlador&&novo&&novo!==controlador){banner.hidden=false;msg.textContent="Nova versão disponível. Salve seus registros e conclua operações antes de atualizar.";}
   controlador=novo;
 });
 botao.addEventListener("click",()=>{if(root.confirm("Atualizar agora? Dados não salvos e formulários abertos poderão ser perdidos."))root.location.reload();});
 if(offline&&resultado){
  offline.addEventListener("click",()=>{
   const controller=nav.serviceWorker.controller;
   if(!controller){resultado.textContent="Abra o portal novamente com conexão para preparar o modo offline.";return;}
   offline.disabled=true;resultado.textContent="Preparando arquivos públicos…";
   const channel=new root.MessageChannel();let finished=false;
   const fechar=t=>{if(finished)return;finished=true;root.clearTimeout(timeout);channel.port1.close();offline.disabled=false;resultado.textContent=t;};
   const timeout=root.setTimeout(()=>fechar("Não foi possível confirmar a preparação. Tente novamente com internet."),45000);
   channel.port1.onmessage=e=>{const d=e.data;if(d?.tipo==="IFCE_OFFLINE_RESULT")fechar(d.ok?"Arquivos públicos preparados. A sessão e serviços online ainda podem exigir internet.":"Preparação incompleta. Alguns arquivos não puderam ser obtidos.");};
   try{controller.postMessage({tipo:"IFCE_PREPARAR_OFFLINE"},[channel.port2]);}catch{fechar("Preparação indisponível.");}
  });
 }
 nav.serviceWorker.register("sw.js").then(reg=>{if(nav.onLine!==false)reg.update().catch(()=>{});}).catch(()=>{if(resultado)resultado.textContent="Modo offline indisponível neste navegador.";});
}
function debounce(fn,ms=120){let id=null;return function(...args){if(id!==null)root.clearTimeout(id);id=root.setTimeout(()=>{id=null;fn.apply(this,args);},ms);};}
const api={codigo,observar,iniciarVersao,debounce};if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.IFCERuntime=api;
})(typeof window!=="undefined"?window:globalThis);
