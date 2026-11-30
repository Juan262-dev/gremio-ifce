/* Calculadora local de notas IFCE — ROD, arts. 97–105. */
(function calculadora(root){
  "use strict";
  const modos=Object.freeze({
    anual:{pesos:[1,2,3,4],meta:6},
    tecnico:{pesos:[2,3],meta:6},
    graduacao:{pesos:[2,3],meta:7}
  });
  function nota(valor){
    if(typeof valor!=="string") throw new Error("Informe uma nota de 0 a 10.");
    const s=valor.trim();
    if(!s)return null;
    if(!/^\d{1,2}([,.]\d{1,2})?$/.test(s))throw new Error("Use notas de 0 a 10, com até duas casas decimais.");
    const partes=s.replace(",",".").split(".");
    const n=Number(partes[0])*100+Number((partes[1]||"").padEnd(2,"0"));
    if(n>1000)throw new Error("Use notas de 0 a 10.");
    return n;
  }
  function calcular(modo, valores, afValor=""){
    if(!Object.prototype.hasOwnProperty.call(modos,modo))throw new Error("Selecione uma modalidade.");
    const {pesos,meta}=modos[modo];
    if(!Array.isArray(valores)||valores.length!==pesos.length)throw new Error("Confira as etapas.");
    const notas=valores.map(nota), af=nota(afValor);
    const total=pesos.reduce((a,b)=>a+b,0);
    let soma=0, faltam=0;
    const etapas=[];
    notas.forEach((n,i)=>{if(n===null){faltam+=pesos[i];etapas.push(i+1);}else soma+=n*pesos[i];});
    if(faltam){
      return {estado:"incompleto",etapas,necessaria:Math.max(0,Math.ceil((meta*100*total-soma)/faltam))/100,min:soma/(100*total),max:(soma+1000*faltam)/(100*total)};
    }
    const media=soma/(100*total);
    if(soma>=meta*100*total)return {estado:"direta",media,final:media};
    if(soma<300*total)return {estado:"abaixo",media};
    const necessaria=Math.ceil((1000*total-soma)/total)/100;
    if(af===null)return {estado:"af",media,necessaria};
    const final=(soma+af*total)/(200*total);
    return {estado:soma+af*total>=1000*total?"af-atingida":"af-abaixo",media,necessaria,final};
  }
  const fmt=n=>n.toLocaleString("pt-BR",{minimumFractionDigits:2,maximumFractionDigits:4});
  function mensagem(r){
    if(r.estado==="incompleto"){
      const etapas=r.etapas.map(n=>"N"+n).join(", ");
      const faixa=" Média possível: de "+fmt(r.min)+" a "+fmt(r.max)+".";
      if(r.necessaria>10)return "A média direta não é alcançável apenas com as etapas restantes ("+etapas+")."+faixa;
      if(r.necessaria===0)return "A média direta já é alcançável mesmo com zero nas etapas restantes ("+etapas+")."+faixa;
      return "Para atingir a média direta, tire "+fmt(r.necessaria)+(r.etapas.length===1?" em "+etapas:" em cada uma das etapas restantes ("+etapas+"), se forem iguais") +"."+faixa;
    }
    let t="Média parcial: "+fmt(r.media)+". ";
    if(r.estado==="direta")return t+"Média para aprovação direta atingida por nota. AF não necessária.";
    if(r.estado==="abaixo")return t+"Média abaixo de 3,0; não atinge o requisito de nota para AF.";
    t+="Nota mínima na AF: "+fmt(r.necessaria)+". ";
    if(r.estado==="af")return t+"Informe a AF para simular a média final.";
    return t+"Média final: "+fmt(r.final)+". "+(r.estado==="af-atingida"?"Média para aprovação por nota atingida.":"Média para aprovação por nota ainda não atingida.");
  }
  function iniciar(doc){
    const form=doc.getElementById("notas-form");
    if(!form||form.dataset.notasPronto)return;
    form.dataset.notasPronto="true";
    const modo=doc.getElementById("notas-modo"), af=doc.getElementById("notas-af"), resultado=doc.getElementById("notas-resultado"), erro=doc.getElementById("notas-erro");
    const campos=[1,2,3,4].map(i=>doc.getElementById("notas-n"+i));
    const formula=doc.getElementById("notas-formula");
    function limparResultado(){resultado.textContent="";erro.textContent="";campos.concat(af).forEach(c=>c.removeAttribute("aria-invalid"));}
    function atualizarModo(){
      const {pesos,meta}=modos[modo.value];
      campos.forEach((c,i)=>{const ativo=i<pesos.length;doc.getElementById("notas-etapa"+(i+1)).hidden=!ativo;c.disabled=!ativo; if(!ativo)c.value="";if(ativo)doc.getElementById("notas-label"+(i+1)).textContent="N"+(i+1)+" (peso "+pesos[i]+")";});
      formula.textContent="Média direta: "+fmt(meta)+". Pesos: "+pesos.join(", ")+".";
      limparResultado();
    }
    function calcularTela(){
      limparResultado();
      const ativos=campos.filter(c=>!c.disabled);
      for(const c of ativos.concat(af)){
        try{nota(c.value);}catch(e){c.setAttribute("aria-invalid","true");erro.textContent=e.message;c.focus();return;}
      }
      resultado.textContent=mensagem(calcular(modo.value,ativos.map(c=>c.value),af.value));
    }
    form.addEventListener("submit",e=>{e.preventDefault();calcularTela();});
    form.addEventListener("input",limparResultado);
    modo.addEventListener("change",atualizarModo);
    doc.getElementById("notas-calcular").addEventListener("click",calcularTela);
    doc.getElementById("notas-limpar").addEventListener("click",()=>{limpar(doc);modo.focus();});
    atualizarModo();
  }
  function limpar(doc){
    const form=doc.getElementById("notas-form");
    if(!form)return;
    form.reset();
    const modo=doc.getElementById("notas-modo");
    modo.dispatchEvent(new Event("change"));
  }
  const api={calcular,nota,mensagem,iniciar,limpar};
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
  else{root.PortalNotas=api;if(root.document.readyState==="loading")root.document.addEventListener("DOMContentLoaded",()=>iniciar(root.document));else iniciar(root.document);}
})(typeof window!=="undefined"?window:globalThis);
