"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const ler=p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8");
const ajuda=require("../portal-central-ajuda.js");
test("orientações locais cobrem acessibilidade, privacidade e serviços",()=>{
 assert.equal(ajuda.TOPICOS.length,11);
 assert.equal(ajuda.buscar("").length,11);
 assert.ok(ajuda.buscar("libras").some(x=>x.titulo.includes("Libras")));
 assert.ok(ajuda.buscar("teclado").some(x=>x.tags.includes("teclado")));
 assert.ok(ajuda.buscar("QR code").some(x=>x.tags.includes("qr")));
 assert.ok(ajuda.buscar("não encontrado").length===0);
 assert.deepEqual(ajuda.buscar("libRaS",1).length,1);
 assert.doesNotMatch(ler("portal-central-ajuda.js"),/fetch\(|\.collection\(|localStorage|firebase|document\.cookie/);
});
test("relatar barreira define categoria sem enviar mensagem nem exigir diagnóstico",()=>{
 let focado=0;const categoria={value:"",options:[
 {value:"Algo não funciona"},{value:"Barreira de acessibilidade"}]};
 const desc={focus(){focado++;}};
 const doc={getElementById:id=>id==="aj-cat"?categoria:id==="aj-desc"?desc:null};
 assert.equal(ajuda.selecionarBarreira(doc),true);
 assert.equal(categoria.value,"Barreira de acessibilidade");
 assert.equal(focado,1);
 assert.equal(ajuda.selecionarBarreira({getElementById:()=>null}),false);
 const html=ler("index.html");
 assert.match(html,/value="Barreira de acessibilidade"/);
 assert.match(html,/Não é preciso informar diagnóstico/);
 assert.match(html,/id="aj-msg" role="status" aria-live="polite"/);
 assert.match(html,/id="lista-meus-chamados" role="region"/);
 assert.match(ler("admin.html"),/Barreira de acessibilidade/);
});
test("resultados são texto seguro e legível, nunca HTML do usuário",()=>{
 const criar=tag=>({tag,children:[],className:"",textContent:"",
    appendChild(v){this.children.push(v);}});
 const container={children:[],replaceChildren(...x){this.children=x;}};
 const status={textContent:""};
 ajuda.renderizar({createElement:criar},container,status,"Libras");
 assert.equal(container.children.length,1);
 assert.equal(container.children[0].children.length,1);
 const details=container.children[0].children[0];
 assert.equal(details.tag,"details");
 assert.equal(details.children[0].tag,"summary");
 assert.equal(details.children[1].tag,"p");
 assert.match(status.textContent,/1 orientação/);
 ajuda.renderizar({createElement:criar},container,status,"<img src=x onerror=alert(1)>");
 assert.equal(container.children[0].children.length,1);
 assert.equal(container.children[0].children[0].tag,"p");
 assert.doesNotMatch(JSON.stringify(container),/onerror=/);
});
test("central mantém submissão autenticada original e não cria regras novas",()=>{
 const portal=ler("index.html"),sw=ler("sw.js");
 assert.match(portal,/function criarChamadoAluno\(\)/);
 assert.match(portal,/db\.collection\('chamados'\)\.add/);
 assert.match(portal,/db\.collection\('chamados'\)\.where\('autorEmail', '==', usuarioAtual\.email\)/);
 assert.match(sw,/portal-central-ajuda\.js/);
 assert.match(portal,/<script src="portal-central-ajuda\.js"><\/script>/);
 for(const page of ["index.html","admin.html"])
  for(const m of ler(page).matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi))
   assert.doesNotThrow(()=>new vm.Script(m[1]));
});
