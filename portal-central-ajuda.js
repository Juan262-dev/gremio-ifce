/* Central de orientações. Conteúdo estático, busca inteiramente local
 * e vínculo com os chamados existentes. Não altera dados, permissões ou Firestore.
 */
(function(root,factory){
  "use strict";
  const api=factory();
  if(typeof module==="object"&&module.exports)module.exports=api;
  if(root)root.PortalCentralAjuda=api;
  if(root&&root.document){
    const iniciar=()=>api.iniciar(root.document);
    if(root.document.readyState==="loading")root.document.addEventListener("DOMContentLoaded",iniciar,{once:true});
    else iniciar();
  }
})(typeof globalThis!=="undefined"?globalThis:this,function(){
  "use strict";
  const TOPICOS=Object.freeze([
    Object.freeze({titulo:"Entrar no Portal",resposta:"Abra a tela de entrada, vá à etapa Entrar, informe o e-mail institucional e a senha. Use Esqueci minha senha caso precise recuperar o acesso.",tags:"login senha entrar cadastro"}),
    Object.freeze({titulo:"Navegar com leitor de tela",resposta:"Use TalkBack, VoiceOver ou NVDA configurado no aparelho. Os botões e regiões do Portal têm nomes para navegação assistiva. Se encontrar uma barreira, envie um pedido sem precisar informar diagnóstico.",tags:"cegueira braille leitor voz teclado acessibilidade"}),
    Object.freeze({titulo:"Pedir texto, legendas ou Libras",resposta:"Abra Ajuda e selecione Barreira de acessibilidade. Informe o título do conteúdo e peça transcrição, legenda, Libras ou alternativa em texto. O material depende da equipe responsável.",tags:"surdez libras legenda audiodescrição transcrição video"}),
    Object.freeze({titulo:"Usar o modo tranquilo",resposta:"Abra Acessibilidade e ative Modo tranquilo e Reduzir animações. Você também pode ampliar o texto e melhorar o contraste; todas as escolhas são opcionais.",tags:"autismo sensorial flash estímulos transtorno atenção"}),
    Object.freeze({titulo:"Controlar o app sem tocar na tela",resposta:"Use Tab, Shift+Tab, Enter e Espaço no teclado ou os controles de acesso do sistema. Botões maiores ficam disponíveis em Acessibilidade. Caso algo não funcione, reporte a tela e o controle usado.",tags:"teclado motora comando voz acionador switch"}),
    Object.freeze({titulo:"Entender sugestões e pedidos",resposta:"Depois de enviar, o pedido aparece em Meus pedidos. Aberto significa recebido; Em andamento significa em atendimento; Resolvido significa finalizado. As respostas aparecem nesse mesmo espaço.",tags:"sugestão chamado suporte acompanhar resposta status"}),
    Object.freeze({titulo:"Participar dos eventos",resposta:"Abra Atividades, selecione Eventos e confira as instruções disponíveis. Se o formulário ou a inscrição for inacessível, peça orientação na Central de Ajuda.",tags:"eventos inscrição participar atividade"}),
    Object.freeze({titulo:"Materiais e exercícios acessíveis",resposta:"Na área Estudos, procure as descrições, transcrições e explicações. Se um arquivo, imagem ou vídeo não estiver acessível, informe o título e solicite uma alternativa no canal de Ajuda.",tags:"pdf estudo questão imagem dislexia deficiência"}),
    Object.freeze({titulo:"Carteirinha e QR Code",resposta:"A carteirinha mostra nome e turma por escrito. Se você não consegue utilizar o QR Code, peça à equipe uma conferência acessível. Não envie sua senha nem documentos pessoais.",tags:"carteira qr cego identificação"}),
    Object.freeze({titulo:"Proteção dos seus dados",resposta:"Não informe diagnóstico ou documento pessoal para relatar uma dificuldade de acessibilidade. Os pedidos enviados são tratados pelo sistema de suporte existente, conforme as regras de privacidade.",tags:"privacidade dados deficiência diagnóstico"}),
    Object.freeze({titulo:"Problemas de conexão",resposta:"Se estiver sem internet, algumas funções mostram informações antigas e não aceitam envios. Conecte-se novamente, confira o estado do Portal e tente outra vez.",tags:"offline internet rede envio"})
  ]);
  function normalizar(valor,limite=1200){
    const max=Number.isSafeInteger(limite)&&limite>0?Math.min(limite,1200):1200;
    return String(valor||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim().slice(0,max);
  }
  function buscar(texto,limite=20){
    const consulta=normalizar(texto,90);
    if(!consulta)return TOPICOS.slice(0,limitacao(limite));
    const partes=consulta.split(/\s+/).filter(Boolean);
    return TOPICOS.filter(item=>{
      const fonte=normalizar(item.titulo+" "+item.resposta+" "+item.tags);
      return partes.every(p=>fonte.includes(p));
    }).slice(0,limitacao(limite));
  }
  function limitacao(n){return Number.isSafeInteger(n)&&n>0?Math.min(n,30):20;}
  function selecionarBarreira(documento){
    const cat=documento&&documento.getElementById("aj-cat");
    const desc=documento&&documento.getElementById("aj-desc");
    if(!cat||!desc)return false;
    const opcao=Array.from(cat.options||[]).find(x=>x.value==="Barreira de acessibilidade");
    if(!opcao)return false;
    cat.value=opcao.value;
    desc.focus();
    return true;
  }
  function renderizar(documento,container,estado,termo){
    if(!documento||!container)return;
    const itens=buscar(termo);
    const bloco=documento.createElement("div");
    bloco.className="d-grid gap-2";
    for(const item of itens){
      const detalhe=documento.createElement("details");
      detalhe.className="border rounded p-2";
      const resumo=documento.createElement("summary");
      resumo.className="fw-bold";
      resumo.textContent=item.titulo;
      const texto=documento.createElement("p");
      texto.className="small mb-0 mt-2";
      texto.textContent=item.resposta;
      detalhe.appendChild(resumo);detalhe.appendChild(texto);
      bloco.appendChild(detalhe);
    }
    if(!itens.length){
      const vazio=documento.createElement("p");
      vazio.textContent="Nenhuma orientação encontrada. Você pode enviar seu pedido abaixo.";
      bloco.appendChild(vazio);
    }
    container.replaceChildren(bloco);
    if(estado)estado.textContent=itens.length===1?
      "1 orientação encontrada.":itens.length+" orientações encontradas.";
  }
  function iniciar(documento){
    if(!documento||documento.__ifceCentralAjudaIniciada)return;
    const input=documento.getElementById("ajuda-orientacoes-busca");
    const container=documento.getElementById("ajuda-orientacoes-lista");
    if(!input||!container)return;
    documento.__ifceCentralAjudaIniciada=true;
    const estado=documento.getElementById("ajuda-orientacoes-estado");
    const atualizar=()=>renderizar(documento,container,estado,input.value);
    input.addEventListener("input",atualizar);
    const limpar=documento.getElementById("ajuda-orientacoes-limpar");
    if(limpar)limpar.addEventListener("click",()=>{
      input.value="";atualizar();input.focus();
    });
    const relatar=documento.getElementById("ajuda-relatar-barreira");
    if(relatar)relatar.addEventListener("click",()=>{
      if(!selecionarBarreira(documento)&&estado)
        estado.textContent="Abra a categoria de pedido e escolha Barreira de acessibilidade.";
    });
    atualizar();
  }
  return Object.freeze({TOPICOS,normalizar,buscar,selecionarBarreira,renderizar,iniciar});
});
