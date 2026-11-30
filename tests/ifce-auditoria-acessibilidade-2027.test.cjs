"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const ler=p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8");
const x=require("../admin-qualidade-acessibilidade.js");
test("auditoria só contabiliza pendências e não expõe identidades",()=>{
 const lista=[
  {titulo:"Aula",transcricao:"Texto revisto em detalhes sobre a aula. Contém informações da experiência e os seus resultados.",legendasRevisadas:true,audiodescricao:"A imagem mostra ...",librasUrl:"https://youtu.be/xyz",email:"identidade@privado"},
  {titulo:"Aula antiga",url:"https://youtu.be/abc",autorEmail:"secreto@ifce.edu.br",uid:"segredo"}
 ];
 const y=x.videos(lista);
 assert.equal(y.total,2);
 assert.equal(y.semTranscricao,1);
 assert.equal(y.semLegendasRevisadas,1);
 assert.equal(y.semDescricaoVisual,1);
 assert.equal(y.semLibrasInformada,1);
 assert.equal(y.parcial,false);
 const txt=x.resumo("videos",lista);
 assert.match(txt,/Sem transcrição revisada: 1/);
 assert.match(txt,/Nem todo vídeo exige/);
 assert.doesNotMatch(txt,/identidade@privado|secreto@ifce|segredo|Aula antiga/);
});
test("questões verificam descrições no enunciado sem acessar dados sensíveis",()=>{
 const lista=[
  {imagem:"imagens/a.png",enunciado:"Questão\nDescrição da imagem: Gráfico de barras com três grupos.",email:"privado"},
  {imagem:"imagens/b.png",enunciado:"Questão sem descrição"},
  {enunciado:"Questão textual"},
  {imagem:"imagens/c.png",descricaoImagem:"Texto legado"}
 ];
 const r=x.questoes(lista);
 assert.equal(r.total,4);
 assert.equal(r.comImagem,3);
 assert.equal(r.imagemSemDescricao,1);
 assert.equal(r.parcial,false);
 assert.doesNotMatch(JSON.stringify(r),/privado|Questão/);
 assert.match(x.resumo("questoes",lista),/Imagens sem descrição escrita: 1/);
});
test("amostras parciais são sinalizadas, jamais apresentadas como inventário completo",()=>{
 const videos=Array.from({length:50},()=>({}));
 const questoes=Array.from({length:200},()=>({imagem:"imagens/x.png"}));
 assert.equal(x.videos(videos).parcial,true);
 assert.equal(x.questoes(questoes).parcial,true);
 assert.match(x.resumo("videos",videos),/Amostra de até 50/);
 assert.match(x.resumo("questoes",questoes),/Amostra de até 200/);
 assert.throws(()=>x.videos({}),/Lista inválida/);
});
test("auditagem respeita o acesso pré-existente de Marketing e Presidência",()=>{
 const h=ler("admin.html"),js=ler("admin-02-comunicacao-estudos.js");
 assert.match(h,/id="secao-videos" data-niveis="marketing"/);
 assert.match(h,/id="secao-questoes" data-niveis="admin"/);
 for(const id of ["a11y-auditoria-videos","a11y-auditoria-questoes"])
  assert.ok(h.includes('id="'+id+'"'));
 assert.match(h,/<script src="admin-qualidade-acessibilidade\.js"><\/script>/);
 assert.match(js,/AdminQualidadeA11y\.exibir\(document,'a11y-auditoria-videos'/);
 assert.match(js,/AdminQualidadeA11y\.exibir\(document,'a11y-auditoria-questoes'/);
 assert.doesNotMatch(ler("admin-qualidade-acessibilidade.js"),/\.collection\(|firebase|fetch\(/);
 for(const p of ["index.html","admin.html"])
   for(const m of ler(p).matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi))
     assert.doesNotThrow(()=>new vm.Script(m[1]));
});
test("vídeos de estudos também aceitam clique manual; materiais exibem nomes para leitor de tela",()=>{
 const h=ler("index.html");
 assert.match(h,/\['lista-videos-aluno','lista-estudos-aluno'\]\.forEach/);
 assert.match(h,/playerHTML\(e\.link,e\.titulo\)/);
 assert.match(h,/aria-label="Abrir material: \$\{esc\(e\.titulo\)\} \(nova aba\)"/);
 assert.match(h,/id="est-disc"/);
 assert.match(h,/id="est-busca"/);
 const css=ler("acessibilidade-ifce.css");
 assert.match(css,/max-height:calc\(100dvh - 24px\)/);
 assert.match(css,/@media\(max-width:360px\), \(max-height:550px\)/);
});
