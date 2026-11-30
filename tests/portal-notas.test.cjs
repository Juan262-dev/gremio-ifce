const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const n=require('../portal-notas.js');
const ler=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
test('pesos anuais e semestrais, metas de técnico e graduação',()=>{
  assert.equal(n.calcular('anual',['4','5','6','7']).media,6);
  assert.equal(n.calcular('tecnico',['6','6']).estado,'direta');
  assert.equal(n.calcular('graduacao',['6','6']).necessaria,4);
  assert.equal(n.calcular('graduacao',['7','7']).estado,'direta');
});
test('simulações não confundem zero com ausência e arredondam meta para cima',()=>{
  assert.equal(n.calcular('anual',['5','5','5','']).necessaria,7.5);
  assert.equal(n.calcular('tecnico',['0','']).necessaria,10);
  assert.equal(n.calcular('graduacao',['0','']).necessaria,11.67);
  assert.equal(n.calcular('tecnico',['','']).max,10);
  assert.equal(n.calcular('tecnico',['0','0']).media,0);
});
test('AF nos limites e sem arredondar indevidamente',()=>{
  assert.equal(n.calcular('tecnico',['3','3'],'7').estado,'af-atingida');
  assert.equal(n.calcular('tecnico',['2,99','2.99'],'10').estado,'abaixo');
  assert.equal(n.calcular('tecnico',['5,99','5,99'],'4').estado,'af-abaixo');
  assert.equal(n.calcular('tecnico',['6','6'],'0').final,6);
  assert.equal(n.calcular('tecnico',['3','3'],'6,99').estado,'af-abaixo');
});
test('validação de notas e separador decimal',()=>{
  assert.equal(n.nota('5,25'),525);
  assert.equal(n.nota('5.25'),525);
  for(const v of ['-1','11','1e1','NaN','5,123','10,01'])assert.throws(()=>n.nota(v));
});
test('calculadora fica em Estudos, usa labels, status acessível e limpa na saída',()=>{
  const html=ler('index.html');
  assert.ok(html.indexOf('id="sec-estudos"')<html.indexOf('id="calculadora-notas"'));
  assert.ok(html.indexOf('id="calculadora-notas"')<html.indexOf('id="sec-laboratorio"'));
  for(const id of ['notas-modo','notas-n1','notas-n2','notas-n3','notas-n4','notas-af'])assert.ok(html.includes('for="'+id+'"'));
  assert.match(html,/id="notas-resultado" role="status"/);
  assert.match(html,/PortalNotas\.limpar\(document\)/);
  assert.match(html,/src="portal-notas\.js"/);
  assert.match(ler('sw.js'),/'portal-notas\.js'/);
  assert.doesNotMatch(ler('portal-notas.js'),/localStorage|sessionStorage|\.collection\(|fetch\(/);
});
