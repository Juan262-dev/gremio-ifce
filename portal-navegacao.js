/* Portal do Aluno: navegação por 5 áreas, preservando cada seção/ID existente.
 * A visibilidade funcional (regras, manutenção e recursos) permanece nas rotinas
 * originais; este módulo só organiza a apresentação e nunca libera permissões.
 */
(function (root) {
  "use strict";
  const GRUPOS = Object.freeze({
    inicio: Object.freeze({ nome: "Início", icone: "🏠", descricao: "Acompanhe os avisos e acesse rapidamente os serviços.",
      secoes: Object.freeze(["sec-avisos", "sec-aniversario"]) }),
    estudos: Object.freeze({ nome: "Estudos", icone: "📚", descricao: "Materiais, simuladores, exercícios e recursos para aprender.",
      secoes: Object.freeze(["sec-estudos", "sec-laboratorio", "sec-quiz", "sec-cartoes", "sec-videos"]) }),
    atividades: Object.freeze({ nome: "Atividades", icone: "📅", descricao: "Eventos, jogos, inscrições e empréstimos.",
      secoes: Object.freeze(["sec-eventos", "sec-jogos", "sec-materiais"]) }),
    gremio: Object.freeze({ nome: "Grêmio", icone: "🤝", descricao: "Participe das decisões e acompanhe as ações da representação estudantil.",
      secoes: Object.freeze(["sec-enquetes", "sec-pautas", "sec-realizacoes", "sec-eleicao", "sec-sugestoes"]) }),
    perfil: Object.freeze({ nome: "Perfil", icone: "👤", descricao: "Sua identificação, preferências, privacidade e suporte.",
      secoes: Object.freeze(["sec-carteira", "sec-primeiro", "sec-privacidade", "sec-ajuda"]) })
  });
  const ROTULOS = Object.freeze({
    "sec-avisos": "📢 Avisos", "sec-aniversario": "🎂 Aniversários",
    "sec-estudos": "📖 Materiais e provas", "sec-laboratorio": "🧪 Laboratório",
    "sec-quiz": "🧠 Quiz", "sec-cartoes": "🃏 Cartões de revisão", "sec-videos": "🎬 Vídeos",
    "sec-eventos": "📅 Eventos", "sec-jogos": "🏆 Jogos", "sec-materiais": "🎲 Materiais",
    "sec-enquetes": "📊 Enquetes", "sec-pautas": "✊ Reivindicações",
    "sec-realizacoes": "✅ Realizações", "sec-eleicao": "🗳️ Eleições", "sec-sugestoes": "💡 Sugestões",
    "sec-carteira": "🪪 Carteirinha", "sec-primeiro": "⚙️ Editar perfil",
    "sec-privacidade": "🔐 Privacidade", "sec-ajuda": "🆘 Ajuda"
  });
  const DESTAQUES = Object.freeze([
    { alvo: "sec-carteira", icone: "carteirinha", titulo: "Minha carteirinha" },
    { alvo: "sec-eventos", icone: "calendario", titulo: "Próximos eventos" },
    { alvo: "sec-laboratorio", icone: "laboratorio", titulo: "Laboratório Virtual" },
    { alvo: "sec-sugestoes", icone: "comunicacao", titulo: "Falar com o Grêmio" }
  ]);
  // Ícones lineares com cor herdada do tema: sem emojis nem fontes externas.
  const CAMINHOS_ICONES = Object.freeze({
    carteirinha: Object.freeze([
      ["rect", { x: "2.5", y: "4.5", width: "19", height: "15", rx: "2" }],
      ["circle", { cx: "8", cy: "10", r: "2" }],
      ["path", { d: "M5.2 16c.6-2.3 4.9-2.3 5.6 0M14 9h4.5M14 12.5h4.5M14 16h3" }]
    ]),
    calendario: Object.freeze([
      ["rect", { x: "3", y: "5", width: "18", height: "16", rx: "2" }],
      ["path", { d: "M7 3v4M17 3v4M3 10h18" }],
      ["path", { d: "M8 14h2M14 14h2M8 18h2M14 18h2" }]
    ]),
    laboratorio: Object.freeze([
      ["path", { d: "M9 3h6M10 3v6L4.3 18.7A2.2 2.2 0 0 0 6.2 22h11.6a2.2 2.2 0 0 0 1.9-3.3L14 9V3" }],
      ["path", { d: "M7 16h10" }]
    ]),
    comunicacao: Object.freeze([
      ["path", { d: "M3 10v4h4l10 5V5L7 10H3ZM7 14l1.7 6h3" }],
      ["path", { d: "M20 9l2-2M20 15l2 2" }]
    ])
  });
  function criarIconeAtalho(nome) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", "25");
    svg.setAttribute("height", "25");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.9");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    (CAMINHOS_ICONES[nome] || []).forEach(([tag, attrs]) => {
      const forma = document.createElementNS(ns, tag);
      Object.entries(attrs).forEach(([chave, valor]) => forma.setAttribute(chave, valor));
      svg.appendChild(forma);
    });
    return svg;
  }
  let preparado = false, grupoAtual = "inicio", secaoAtual = null, recursos = {};
  function obterGrupo(id) {
    return Object.keys(GRUPOS).find(k => GRUPOS[k].secoes.includes(id)) || null;
  }
  function estaDisponivel(id) {
    const el = typeof document !== "undefined" ? document.getElementById(id) : null;
    if (!el || el.style.display === "none") return false;
    const recurso = id.startsWith("sec-") ? id.slice(4) : id;
    return recursos[recurso] !== false;
  }
  function construir(tag, cls, texto) {
    const no = document.createElement(tag);
    if (cls) no.className = cls;
    if (texto !== undefined) no.textContent = texto;
    return no;
  }
  function criarPainel() {
    const portal = document.getElementById("portal-aluno");
    if (!portal || document.getElementById("portal-app-painel")) return;
    const painel = construir("section", "portal-app-painel");
    painel.id = "portal-app-painel";
    painel.setAttribute("aria-label", "Navegação da área selecionada");
    painel.appendChild(construir("p", "portal-app-selo", "GRÊMIO IFCE · PORTAL DO ALUNO"));
    const h = construir("h1", "portal-app-titulo");
    h.id = "portal-app-titulo";
    painel.appendChild(h);
    const p = construir("p", "portal-app-descricao");
    p.id = "portal-app-descricao";
    painel.appendChild(p);
    const atalhos = construir("nav", "portal-app-subnav");
    atalhos.id = "portal-app-subnav";
    atalhos.setAttribute("aria-label", "Ferramentas desta área");
    painel.appendChild(atalhos);
    const editarPerfil = construir("button", "portal-app-editar-perfil", "⚙️ Editar minhas preferências");
    editarPerfil.id = "portal-app-editar-perfil";
    editarPerfil.type = "button";
    editarPerfil.hidden = true;
    editarPerfil.addEventListener("click", () => {
      if (typeof root.editarPerfil === "function") root.editarPerfil();
    });
    painel.appendChild(editarPerfil);
    const dashboard = construir("div", "portal-app-dashboard");
    dashboard.id = "portal-app-dashboard";
    dashboard.appendChild(construir("h2", "portal-app-dashboard-titulo", "Acesso rápido"));
    const grade = construir("div", "portal-app-dashboard-grade");
    DESTAQUES.forEach(d => {
      const b = construir("button", "portal-app-atalho", "");
      b.type = "button"; b.dataset.portalAlvo = d.alvo;
      const icone = construir("span", "portal-app-atalho-icone");
      icone.setAttribute("aria-hidden", "true");
      icone.appendChild(criarIconeAtalho(d.icone));
      b.appendChild(icone);
      b.appendChild(construir("span", "", d.titulo));
      grade.appendChild(b);
    });
    dashboard.appendChild(grade);
    painel.appendChild(dashboard);
    const vazio = construir("p", "portal-app-vazio", "Nenhuma ferramenta disponível nesta área no momento.");
    vazio.id = "portal-app-vazio";
    painel.appendChild(vazio);
    const primeiro = document.getElementById("sec-primeiro");
    portal.insertBefore(painel, primeiro);
  }
  function atualizarInterface() {
    const portal = document.getElementById("portal-aluno");
    if (!portal) return;
    const grupo = GRUPOS[grupoAtual];
    const titulo = document.getElementById("portal-app-titulo");
    if (titulo) titulo.textContent = grupo.icone + " " + grupo.nome;
    const descricao = document.getElementById("portal-app-descricao");
    if (descricao) descricao.textContent = grupo.descricao;
    const disponiveis = grupo.secoes.filter(estaDisponivel);
    if (!disponiveis.includes(secaoAtual)) secaoAtual = disponiveis[0] || null;
    for (const [key, info] of Object.entries(GRUPOS)) {
      for (const id of info.secoes) {
        const el = document.getElementById(id);
        if (el) el.classList.toggle("portal-secao-ativa", key === grupoAtual && id === secaoAtual);
      }
    }
    const subnav = document.getElementById("portal-app-subnav");
    if (subnav) {
      subnav.replaceChildren();
      disponiveis.forEach(id => {
        const b = construir("button", "portal-app-subitem" + (id === secaoAtual ? " ativo" : ""), ROTULOS[id] || id);
        b.type = "button"; b.dataset.portalAlvo = id;
        b.setAttribute("aria-pressed", String(id === secaoAtual));
        subnav.appendChild(b);
      });
    }
    const dashboard = document.getElementById("portal-app-dashboard");
    if (dashboard) dashboard.hidden = grupoAtual !== "inicio";
    const editar = document.getElementById("portal-app-editar-perfil");
    if (editar) editar.hidden = grupoAtual !== "perfil";
    const vazio = document.getElementById("portal-app-vazio");
    if (vazio) vazio.hidden = disponiveis.length > 0;
    const nav = document.getElementById("bottom-nav");
    if (nav) nav.querySelectorAll("button[data-portal-grupo]").forEach(b => {
      const ativo = b.dataset.portalGrupo === grupoAtual;
      b.classList.toggle("ativo", ativo);
      b.setAttribute("aria-current", ativo ? "page" : "false");
    });
    document.querySelectorAll("#portal-app-dashboard [data-portal-alvo]").forEach(b => {
      b.hidden = !estaDisponivel(b.dataset.portalAlvo);
    });
  }
  function tipoDeRolagem() {
    const doc=typeof document!=="undefined"?document:null;
    const html=doc&&doc.documentElement;
    const escolha=html&&html.classList&&
      (html.classList.contains("ifce-a11y-reduzir-movimento") ||
       html.classList.contains("ifce-a11y-modo-tranquilo"));
    const sistema=typeof matchMedia==="function" &&
      matchMedia("(prefers-reduced-motion: reduce)").matches;
    return escolha||sistema?"auto":"smooth";
  }
  function anunciarArea(grupo) {
    const status=typeof document!=="undefined"&&
      document.getElementById("ifce-a11y-navegacao-status");
    if(status)status.textContent="Área selecionada: "+GRUPOS[grupo].nome+
      ". Escolha uma ferramenta da área.";
  }
  function abrir(grupo, alvo, rolar) {
    if (!GRUPOS[grupo]) return false;
    grupoAtual = grupo;
    secaoAtual = alvo && GRUPOS[grupo].secoes.includes(alvo) && estaDisponivel(alvo) ? alvo : null;
    atualizarInterface();
    anunciarArea(grupo);
    if (rolar) {
      const painel = document.getElementById("portal-app-painel");
      if (painel && painel.scrollIntoView) painel.scrollIntoView({ behavior: tipoDeRolagem(), block: "start" });
    }
    return true;
  }
  function irPara(id) {
    const grupo = obterGrupo(id);
    if (!grupo || !estaDisponivel(id)) return false;
    abrir(grupo, id, false);
    const el = document.getElementById(id);
    if (el && el.scrollIntoView) el.scrollIntoView({ behavior: tipoDeRolagem(), block: "start" });
    return true;
  }
  function atualizarRecursos(novos) {
    recursos = novos && typeof novos === "object" ? novos : {};
    if (preparado) atualizarInterface();
  }
  function preparar() {
    if (typeof document === "undefined" || preparado) return;
    const portal = document.getElementById("portal-aluno");
    const nav = document.getElementById("bottom-nav");
    if (!portal || !nav) return;
    criarPainel();
    for (const [key, grupo] of Object.entries(GRUPOS)) {
      grupo.secoes.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.dataset.portalGrupo = key;
      });
    }
    nav.addEventListener("click", e => {
      const b = e.target.closest("button[data-portal-grupo]");
      if (b && nav.contains(b)) abrir(b.dataset.portalGrupo, null, true);
    });
    const painel = document.getElementById("portal-app-painel");
    painel.addEventListener("click", e => {
      const b = e.target.closest("button[data-portal-alvo]");
      if (b && painel.contains(b)) irPara(b.dataset.portalAlvo);
    });
    preparado = true;
    portal.classList.add("portal-app-ativo");
    atualizarInterface();
  }
  function iniciar() {
    preparar();
    abrir("inicio", null, false);
  }
  const API = Object.freeze({ GRUPOS, ROTULOS, DESTAQUES, obterGrupo,
    preparar, iniciar, abrir, irPara, atualizarRecursos, atualizar: atualizarInterface });
  root.PortalNavegacao = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;
})(typeof window !== "undefined" ? window : globalThis);
