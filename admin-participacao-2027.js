/* Contagem agregada de eventos v2, sem baixar documentos de inscrições ou votos.
 * A amostra de 250 eventos não equivale a um relatório institucional completo.
 */
(function(root,factory){
  "use strict";
  const api=factory();
  if(typeof module==="object"&&module.exports)module.exports=api;
  if(root)root.AdminParticipacao2027=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(){
  "use strict";
  function calcular(eventos,mes="",hoje=""){
    if(!Array.isArray(eventos))throw Error("Lista inválida.");
    if(mes&&!/^\d{4}-\d{2}$/.test(mes))throw Error("Mês inválido.");
    const r={eventos:0,confirmados:0,aguardando:0,proximos:0,
      inconsistentes:0,parcial:eventos.length>=250,
      criterio:"Contagens agregadas dos documentos de eventos v2; sem dados individuais."};
    for(const e of eventos){
      if(!e||e.privacidadeVersao!==2)continue;
      const data=typeof e.dataISO==="string"?e.dataISO:"";
      if(mes&&!data.startsWith(mes))continue;
      const [vagas,ok,fila,ordem]=[e.vagas,e.inscritosCount,e.esperaCount,e.proximaOrdem];
      const validos=[vagas,ok,fila,ordem].every(n=>Number.isSafeInteger(n)&&n>=0);
      if(!validos||vagas>100000||ok>100000||fila>100000
        ||(vagas>0&&ok>vagas)||(vagas===0&&fila>0)
        ||(fila>0&&ok<vagas&&vagas>0)||ordem<fila){
        r.inconsistentes++;continue;
      }
      r.eventos++;
      r.confirmados+=ok;
      r.aguardando+=fila;
      if(data&&hoje&&data>=hoje)r.proximos++;
    }
    return r;
  }
  return Object.freeze({calcular});
});
