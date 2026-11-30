"use strict";
// Exercícios locais de acessibilidade. Não há acesso a Firebase.
const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const read=p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8");
const a11y=require("../acessibilidade-ifce.js");
function storage(){
 const m=new Map();
 return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,v),
  removeItem:k=>m.delete(k),value:k=>m.get(k)};
}
function fakeDoc(){
 const classes=new Set();
 const state={},labels={},listeners={},elems={};
 const element=(id)=>{
  const item={id,textContent:"",attributes:{},focusCount:0,
    focus(){this.focusCount++;},setAttribute(k,v){this.attributes[k]=v;},
    removeAttribute(k){delete this.attributes[k];},
    getAttribute(k){return this.attributes[k];}};
  elems[id]=item;return item;
 };
 const dialog=element("ifce-a11y-dialog");
 dialog.open=false;
 dialog.showModal=()=>{dialog.open=true;};
 dialog.close=()=>{dialog.open=false;if(listeners.close)listeners.close();};
 dialog.addEventListener=(k,fn)=>{listeners[k]=fn;};
 dialog.querySelector=()=>element("primeiro-botao");
 element("ifce-a11y-status");
 const doc={
  documentElement:{classList:{toggle:(k,v)=>v?classes.add(k):classes.delete(k)}},
  getElementById:id=>elems[id]||null,activeElement:element("anterior"),
  querySelectorAll(selector){
   const m=selector.match(/^\[data-ifce-a11y-(opcao|estado)="([^"]+)"\]$/);
   if(!m)return [];
   const key=m[1]+":"+m[2];
   const obj=(m[1]==="opcao"?state:labels);
   if(!obj[key])obj[key]=element(key);
   return [obj[key]];
  }
 };
 return {doc,classes,labels,state,dialog,elems,listeners,element};
}
test("preferências só admitem sete booleanos e ficam locais ao navegador",()=>{
 const db=storage();
 assert.deepEqual(a11y.carregar(db),a11y.PADRAO);
 const valores={textoGrande:true,altoContraste:1,reduzirMovimento:true,
  campoPrivado:"dados sensíveis",uid:"aluno123"};
 assert.equal(a11y.salvar(db,valores),true);
 const r=a11y.carregar(db);
 assert.deepEqual(r,{textoGrande:true,altoContraste:false,reduzirMovimento:true,
  leituraClara:false,modoTranquilo:false,alvosMaiores:false,semCronometro:false});
 assert.equal(Object.hasOwn(r,"uid"),false);
 assert.doesNotMatch(db.value(a11y.CHAVE),/campoPrivado|dados sensíveis|aluno123/);
 db.setItem(a11y.CHAVE,"{inválido");
 assert.deepEqual(a11y.carregar(db),a11y.PADRAO);
 assert.doesNotThrow(()=>a11y.salvar({setItem(){throw Error("bloqueado");}},valores));
});
test("classe, estado aria-pressed e mensagem de status acompanham preferências",()=>{
 const e=fakeDoc(),db=storage();
 const w={localStorage:db};
 a11y.iniciar(e.doc,w);
 const button=e.element("acionador");
 a11y.abrir(button);
 assert.equal(e.dialog.open,true);
 assert.equal(e.elems["primeiro-botao"].focusCount,1);
 assert.equal(a11y.atualizar("textoGrande"),true);
 assert.equal(e.classes.has("ifce-a11y-texto-grande"),true);
 assert.equal(e.state["opcao:textoGrande"].attributes["aria-pressed"],"true");
 assert.equal(e.labels["estado:textoGrande"].textContent,"Ativado");
 assert.match(e.elems["ifce-a11y-status"].textContent,/salva/);
 assert.equal(a11y.atualizar("opcaoNaoExiste"),false);
 assert.equal(a11y.atualizar("altoContraste"),true);
 assert.equal(e.classes.has("ifce-a11y-alto-contraste"),true);
 for(const [key,klass] of [["leituraClara","ifce-a11y-leitura-clara"],
   ["modoTranquilo","ifce-a11y-modo-tranquilo"],
   ["alvosMaiores","ifce-a11y-alvos-maiores"]]){
   assert.equal(a11y.atualizar(key),true);
   assert.equal(e.classes.has(klass),true);
   assert.equal(e.state["opcao:"+key].attributes["aria-pressed"],"true");
 }
 a11y.fechar();
 assert.equal(e.dialog.open,false);
 assert.ok(button.focusCount>=1);
 a11y.restaurar();
 assert.equal(e.classes.has("ifce-a11y-texto-grande"),false);
 assert.equal(e.state["opcao:textoGrande"].attributes["aria-pressed"],"false");
 assert.equal(db.getItem(a11y.CHAVE),null);
});
test("atalho leva ao login sem cair em área protegida; no portal entra no conteúdo",()=>{
 const e=fakeDoc(),db=storage(),user=e.element("aluno-email-input");
 const onboarding=e.element("screen-onboarding"),portal=e.element("portal-aluno");
 let slide=-1,impediu=0;
 const w={localStorage:db,irParaSlide:n=>{slide=n;},setTimeout:fn=>fn(),
  getComputedStyle:el=>({display:el===onboarding?"flex":"block"})};
 a11y.iniciar(e.doc,w);
 assert.equal(a11y.pular({preventDefault(){impediu++;}}),false);
 assert.equal(slide,2);
 assert.equal(user.focusCount,1);
 w.getComputedStyle=()=>({display:"none"});
 assert.equal(a11y.pular({preventDefault(){impediu++;}}),false);
 // When main is hidden, pular requires login on admin page; mock is portal only.
 assert.equal(impediu,2);
 const admin=e.element("admin-email");
 const painel=e.element("painel-admin");
 e.doc.getElementById=id=>id==="screen-onboarding"?null:
   id==="portal-aluno"?null:e.elems[id]||null;
 w.getComputedStyle=el=>({display:el===painel?"none":"block"});
 a11y.pular({preventDefault(){}});
 assert.equal(admin.focusCount,1);
});
test("dois aplicativos preservam visual IFCE e oferecem controles sem exigir login",()=>{
 for(const page of ["index.html","admin.html"]){
  const html=read(page);
  assert.match(html,/<html lang="pt-br">/);
  assert.match(html,/acessibilidade-ifce\.css/);
  assert.match(html,/acessibilidade-ifce\.js/);
  assert.match(html,/<dialog id="ifce-a11y-dialog"/);
  assert.match(html,/<a class="ifce-pular"/);
  assert.match(html,/data-ifce-a11y-opcao="textoGrande" aria-pressed="false"/);
  assert.match(html,/data-ifce-a11y-opcao="altoContraste" aria-pressed="false"/);
  assert.match(html,/data-ifce-a11y-opcao="reduzirMovimento" aria-pressed="false"/);
  for(const id of ["leituraClara","modoTranquilo","alvosMaiores"])
    assert.match(html,new RegExp('data-ifce-a11y-opcao="'+id+'" aria-pressed="false"'));
  assert.match(html,/onclick="IFCEAcessibilidade.abrir\(this\)"/);
  assert.match(html,/role="main" tabindex="-1"/);
  assert.match(html,/navbar-ifce/);
  assert.match(html,/role="alert" aria-live="assertive"/);
  assert.ok(html.indexOf("ifce-a11y-dialog")<html.indexOf('id="painel-admin"')||
    html.indexOf("ifce-a11y-dialog")<html.indexOf('id="portal-aluno"'));
 }
 const portal=read("index.html"),admin=read("admin.html");
 for(const id of ["cad-nome","cad-email","cad-senha","cad-senha2"])
  assert.match(portal,new RegExp('id="'+id+'" aria-label="'));
 for(const id of ["admin-email","admin-senha"])
  assert.match(admin,new RegExp('for="'+id+'"'));
 assert.match(portal,/vídeo não tiver legendas/);
});
test("preferência de movimento do sistema e alta legibilidade têm alternativa com CSS",()=>{
 const css=read("acessibilidade-ifce.css");
 assert.match(css,/@media\(prefers-reduced-motion:reduce\)/);
 assert.match(css,/\.ifce-a11y-reduzir-movimento/);
 assert.match(css,/\.ifce-a11y-texto-grande/);
 assert.match(css,/\.ifce-a11y-alto-contraste/);
 for(const opt of ["leitura-clara","modo-tranquilo","alvos-maiores"])
   assert.ok(css.includes("ifce-a11y-"+opt),opt);
 assert.match(css,/:focus-visible/);
 assert.match(css,/#screen-onboarding/);
 assert.match(css,/min-height:44px/);
 const sw=read("sw.js");
 assert.match(sw,/acessibilidade-ifce\.js/);
 assert.match(sw,/acessibilidade-ifce\.css/);
 assert.match(sw,/CSS_PUBLICOS\.has\(relativo\)/);
 const js=read("acessibilidade-ifce.js");
 assert.doesNotMatch(js,/(firebase\.|firestore\.|\.collection\(|fetch\(|httpsCallable|credentials|saude|deficiencia)/);
});
test("scripts inline do Portal e Painel permanecem sintaticamente válidos",()=>{
 for(const file of ["index.html","admin.html"]){
  const scripts=[...read(file).matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
  for(const x of scripts)assert.doesNotThrow(()=>new vm.Script(x[1]));
 }
 assert.doesNotThrow(()=>new vm.Script(read("acessibilidade-ifce.js")));
});
