const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const f=require('../portal-frequencia.js');
const ler=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('IFCE distingue margem, primeiro excesso e frequência atual',()=>{
  const r=f.calcular(100,80,20,75);
  assert.equal(r.margem,5);assert.equal(r.ateUltrapassar,6);
  assert.equal(r.atual,75);assert.equal(r.atualAtingida,true);
  assert.equal(f.calcular(100,80,26,75).excedente,1);
});
test('Pé-de-Meia: fronteira de 80% e totais não divisíveis',()=>{
  assert.equal(f.calcular(41,30,8,80).limite,8);
  assert.equal(f.calcular(41,30,8,80).ateUltrapassar,1);
  assert.equal(f.calcular(80,80,16,80).atualAtingida,true);
  assert.equal(f.calcular(80,80,17,80).atualAtingida,false);
  assert.equal(f.calcular(80,0,0,80).atual,null);
});
test('recuperação acumulada, projeção e ambos os indicadores',()=>{
  assert.equal(f.acumulada(100,25).presencasRecuperar,25);
  assert.equal(f.acumulada(100,20).novasFaltasAteAbaixo,1);
  assert.equal(f.acumulada(100,10).novasFaltasAteAbaixo,13);
  assert.equal(f.calcular(80,30,10,80).minimoPresencas,44);
  const mes=f.calcular(20,20,5,80);
  assert.doesNotMatch(f.resumoPe(mes,f.acumulada(100,10)),/risco de suspensão/);
  assert.match(f.resumoPe(mes,f.acumulada(100,25)),/risco de suspensão/);
  assert.match(f.resumoPe(mes,null),/Não é possível avaliar/);
});
test('validação evita valores impossíveis, frações e ausência de dados',()=>{
  assert.equal(f.inteiro('0'),0);
  for(const v of ['','-1','1.5','1e2','1000000'])assert.throws(()=>f.inteiro(v));
  for(const a of [[0,0,0,80],[20,21,0,80],[20,10,11,75],[20,10,0,90]])assert.throws(()=>f.calcular(...a));
});
test('integração preserva notas, privacidade, acessibilidade e navegação',()=>{
  const h=ler('index.html');
  assert.ok(h.indexOf('id="calculadora-notas"')<h.indexOf('id="calculadora-frequencia"'));
  assert.ok(h.indexOf('id="calculadora-frequencia"')<h.indexOf('id="sec-laboratorio"'));
  for(const p of ['freq-ifce','freq-pe']){
    assert.ok(h.includes('id="'+p+'-resultado" role="status"'));
    for(const s of ['total','realizadas','faltas'])assert.ok(h.includes('for="'+p+'-'+s+'"'));
  }
  assert.match(h,/PortalFrequencia\.limpar\(document\)/);
  assert.match(h,/src="portal-frequencia\.js"/);
  assert.match(ler('sw.js'),/'portal-frequencia\.js'/);
  assert.doesNotMatch(ler('portal-frequencia.js'),/localStorage|sessionStorage|\.collection\(|fetch\(/);
});
