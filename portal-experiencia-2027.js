/* Experiência de alunos: busca local, estados privados somente na sessão e trava de envios.
 * Sem coleções novas, gravação de notificações ou armazenamento de dados privados.
 */
(function(root,factory){
  "use strict";
  const api=factory();
  if(typeof module==="object"&&module.exports)module.exports=api;
  if(root)root.PortalExperiencia2027=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(){
  "use strict";
  const TIPOS=Object.freeze(["avisos","eventos","materiais","estudos"]);
  const ALVOS=Object.freeze({avisos:"sec-avisos",eventos:"sec-eventos",materiais:"sec-materiais",estudos:"sec-estudos"});
  function normalizar(value){
    return String(value==null?"":value).normalize("NFD")
      .replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
  }
  function hojeFortaleza(now=new Date()){
    const parts=new Intl.DateTimeFormat("en-US",{timeZone:"America/Fortaleza",
      year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(now);
    const x=Object.fromEntries(parts.map(p=>[p.type,p.value]));
    return x.year+"-"+x.month+"-"+x.day;
  }
  function dataISO(item){
    if(typeof item.dataISO==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(item.dataISO))return item.dataISO;
    const ts=item.criadoEm;
    const date=ts&&typeof ts.toDate==="function"?ts.toDate():null;
    if(!(date instanceof Date)||!Number.isFinite(date.getTime()))return "";
    const parts=new Intl.DateTimeFormat("en-US",{timeZone:"America/Fortaleza",
      year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(date);
    const x=Object.fromEntries(parts.map(p=>[p.type,p.value]));
    return x.year+"-"+x.month+"-"+x.day;
  }
  // Somente campos públicos necessários; nunca inclui minhaInscricao ou identidade.
  function extrair(fontes,hoje=hojeFortaleza()){
    const out=[];
    for(const tipo of TIPOS){
      const docs=Array.isArray(fontes&&fontes[tipo])?fontes[tipo]:[];
      for(const doc of docs.slice(0,300)){
        if(!doc||typeof doc!=="object")continue;
        const titulo=String(tipo==="materiais"?doc.nome:(doc.titulo||"")).slice(0,120);
        if(!titulo)continue;
        const texto=String(tipo==="materiais"?"":(doc.mensagem||doc.descricao||doc.disciplina||"")).slice(0,240);
        const data=dataISO(doc);
        const estado=tipo==="eventos"?(data&&data<hoje?"Encerrado":"Programado"):
          tipo==="materiais"?String(doc.status||"Indisponível").slice(0,30):
          "Publicado";
        out.push({titulo,texto,tipo,dataISO:data,status:estado,alvo:ALVOS[tipo]});
      }
    }
    return out;
  }
  function buscar(fontes,filtros={}){
    const termo=normalizar(filtros.texto).slice(0,80);
    const tipo=TIPOS.includes(filtros.tipo)?filtros.tipo:"";
    const mes=typeof filtros.mes==="string"&&/^\d{4}-\d{2}$/.test(filtros.mes)?filtros.mes:"";
    const status=normalizar(filtros.status);
    if(!termo&&!tipo&&!mes&&!status)return [];
    return extrair(fontes,filtros.hoje||hojeFortaleza()).filter(x=>
      (!tipo||x.tipo===tipo)&&(!mes||x.dataISO.startsWith(mes))&&
      (!status||normalizar(x.status)===status)&&
      (!termo||normalizar(x.titulo+" "+x.texto).includes(termo))
    ).slice(0,40);
  }
  function situacoesInscricoes(eventos){
    if(!Array.isArray(eventos))return [];
    return eventos.slice(0,100).flatMap(e=>{
      if(!e||!e.minhaInscricao)return [];
      const estado=e.minhaInscricao.status;
      const rotulo=estado==="registered"?"Inscrição confirmada":
        estado==="waitlisted"?"Na lista de espera":null;
      if(!rotulo)return [];
      return [{txt:rotulo+" — "+String(e.titulo||"Evento").slice(0,100),
        alvo:"sec-eventos",tipo:"situacao"}];
    }).slice(0,12);
  }
  function criarGuarda(){
    const pendentes=new Set();
    return Object.freeze({
      async executar(chave,acao){
        if(pendentes.has(chave))return {duplicado:true};
        pendentes.add(chave);
        try{return {duplicado:false,resultado:await acao()};}
        finally{pendentes.delete(chave);}
      },
      ocupado(chave){return pendentes.has(chave);},
      limpar(){pendentes.clear();}
    });
  }
  function ativarTecla(evento){
    return !!evento&&(evento.key==="Enter"||evento.key===" "||evento.key==="Spacebar");
  }
  return Object.freeze({TIPOS,normalizar,hojeFortaleza,extrair,buscar,
    situacoesInscricoes,criarGuarda,ativarTecla});
});
