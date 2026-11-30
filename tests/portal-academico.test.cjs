const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const a=require('../portal-academico.js');
const d={id:'d1',nome:'Matemática',professor:'',modo:'tecnico',integrado:false,notas:['5','5'],af:'',frequencia:{total:40,realizadas:20,faltas:5}};
const e={id:'e1',titulo:'Prova',tipo:'Prova',data:'2026-12-03',disciplina:'d1',feito:false};
const h={id:'h1',disciplina:'d1',dia:'Segunda',inicio:'08:00',fim:'09:00'};
const s=a.validar({disciplinas:[d],agenda:[e],horarios:[h],metas:[{id:'m1',titulo:'Revisões',alvo:4,atual:2}]});
test('desempenho reutiliza fórmulas oficiais sem confundir frequência do integrado',()=>{
 const r=a.desempenho(d);assert.equal(r.resultado.media,5);assert.equal(r.resultado.necessaria,5);assert.equal(r.alertaNota,true);
 assert.match(a.desempenho({...d,integrado:true}).frequencia,/informativa/);
 assert.equal(a.desempenho({...d,notas:['6','6']}).resultado.estado,'direta');
});
test('agenda, prazos, calendário, horários e exclusão referencial',()=>{
 assert.equal(a.proximos(s,'2026-11-30').length,1);assert.equal(a.mes(s,'2026-12').length,1);
 assert.equal(a.mes(s,'2026-11').length,0);assert.equal(a.conflito(s,{...h,id:'h2',inicio:'08:30'}),true);
 assert.equal(a.conflito(s,{...h,id:'h2',inicio:'09:00',fim:'10:00'}),false);
 assert.equal(a.removerDisciplina(s,'d1').horarios.length,0);assert.equal(a.removerDisciplina(s,'d1').agenda[0].disciplina,'');
 assert.ok(a.linhas(s).some(x=>x.includes('Matemática')));
});
test('armazenamento opt-in isolado por conta e instalação',()=>{
 const m=new Map(),storage={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};
 a.salvar(storage,a.chave('u1','/'),s);
 assert.equal(a.carregar(storage,a.chave('u2','/')),null);assert.equal(a.carregar(storage,a.chave('u1','/outra/')),null);
 assert.deepEqual(a.carregar(storage,a.chave('u1','/')),s);
 m.set('corrompido','{}');assert.throws(()=>a.carregar(storage,'corrompido'));
});
test('validação de dados impossíveis e referências',()=>{
 assert.throws(()=>a.evento({...e,data:'2026-02-30'}));
 assert.throws(()=>a.meta({id:'m',titulo:'x',alvo:1,atual:2}));
 assert.throws(()=>a.horario({...h,fim:'07:00'}));
 assert.throws(()=>a.validar({...s,disciplinas:[]}));
 assert.throws(()=>a.validar({...s,agenda:[e,e]}));
 assert.throws(()=>a.disciplina({...d,notas:['11','2']}));
});
test('interface, privacidade, cache e integração com sessão existente',()=>{
 const ler=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
 const html=ler('index.html'),js=ler('portal-academico.js');
 assert.match(html,/id="acad-central"[^>]*hidden/);assert.match(html,/PortalAcademico\.abrir\(auth.currentUser.uid\)/);
 assert.match(html,/PortalAcademico\.encerrar\(\)/);assert.match(html,/id="acad-status" role="status"/);
 assert.match(html,/id="acad-persistir"[^>]*type="checkbox"/);assert.match(ler('sw.js'),/'portal-academico\.js'/);
 assert.doesNotMatch(js,/\.collection\(|fetch\(|innerHTML|document\.write/);
 for(const p of ['disciplinas','agenda','horarios','metas','simulador'])assert.ok(html.includes('id="acad-'+p+'-form"'));
});
