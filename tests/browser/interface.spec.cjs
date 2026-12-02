const {test,expect}=require('@playwright/test');
const fs=require('node:fs');const path=require('node:path');const read=p=>fs.readFileSync(path.resolve(__dirname,'../..',p),'utf8');
function detalhes(html,id){const start=html.indexOf('<details id="'+id+'"');if(start<0)throw Error(id);let depth=0;const re=/<\/?details\b[^>]*>/g;re.lastIndex=start;let m;while((m=re.exec(html))){if(m[0].startsWith('</')){if(--depth===0)return html.slice(start,re.lastIndex);}else depth++;}throw Error('details incomplete');}
test('calculadoras reais em tela móvel, teclado e resultados anunciados',async({page})=>{
 await page.setViewportSize({width:360,height:800});const html=read('index.html');
 await page.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><main>'+detalhes(html,'calculadora-notas')+detalhes(html,'calculadora-frequencia')+'</main>');
 await page.addScriptTag({content:read('portal-notas.js')});await page.addScriptTag({content:read('portal-frequencia.js')});
 await page.locator('#calculadora-notas summary').focus();await page.keyboard.press('Enter');await expect(page.locator('#notas-n1')).toBeVisible();
 for(let i=1;i<=4;i++)await page.locator('#notas-n'+i).fill('6');
 await page.locator('#notas-calcular').click();await expect(page.locator('#notas-resultado')).toContainText('aprovação direta');
 await page.locator('#notas-n1').fill('11');await page.locator('#notas-calcular').click();await expect(page.locator('#notas-erro')).toBeVisible();await expect(page.locator('#notas-n1')).toHaveAttribute('aria-invalid','true');
 await page.locator('#calculadora-frequencia summary').click();for(const [k,v] of [['total','100'],['realizadas','80'],['faltas','20']])await page.locator('#freq-ifce-'+k).fill(v);
 await page.locator('#freq-ifce button[type=submit]').click();await expect(page.locator('#freq-ifce-resultado')).toContainText('75,00%');
});
test('aviso de versão nos dois apps não recarrega sem confirmação',async({page})=>{
 for(const file of ['index.html','admin.html']){
  const html=read(file),match=html.match(/<div id="ifce-atualizacao"[\s\S]*?<\/div>/);expect(match).not.toBeNull();
  await page.setContent(match[0]);await page.addScriptTag({content:read('ifce-runtime.js')});
  await page.evaluate(()=>{window.fake={controller:{},handlers:{},addEventListener(k,v){this.handlers[k]=v;},register(){return Promise.resolve({update:()=>Promise.resolve()});}};IFCERuntime.iniciarVersao(document,{serviceWorker:fake,onLine:true});});
  await expect(page.locator('#ifce-atualizacao')).toBeHidden();
  await page.evaluate(()=>{fake.controller={};fake.handlers.controllerchange();});await expect(page.locator('#ifce-atualizacao')).toBeVisible();
  page.once('dialog',d=>d.dismiss());await page.locator('#ifce-atualizar-agora').click();await expect(page.locator('#ifce-atualizacao')).toBeVisible();
 }
});
