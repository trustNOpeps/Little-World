import fs from 'node:fs';import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const get=p=>fs.readFileSync('src/'+p,'utf8');
const code=['engine.js','scene.js','ui.js'].map(get).join('\n');
const html=get('shell.html').replace('/*STYLE*/',()=>get('style.css')).replace('/*JS*/',()=>code);
fs.writeFileSync('index.html',html);
