import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url));
const docs=path.join(root,'docs');
const data=JSON.parse(fs.readFileSync(path.join(root,'series.json'),'utf8'));
const sort=new Intl.Collator('en',{numeric:true,sensitivity:'base'}).compare;
const image=/\.(webp|png|jpe?g|avif)$/i;
const url=(...parts)=>parts.map(encodeURIComponent).join('/');
let count=0,totalBytes=0;
const catalogue=data.map(s=>{
  const dir=path.join(docs,'manga',s.id);
  fs.mkdirSync(dir,{recursive:true});
  const entries=fs.readdirSync(dir,{withFileTypes:true});
  const cover=entries.find(x=>x.isFile()&&/^cover\.(webp|png|jpe?g|avif)$/i.test(x.name));
  const chapters=entries.filter(x=>x.isDirectory()&&!x.name.startsWith('.')).map(x=>x.name).sort(sort).map(folder=>{
    const loc=path.join(dir,folder);
    const files=fs.readdirSync(loc,{withFileTypes:true}).filter(x=>x.isFile()&&image.test(x.name)&&!x.name.startsWith('.')).map(x=>x.name).sort(sort);
    files.forEach(f=>{count++;totalBytes+=fs.statSync(path.join(loc,f)).size});
    const title=/^\d+$/.test(folder)?s.chapterLabel+' '+Number(folder):folder;
    return {id:folder,title,pages:files.map(f=>url('manga',s.id,folder,f))};
  }).filter(c=>c.pages.length);
  return {...s,cover:cover?url('manga',s.id,cover.name):null,chapters};
});
fs.writeFileSync(path.join(docs,'catalog.js'),'window.MANGA_CATALOG = '+JSON.stringify(catalogue,null,2)+';\n','utf8');
console.log('Catalogue actualise : '+count+' planches ('+(totalBytes/1024/1024).toFixed(1)+' Mo).');
for(const s of catalogue) console.log(s.title+': '+s.chapters.length+' chapitre(s)');
