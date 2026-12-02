/* Central acadêmica pessoal. Sem rede, sem acesso administrativo. */
(function central(root,notas,freq){
"use strict";
const dias=["Segunda","Terça","Quarta","Quinta","Sexta","Sábado","Domingo"];
const tipos=["Prova","Trabalho","Tarefa","Revisão","Evento","Feriado"];
const modos=["anual","tecnico","graduacao"];
const extras=typeof module!=="undefined"&&module.exports?require("./portal-academico-extras.js"):root.PortalAcademicoExtras;
const vazio=()=>({disciplinas:[],agenda:[],horarios:[],metas:[]});
const texto=(v,max=100,obrig=true)=>{if(typeof v!=="string"||v.length>max||(obrig&&!v.trim()))throw Error("Confira os campos de texto.");return v.trim();};
const data=v=>{if(typeof v!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(v)||!Number.isFinite(Date.parse(v))||new Date(v+"T00:00:00Z").toISOString().slice(0,10)!==v)throw Error("Informe uma data válida.");return v;};
const hora=v=>{if(typeof v!=="string"||!/^([01]\d|2[0-3]):[0-5]\d$/.test(v))throw Error("Informe um horário válido.");return v;};
const escolha=(v,ops)=>{if(!ops.includes(v))throw Error("Confira a opção selecionada.");return v;};
const id=v=>{if(typeof v!=="string"||!/^[a-zA-Z0-9-]{1,80}$/.test(v))throw Error("Identificador inválido.");return v;};
const booleano=v=>{if(typeof v!=="boolean")throw Error("Registro inválido.");return v;};
const numero=v=>{if(!Number.isSafeInteger(v)||v<0||v>999999)throw Error("Número inválido.");return v;};
function disciplina(v){
const modo=escolha(v.modo,modos),integrado=booleano(v.integrado);
if(integrado&&modo==="graduacao")throw Error("Graduação não é técnico integrado.");
if(!Array.isArray(v.notas)||v.notas.length!==(modo==="anual"?4:2))throw Error("Confira as notas.");
notas.calcular(modo,v.notas,v.af);
let frequencia=null;
if(v.frequencia!==null){
 const {total,realizadas,faltas}=v.frequencia;
 freq.calcular(total,realizadas,faltas,75);
 frequencia={total,realizadas,faltas};
}
return {id:id(v.id),nome:texto(v.nome),professor:texto(v.professor,100,false),modo,integrado,notas:v.notas.map(n=>n.trim()),af:v.af.trim(),frequencia};
}
function evento(v){return {id:id(v.id),titulo:texto(v.titulo,120),tipo:escolha(v.tipo,tipos),data:data(v.data),disciplina:v.disciplina?id(v.disciplina):"",feito:booleano(v.feito)};}
function horario(v){const inicio=hora(v.inicio),fim=hora(v.fim);if(fim<=inicio)throw Error("O fim deve ser depois do início.");return {id:id(v.id),disciplina:id(v.disciplina),dia:escolha(v.dia,dias),inicio,fim};}
function meta(v){const alvo=numero(v.alvo),atual=numero(v.atual);if(!alvo||atual>alvo)throw Error("A meta deve ser positiva e o progresso não pode ultrapassá-la.");return {id:id(v.id),titulo:texto(v.titulo,120),alvo,atual};}
function validar(s){
 const out=vazio(),fn={disciplinas:disciplina,agenda:evento,horarios:horario,metas:meta};
 for(const k of Object.keys(out)){
   if(!Array.isArray(s[k])||s[k].length>200)throw Error("Limite de 200 registros por área.");
   out[k]=s[k].map(fn[k]);if(new Set(out[k].map(x=>x.id)).size!==out[k].length)throw Error("Registro duplicado.");
 }
 const ids=new Set(out.disciplinas.map(d=>d.id));
 if(out.agenda.some(e=>e.disciplina&&!ids.has(e.disciplina))||out.horarios.some(h=>!ids.has(h.disciplina)))throw Error("Disciplina não encontrada.");
 out.biblioteca=extras.biblioteca(s.biblioteca);
 return out;
}
function chave(uid,escopo){if(typeof uid!=="string"||!uid||uid.length>128)throw Error("Sessão inválida.");return "gremio-academico-v1:"+encodeURIComponent(escopo)+":"+encodeURIComponent(uid);}
function carregar(storage,key){const raw=storage.getItem(key);if(raw===null)return null;if(raw.length>400000)throw Error("Arquivo local acima do limite.");return validar(JSON.parse(raw));}
function salvar(storage,key,s){storage.setItem(key,JSON.stringify(validar(s)));}
function removerDisciplina(s,ident){return validar({...s,disciplinas:s.disciplinas.filter(d=>d.id!==ident),horarios:s.horarios.filter(h=>h.disciplina!==ident),agenda:s.agenda.map(e=>e.disciplina===ident?{...e,disciplina:""}:e)});}
function desempenho(d){
 const n=notas.calcular(d.modo,d.notas,d.af);
 const f=d.frequencia?freq.calcular(d.frequencia.total,d.frequencia.realizadas,d.frequencia.faltas,75):null;
 const nota=notas.mensagem(n);
 const frequencia=f?(d.integrado?"Frequência da disciplina (informativa; integrado usa período inteiro): "+(f.atual===null?"sem aulas":f.atual.toFixed(2)+"%"):freq.resumo(f)):"Frequência não registrada.";
 return {nota,frequencia,alertaNota:["abaixo","af","af-abaixo"].includes(n.estado)||(n.estado==="incompleto"&&n.necessaria>10),alertaFreq:!!f&&f.atualAtingida===false,resultado:n};
}
function hoje(d=new Date()){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");}
function proximos(s,agora){data(agora);const fim=new Date(agora+"T00:00:00Z");fim.setUTCDate(fim.getUTCDate()+7);const limite=fim.toISOString().slice(0,10);return s.agenda.filter(e=>!e.feito&&e.data<=limite&&!["Evento","Feriado"].includes(e.tipo)).sort((a,b)=>a.data.localeCompare(b.data));}
function mes(s,m){if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(m))throw Error("Mês inválido.");return s.agenda.filter(e=>e.data.startsWith(m+"-")).sort((a,b)=>a.data.localeCompare(b.data));}
function conflito(s,h){return s.horarios.some(x=>x.id!==h.id&&x.dia===h.dia&&x.inicio<h.fim&&h.inicio<x.fim);}
function linhas(s){
 const nome=i=>s.disciplinas.find(d=>d.id===i)?.nome||"Sem disciplina";
 return ["Relatório pessoal de estudos — não oficial","Disciplinas e desempenho",...s.disciplinas.flatMap(d=>{const r=desempenho(d);return [d.nome+(d.professor?" — "+d.professor:""),"Notas: "+d.notas.map((n,i)=>"N"+(i+1)+": "+(n||"—")).join("; ")+"; AF: "+(d.af||"—"),r.nota,r.frequencia];}),"Agenda",...s.agenda.slice().sort((a,b)=>a.data.localeCompare(b.data)).map(e=>`${e.data} — ${e.tipo}: ${e.titulo} (${nome(e.disciplina)}) — ${e.feito?"concluído":"pendente"}`),"Horário semanal",...s.horarios.slice().sort((a,b)=>dias.indexOf(a.dia)-dias.indexOf(b.dia)||a.inicio.localeCompare(b.inicio)).map(h=>`${h.dia} ${h.inicio}–${h.fim}: ${nome(h.disciplina)}`),"Metas",...s.metas.map(m=>`${m.titulo}: ${m.atual}/${m.alvo}`),"Dados inseridos manualmente; não substituem o sistema acadêmico."];
}
let sessao=null,estado=vazio(),persistir=false,doc=null;
function iniciar(documento){
 if(doc)return;
 doc=documento;
 const $=i=>doc.getElementById("acad-"+i);
 if(!$("central")){doc=null;return;}
 const status=(msg)=>{$("status").textContent=msg;};
 const get=(p,k)=>$(p+"-"+k).value;
 const set=(p,k,v)=>{$(p+"-"+k).value=v;};
 const novoId=()=>root.crypto.randomUUID?root.crypto.randomUUID():Date.now().toString(36)+"-"+Math.random().toString(36).slice(2);
 const nome=i=>estado.disciplinas.find(d=>d.id===i)?.nome||"Sem disciplina";
 const criar=(tag,txt,cls)=>{const el=doc.createElement(tag);if(txt!==undefined)el.textContent=txt;if(cls)el.className=cls;return el;};
 const botao=(rotulo,acao)=>{const b=criar("button",rotulo,"btn btn-outline-secondary btn-sm me-2 mb-1");b.type="button";b.addEventListener("click",()=>{if(sessao)try{acao();}catch(e){status(e.message);}});return b;};
 function registrar(s,msg){
   if(!sessao)throw Error("Entre na sua conta antes de registrar dados.");
   const novo=validar(s);
   if(persistir)salvar(root.localStorage,sessao,novo);
   estado=novo;render();status(msg);
 }
 function upsert(k,item){registrar({...estado,[k]:[...estado[k].filter(x=>x.id!==item.id),item]},"Registro atualizado.");}
 function excluir(k,item){if(!root.confirm("Excluir este registro?"))return;registrar(k==="disciplinas"?removerDisciplina(estado,item.id):{...estado,[k]:estado[k].filter(x=>x.id!==item.id)},"Registro excluído.");}
 function lista(k,itens,detalhar,editar,extra){
  const ul=$(k+"-lista");ul.replaceChildren();
  if(!itens.length){ul.append(criar("li","Nenhum registro.","list-group-item"));return;}
  for(const item of itens){
   const li=criar("li",undefined,"list-group-item");li.append(criar("p",detalhar(item),"mb-2"));
   if(editar)li.append(botao("Editar",()=>editar(item)));
   if(extra)extra(li,item);
   li.append(botao("Excluir",()=>excluir(k,item)));ul.append(li);
  }
 }
 function opcoes(p,obrig){const el=$(p+"-disciplina"),anterior=el.value;el.replaceChildren();const opt=criar("option",obrig?"Selecione":"Sem disciplina");opt.value="";el.append(opt);estado.disciplinas.forEach(d=>{const o=criar("option",d.nome);o.value=d.id;el.append(o);});if([...el.options].some(x=>x.value===anterior))el.value=anterior;}
 function render(){
  $("persistir").checked=persistir;
  $("persistir").disabled=cofreExiste();
  if(root.PortalAcademico.extrasRender)root.PortalAcademico.extrasRender();
  $("resumo").textContent=estado.disciplinas.length+" disciplina(s) · "+estado.agenda.filter(e=>!e.feito&& !["Feriado","Evento"].includes(e.tipo)).length+" tarefa(s) pendente(s) · "+estado.metas.filter(m=>m.atual===m.alvo).length+"/"+estado.metas.length+" metas concluídas.";
  const avisos=proximos(estado,hoje()).map(e=>(e.data<hoje()?"Prazo passado: ":"Prazo próximo: ")+e.titulo+" — "+e.data);
  estado.disciplinas.forEach(d=>{const r=desempenho(d);if(r.alertaNota)avisos.push(d.nome+": revise as notas e planeje a recuperação.");if(r.alertaFreq)avisos.push(d.nome+": frequência atual abaixo de 75%; "+(d.integrado?"confira também a frequência geral do período.":"confira o registro oficial."));});
  $("alertas").replaceChildren(...(avisos.length?avisos:["Nenhum alerta com os dados informados."]).map(t=>criar("li",t)));
  opcoes("agenda",false);opcoes("horarios",true);
  lista("disciplinas",estado.disciplinas,d=>{const r=desempenho(d);return d.nome+(d.professor?" — "+d.professor:"")+". "+r.nota+" "+r.frequencia;},editarDisc,(li,d)=>li.append(botao("Simular recuperação",()=>{$("simulador").open=true;$("simulador-resultado").textContent=desempenho(d).nota;set("simulador","modo",d.modo);d.notas.forEach((n,i)=>set("simulador","n"+(i+1),n));if(d.notas.length===2){set("simulador","n3","");set("simulador","n4","");}set("simulador","af",d.af);ajustarNotas("simulador");$("simulador-modo").focus();})));
  const m=$("mes").value||hoje().slice(0,7);$("mes").value=m;
  lista("agenda",mes(estado,m),e=>`${e.data.split("-").reverse().join("/")} — ${e.tipo}: ${e.titulo} (${nome(e.disciplina)})${e.feito?" — concluído":""}`,editarAgenda,(li,e)=>{if(!["Evento","Feriado"].includes(e.tipo))li.append(botao(e.feito?"Reabrir":"Concluir",()=>upsert("agenda",{...e,feito:!e.feito})));});
  $("plano").replaceChildren(...(estado.agenda.filter(e=>e.tipo==="Revisão"&&!e.feito).sort((a,b)=>a.data.localeCompare(b.data)).map(e=>criar("li",e.data+" — "+e.titulo+" ("+nome(e.disciplina)+")"))));
  if(!$("plano").children.length)$("plano").append(criar("li","Adicione uma revisão na agenda para montar seu plano."));
  lista("horarios",estado.horarios.slice().sort((a,b)=>dias.indexOf(a.dia)-dias.indexOf(b.dia)||a.inicio.localeCompare(b.inicio)),h=>`${h.dia} ${h.inicio}–${h.fim} — ${nome(h.disciplina)}`,editarHorario);
  lista("metas",estado.metas,m=>m.titulo+": "+m.atual+"/"+m.alvo+" ("+Math.floor(100*m.atual/m.alvo)+"%)",editarMeta);
 }
 function ajustarNotas(p){const anual=get(p,"modo")==="anual";for(const i of [3,4]){const el=$(p+"-n"+i);el.disabled=!anual;el.parentElement.hidden=!anual;}}
 const limparForm=p=>{$(p+"-form").reset();if($(p+"-id"))set(p,"id","");if(p==="disciplinas"||p==="simulador")ajustarNotas(p);};
 function editarDisc(d){const p="disciplinas";for(const k of ["id","nome","professor","modo","af"])set(p,k,d[k]);$(p+"-integrado").checked=d.integrado;[1,2,3,4].forEach(i=>set(p,"n"+i,d.notas[i-1]||""));for(const k of ["total","realizadas","faltas"])set(p,k,d.frequencia?.[k]??"");ajustarNotas(p);$(p+"-nome").focus();}
 function editarAgenda(e){const p="agenda";for(const k of ["id","titulo","tipo","data","disciplina"])set(p,k,e[k]);$(p+"-titulo").focus();}
 function editarHorario(h){const p="horarios";for(const k of ["id","disciplina","dia","inicio","fim"])set(p,k,h[k]);$(p+"-disciplina").focus();}
 function editarMeta(m){const p="metas";for(const k of ["id","titulo","alvo","atual"])set(p,k,m[k]);$(p+"-titulo").focus();}
 function vincular(p,fn){$(p+"-form").addEventListener("submit",e=>{e.preventDefault();if(!sessao)return;try{fn();limparForm(p);}catch(err){status(err.message);}});$(p+"-cancelar").addEventListener("click",()=>limparForm(p));}
 const notasDe=p=>Array.from({length:get(p,"modo")==="anual"?4:2},(_,i)=>get(p,"n"+(i+1)));
 vincular("disciplinas",()=>{const p="disciplinas",v=["total","realizadas","faltas"].map(k=>get(p,k));let frequencia=null;if(v.some(x=>x.trim()!=="")){const [total,realizadas,faltas]=v.map(freq.inteiro);frequencia={total,realizadas,faltas};}upsert(p,disciplina({id:get(p,"id")||novoId(),nome:get(p,"nome"),professor:get(p,"professor"),modo:get(p,"modo"),integrado:$(p+"-integrado").checked,notas:notasDe(p),af:get(p,"af"),frequencia}));});
 vincular("agenda",()=>{const p="agenda",i=get(p,"id")||novoId();upsert(p,evento({id:i,titulo:get(p,"titulo"),tipo:get(p,"tipo"),data:get(p,"data"),disciplina:get(p,"disciplina"),feito:estado.agenda.find(e=>e.id===i)?.feito||false}));});
 vincular("horarios",()=>{const p="horarios",h=horario({id:get(p,"id")||novoId(),disciplina:get(p,"disciplina"),dia:get(p,"dia"),inicio:get(p,"inicio"),fim:get(p,"fim")});if(conflito(estado,h))throw Error("Há sobreposição de horários.");upsert(p,h);});
 vincular("metas",()=>{const p="metas";upsert(p,meta({id:get(p,"id")||novoId(),titulo:get(p,"titulo"),alvo:freq.inteiro(get(p,"alvo")),atual:freq.inteiro(get(p,"atual"))}));});
 for(const p of ["disciplinas","simulador"]){$(p+"-modo").addEventListener("change",()=>{ajustarNotas(p);if(p==="simulador")$("simulador-resultado").textContent="";});ajustarNotas(p);}
 $("simulador-form").addEventListener("submit",e=>{e.preventDefault();if(!sessao)return;try{$("simulador-resultado").textContent=notas.mensagem(notas.calcular(get("simulador","modo"),notasDe("simulador"),get("simulador","af")));}catch(err){$("simulador-resultado").textContent=err.message;}});
 $("simulador-form").addEventListener("input",()=>{$("simulador-resultado").textContent="";});
 $("mes").addEventListener("change",()=>{if(sessao)try{render();}catch(e){status(e.message);}});
 $("persistir").addEventListener("change",()=>{if(!sessao)return;try{if($("persistir").checked){if(cofreExiste())throw Error("Cofre ativo.");salvar(root.localStorage,sessao,estado);persistir=true;}else{root.localStorage.removeItem(sessao);persistir=false;}status(persistir?"Dados salvos neste navegador.":"Cópia local removida; dados mantidos apenas na sessão.");}catch(e){$("persistir").checked=persistir;status("Não foi possível alterar o armazenamento local.");}});
 $("apagar").addEventListener("click",()=>{if(!sessao||!root.confirm("Apagar todos os registros desta central neste navegador?"))return;try{root.localStorage.removeItem(sessao);root.localStorage.removeItem(sessao+":cofre");persistir=false;estado=vazio();for(const p of ["disciplinas","agenda","horarios","metas","simulador"])limparForm(p);$("simulador-resultado").textContent="";render();status("Registros apagados.");}catch(e){status("Não foi possível apagar a cópia local. Confira as configurações do navegador.");}});
 $("pdf").addEventListener("click",()=>{if(!sessao)return;const w=root.open("","_blank");if(!w){status("Permita a abertura da janela para imprimir o relatório.");return;}try{w.opener=null;const d=w.document;d.title="Relatório pessoal de estudos";d.documentElement.lang="pt-BR";const h=d.createElement("h1");h.textContent="Relatório pessoal de estudos";d.body.append(h);for(const l of linhas(estado).slice(1)){const p=d.createElement("p");p.textContent=l;d.body.append(p);}w.focus();w.print();status("Na impressão, escolha Salvar como PDF. O arquivo fica no seu dispositivo.");}catch(e){w.close();status("Não foi possível abrir a impressão.");}});
 const link=doc.querySelector('#acad-central a[href="#calculadora-frequencia"]');if(link)link.addEventListener("click",()=>{const c=doc.getElementById("calculadora-frequencia");if(c)c.open=true;});
 extras.iniciar(doc,root.PortalAcademico);
 root.PortalAcademico._render=render;root.PortalAcademico._status=status;
 root.PortalAcademico._reset=()=>{for(const p of ["disciplinas","agenda","horarios","metas","simulador"])limparForm(p);$("simulador-resultado").textContent="";$("mes").value=hoje().slice(0,7);$("central").open=false;render();status("");};
}
function encerrar(){if(root.PortalAcademico?.extrasLimpar)root.PortalAcademico.extrasLimpar();sessao=null;estado=vazio();persistir=false;if(doc){root.PortalAcademico._reset();doc.getElementById("acad-central").hidden=true;}}
function abrir(uid){if(!doc)iniciar(root.document);if(!doc)return;const k=chave(uid,root.location.pathname.replace(/index\.html$/,""));if(sessao===k)return;encerrar();sessao=k;let aviso="";try{const s=cofreExiste()?null:carregar(root.localStorage,k);if(s){estado=s;persistir=true;}}catch(e){aviso="Não foi possível carregar a cópia local. Você pode apagá-la antes de salvar novamente.";}doc.getElementById("acad-central").hidden=false;root.PortalAcademico._render();root.PortalAcademico._status(aviso);}
function cofreExiste(){try{return !!sessao&&root.localStorage.getItem(sessao+":cofre")!==null;}catch{return false;}}
function snapshot(){return sessao?validar(estado):null;}
function substituir(s){if(!sessao)throw Error("Sessão encerrada.");const v=validar(s);if(persistir)salvar(root.localStorage,sessao,v);estado=v;root.PortalAcademico._render();}
function guardarCofre(box){if(!sessao)throw Error("Sessão encerrada.");root.localStorage.setItem(sessao+":cofre",JSON.stringify(box));root.localStorage.removeItem(sessao);persistir=false;root.PortalAcademico._render();}
function lerCofre(){return sessao?root.localStorage.getItem(sessao+":cofre"):null;}
function apagarCofre(){if(!sessao)return;root.localStorage.removeItem(sessao+":cofre");root.PortalAcademico._render();}
const api={snapshot,substituir,cofreExiste,guardarCofre,lerCofre,apagarCofre,vazio,validar,disciplina,evento,horario,meta,chave,carregar,salvar,removerDisciplina,desempenho,proximos,mes,conflito,linhas,abrir,encerrar,iniciar};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.PortalAcademico=api;
})(typeof window!=="undefined"?window:globalThis,typeof module!=="undefined"&&module.exports?require('./portal-notas.js'):window.PortalNotas,typeof module!=="undefined"&&module.exports?require('./portal-frequencia.js'):window.PortalFrequencia);
