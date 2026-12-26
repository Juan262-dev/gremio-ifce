"use strict";
const admin=require("firebase-admin");
const {onCall,HttpsError}=require("firebase-functions/v2/https");
const {enroll,cancel}=require("./event-service.cjs");
const {assertEventsReleased}=require("./release-gate.cjs");
admin.initializeApp();
const db=admin.firestore();
function errorFrom(err){
  if(err instanceof HttpsError)return err;
  const allowed=new Set(["invalid-argument","unauthenticated","permission-denied",
    "failed-precondition","not-found","already-exists","resource-exhausted"]);
  return new HttpsError(allowed.has(err?.code)?err.code:"failed-precondition",
    allowed.has(err?.code)?err.message:"Operação não autorizada; contate a gestão.");
}
async function authorized(request){
  const uid=request.auth?.uid,email=request.auth?.token?.email;
  if(!uid||!email||request.auth.token.email_verified!==true)
    throw new HttpsError("unauthenticated","Conta e e-mail verificado obrigatórios.");
  const canonical=String(email).toLowerCase();
  const [aluno,system,punishment]=await Promise.all([
    db.collection("alunos").doc(canonical).get(),
    db.doc("config/sistema").get(),
    db.collection("membros_punidos").doc(canonical).get()
  ]);
  assertEventsReleased(system);
  if(!aluno.exists||aluno.data().ativo!==true
    ||["pendente","recusado","excluido"].includes(aluno.data().status))
    throw new HttpsError("permission-denied","Cadastro estudantil não aprovado.");
  if(punishment.exists&&punishment.data().expiraEm?.toMillis?.()>Date.now())
    throw new HttpsError("permission-denied","Participação temporariamente bloqueada.");
  return {uid,email:canonical};
}
exports.inscreverEventoSeguro=onCall({region:"southamerica-east1",maxInstances:10},async request=>{
  try{
    const who=await authorized(request);
    return await enroll(db,admin.firestore.FieldValue,who.uid,who.email,request.data?.eventoId);
  }catch(e){throw errorFrom(e);}
});
exports.cancelarEventoSeguro=onCall({region:"southamerica-east1",maxInstances:10},async request=>{
  try{
    const who=await authorized(request);
    return await cancel(db,who.uid,request.data?.eventoId);
  }catch(e){throw errorFrom(e);}
});

// Ativação explícita em config/sistema; sem ativação, o job não publica.
const {onSchedule}=require("firebase-functions/v2/scheduler");
const {publicarPendentes}=require("./mural-scheduler.cjs");
exports.publicarMuralAgendado=onSchedule({schedule:"every 5 minutes",timeZone:"America/Fortaleza",region:"southamerica-east1",maxInstances:1},async()=>{await publicarPendentes(db,admin.auth(),admin.firestore.FieldValue,Date.now());});

const {defineSecret}=require("firebase-functions/params");
const GEMINI_API_KEY=defineSecret("GEMINI_API_KEY");
const {validarEntrada,gerarResposta,consumirCota}=require("./ai-service.cjs");

async function alunoAutorizado(request){
  const uid=request.auth?.uid,email=request.auth?.token?.email;
  if(!uid||!email||request.auth.token.email_verified!==true)
    throw new HttpsError("unauthenticated","Entre com uma conta institucional verificada.");
  const canonical=String(email).toLowerCase();
  const [aluno,punicao]=await Promise.all([
    db.collection("alunos").doc(canonical).get(),
    db.collection("membros_punidos").doc(canonical).get()
  ]);
  if(!aluno.exists||aluno.data().ativo!==true
    ||["pendente","recusado","excluido"].includes(aluno.data().status))
    throw new HttpsError("permission-denied","Cadastro estudantil não aprovado.");
  if(punicao.exists&&punicao.data().expiraEm?.toMillis?.()>Date.now())
    throw new HttpsError("permission-denied","Acesso temporariamente bloqueado.");
  return {uid,email:canonical};
}

function erroIa(err){
  if(err instanceof HttpsError)return err;
  if(err?.code==="resource-exhausted")
    return new HttpsError("resource-exhausted",err.message);
  if(err instanceof TypeError||err instanceof RangeError)
    return new HttpsError("invalid-argument",err.message);
  if(err?.message==="Serviço de IA ainda não configurado.")
    return new HttpsError("failed-precondition","O serviço de IA ainda não foi configurado pela equipe técnica.");
  return new HttpsError("unavailable","Não foi possível concluir a solicitação de IA. Tente novamente mais tarde.");
}

function publicarRecursoIa(action){
  return onCall({
    region:"southamerica-east1",
    maxInstances:5,
    timeoutSeconds:60,
    memory:"512MiB",
    secrets:[GEMINI_API_KEY]
  },async request=>{
    try{
      const who=await alunoAutorizado(request);
      const input=validarEntrada(action,request.data||{});
      await consumirCota(db,who.uid);
      const resposta=await gerarResposta(action,input,GEMINI_API_KEY.value());
      return {resposta};
    }catch(err){throw erroIa(err);}
  });
}

exports.assistenteAcademico=publicarRecursoIa("assistente");
exports.gerarSimulado=publicarRecursoIa("simulado");
exports.resumirMaterialPdf=publicarRecursoIa("resumo");
exports.corrigirAtividade=publicarRecursoIa("correcao");
