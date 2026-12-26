"use strict";
const MAX_PDF_BYTES = 6 * 1024 * 1024;
const ACTIONS = new Set(["assistente", "simulado", "resumo", "correcao"]);
function texto(value, field, max = 7000) {
  if (typeof value !== "string") throw new TypeError(field + " inválido.");
  const clean = value.trim();
  if (!clean || clean.length > max) throw new RangeError(field + " deve ter entre 1 e " + max + " caracteres.");
  return clean;
}
function validarEntrada(action, data = {}) {
  if (!ACTIONS.has(action)) throw new TypeError("Recurso de IA inválido.");
  if (action === "assistente") return { pergunta: texto(data.pergunta, "Pergunta", 4000) };
  if (action === "simulado") {
    const quantidade = Number(data.quantidade);
    if (!Number.isInteger(quantidade) || quantidade < 5 || quantidade > 20) throw new RangeError("Escolha de 5 a 20 questões.");
    return { tema: texto(data.tema, "Tema", 500), nivel: texto(data.nivel, "Nível", 40), quantidade };
  }
  if (action === "resumo") {
    const nome = texto(data.nome, "Nome do arquivo", 120), base64 = data.pdfBase64;
    if (typeof base64 !== "string" || !/^[A-Za-z0-9+/]+={0,2}$/.test(base64)) throw new TypeError("Arquivo PDF inválido.");
    const bytes = Buffer.from(base64, "base64");
    if (!bytes.length || bytes.length > MAX_PDF_BYTES || bytes.subarray(0, 5).toString("ascii") !== "%PDF-") throw new RangeError("Envie um PDF válido de até 6 MB.");
    return { nome, pdfBase64: base64 };
  }
  return {
    enunciado: texto(data.enunciado, "Enunciado", 4000),
    resposta: texto(data.resposta, "Sua resposta", 4000),
    criterios: typeof data.criterios === "string" ? data.criterios.trim().slice(0, 2000) : ""
  };
}
function montarPrompt(action, data) {
  const regras = "Responda em português brasileiro, com linguagem clara e adequada a estudantes. Não invente fontes, regras escolares ou dados. Se faltar contexto, diga isso.";
  if (action === "assistente") return { text: regras + " Atue como tutor: explique o raciocínio em etapas, dê exemplos curtos e incentive o estudante a tentar. Não alegue ser professor nem conhecer informações privadas da escola.\nDúvida: " + data.pergunta };
  if (action === "simulado") return { text: regras + " Crie um simulado original para estudo, não uma prova oficial. Gere exatamente " + data.quantidade + " questões sobre: " + data.tema + ". Nível: " + data.nivel + ". Numere as questões e apresente gabarito comentado separado ao final." };
  if (action === "resumo") return { text: regras + " Faça um resumo fiel do PDF anexado, com título, conceitos-chave, explicações, fórmulas quando houver e uma seção de revisão. Não complete trechos ilegíveis com suposições. Informe se o documento parecer incompleto." };
  return { text: regras + " Analise a atividade como apoio formativo. Compare a resposta do estudante ao enunciado e aos critérios informados. Aponte acertos, lacunas e sugestões de melhoria. Se sugerir uma pontuação, deixe claro que é estimativa e explique os critérios. Não atribua nota oficial, não aprove/reprove e não substitua a avaliação humana.\nEnunciado: " + data.enunciado + "\nResposta do estudante: " + data.resposta + "\nCritérios: " + (data.criterios || "Não informados.") };
}
async function gerarResposta(action, data, apiKey, fetchFn = fetch) {
  if (!apiKey) throw new Error("Serviço de IA ainda não configurado.");
  const parts = [{ text: montarPrompt(action, data).text }];
  if (action === "resumo") parts.push({ inline_data: { mime_type: "application/pdf", data: data.pdfBase64 } });
  const url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + encodeURIComponent(apiKey);
  const response = await fetchFn(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ contents: [{ role: "user", parts }], generationConfig: { temperature: 0.35, maxOutputTokens: 2500 } }), signal: AbortSignal.timeout(45000) });
  if (!response.ok) throw new Error("Não foi possível concluir a solicitação de IA. Tente novamente mais tarde.");
  const payload = await response.json(), output = payload.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("\n").trim();
  if (!output) throw new Error("A IA não conseguiu produzir uma resposta para este conteúdo.");
  return output.slice(0, 18000);
}
async function consumirCota(db, uid, now = Date.now()) {
  const ref = db.collection("ia_uso").doc(uid), day = new Date(now).toISOString().slice(0, 10);
  return db.runTransaction(async tx => {
    const snap = await tx.get(ref), old = snap.exists ? snap.data() : {};
    const count = old.dia === day ? Number(old.quantidade || 0) : 0, last = Number(old.ultimaSolicitacao || 0);
    if (now - last < 8000) { const e = new Error("Aguarde alguns segundos antes de tentar novamente."); e.code = "resource-exhausted"; throw e; }
    if (count >= 15) { const e = new Error("Limite diário de 15 solicitações de IA atingido."); e.code = "resource-exhausted"; throw e; }
    tx.set(ref, { dia: day, quantidade: count + 1, ultimaSolicitacao: now }, { merge: true });
    return count + 1;
  });
}
module.exports = { MAX_PDF_BYTES, validarEntrada, montarPrompt, gerarResposta, consumirCota };
