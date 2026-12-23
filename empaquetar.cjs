'use strict';
const fs=require('fs');
const {execFileSync}=require('child_process');

require('./sonidos/montar.cjs');
let page=fs.readFileSync('index.html','utf8');
page=page.replace(/<script src="([^"]+)"><\/script>/g,(_,src)=>'<script>\n'+fs.readFileSync(src,'utf8')+'</script>');

const refs=[...new Set(page.match(/personajes\/[a-z]+\.png/g)||[])];
let encoded=null;

try{
 const py=`
import sys, json, io, base64
from PIL import Image
files = json.loads(sys.argv[1])
out = {}
raw_total = 0
opt_total = 0
for path in files:
 with open(path, 'rb') as f:
  raw = f.read()
 raw_total += len(raw)
 im = Image.open(io.BytesIO(raw))
 buf = io.BytesIO()
 im.save(buf, format='WEBP', quality=86, method=4, alpha_quality=92)
 data = buf.getvalue()
 if len(data) < len(raw):
  out[path] = 'data:image/webp;base64,' + base64.b64encode(data).decode('ascii')
  opt_total += len(data)
 else:
  out[path] = 'data:image/png;base64,' + base64.b64encode(raw).decode('ascii')
  opt_total += len(raw)
print(json.dumps({'map': out, 'raw': raw_total, 'opt': opt_total}))
`;
 const res=JSON.parse(execFileSync('python',['-c',py,JSON.stringify(refs)],{maxBuffer:128*1024*1024,encoding:'utf8'}));
 encoded=res.map;
 console.log(`WebP: ${refs.length} hojas (${(res.raw/1048576).toFixed(1)} MB -> ${(res.opt/1048576).toFixed(1)} MB)`);
}catch(err){
 console.warn('Aviso: fallo conversión WebP, usando PNG original:',err.message);
 encoded=Object.fromEntries(refs.map(file=>[file,'data:image/png;base64,'+fs.readFileSync(file).toString('base64')]));
}

page=page.replace(/personajes\/[a-z]+\.png/g,file=>encoded[file]||file);
fs.writeFileSync('Fighting-Carrizal.html',page);
require('./sonidos/pack-01/montar.cjs');
console.log(`Fighting-Carrizal.html: ${(fs.statSync('Fighting-Carrizal.html').size/1048576).toFixed(2)} MB`);
