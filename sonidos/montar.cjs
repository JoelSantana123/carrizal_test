const fs=require('fs'),path=require('path');
function samples(dir){
 const base=path.join(__dirname,dir);
 const result={};
 for(const file of fs.readdirSync(base)){
  if(!file.endsWith('.wav')||file==='escucha.wav')continue;
  const buf=fs.readFileSync(path.join(base,file));
  if(buf.toString('ascii',36,40)!=='data'||buf.readUInt16LE(20)!==1||buf.readUInt16LE(22)!==1||buf.readUInt32LE(24)!==44100||buf.readUInt16LE(34)!==16)throw Error(file);
  result[file.slice(0,-4)]=buf.toString('base64')
 }
 return result
}
const bank={};
for(const dir of ['pack-01','pack-02','pack-03']){
 const audio=samples(dir);
 if(dir!=='pack-01'){
  const panel=fs.readFileSync(path.join(__dirname,dir,'panel.html'),'utf8');
  fs.writeFileSync(path.join(__dirname,dir,'Escuchar.html'),panel.replace('/*AUDIOS*/{}',()=>JSON.stringify(audio)));
 }
 for(const [id,data] of Object.entries(audio)){
  if(['demo','combo','cargado'].includes(id))continue;
  if(Object.hasOwn(bank,id))throw Error('Muestra duplicada '+id);
  bank[id]=data
 }
}
fs.writeFileSync(path.join(__dirname,'muestras.js'),'const muestras='+JSON.stringify(bank)+';\n');
