// Run: node build.mjs   Fills src/ with config.json and writes dist/
// Scripts and styles get a name that changes with their content, so a browser or cache never mixes old and new files.
import fs from 'node:fs';
import {createHash} from 'node:crypto';
const c=JSON.parse(fs.readFileSync('config.json','utf8'));
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const read=f=>fs.readFileSync('src/'+f,'utf8');
fs.rmSync('dist',{recursive:true,force:true});fs.mkdirSync('dist');
const names={};
const link=s=>Object.entries(names).reduce((t,[a,b])=>t.replaceAll(a,b),s);
const assets=['engine.js','app.js','style.css']; // engine.js first, because app.js loads it
for(const f of assets){
  const s=link(read(f)),h=createHash('sha256').update(s).digest('hex').slice(0,10);
  names[f]=f.replace('.','.'+h+'.');fs.writeFileSync('dist/'+names[f],s);
}
for(const f of fs.readdirSync('src').filter(f=>f.endsWith('.webp'))){ // pictures are copied as they are
  const b=fs.readFileSync('src/'+f),h=createHash('sha256').update(b).digest('hex').slice(0,10);
  names[f]=f.replace('.','.'+h+'.');fs.writeFileSync('dist/'+names[f],b);
}
for(const f of fs.readdirSync('src').filter(f=>!(f in names))){
  let s=read(f);
  if(f.endsWith('.html')) s=link(s.replace(/\{\{([A-Z_]+)\}\}/g,(m,k)=>{if(!(k in c))throw new Error('Missing in config.json: '+k+' ('+f+')');return esc(c[k])}));
  fs.writeFileSync('dist/'+f,s);
}
if(!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(c.ENQUIRY_URL)) console.log('NOTE: ENQUIRY_URL is not set, so the form opens the visitor\'s email app instead.');
console.log('Built',fs.readdirSync('dist').join(', '));
