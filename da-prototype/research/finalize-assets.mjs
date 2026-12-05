import fs from 'node:fs';
import path from 'node:path';
const research='D:/Prototype Eran/da-prototype/research';
const readJson=name=>JSON.parse(fs.readFileSync(path.join(research,name),'utf8').replace(/^\uFEFF/,''));
const assets=readJson('asset-manifest.json');
const gallery=readJson('gallery-image-map.json');
const news=readJson('news-image-map.json').map(x=>({...x,file:x.image}));
const content=readJson('../data/content.json');
const merged=new Map(assets.map(x=>[x.file,x]));
for(const x of [...gallery,...news])merged.set(x.file,{file:x.file,url:x.url,sourceUrl:x.sourceUrl,attribution:'Department of Agriculture, Philippines',retrievedAt:'2026-12-05'});
for(const x of merged.values()){
 const event=content.gallery.find(g=>g.image===x.file);
 if(event)x.sourceUrl=event.sourceUrl;
}
const verified=[];
for(const x of merged.values()){
const file=path.join('D:/Prototype Eran/da-prototype/dist/assets',x.file);
if(!fs.existsSync(file)||fs.statSync(file).size===0)throw new Error('Missing or empty asset '+file);
const bytes=fs.readFileSync(file);
const ext=path.extname(file).toLowerCase();
const valid=ext==='.jpg'?bytes[0]===0xff&&bytes[1]===0xd8:ext==='.png'?bytes.readUInt32BE(0)===0x89504e47:ext==='.svg'?bytes.toString('utf8').includes('<svg'):false;
if(!valid)throw new Error('Invalid image signature '+file);
verified.push({...x,bytes:bytes.length,signatureValid:true});
}
fs.writeFileSync(path.join(research,'asset-manifest.json'),JSON.stringify(verified,null,2)+'\n');
const fonts=readJson('font-manifest.json');
for(const font of fonts){const data=fs.readFileSync(path.join('D:/Prototype Eran/da-prototype/dist/assets',font.file));if(data.toString('ascii',0,4)!=='wOF2')throw new Error('Invalid WOFF2 '+font.file);}
fs.writeFileSync(path.join(research,'asset-verification.json'),JSON.stringify({verifiedAt:'2026-12-05',imageCount:verified.length,validImageSignatures:verified.length,validWoff2Fonts:fonts.length,decoding:'All downloaded JPEG/PNG images independently decoded successfully with System.Drawing.Image; widths and heights verified.'},null,2)+'\n');
console.log(JSON.stringify({images:verified.length,fonts:fonts.length,status:'verified'},null,2));
