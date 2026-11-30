/* Relatório operacional agregado da diretoria.
 * Reusa consultas já presentes em carregarResumo(); não solicita novas coleções,
 * não lista nomes, e-mails, votos, UIDs ou dados sensíveis.
 */
(function(root,factory){
  "use strict";
  const api=factory();
  if(typeof module==="object"&&module.exports)module.exports=api;
  if(root)root.AdminRelatorios2027=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(){
  "use strict";
  const CAMPOS=Object.freeze([
    ["alunosAtivos","Estudantes ativos"],
    ["pautasAbertas","Pautas ainda não resolvidas"],
    ["sugestoesTotal","Sugestões recebidas"],
    ["sugestoesRespondidas","Sugestões respondidas"],
    ["sugestoesSemResposta","Sugestões aguardando resposta"],
    ["respostasPercentual","Sugestões respondidas (%)"],
    ["eventosFuturos","Eventos programados"],
    ["eventosSemData","Eventos sem data definida"],
    ["pedidosAbertos","Pedidos de materiais"],
    ["devolucoesAtrasadas","Devoluções atrasadas"],
    ["enquetesAtivas","Enquetes ativas"],
    ["jogosAgendados","Jogos não encerrados"]
  ]);
  function calcular(fontes,hoje){
    if(!fontes||typeof fontes!=="object"||!/^\d{4}-\d{2}-\d{2}$/.test(hoje||""))
      throw Error("Fontes e data inválidas.");
    const get=campo=>{
      const valor=fontes[campo];
      return Array.isArray(valor)?valor.filter(v=>v&&typeof v==="object"): [];
    };
    const al=get("alunos"),pa=get("pautas"),su=get("sugestoes"),
      ev=get("eventos"),ma=get("materiais"),en=get("enquetes"),jo=get("jogos");
    const respondidas=su.filter(x=>typeof x.resposta==="string"&&x.resposta.trim().length>0).length;
    const abertas=su.length-respondidas;
    const r={
      alunosAtivos:al.filter(x=>x.ativo===true).length,
      pautasAbertas:pa.filter(x=>x.status!=="Resolvida").length,
      sugestoesTotal:su.length,
      sugestoesRespondidas:respondidas,
      sugestoesSemResposta:abertas,
      respostasPercentual:su.length?Math.round(respondidas*100/su.length):0,
      eventosFuturos:ev.filter(x=>typeof x.dataISO==="string"&&x.dataISO>=hoje).length,
      eventosSemData:ev.filter(x=>!x.dataISO).length,
      pedidosAbertos:ma.filter(x=>x.status==="Solicitado").length,
      devolucoesAtrasadas:ma.filter(x=>typeof x.devolverAte==="string"&&x.devolverAte<hoje&&x.status==="Emprestado").length,
      enquetesAtivas:en.filter(x=>x.ativa===true).length,
      jogosAgendados:jo.filter(x=>x.status!=="Encerrado").length
    };
    return Object.freeze(r);
  }
  function linhas(relatorio){
    if(!relatorio||typeof relatorio!=="object")throw Error("Relatório inválido");
    return CAMPOS.map(([campo,rotulo])=>({
      rotulo,valor:Number.isSafeInteger(relatorio[campo])&&relatorio[campo]>=0?
        relatorio[campo]:0
    }));
  }
  function csv(relatorio){
    // Só rótulos constantes e números: nenhuma célula de origem do Firestore.
    return "\uFEFFIndicador,Quantidade\n"+linhas(relatorio).map(x=>
      '"'+x.rotulo.replace(/"/g,'""')+'",'+x.valor).join("\n")+"\n";
  }
  function renderizar(documento,container,relatorio){
    if(!documento||!container)return;
    const tabela=documento.createElement("table");
    tabela.className="table table-sm table-dark align-middle";
    tabela.setAttribute("aria-label","Indicadores operacionais agregados do Grêmio");
    const cabecalho=documento.createElement("thead");
    const linha=documento.createElement("tr");
    for(const rotulo of ["Indicador","Quantidade"]){
      const th=documento.createElement("th");th.scope="col";th.textContent=rotulo;linha.appendChild(th);
    }
    cabecalho.appendChild(linha);tabela.appendChild(cabecalho);
    const corpo=documento.createElement("tbody");
    for(const item of linhas(relatorio)){
      const tr=documento.createElement("tr");
      const th=documento.createElement("th");th.scope="row";th.textContent=item.rotulo;
      const td=documento.createElement("td");td.textContent=String(item.valor);
      tr.appendChild(th);tr.appendChild(td);corpo.appendChild(tr);
    }
    tabela.appendChild(corpo);
    container.replaceChildren(tabela);
  }
  return Object.freeze({CAMPOS,calcular,linhas,csv,renderizar});
});
