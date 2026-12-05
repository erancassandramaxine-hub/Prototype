import fs from 'node:fs';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..');
const gallery=path.resolve(root,'../da-gallery/dist');
const screens=JSON.parse(fs.readFileSync(path.join(root,'research/screen-manifest.json'),'utf8'));
const before=JSON.parse(fs.readFileSync(path.join(root,'research/original-capture-report.json'),'utf8'));
const after=JSON.parse(fs.readFileSync(path.join(root,'research/prototype-capture-report.json'),'utf8'));
for(const kind of ['original','redesigned'])fs.mkdirSync(path.join(gallery,'captures',kind),{recursive:true});
for(const s of screens){s.captures={};for(const device of ['desktop','mobile']){const b=before.find(r=>r.id===s.id&&r.device===device&&r.ok),a=after.find(r=>r.id===s.id&&r.device===device&&r.ok);s.captures[device]={};if(b?.captureMethod)s.captures[device].beforeMethod=b.captureMethod;for(const [entry,kind,label] of [[b,'original','before'],[a,'redesigned','after']]){if(!entry)continue;for(const [field,suffix] of [['viewport',''],['full','Full']]){if(!entry[field])continue;fs.copyFileSync(path.join(root,'screenshots',kind,entry[field]),path.join(gallery,'captures',kind,entry[field]));s.captures[device][label+suffix]=`captures/${kind}/${entry[field]}`;}}}}
const data={capturedAt:'2026-12-05',prototypeUrl:'https://da-portal-prototype-eran.jeward-3539.chatgpt.site/',screens};
fs.writeFileSync(path.join(gallery,'gallery-data.js'),'window.GALLERY_DATA = '+JSON.stringify(data,null,2)+';\n');
fs.writeFileSync(path.join(root,'research/comparison-manifest.json'),JSON.stringify(data,null,2));
const pairs=screens.reduce((n,s)=>n+Object.values(s.captures).filter(c=>c.before&&c.after).length,0);
console.log(JSON.stringify({screens:screens.length,pairedViewportComparisons:pairs,redesignedViews:after.filter(r=>r.ok).length,originalViews:before.filter(r=>r.ok).length}));
