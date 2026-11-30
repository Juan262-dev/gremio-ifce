"use strict";
// Testes de comportamento em ambiente isolado: nenhuma rede ou dado real.
const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const root=path.resolve(__dirname,"..");
const read=p=>fs.readFileSync(path.join(root,p),"utf8");
const portal=require("../portal-experiencia-2027.js");
const admin=require("../admin-participacao-2027.js");
const ts=(iso)=>({toDate:()=>new Date(iso),toMillis:()=>Date.parse(iso)});
function arquivos(){
 return {
  avisos:[{titulo:"Biblioteca aberta",mensagem:"Novo horário",criadoEm:ts("2026-11-25T12:00:00Z")}],
  eventos:[{titulo:"Oficina de Robótica",descricao:"Introdução",dataISO:"2026-12-05",
    minhaInscricao:{status:"registered",uid:"uid-privado",email:"privado@example.org"}}],
  materiais:[{nome:"Bola de vôlei",status:"Disponível"}],
  estudos:[{titulo:"Revisão de Matemática",disciplina:"Geometria",criadoEm:ts("2026-11-26T10:00:00Z")}]
 };
}
test("busca local acerta texto com acento e filtros e não expõe dados privados",()=>{
 const dados=arquivos();
 const item=portal.buscar(dados,{texto:"robotica",tipo:"eventos",mes:"2026-12",status:"Programado",hoje:"2026-11-29"});
 assert.equal(item.length,1);
 assert.equal(item[0].alvo,"sec-eventos");
 assert.deepEqual(Object.keys(item[0]).sort(),
   ["alvo","dataISO","status","texto","tipo","titulo"]);
 assert.doesNotMatch(JSON.stringify(item),/uid-privado|privado@example.org|minhaInscricao/);
 assert.equal(portal.buscar(dados,{texto:"VOLEI",status:"Disponível"}).length,1);
 assert.equal(portal.buscar(dados,{texto:"matematica",tipo:"estudos"}).length,1);
 assert.equal(portal.buscar(dados,{mes:"2026-11",tipo:"avisos"}).length,1);
 assert.equal(portal.buscar(dados,{}).length,0);
 assert.equal(portal.buscar(dados,{mes:"2027-01",tipo:"eventos"}).length,0);
 assert.equal(portal.buscar(dados,{status:"Encerrado",tipo:"eventos",hoje:"2026-12-06"}).length,1);
});
test("notificações de inscrição respeitam sessão e nunca revelam identificação pessoal",()=>{
 const situacoes=portal.situacoesInscricoes([
  {titulo:"Oficina",minhaInscricao:{status:"registered",uid:"uid-privado",email:"privado@example.org"}},
  {titulo:"Torneio",minhaInscricao:{status:"waitlisted"}},
  {titulo:"Outro",minhaInscricao:{status:"unavailable"}},
  {titulo:"Evento público"}
 ]);
 assert.deepEqual(situacoes.map(x=>x.alvo),["sec-eventos","sec-eventos"]);
 assert.match(situacoes[0].txt,/Inscrição confirmada/);
 assert.match(situacoes[1].txt,/lista de espera/);
 assert.doesNotMatch(JSON.stringify(situacoes),/uid-privado|privado@example.org/);
 assert.deepEqual(portal.situacoesInscricoes(null),[]);
});
test("guarda bloqueia clique simultâneo e libera novamente até após erro",async()=>{
 const guarda=portal.criarGuarda();
 let concluir;
 let chamadas=0;
 const operacao=()=>{chamadas++;return new Promise(ok=>{concluir=ok;});};
 const p=guarda.executar("sugestao",operacao);
 assert.equal(guarda.ocupado("sugestao"),true);
 assert.deepEqual(await guarda.executar("sugestao",operacao),{duplicado:true});
 assert.equal(chamadas,1);
 concluir("ok");
 assert.deepEqual(await p,{duplicado:false,resultado:"ok"});
 assert.equal(guarda.ocupado("sugestao"),false);
 await assert.rejects(()=>guarda.executar("material:1",()=>Promise.reject(Error("sem rede"))),/sem rede/);
 assert.equal(guarda.ocupado("material:1"),false);
 assert.equal((await guarda.executar("sugestao",()=>42)).resultado,42);
});
test("relatório agrega apenas eventos v2 consistentes e nunca identidades",()=>{
 const base={privacidadeVersao:2,vagas:10,inscritosCount:6,
  esperaCount:0,proximaOrdem:6,dataISO:"2026-12-02",
  email:"nao-registrar@example.org",votos:[{uid:"privado"}]};
 const r=admin.calcular([base,{...base,dataISO:"2026-10-10",inscritosCount:2},
  {...base,privacidadeVersao:1,inscritosCount:99},
  {...base,vagas:1,inscritosCount:8},
  {...base,esperaCount:3}], "", "2026-11-29");
 assert.equal(r.eventos,2);
 assert.equal(r.confirmados,8);
 assert.equal(r.proximos,1);
 assert.equal(r.inconsistentes,2);
 assert.equal(r.parcial,false);
 assert.doesNotMatch(JSON.stringify(r),/nao-registrar|privado|uid|votos/);
 assert.equal(admin.calcular([base],"2026-11","2026-11-29").eventos,0);
 assert.equal(admin.calcular([base],"2026-12","2026-11-29").eventos,1);
 assert.equal(admin.calcular(Array(250).fill(base)).parcial,true);
 assert.throws(()=>admin.calcular([base],"x"),/Mês inválido/);
});
test("busca da interface navega sem novas consultas ou persistência",()=>{
 const html=read("index.html");
 const begin=html.indexOf("function buscarNoPortal() {");
 const end=html.indexOf("document.getElementById('busca-geral-resultado').addEventListener",begin);
 assert.ok(begin>=0&&end>begin);
 const fn=html.slice(begin,end).trim();
 const elements={
  "busca-geral-resultado":{textContent:"",innerHTML:"",_resultados:null},
  "busca-geral-aluno":{value:"biblioteca"},
  "busca-geral-tipo":{value:"avisos"},
  "busca-geral-status":{value:""},
  "busca-geral-mes":{value:""}
 };
 const ctx={document:{getElementById:id=>elements[id]},usuarioAtual:{email:"user@example.org"},
  novidades:{...arquivos(),materiais:[]},buscaMateriaisCache:arquivos().materiais,
  estudosCache:arquivos().estudos,PortalExperiencia2027:portal,
  esc:v=>String(v).replaceAll("&","&amp;").replaceAll("<","&lt;")};
 const call=vm.runInNewContext("("+fn+")",ctx);
 call();
 assert.match(elements["busca-geral-resultado"].innerHTML,/Biblioteca aberta/);
 assert.doesNotMatch(elements["busca-geral-resultado"].innerHTML,/user@example.org/);
 elements["busca-geral-aluno"].value="não existe";
 call();
 assert.equal(elements["busca-geral-resultado"]._resultados.length,0);
 assert.match(elements["busca-geral-resultado"].textContent,/Nenhum resultado/);
});
test("UI do Painel filtra mês e nega leitura a cargos sem permissão",async()=>{
 const src=read("admin-08-resumo-abas.js");
 const begin=src.indexOf("async function carregarRelatorioParticipacao()");
 const end=src.indexOf("/* ================= RESUMO ================= */",begin);
 assert.ok(begin>=0&&end>begin);
 const elements={"relatorio-participacao-2027":{textContent:"",style:{}},
  "relatorio-eventos-mes":{value:"2026-12"}};
 const calls=[];
 const consulta={
  where(f,op,v){calls.push(["where",f,op,v]);return this;},
  limit(k){calls.push(["limit",k]);return this;},
  async get(opts){
    calls.push(["get",opts.source]);
    return {docs:[{data:()=>({privacidadeVersao:2,dataISO:"2026-12-05",
      vagas:5,inscritosCount:2,esperaCount:0,proximaOrdem:2})}]};
  }
 };
 const db={collection(n){calls.push(["collection",n]);return consulta;}};
 const ctx={document:{getElementById:id=>elements[id]},nivelReal:"membro",
  db,AdminParticipacao2027:admin,Intl,Date};
 const call=vm.runInNewContext("("+src.slice(begin,end).trim()+")",ctx);
 await call();
 assert.equal(calls.length,0);
 ctx.nivelReal="admin";
 await call();
 assert.deepEqual(calls[0],["collection","eventos"]);
 assert.deepEqual(calls[1],["where","privacidadeVersao","==",2]);
 assert.deepEqual(calls[2],["limit",250]);
 assert.deepEqual(calls[3],["get","server"]);
 assert.match(elements["relatorio-participacao-2027"].textContent,/Inscrições confirmadas: 2/);
 assert.doesNotMatch(elements["relatorio-participacao-2027"].textContent,/email|uid|CPF/);
});
test("acessibilidade mantém controles de teclado, status e aparência IFCE",()=>{
 assert.equal(portal.ativarTecla({key:"Enter"}),true);
 assert.equal(portal.ativarTecla({key:" "}),true);
 assert.equal(portal.ativarTecla({key:"Tab"}),false);
 const html=read("index.html"),adminHTML=read("admin.html");
 for(const token of ['aria-expanded="false"','aria-controls="painel-notif"',
   'aria-label="Central de notificações"','aria-live="polite"',
   'id="busca-geral-aluno"','id="busca-geral-status"','id="busca-geral-mes"',
   "if (e.key === 'Escape')","PortalExperiencia2027.ativarTecla(e)",
   "guardaOperacoesAluno.executar('sugestao'","guardaOperacoesAluno.executar('reivindicacao'",
   "guardaOperacoesAluno.executar('material:' + id)"])
  assert.ok(html.includes(token),token);
 assert.match(adminHTML,/id="relatorio-participacao-2027"/);
 assert.match(adminHTML,/admin-participacao-2027\.js/);
 assert.match(html,/Object.keys\(novidades\).forEach\(k => novidades\[k\] = \[\]\)/);
 assert.match(html,/document.getElementById\('lista-notif'\).replaceChildren\(\)/);
 assert.match(read("sw.js"),/portal-experiencia-2027\.js/);
 assert.match(html,/navbar-ifce/);
 assert.match(html,/portal-navegacao\.js/);
 assert.match(html,/portal-eventos-v2\.js/);
});
test("script central do Portal e Painel passam na verificação de sintaxe",()=>{
 const portalHTML=read("index.html"),adminHTML=read("admin.html");
 for(const [name,html] of [["portal",portalHTML],["admin",adminHTML]]){
  const scripts=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
  for(const script of scripts)assert.doesNotThrow(
    ()=>new Function(script[1]),name+" script inline");
 }
 for(const path of ["portal-experiencia-2027.js",
   "admin-participacao-2027.js","admin-08-resumo-abas.js"])
  assert.doesNotThrow(()=>new vm.Script(read(path),{filename:path}));
 const rules=read("firestore.rules");
 assert.match(rules,/function eventoPublicoSeguro/);
});
