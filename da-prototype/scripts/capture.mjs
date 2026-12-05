import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import {screens} from './screens.mjs';
const root=path.resolve(import.meta.dirname,'..');
const original=process.argv.includes('--original');
process.env.PW_TEST_SCREENSHOT_NO_FONTS_READY='1';
const retry=process.argv.includes('--retry');
const cached=process.argv.includes('--cached');
const base='http://127.0.0.1:4173/#';
const output=path.join(root,'screenshots',original?'original':'redesigned');
fs.mkdirSync(output,{recursive:true});
const data=JSON.parse(fs.readFileSync(path.join(root,'data/content.json'),'utf8'));
const extra=[...data.services.filter(s=>s.id!=='agribusiness').map(s=>({id:'service-'+s.id,title:s.title,group:'Services',route:'/services/'+s.id,old:s.url,description:'Dedicated assistance information and source-linked office contact details.',finding:'Clear service labels, responsible offices and consistent navigation.',wcag:'1.3.1 · 2.4.4'})),...data.news.map(n=>({id:'article-'+n.id,title:n.title,group:'Public information',route:'/news/'+n.id,old:n.url,description:'A focused article screen with a dated summary, relevant photograph and authoritative source.',finding:'Clear page identity and useful source links.',wcag:'2.4.2 · 2.4.6'}))];
const all=[...screens,...extra];
fs.writeFileSync(path.join(root,'research/screen-manifest.json'),JSON.stringify(all,null,2));
const browser=await chromium.launch({channel:'chrome',headless:true});
const reportFile=path.join(root,'research',original?'original-capture-report.json':'prototype-capture-report.json');
const report=retry&&fs.existsSync(reportFile)?JSON.parse(fs.readFileSync(reportFile,'utf8')):[];
for(const device of [{id:'desktop',width:1440,height:1000},{id:'mobile',width:390,height:844}]){
 const context=await browser.newContext({viewport:{width:device.width,height:device.height},deviceScaleFactor:1,reducedMotion:'reduce'});
 const page=await context.newPage();
 for(const screen of all){
  if(original&&!screen.old)continue;
  if(retry&&report.some(r=>r.id===screen.id&&r.device===device.id&&r.ok))continue;
  const item={id:screen.id,device:device.id,url:original?screen.old:base+screen.route,width:device.width,height:device.height};
  try{
   if(original&&cached){const name=screen.id.startsWith('service-')?screen.id:screen.id.startsWith('article-')?'news-'+screen.id.slice(8):screen.id==='home'?'homepage-source':null;const saved=name&&path.join(root,'research',name+'.html');if(!saved||!fs.existsSync(saved))throw new Error('No saved official HTML for '+screen.id);await page.route(item.url,async route=>route.fulfill({status:200,contentType:'text/html; charset=utf-8',body:fs.readFileSync(saved,'utf8')}));item.captureMethod='Saved official HTML collected 5 December 2026, rendered with official external assets after live navigation timed out';item.savedSource=path.basename(saved);}
   const response=await page.goto(item.url,{waitUntil:original?'commit':'domcontentloaded',timeout:30000});
   if(original){await page.waitForSelector('body',{timeout:15000});await page.waitForFunction(()=>document.body.innerText.length>800,{timeout:15000});}
   item.httpStatus=response?.status();
   if(response&&response.status()>=400)throw new Error('HTTP '+response.status());
   if(!original)await page.reload({waitUntil:'domcontentloaded',timeout:15000});
   await page.waitForTimeout(original?1200:180);
   if(!original){
    await page.waitForFunction(()=>document.querySelector('main h1'),{timeout:6000});
    await page.evaluate(async()=>{await document.fonts.ready;const images=[...document.images];images.forEach(i=>i.loading='eager');await Promise.all(images.map(i=>i.decode().catch(()=>{})));});
    if(screen.state==='notice')await page.getByRole('button',{name:'Read notice'}).click();
    if(screen.state==='errors')await page.getByRole('button',{name:'Preview inquiry',exact:true}).click();
    if(screen.state==='preview'){
     await page.locator('#given-name').fill('Demo');await page.locator('#family-name').fill('Visitor');await page.locator('#inquiry-email').fill('demo@example.com');await page.locator('#inquiry-location').fill('Panabo City');await page.locator('#inquiry-topic').selectOption({label:'Programs & services'});await page.locator('#inquiry-message').fill('I would like guidance on finding the relevant DA service and regional office.');await page.getByRole('button',{name:'Preview inquiry',exact:true}).click();
    }
   }else if(screen.id!=='notice'){
    const close=page.getByRole('button',{name:/^(x|close|×)$/i});
    for(let i=0;i<4;i++){const candidate=close.filter({visible:true}).first();if(!await candidate.count())break;await candidate.click({timeout:1000}).catch(()=>{});await page.waitForTimeout(100);}
   }
   if(!original&&screen.state!=='notice'&&screen.state!=='errors'&&screen.state!=='preview')await page.evaluate(()=>scrollTo(0,0));
   const name=`${screen.id}-${device.id}`;
   await page.screenshot({path:path.join(output,name+'.png'),animations:'disabled',timeout:15000});
   item.viewport=name+'.png';
   const height=await page.evaluate(()=>document.documentElement.scrollHeight);item.pageHeight=height;
   if(height<=16000&&!screen.state){await page.screenshot({path:path.join(output,name+'-full.png'),fullPage:true,animations:'disabled',timeout:15000});item.full=name+'-full.png';}
   if(!original){item.horizontalOverflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);item.brokenImages=await page.locator('img').evaluateAll(images=>images.filter(i=>!i.complete||i.naturalWidth===0).map(i=>i.getAttribute('src')));}
   item.ok=true;console.log(`${original?'BEFORE':'AFTER'} ${device.id} ${screen.id} OK`);
  }catch(error){item.ok=false;item.error=String(error.message).split('\n')[0];console.log(`${original?'BEFORE':'AFTER'} ${device.id} ${screen.id} FAILED ${item.error}`);}
  const existing=report.findIndex(r=>r.id===item.id&&r.device===item.device);if(existing>=0)report.splice(existing,1,item);else report.push(item);
  fs.writeFileSync(path.join(root,'research',original?'original-capture-report.json':'prototype-capture-report.json'),JSON.stringify(report,null,2));
 }
 await context.close();
}
await browser.close();
console.log(JSON.stringify({type:original?'original':'redesigned',captures:report.filter(r=>r.ok).length,failed:report.filter(r=>!r.ok).length}));
