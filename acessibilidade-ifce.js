/* Acessibilidade opcional nos dois apps. Apenas preferências de interface, locais
 * ao dispositivo. Sem Firebase, coleta de dados de saúde ou rastreamento.
 */
(function(root,factory){
  "use strict";
  const api=factory();
  if(typeof module==="object"&&module.exports)module.exports=api;
  if(root)root.IFCEAcessibilidade=api;
  if(root&&root.document){
    const iniciar=()=>api.iniciar(root.document,root);
    if(root.document.readyState==="loading")root.document.addEventListener("DOMContentLoaded",iniciar,{once:true});
    else iniciar();
  }
})(typeof globalThis!=="undefined"?globalThis:this,function(){
  "use strict";
  const CHAVE="ifce-preferencias-acessibilidade-v1";
  // Opções por necessidade funcional, nunca por diagnóstico ou identidade.
  const OPCOES=Object.freeze({textoGrande:"ifce-a11y-texto-grande",
    altoContraste:"ifce-a11y-alto-contraste",
    reduzirMovimento:"ifce-a11y-reduzir-movimento",
    leituraClara:"ifce-a11y-leitura-clara",
    modoTranquilo:"ifce-a11y-modo-tranquilo",
    alvosMaiores:"ifce-a11y-alvos-maiores",
    semCronometro:"ifce-a11y-sem-cronometro"});
  const PADRAO=Object.freeze(Object.fromEntries(Object.keys(OPCOES).map(k=>[k,false])));
  let doc=null,win=null,anterior=null,preferencias={...PADRAO};
  function validar(valor){
    if(!valor||typeof valor!=="object"||Array.isArray(valor))return {...PADRAO};
    return Object.fromEntries(Object.keys(PADRAO).map(k=>[k,valor[k]===true]));
  }
  function carregar(storage){
    try{return validar(JSON.parse(storage.getItem(CHAVE)||"null"));}
    catch(_){return {...PADRAO};}
  }
  function salvar(storage,valor){
    try{storage.setItem(CHAVE,JSON.stringify(validar(valor)));return true;}
    catch(_){return false;}
  }
  function aplicar(documento,valor){
    const dados=validar(valor);
    for(const [chave,classe] of Object.entries(OPCOES))
      documento.documentElement.classList.toggle(classe,dados[chave]);
    for(const [chave,classe] of Object.entries(OPCOES)){
      const botoes=documento.querySelectorAll('[data-ifce-a11y-opcao="'+chave+'"]');
      for(const b of botoes)b.setAttribute("aria-pressed",String(dados[chave]));
      const rotulos=documento.querySelectorAll('[data-ifce-a11y-estado="'+chave+'"]');
      for(const s of rotulos)s.textContent=dados[chave]?"Ativado":"Desativado";
    }
    return dados;
  }
  function anunciar(texto){
    const box=doc&&doc.getElementById("ifce-a11y-status");
    if(box)box.textContent=texto;
  }
  function atualizar(chave){
    if(!(chave in OPCOES))return false;
    preferencias=aplicar(doc,{...preferencias,[chave]:!preferencias[chave]});
    let persistiu=false;
    try{persistiu=!!win&&salvar(win.localStorage,preferencias);}catch(_){persistiu=false;}
    anunciar(persistiu?"Preferência salva neste dispositivo.":"Preferência aplicada nesta página, sem salvar no dispositivo.");
    return true;
  }
  function restaurar(){
    preferencias=aplicar(doc,PADRAO);
    try{win.localStorage.removeItem(CHAVE);}catch(_){}
    anunciar("Preferências visuais restauradas para o padrão.");
  }
  function abrir(acionador){
    if(!doc)return;
    const modal=doc.getElementById("ifce-a11y-dialog");
    if(!modal)return;
    anterior=acionador&&typeof acionador.focus==="function"?acionador:doc.activeElement;
    if(typeof modal.showModal==="function"){
      if(!modal.open)modal.showModal();
    }else modal.setAttribute("open","");
    const primeiro=modal.querySelector("[data-ifce-a11y-opcao]");
    if(primeiro)primeiro.focus();
  }
  function fechar(){
    if(!doc)return;
    const modal=doc.getElementById("ifce-a11y-dialog");
    if(modal&&typeof modal.close==="function"&&modal.open)modal.close();
    else if(modal)modal.removeAttribute("open");
    if(anterior&&typeof anterior.focus==="function")anterior.focus();
  }
  function pular(evento){
    if(evento&&evento.preventDefault)evento.preventDefault();
    if(!doc)return false;
    const onboarding=doc.getElementById("screen-onboarding");
    if(onboarding&&win&&win.getComputedStyle(onboarding).display!=="none"){
      if(typeof win.irParaSlide==="function")win.irParaSlide(2);
      const campo=doc.getElementById("aluno-email-input");
      if(campo&&win.setTimeout)win.setTimeout(()=>campo.focus(),60);
      return false;
    }
    const painel=doc.getElementById("portal-aluno")||doc.getElementById("painel-admin");
    const ativo=painel&&win&&win.getComputedStyle(painel).display!=="none";
    const destino=ativo?painel:doc.getElementById("admin-email");
    if(destino&&typeof destino.focus==="function")destino.focus();
    return false;
  }
  // Textos opcionais para comunicação aumentativa e alternativa (CAA).
  // O estudante revisa e envia manualmente; nenhuma mensagem é enviada por este módulo.
  const FRASES=Object.freeze({
    ajuda:"Preciso de ajuda para usar o Portal.",
    acesso:"Não consegui acessar uma função do Portal.",
    escrito:"Prefiro receber orientações por escrito.",
    participar:"Gostaria de participar de uma atividade do Grêmio.",
    sugestao:"Tenho uma sugestão e gostaria de explicá-la.",
    alternativa:"Preciso de uma versão acessível deste conteúdo."
  });
  function comporMensagem(atual,chave,limite=800){
    if(!Object.prototype.hasOwnProperty.call(FRASES,chave))return String(atual||"");
    const anterior=String(atual||"").trim();
    const texto=anterior?(anterior+"\n"+FRASES[chave]):FRASES[chave];
    const max=Number.isSafeInteger(limite)&&limite>0?Math.min(limite,2000):800;
    return texto.slice(0,max);
  }
  function descricaoDaQuestao(q){
    const texto=String(q&&q.enunciado||"");
    const partes=texto.match(/(?:^|\n)Descrição da imagem:\s*([^\n]+)/i);
    return partes&&partes[1].trim()?
      partes[1].trim().slice(0,360):
      "Esta imagem não possui descrição textual revisada. Solicite uma alternativa acessível à equipe do Grêmio.";
  }
  function iniciar(documento,janela){
    doc=documento;win=janela;
    let storage=null;
    try{storage=win.localStorage;}catch(_){}
    preferencias=aplicar(doc,carregar(storage||{getItem:()=>null}));
    // Delegação: as frases não ativam botões de envio nem coletam informações.
    if(typeof documento.addEventListener==="function")documento.addEventListener("click",evento=>{
      const botao=evento.target&&typeof evento.target.closest==="function"?
        evento.target.closest("[data-ifce-caa-frase]"):null;
      if(!botao)return;
      const chave=botao.getAttribute("data-ifce-caa-frase");
      const id=botao.getAttribute("data-ifce-caa-alvo");
      if(!Object.prototype.hasOwnProperty.call(FRASES,chave)||
        !["aj-desc","sugestao-texto"].includes(id))return;
      const campo=doc.getElementById(id);
      if(!campo||campo.disabled||campo.readOnly)return;
      campo.value=comporMensagem(campo.value,chave,Number(campo.maxLength)||800);
      if(typeof campo.focus==="function")campo.focus();
      const aviso=doc.getElementById("ifce-caa-status");
      if(aviso)aviso.textContent="Frase adicionada. Confira ou edite antes de enviar.";
    });
    const modal=doc.getElementById("ifce-a11y-dialog");
    if(modal){
      modal.addEventListener("click",evento=>{
        const botao=evento.target.closest("button");
        if(!botao)return;
        const opcao=botao.getAttribute("data-ifce-a11y-opcao");
        if(opcao)atualizar(opcao);
        if(botao.hasAttribute("data-ifce-a11y-restaurar"))restaurar();
        if(botao.hasAttribute("data-ifce-a11y-fechar"))fechar();
      });
      modal.addEventListener("close",()=>{
        if(anterior&&typeof anterior.focus==="function")anterior.focus();
      });
    }
    return preferencias;
  }
  return Object.freeze({CHAVE,OPCOES,PADRAO,validar,carregar,salvar,aplicar,
    iniciar,abrir,fechar,pular,atualizar,restaurar,
    FRASES,comporMensagem,descricaoDaQuestao});
});
