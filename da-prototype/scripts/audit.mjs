import {chromium} from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';
const browser=await chromium.launch({channel:'chrome',headless:true});
const context=await browser.newContext({viewport:{width:1440,height:1000}});
const page=await context.newPage();
const runs=[];
for(const route of ['/','/services','/services/agribusiness','/resources','/resources?tab=forms','/offices','/contact','/transparency','/laws','/news','/search?q=climate']){
 await page.goto('http://127.0.0.1:4173/#'+route,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>document.querySelector('main h1'));
 const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
 runs.push({url:route,device:'desktop',violations:result.violations.map(v=>({id:v.id,impact:v.impact,description:v.description,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))})),incomplete:result.incomplete.length});
 console.log(route+': '+result.violations.length+' violations');
}
await page.goto('http://127.0.0.1:4174',{waitUntil:'domcontentloaded'});
for(const device of ['desktop','mobile']){
 if(device==='mobile')await page.setViewportSize({width:390,height:844});
 const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
 runs.push({url:'gallery',device,violations:result.violations.map(v=>({id:v.id,impact:v.impact,description:v.description,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))})),incomplete:result.incomplete.length});
 console.log('gallery '+device+': '+result.violations.length+' violations');
}
fs.writeFileSync(new URL('../research/accessibility-report.json',import.meta.url),JSON.stringify({checkedAt:'2026-12-05',scope:'Automated WCAG 2.1 A/AA tagged checks with axe-core; incomplete/manual checks require review.',runs},null,2));
await browser.close();
const violations=runs.reduce((n,r)=>n+r.violations.length,0);console.log('Total rule violations: '+violations);if(violations)process.exitCode=1;
