import {chromium} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
const output=path.resolve(import.meta.dirname,'../../da-gallery/screenshots');fs.mkdirSync(output,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});const context=await browser.newContext({reducedMotion:'reduce'});const page=await context.newPage();const checks=[];
for(const device of [{id:'desktop',width:1440,height:1000},{id:'mobile',width:390,height:844}]){
 await page.setViewportSize({width:device.width,height:device.height});await page.goto('http://127.0.0.1:4174',{waitUntil:'domcontentloaded'});await page.evaluate(async()=>{await document.fonts.ready;const images=[...document.images];images.forEach(i=>i.loading='eager');await Promise.all(images.map(i=>i.decode().catch(()=>{})));});
 await page.screenshot({path:path.join(output,'overview-'+device.id+'.png')});await page.screenshot({path:path.join(output,'overview-'+device.id+'-full.png'),fullPage:true});
 await page.getByRole('button',{name:'Compare Homepage screenshots',exact:true}).click();await page.screenshot({path:path.join(output,'comparison-'+device.id+'.png')});await page.getByRole('button',{name:'Reveal slider',exact:true}).click();await page.screenshot({path:path.join(output,'reveal-'+device.id+'.png')});await page.keyboard.press('Escape');
 await page.locator('#gallery-query').fill('Training');await page.locator('.screen-card .comparison-link').first().click();await page.locator('[data-modal-device="mobile"]').click();checks.push({device:device.id,cachedSourceNote:await page.locator('#comparison-baseline').innerText(),overflow:await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)});
}
fs.writeFileSync(path.join(output,'gallery-checks.json'),JSON.stringify(checks,null,2));
await browser.close();console.log(JSON.stringify(checks));
