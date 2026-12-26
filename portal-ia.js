/* Central de IA acadêmica. Não persiste perguntas, respostas ou PDFs. */
(function (root) {
  "use strict";
  const $ = id => document.getElementById(id);
  let functions = null, iniciado = false;
  function status(id, message, isError = false) {
    const el = $(id); if (!el) return;
    el.textContent = message; el.classList.toggle("text-danger", isError); el.classList.toggle("text-success", !isError);
  }
  function texto(id, max) {
    const value = $(id)?.value?.trim() || "";
    if (!value || value.length > max) throw new Error("Preencha o campo respeitando o limite indicado.");
    return value;
  }
  async function chamar(nome, data, outputId, button) {
    const currentAuth = typeof auth !== "undefined" ? auth : null;
    if (!currentAuth?.currentUser) throw new Error("Entre com sua conta de estudante para usar a Central de IA.");
    if (!functions) throw new Error("Serviço de IA indisponível nesta sessão. Tente novamente.");
    button.disabled = true; status(outputId, "Preparando a solicitação…");
    try {
      const result = await functions.httpsCallable(nome)(data);
      status(outputId, result.data?.resposta || "Solicitação concluída.");
    } catch (error) {
      const code = error?.code || "";
      const message = code === "functions/unauthenticated" ? "Entre com sua conta institucional verificada."
        : code === "functions/permission-denied" ? "Seu cadastro ainda não está autorizado a usar este recurso."
        : code === "functions/resource-exhausted" ? (error.message || "Limite de uso atingido.")
        : error?.message || "Não foi possível concluir. Tente novamente.";
      status(outputId, message, true);
    } finally { button.disabled = false; }
  }
  function output(action) {
    return ({ assistente: "ia-resposta-assistente", simulado: "ia-resposta-simulado", resumo: "ia-resposta-resumo", correcao: "ia-resposta-correcao" })[action];
  }
  function iniciar() {
    if (iniciado || !root.firebase?.apps?.length || !root.firebase.functions) return;
    iniciado = true; functions = root.firebase.app().functions("southamerica-east1");
    document.querySelectorAll("[data-ia-acao]").forEach(button => button.addEventListener("click", async () => {
      const action = button.dataset.iaAcao;
      try {
        if (action === "assistente") await chamar("assistenteAcademico", { pergunta: texto("ia-pergunta", 4000) }, output(action), button);
        else if (action === "simulado") await chamar("gerarSimulado", { tema: texto("ia-simulado-tema", 500), nivel: $("ia-simulado-nivel").value, quantidade: Number($("ia-simulado-quantidade").value) }, output(action), button);
        else if (action === "correcao") await chamar("corrigirAtividade", { enunciado: texto("ia-correcao-enunciado", 4000), resposta: texto("ia-correcao-resposta", 4000), criterios: $("ia-correcao-criterios").value.slice(0, 2000) }, output(action), button);
        else if (action === "resumo") {
          const file = $("ia-pdf").files?.[0];
          if (!file || file.type !== "application/pdf" || file.size > 6 * 1024 * 1024) throw new Error("Selecione um PDF de até 6 MB.");
          const base64 = await new Promise((resolve, reject) => {
            const reader = new FileReader(); reader.onerror = () => reject(new Error("Não foi possível ler o PDF."));
            reader.onload = () => resolve(String(reader.result).split(",")[1] || ""); reader.readAsDataURL(file);
          });
          await chamar("resumirMaterialPdf", { nome: file.name.slice(0, 120), pdfBase64: base64 }, output(action), button);
        }
      } catch (error) { status(output(action), error.message || "Confira os dados informados.", true); }
    }));
  }
  root.addEventListener("load", iniciar, { once: true });
  if (root.document.readyState === "complete") iniciar();
})(window);
