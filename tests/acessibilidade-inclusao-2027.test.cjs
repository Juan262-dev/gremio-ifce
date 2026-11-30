"use strict";
// Verificações de inclusão no código, com dados simulados e sem acesso ao Firebase.
const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const path=require("node:path");
const read=p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8");
const modulo=require("../acessibilidade-ifce.js");
test("sete preferências de uso, sem exigir diagnóstico ou expor dados pessoais",()=>{
 assert.deepEqual(Object.keys(modulo.OPCOES),[
  "textoGrande","altoContraste","reduzirMovimento",
  "leituraClara","modoTranquilo","alvosMaiores","semCronometro"
 ]);
 const salvo=modulo.validar({textoGrande:true,modoTranquilo:true,
  alvosMaiores:true,diagnostico:"não deve existir",email:"privado@exemplo.org"});
 assert.equal(salvo.textoGrande,true);
 assert.equal(salvo.modoTranquilo,true);
 assert.equal(salvo.alvosMaiores,true);
 assert.equal(Object.keys(salvo).length,7);
 assert.doesNotMatch(JSON.stringify(salvo),/diagnostico|privado@exemplo.org/);
 assert.equal(Object.values(modulo.PADRAO).every(x=>x===false),true);
});
test("onboarding deixa acessível só a etapa ativa e anuncia mudança",()=>{
 const html=read("index.html");
 const inicio=html.indexOf("let slideAtual = 0;");
 const fim=html.indexOf("document.querySelector('.dots-container-chem').addEventListener",inicio);
 assert.ok(inicio>0&&fim>inicio);
 const trecho=html.slice(inicio,fim);
 const slides=Array.from({length:3},()=>({
  attrs:{},setAttribute(k,v){this.attrs[k]=v;},removeAttribute(k){delete this.attrs[k];}
 }));
 const pontos=Array.from({length:3},()=>({
  attrs:{},classList:{toggle(){}},
  setAttribute(k,v){this.attrs[k]=v;}
 }));
 const wrapper={style:{transform:""}},status={textContent:""};
 const document={
  getElementById:id=>id==="slidesWrapperChem"?wrapper:
    id==="ifce-onboarding-status"?status:null,
  querySelectorAll:selector=>selector===".slide-chem"?slides:
    selector===".dot-chem"?pontos:[]
 };
 const ctx=vm.createContext({document});
 vm.runInContext(trecho,ctx);
 vm.runInContext("irParaSlide(2)",ctx);
 assert.equal(wrapper.style.transform,"translateX(-200%)");
 assert.equal(status.textContent,"Etapa 3 de 3: entrar ou solicitar cadastro.");
 assert.equal(slides[2].attrs["aria-hidden"],"false");
 assert.equal(slides[2].attrs.inert,undefined);
 assert.equal(slides[0].attrs["aria-hidden"],"true");
 assert.equal(slides[0].attrs.inert,"");
 assert.equal(pontos[2].attrs["aria-pressed"],"true");
 vm.runInContext("irParaSlide(0)",ctx);
 assert.equal(slides[0].attrs.inert,undefined);
 assert.equal(slides[2].attrs.inert,"");
 assert.match(html,/<div class="slide-chem" aria-hidden="false">/);
 assert.equal((html.match(/<div class="slide-chem" aria-hidden="true" inert>/g)||[]).length,2);
 assert.match(html,/id="ifce-onboarding-status"[^>]*aria-live="polite"/);
});
test("navegação evita rolagem animada com opção tranquila ou preferência do sistema",()=>{
 const source=read("portal-navegacao.js");
 const i=source.indexOf("function tipoDeRolagem()"),j=source.indexOf("function anunciarArea(",i);
 assert.ok(i>=0&&j>i);
 const flags=new Set();let system=false;
 const context={document:{documentElement:{classList:{contains:k=>flags.has(k)}}},
  matchMedia:()=>({matches:system})};
 const fn=vm.runInNewContext("("+source.slice(i,j).trim()+")",context);
 assert.equal(fn(),"smooth");
 flags.add("ifce-a11y-modo-tranquilo");
 assert.equal(fn(),"auto");
 flags.clear();flags.add("ifce-a11y-reduzir-movimento");
 assert.equal(fn(),"auto");
 flags.clear();system=true;
 assert.equal(fn(),"auto");
 assert.match(source,/ifce-a11y-navegacao-status/);
 assert.match(source,/tipoDeRolagem\(\)/);
});
test("quiz não depende exclusivamente de cores para comunicar a resposta",()=>{
 const html=read("index.html");
 assert.match(html,/id="quiz-feed" role="status" aria-live="polite"/);
 assert.match(html,/resposta correta é: /i);
 assert.match(html,/esc\(respostaCorreta/);
 assert.doesNotMatch(html,/A resposta certa está em verde/);
 assert.match(html,/IFCEAcessibilidade\.descricaoDaQuestao\(q\)/);
 assert.match(html,/data-ifce-abrir-video/);
 assert.match(html,/quadro\.title = 'Vídeo: '/);
 assert.match(html,/playerHTML\(v\.url,v\.titulo\)/);
});
test("notificações não anunciam uma lista inteira a cada atualização",()=>{
 const html=read("index.html");
 assert.match(html,/id="ifce-a11y-notificacoes-status"[^>]*role="status"/);
 assert.match(html,/id="lista-notif" aria-live="off"/);
 assert.match(html,/statusLeitor\.textContent !== resumo/);
 assert.match(html,/setAttribute\('aria-label', 'Novidades: '/);
 assert.match(html,/id="ifce-a11y-navegacao-status"/);
});
test("modo tranquilo, leitura clara e toque maior preservam o conteúdo",()=>{
 const css=read("acessibilidade-ifce.css");
 for(const c of ["ifce-a11y-modo-tranquilo","ifce-a11y-leitura-clara","ifce-a11y-alvos-maiores"]){
  assert.match(css,new RegExp(c));
 }
 assert.match(css,/min-height:48px/);
 assert.match(css,/line-height:1\.8/);
 assert.match(css,/animation:none!important/);
 assert.match(css,/screen-onboarding/);
 const html=read("index.html");
 assert.match(html,/ifce-a11y-guia/);
 assert.match(html,/Como usar: 1\. Escolha uma área/);
 assert.match(read("acessibilidade-ifce.js"),/não possui descrição textual revisada/);
 assert.match(html,/ifce-a11y-modo-tranquilo'\)\) return/);
 const admin=read("admin.html");
 assert.match(admin,/Para entrar: 1\. Digite seu e-mail/);
 assert.match(admin,/Como usar o Painel: 1\. Abra o menu/);
 for(const page of [html,admin])
  for(const tipo of ["leituraClara","modoTranquilo","alvosMaiores"])
   assert.match(page,new RegExp('data-ifce-a11y-opcao="'+tipo+'" aria-pressed="false"'));
});
test("nenhum recurso novo exige coleção, permissão, token ou serviço de terceiros",()=>{
 const a11y=read("acessibilidade-ifce.js"),nav=read("portal-navegacao.js");
 assert.doesNotMatch(a11y,/(firebase\.|\.collection\(|httpsCallable|fetch\(|document\.cookie)/);
 assert.doesNotMatch(nav,/\.collection\(/);
 for(const src of ["index.html","admin.html"]){
   const text=read(src);
   for(const script of text.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi))
     assert.doesNotThrow(()=>new vm.Script(script[1]));
 }
});
