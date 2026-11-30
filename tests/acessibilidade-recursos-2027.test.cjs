"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const ler=p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8");
const a11y=require("../acessibilidade-ifce.js");

test("opções combináveis e sem coleta de diagnóstico",()=>{
 const config=a11y.validar({semCronometro:true,modoTranquilo:true,altoContraste:true,segredo:"não"});
 assert.equal(a11y.OPCOES.semCronometro,"ifce-a11y-sem-cronometro");
 assert.equal(a11y.PADRAO.semCronometro,false);
 assert.equal(config.semCronometro,true);
 assert.equal(config.modoTranquilo,true);
 assert.equal(Object.hasOwn(config,"segredo"),false);
 for(const arquivo of ["index.html","admin.html"])
   assert.match(ler(arquivo),/data-ifce-a11y-opcao="semCronometro" aria-pressed="false"/);
});
test("CAA escreve frases editáveis e não envia mensagens sozinha",()=>{
 assert.match(a11y.comporMensagem("Meu texto","ajuda"),/Meu texto\nPreciso de ajuda/);
 assert.equal(a11y.comporMensagem("Anterior","desconhecida"),"Anterior");
 assert.ok(a11y.comporMensagem("","alternativa",12).length<=12);
 let click=null;
 const campo={value:"Minha mensagem",maxLength:800,focus(){this.focused=true;}};
 const status={textContent:""};
 const doc={documentElement:{classList:{toggle(){}}},
   querySelectorAll:()=>[],getElementById:id=>id==="aj-desc"?campo:
      id==="ifce-caa-status"?status:null,
   addEventListener:(type,fn)=>{if(type==="click")click=fn;}};
 a11y.iniciar(doc,{localStorage:{getItem:()=>null}});
 assert.equal(typeof click,"function");
 click({target:{closest:()=>({
   getAttribute:key=>key==="data-ifce-caa-frase"?"escrito":"aj-desc"
 })}});
 assert.match(campo.value,/orientações por escrito/);
 assert.equal(campo.focused,true);
 assert.match(status.textContent,/Confira ou edite/);
 const html=ler("index.html");
 for(const text of ['data-ifce-caa-alvo="aj-desc"','data-ifce-caa-alvo="sugestao-texto"',
   'id="aj-desc"','id="sugestao-texto"']) assert.ok(html.includes(text));
});
test("vídeos novos só são publicados com transcrição escrita",async()=>{
 const code=ler("admin-02-comunicacao-estudos.js");
 const i=code.indexOf("function publicarVideo() {"),j=code.indexOf("function carregarVideos() {",i);
 assert.ok(i>=0&&j>i);
 const valores={"vid-titulo":"Aula","vid-link":"https://youtu.be/abc123ABC",
   "vid-desc":"Resumo","vid-transcricao":"curta","vid-audiodescricao":"Aparecem símbolos",
   "vid-libras":"","vid-legendas-ok":"","user-name-display":"Equipe"};
 const e=Object.fromEntries(Object.entries(valores).map(([k,v])=>[k,{value:v,textContent:v,checked:false}]));
 const salvos=[],notas=[];
 const ctx=vm.createContext({
  document:{getElementById:id=>e[id]},
  embedDe:url=>/^https:\/\/youtu\.be\/[\w-]+$/.test(url)?{tipo:"YouTube"}:null,
  db:{collection:col=>{assert.equal(col,"videos");return {add:x=>{salvos.push(x);return Promise.resolve();}}}},
  toast:txt=>notas.push(txt),registrarAcao(){},TS:()=>1,erroDB(){throw Error("Falhou")}
 });
 vm.runInContext(code.slice(i,j),ctx);
 ctx.publicarVideo();
 assert.equal(salvos.length,0);assert.match(notas.at(-1),/transcrição/);
 e["vid-transcricao"].value="O vídeo explica os materiais, os passos realizados e as informações visuais essenciais.";
 e["vid-libras"].value="javascript:alert(1)";
 ctx.publicarVideo();assert.equal(salvos.length,0);assert.match(notas.at(-1),/Libras/);
 e["vid-libras"].value="https://youtu.be/Zx_23AB";
 ctx.publicarVideo();await Promise.resolve();
 assert.equal(salvos.length,1);
 assert.equal(salvos[0].legendasRevisadas,false);
 assert.match(salvos[0].transcricao,/materiais/);
 assert.equal(salvos[0].librasUrl,"https://youtu.be/Zx_23AB");
 for(const id of ["vid-transcricao","vid-audiodescricao","vid-libras","vid-legendas-ok"])
   assert.ok(ler("admin.html").includes('id="'+id+'"'));
});
test("novas questões com imagem exigem descrição dentro do enunciado existente",async()=>{
 const src=ler("admin-02-comunicacao-estudos.js"),i=src.indexOf("function criarQuestao() {");
 const j=src.indexOf("function carregarQuestoesAdmin() {",i);
 assert.ok(i>=0&&j>i);
 const fields={"q-disc":"Biologia","q-enun":"Qual alternativa é correta?",
  "q-expl":"Explicação", "q-corr":"1","q-img":"imagens/celula.png","q-desc-img":"curta"};
 for(let k=0;k<4;k++)fields["q-alt"+k]="Resposta "+k;
 const elementos=Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,{value:v}]));
 const dados=[],erros=[];
 const ctx=vm.createContext({document:{getElementById:id=>elementos[id]},
   db:{collection:()=>({add:x=>{dados.push(x);return Promise.resolve();}})},
   toast:x=>erros.push(x),TS:()=>1,emailLogado:"equipe@exemplo.org",
   registrarAcao(){},erroDB(){throw Error("Falha inesperada")}});
 vm.runInContext(src.slice(i,j),ctx);
 ctx.criarQuestao();assert.equal(dados.length,0);assert.match(erros.at(-1),/descreva/i);
 elementos["q-desc-img"].value="Diagrama de uma célula com membrana e núcleo central.";
 ctx.criarQuestao();await Promise.resolve();
 assert.equal(dados.length,1);
 assert.match(dados[0].enunciado,/Descrição da imagem: Diagrama/);
 assert.equal(Object.hasOwn(dados[0],"descricaoImagem"),false);
 assert.match(a11y.descricaoDaQuestao(dados[0]),/núcleo central/);
 assert.match(a11y.descricaoDaQuestao({enunciado:"Sem descrição"}),/não possui descrição/);
 assert.match(ler("firestore.rules"),/match \/questoes\/\{id\}/);
});
test("vídeo do Portal não carrega iframe até clique",()=>{
 const src=ler("index.html"),i=src.indexOf("function playerHTML(url,titulo) {");
 const j=src.indexOf("function carregarVideos() {",i);
 assert.ok(i>=0&&j>i);
 let handler=null,iframe=null;
 const area={replaceChildren:val=>{iframe=val;}};
 const botao={dataset:{ifceAbrirVideo:"https://youtu.be/abc123",ifceTituloVideo:"Aula"},
   closest:selector=>selector===".ifce-video-conteudo"?area:null};
 const ctx=vm.createContext({
   document:{getElementById:()=>({addEventListener:(_name,fn)=>{handler=fn;}}),
     createElement:tag=>{assert.equal(tag,"iframe");return {};}},
   embedDe:url=>url.startsWith("https://youtu.be/")?{src:"https://www.youtube-nocookie.com/embed/abc123"}:null,
   esc:x=>String(x).replace(/"/g,"&quot;")
 });
 vm.runInContext(src.slice(i,j),ctx);
 const visual=ctx.playerHTML("https://youtu.be/abc123","Aula");
 assert.match(visual,/data-ifce-abrir-video/);
 assert.doesNotMatch(visual,/<iframe/);
 assert.equal(iframe,null);
 handler({target:{closest:()=>botao}});
 assert.equal(iframe.title,"Vídeo: Aula");
 assert.match(iframe.src,/youtube-nocookie\.com/);
 assert.doesNotMatch(iframe.allow,/autoplay/);
 for(const campo of ["v.transcricao","v.audiodescricao","v.legendasRevisadas","v.librasUrl"])
   assert.ok(src.includes(campo),campo);
});
test("modo sem cronômetro não altera eleições nem contagem de acertos",()=>{
 const src=ler("index.html"),i=src.indexOf("function quizIniciar() {");
 const j=src.indexOf("const imgQuestao =",i);
 assert.ok(i>=0&&j>i);
 let semTempo=true,timers=0;
 const ctx=vm.createContext({document:{
   documentElement:{classList:{contains:()=>semTempo}},querySelectorAll:()=>[],
   getElementById:id=>({value:id==="quiz-modo"?"prova":"5"})},
   quiz:null,Date,montarProva:()=>[{enunciado:"Teste"}],aviso(){},quizMostrar(){},
   setInterval:()=>{timers++;return 1;},clearInterval(){}});
 vm.runInContext(src.slice(i,j),ctx);
 ctx.quizIniciar();assert.equal(ctx.quiz.fim,0);assert.equal(timers,0);
 semTempo=false;ctx.quizIniciar();assert.ok(ctx.quiz.fim>Date.now());assert.equal(timers,1);
 assert.match(src,/Quiz de estudo sem cronômetro/);
 assert.match(src,/id="quiz-feed" role="status"/);
});
test("recursos de inclusão preservam conteúdo textual e não dependem de novas permissões",()=>{
 const html=ler("index.html"),css=ler("acessibilidade-ifce.css");
 for(const token of ["Não consegue usar o QR Code?","data-ifce-caa-frase=",
   "IFCEAcessibilidade.descricaoDaQuestao(q)","Transcrição ainda não disponível","Exercícios sem cronômetro"])
   assert.ok(html.includes(token),token);
 for(const token of ["@media (forced-colors: active)","ifce-video-iniciar",
   "min-height:48px","ifce-a11y-modo-tranquilo","prefers-reduced-motion"])
   assert.ok(css.includes(token),token);
 assert.match(ler("README.md"),/comunicação alternativa/);
 assert.match(ler("docs/acessibilidade/CHECKLIST-INCLUSAO.md"),/Surdocegueira/);
 assert.doesNotMatch(ler("acessibilidade-ifce.js"),/\.collection\(|httpsCallable|fetch\(/);
});
