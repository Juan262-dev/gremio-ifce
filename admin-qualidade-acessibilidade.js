/* Conferência de conteúdo já autorizado. Somente totais de pendências.
 * Não consulta o Firestore, não lê anexos, nem expõe dados individuais.
 */
(function(root,factory){
 "use strict";
 const api=factory();
 if(typeof module==="object"&&module.exports)module.exports=api;
 if(root)root.AdminQualidadeA11y=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(){
 "use strict";
 function amostra(dados,limite){
   if(!Array.isArray(dados))throw Error("Lista inválida.");
   return {registros:dados.filter(x=>x&&typeof x==="object"),parcial:dados.length>=limite};
 }
 function texto(x){
   return typeof x==="string"&&x.trim().length>0;
 }
 function videos(dados){
   const a=amostra(dados,50),lista=a.registros;
   return Object.freeze({total:lista.length,
     semTranscricao:lista.filter(x=>!texto(x.transcricao)||x.transcricao.trim().length<40).length,
     semLegendasRevisadas:lista.filter(x=>x.legendasRevisadas!==true).length,
     semDescricaoVisual:lista.filter(x=>!texto(x.audiodescricao)).length,
     semLibrasInformada:lista.filter(x=>!texto(x.librasUrl)).length,
     parcial:a.parcial});
 }
 function questoes(dados){
   const a=amostra(dados,200);
   const comImagem=a.registros.filter(x=>texto(x.imagem));
   const descrita=q=>
     texto(q.descricaoImagem)||
     /(?:^|\n)\s*Descrição da imagem:\s*\S+/i.test(String(q.enunciado||""));
   return Object.freeze({total:a.registros.length,comImagem:comImagem.length,
     imagemSemDescricao:comImagem.filter(q=>!descrita(q)).length,
     parcial:a.parcial});
 }
 function resumo(tipo,dados){
   const p=tipo==="videos"?videos(dados):tipo==="questoes"?questoes(dados):null;
   if(!p)return "";
   if(tipo==="videos")return "Vídeos analisados: "+p.total+
     ". Sem transcrição revisada: "+p.semTranscricao+
     ". Legendas não confirmadas: "+p.semLegendasRevisadas+
     ". Sem texto descritivo visual: "+p.semDescricaoVisual+
     ". Sem versão em Libras informada: "+p.semLibrasInformada+
     ". Nem todo vídeo exige todos os formatos: conferir conforme seu conteúdo."+
     (p.parcial?" Amostra de até 50 vídeos: podem existir outros pendentes.":"");
   return "Questões analisadas: "+p.total+
     ". Com imagem: "+p.comImagem+
     ". Imagens sem descrição escrita: "+p.imagemSemDescricao+
     (p.parcial?" Amostra de até 200 questões: podem existir outras pendentes.":"");
 }
 function exibir(documento,id,tipo,dados){
   const destino=documento&&documento.getElementById(id);
   if(!destino)return;
   destino.textContent=resumo(tipo,dados);
 }
 return Object.freeze({videos,questoes,resumo,exibir});
});
