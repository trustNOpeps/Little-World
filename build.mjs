// Create a portable copy using the same modules in dependency order.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const read=path=>readFileSync(path,'utf8');
const modules=['locale','architecture','core','budget','reports','work','app'];
const script=modules.map(name=>read(name+'.mjs')
 .replace(/^import .*$/gm,'').replace(/^export /gm,'')).join('\n')
 .replace("new URL('./work-worker.mjs',import.meta.url)",()=>
  `URL.createObjectURL(new Blob([${JSON.stringify(read('work-worker.mjs'))}],{type:'text/javascript'}))`);
const html=read('index.html')
 .replace(/<link rel="stylesheet".*>/,()=>'<style>'+read('styles.css')+'</style>')
 .replace(/<script type="module".*<\/script>/,()=>'<script type="module">'+script+'</script>');
mkdirSync('dist',{recursive:true});
writeFileSync('dist/Little-World-Studio.html',html);
