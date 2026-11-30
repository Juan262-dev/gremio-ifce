"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const ler=p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8");
const mod=require("../admin-relatorios-2027.js");
test("indicadores resumem dados sem expor identidades, avisos privados ou votos",()=>{
 const dados={
  alunos:[{ativo:true,nome:"Pessoa privada",email:"segredo@ifce.edu.br"},{ativo:false}],
  pautas:[{status:"Em análise",autorEmail:"privado@x"},{status:"Resolvida"}],
  sugestoes:[{resposta:"Concluído",uid:"secreto"},{resposta:""},{resposta:" "}],
  eventos:[{dataISO:"2026-12-05",inscricoes:[{email:"protegido@x"}]},{dataISO:"2026-11-09"},{titulo:"Sem data"}],
  materiais:[{status:"Solicitado"},{status:"Emprestado",devolverAte:"2026-11-28"}],
  enquetes:[{ativa:true,votos:[{uid:"não expor"}]}],jogos:[{status:"Marcado"},{status:"Encerrado"}]
 };
 const r=mod.calcular(dados,"2026-11-29");
 assert.equal(r.alunosAtivos,1);
 assert.equal(r.pautasAbertas,1);
 assert.equal(r.sugestoesTotal,3);
 assert.equal(r.sugestoesRespondidas,1);
 assert.equal(r.sugestoesSemResposta,2);
 assert.equal(r.respostasPercentual,33);
 assert.equal(r.eventosFuturos,1);
 assert.equal(r.eventosSemData,1);
 assert.equal(r.pedidosAbertos,1);
 assert.equal(r.devolucoesAtrasadas,1);
 assert.equal(r.enquetesAtivas,1);
 assert.equal(r.jogosAgendados,1);
 assert.equal(mod.linhas(r).length,12);
 const csv=mod.csv(r);
 assert.match(csv,/Sugestões respondidas/);
 assert.doesNotMatch(csv,/Pessoa privada|segredo@ifce|privado@x|secreto|protegido@x|não expor/);
 assert.equal(csv.split("\n").length,14);
 assert.doesNotMatch(JSON.stringify(r),/Pessoa privada|segredo@ifce|secreto/);
});
test("números agregados não aceitam rótulos maliciosos como fórmulas CSV",()=>{
 const r=mod.calcular({sugestoes:[{resposta:"=HYPERLINK(attack)"},{resposta:"Não resolvido"}]},"2026-11-29");
 assert.equal(r.sugestoesRespondidas,2);
 assert.doesNotMatch(mod.csv(r),/HYPERLINK|=HYPERLINK|attack/);
 assert.throws(()=>mod.calcular(null,"2026-11-29"));
 assert.throws(()=>mod.calcular({},"29-11-2026"));
});
test("tabela tem cabeçalho sem inserir HTML de fontes",()=>{
 const criar=(tag)=>({
  tag,textContent:"",className:"",children:[],
  setAttribute(k,v){this[k]=v;},appendChild(x){this.children.push(x);}
 });
 const c={children:[],replaceChildren(...itens){this.children=itens;}};
 const r=mod.calcular({},"2026-11-29");
 mod.renderizar({createElement:criar},c,r);
 const tabela=c.children[0];
 assert.equal(tabela.tag,"table");
 assert.equal(tabela.children[0].children[0].children[0].textContent,"Indicador");
 assert.equal(tabela.children[1].children.length,12);
});
test("relatório é só da Presidência, reutiliza consultas existentes e não cria coleções",()=>{
 const html=ler("admin.html"),js=ler("admin-08-resumo-abas.js");
 assert.match(html,/id="secao-resumo" data-niveis="admin"/);
 for(const id of ["relatorio-gestao-estado","relatorio-gestao-tabela"])
  assert.ok(html.includes('id="'+id+'"'));
 assert.ok(html.includes('<script src="admin-relatorios-2027.js"></script>'));
 assert.match(js,/nivelReal === 'admin'/);
 assert.match(js,/AdminRelatorios2027\.calcular/);
 assert.match(js,/AdminRelatorios2027\.csv/);
 assert.doesNotMatch(ler("admin-relatorios-2027.js"),/\.collection\(|fetch\(|localStorage|firebase/);
 assert.match(js,/carregarRelatorioParticipacao/);
 for(const page of ["admin.html","index.html"])
  for(const m of ler(page).matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi))
   assert.doesNotThrow(()=>new vm.Script(m[1]));
});
