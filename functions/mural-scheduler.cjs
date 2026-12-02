"use strict";
const ROOT="kevin.silva10@aluno.ifce.edu.br";
function liberado(s){return !!s&&s.muralAgendadoHabilitado===true&&s.manutencao===false&&s.painelCongelado===false&&s.privacidadeMigracaoBloqueada===false&&s.recursos?.avisos!==false&&s.recursosDiretoria?.["secao-mural"]!==true;}
function autorizado(email,cargo,punicao,seg,usuario,agora,authTime){
 if(!usuario||usuario.disabled||String(usuario.email||"").toLowerCase()!==email||!Number.isInteger(authTime)||authTime<(seg?.sessoesDesdeSeg||0)||authTime<Math.floor(Date.parse(usuario.tokensValidAfterTime||"1970-01-01")/1000)||(seg?.exigirEmailVerificado===true&&!usuario.emailVerified))return false;
 if(punicao?.expiraEm?.toMillis?.()>agora)return false;
 if(email===ROOT)return true;
 if(!cargo||(cargo.fimMandato&&cargo.fimMandato.toMillis?.()<=agora))return false;
 if(cargo.nivel==="desenvolvedor")return cargo.fonteAte?.toMillis?.()>agora;
 return [cargo.nivel,...(Array.isArray(cargo.niveisExtras)?cargo.niveisExtras:[])].some(n=>["admin","marketing"].includes(n));
}
function valido(d){return d&&typeof d.titulo==="string"&&d.titulo.trim().length>0&&d.titulo.length<=150&&typeof d.mensagem==="string"&&d.mensagem.trim().length>0&&d.mensagem.length<=4000&&typeof d.autorUid==="string"&&typeof d.autorEmail==="string"&&d.publicarEm?.toMillis&&d.status==="pendente";}
async function publicarPendentes(db,auth,FieldValue,agora){
 const cfg=await db.doc("config/sistema").get();
 if(!liberado(cfg.data()))return 0;
 const fila=await db.collection("mural_agendado").where("status","==","pendente").where("publicarEm","<=",new Date(agora)).orderBy("publicarEm","asc").limit(50).get();
 let publicados=0;
 for(const item of fila.docs){
  let conta;try{conta=await auth.getUser(item.data().autorUid);}catch(e){if(e.code!=="auth/user-not-found")throw e;}
  const result=await db.runTransaction(async tx=>{
   const atual=await tx.get(item.ref);const d=atual.data();if(!atual.exists||!valido(d)||d.publicarEm.toMillis()>agora)return false;
   const [s,seg,cargo,punicao]=await Promise.all(["config/sistema","config/seguranca","cargos/"+d.autorEmail,"membros_punidos/"+d.autorEmail].map(p=>tx.get(db.doc(p))));
   if(!liberado(s.data()))return false;
   if(!autorizado(d.autorEmail,cargo.data(),punicao.data(),seg.data(),conta,agora,d.authTime)){
     tx.update(item.ref,{status:"bloqueado",processadoEm:FieldValue.serverTimestamp()});return false;
   }
   const ref=db.collection("mural").doc("agendado-"+item.id);
   tx.create(ref,{titulo:d.titulo,mensagem:d.mensagem,autor:"Diretoria",criadoEm:FieldValue.serverTimestamp()});
   tx.update(item.ref,{status:"publicado",processadoEm:FieldValue.serverTimestamp()});
   tx.create(db.collection("acoes_admin").doc(),{acao:"Aviso agendado publicado",detalhes:"Publicação automática do mural",autor:d.autorEmail,em:FieldValue.serverTimestamp()});return true;
  });if(result)publicados++;
 }
 return publicados;
}
module.exports={liberado,autorizado,valido,publicarPendentes};
