"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const ai = require("../functions/ai-service.cjs");
test("valida pergunta do assistente e rejeita vazios/excessos", () => {
  assert.deepEqual(ai.validarEntrada("assistente", { pergunta: "Como resolvo uma equação?" }), { pergunta: "Como resolvo uma equação?" });
  assert.throws(() => ai.validarEntrada("assistente", { pergunta: " " }), /Pergunta/);
  assert.throws(() => ai.validarEntrada("assistente", { pergunta: "x".repeat(4001) }), /Pergunta/);
});
test("simulado limita quantidade e exige tema e nível", () => {
  assert.equal(ai.validarEntrada("simulado", { tema: "Química", nivel: "Médio", quantidade: 10 }).quantidade, 10);
  assert.throws(() => ai.validarEntrada("simulado", { tema: "Química", nivel: "Médio", quantidade: 4 }), /5 a 20/);
});
test("resumo aceita PDF válido de até 6 MB", () => {
  const pdf = Buffer.from("%PDF-1.7\nconteúdo").toString("base64");
  assert.equal(ai.validarEntrada("resumo", { nome: "material.pdf", pdfBase64: pdf }).nome, "material.pdf");
  assert.throws(() => ai.validarEntrada("resumo", { nome: "arquivo", pdfBase64: Buffer.from("não é PDF").toString("base64") }), /PDF válido/);
});
test("correção exige enunciado e resposta", () => {
  const result = ai.validarEntrada("correcao", { enunciado: "Explique fotossíntese.", resposta: "É o processo...", criterios: "clareza" });
  assert.equal(result.criterios, "clareza");
  assert.throws(() => ai.validarEntrada("correcao", { enunciado: "", resposta: "x" }), /Enunciado/);
});
test("correção informa que a avaliação não é oficial", () => {
  const prompt = ai.montarPrompt("correcao", { enunciado: "Q", resposta: "A", criterios: "" }).text;
  assert.match(prompt, /não substitua a avaliação humana/);
  assert.match(prompt, /não atribua nota oficial/);
});
test("rejeita ação desconhecida", () => assert.throws(() => ai.validarEntrada("admin", {}), /inválido/));
