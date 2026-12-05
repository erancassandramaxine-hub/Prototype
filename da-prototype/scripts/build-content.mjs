import fs from 'node:fs';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..');
const data=JSON.parse(fs.readFileSync(path.join(root,'data/content.json'),'utf8').replace(/^\uFEFF/,''));
fs.writeFileSync(path.join(root,'dist/content.js'),'window.DA_DATA = '+JSON.stringify(data,null,2)+';\n');
console.log(JSON.stringify({services:data.services?.length,offices:data.offices?.length,publications:data.publications?.length,downloads:data.downloads?.length,news:data.news?.length,laws:data.laws?.length,transparency:data.transparency?.length}));
