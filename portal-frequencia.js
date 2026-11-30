/* Simulação local de frequência: IFCE (ROD arts. 99 e 104) e incentivo frequência do Pé-de-Meia. */
(function frequencia(root){
  "use strict";
  function inteiro(valor){
    if(typeof valor!=="string"||!/^\d{1,6}$/.test(valor.trim()))throw new Error("Informe números inteiros de 0 a 999999, sem deixar campos vazios.");
    return Number(valor.trim());
  }
  function calcular(total,realizadas,faltas,meta){
    if(![total,realizadas,faltas].every(n=>Number.isSafeInteger(n)&&n>=0&&n<=999999)||total===0||realizadas>total||faltas>realizadas||![75,80].includes(meta))throw new Error("Confira os valores: total maior que zero, faltas até as aulas realizadas e realizadas até o total.");
    const limite=Math.floor(total*(100-meta)/100);
    const presencas=realizadas-faltas;
    const restantes=total-realizadas;
    return {meta,total,realizadas,faltas,limite,restantes,
      atual:realizadas?100*presencas/realizadas:null,
      atualAtingida:realizadas?100*presencas>=meta*realizadas:null,
      margem:Math.max(0,limite-faltas),
      ateUltrapassar:faltas>limite?0:limite-faltas+1,
      excedente:Math.max(0,faltas-limite),
      minimoPresencas:Math.max(0,Math.ceil(meta*total/100)-presencas),
      maxFinal:100*(total-faltas)/total,
      concluido:restantes===0};
  }
  function acumulada(realizadas,faltas){
    const r=calcular(realizadas,realizadas,faltas,80);
    // Se as próximas aulas forem todas presenças, 5P >= 4T.
    return {...r,presencasRecuperar:Math.max(0,5*faltas-realizadas),
      novasFaltasAteAbaixo:r.atualAtingida?Math.floor((realizadas-5*faltas)/4)+1:0};
  }
  const fmt=n=>n===null?"Sem aulas registradas":(Math.floor(n*100+1e-8)/100).toLocaleString("pt-BR",{minimumFractionDigits:2,maximumFractionDigits:2})+"%";
  function resumo(r){
    const t="Frequência atual: "+fmt(r.atual)+". Limite de faltas no total informado: "+r.limite+". Faltas registradas: "+r.faltas+". ";
    if(r.excedente)return t+"Limite ultrapassado em "+r.excedente+" falta(s). Mesmo com presença em todas as aulas restantes, a frequência máxima seria "+fmt(r.maxFinal)+".";
    if(r.concluido)return t+"Período concluído: mínimo de "+r.meta+"% atingido.";
    const alerta=r.ateUltrapassar<=r.restantes?" Mais "+r.ateUltrapassar+" falta(s) ultrapassariam o limite.":" Não há aulas restantes suficientes para ultrapassar o limite informado.";
    return t+"Margem até o limite: "+r.margem+" falta(s)."+alerta+" Presenças necessárias nas aulas restantes: "+r.minimoPresencas+".";
  }
  function resumoPe(mes,ano){
    const partes=["Mês: "+resumo(mes)];
    if(ano){
      partes.push("Acumulado: "+fmt(ano.atual)+". "+(ano.atualAtingida?"Mínimo de 80% atingido no acumulado. Mais "+ano.novasFaltasAteAbaixo+" falta(s) consecutivas em aulas futuras deixariam esse percentual abaixo de 80%.":"Para recuperar 80% no acumulado, são necessárias pelo menos "+ano.presencasRecuperar+" presenças consecutivas, se houver aulas suficientes."));
    }
    if(mes.atualAtingida===true||ano?.atualAtingida===true)partes.push("Pelo menos um indicador informado atinge 80%. Isso não confirma o pagamento.");
    else if(mes.atualAtingida===false&&ano?.atualAtingida===false)partes.push("Atenção: mês e acumulado estão abaixo de 80%. Há risco de suspensão da parcela; procure a escola para conferir os registros.");
    else partes.push("Não é possível avaliar os dois critérios com os dados informados.");
    return partes.join(" ");
  }
  function iniciar(doc){
    const forms=["freq-ifce","freq-pe"].map(id=>doc.getElementById(id));
    if(forms.some(f=>!f))return;
    for(const form of forms){
      if(form.dataset.freqPronto)return;
      form.dataset.freqPronto="true";
      const p=form.id;
      const get=id=>doc.getElementById(p+"-"+id);
      const out=get("resultado"),err=get("erro");
      const limparResultado=()=>{out.textContent="";err.textContent="";};
      function rodar(){
        limparResultado();
        try{
          const valores=["total","realizadas","faltas"].map(id=>inteiro(get(id).value));
          const r=calcular(...valores,p==="freq-ifce"?75:80);
          if(p==="freq-ifce"){
            const integrado=get("modalidade").value==="integrado";
            out.textContent=(integrado?"Período letivo completo. ":"Componente curricular. ")+resumo(r)+(r.excedente?" Atenção: risco de reprovação por frequência; confirme com a coordenação.":"");
          }else{
            const aulas=get("acumuladas").value.trim(), faltas=get("faltas-acumuladas").value.trim();
            let ano=null;
            if(aulas!==""||faltas!==""){
              ano=acumulada(inteiro(aulas),inteiro(faltas));
              if(ano.realizadas<r.realizadas||ano.faltas<r.faltas||ano.realizadas-ano.faltas<r.realizadas-r.faltas)throw new Error("O acumulado deve incluir as aulas, presenças e faltas do mês informado.");
            }
            out.textContent=resumoPe(r,ano);
          }
        }catch(e){err.textContent=e.message;}
      }
      form.addEventListener("submit",e=>{e.preventDefault();rodar();});
      form.addEventListener("input",limparResultado);
      form.addEventListener("change",limparResultado);
      form.addEventListener("reset",limparResultado);
    }
  }
  function limpar(doc){
    for(const id of ["freq-ifce","freq-pe"]){
      const f=doc.getElementById(id);
      if(f)f.reset();
      for(const s of ["-resultado","-erro"]){const el=doc.getElementById(id+s);if(el)el.textContent="";}
    }
  }
  const api={inteiro,calcular,acumulada,resumo,resumoPe,iniciar,limpar};
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
  else{root.PortalFrequencia=api;if(root.document.readyState==="loading")root.document.addEventListener("DOMContentLoaded",()=>iniciar(root.document));else iniciar(root.document);}
})(typeof window!=="undefined"?window:globalThis);
