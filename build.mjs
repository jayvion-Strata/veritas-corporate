// Run: node build.mjs   Fills src/ with config.json and writes dist/
import fs from 'node:fs';
const c=JSON.parse(fs.readFileSync('config.json','utf8'));
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
fs.rmSync('dist',{recursive:true,force:true});fs.mkdirSync('dist');
for(const f of fs.readdirSync('src')){
  let s=fs.readFileSync('src/'+f,'utf8');
  if(f.endsWith('.html')) s=s.replace(/\{\{([A-Z_]+)\}\}/g,(m,k)=>{if(!(k in c))throw new Error('Missing in config.json: '+k+' ('+f+')');return esc(c[k])});
  fs.writeFileSync('dist/'+f,s);
}
if(!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(c.ENQUIRY_URL)) console.log('NOTE: ENQUIRY_URL is not set, so the form opens the visitor\'s email app instead.');
console.log('Built',fs.readdirSync('dist').join(', '));
