'use strict';
// Serve only the packaged game. The address changes on every launch.
const http=require('node:http'),os=require('node:os'),fs=require('node:fs'),path=require('node:path');
const {spawn}=require('node:child_process');
const local=process.argv.includes('--prueba');
const tunel=process.argv.includes('--tunel');
const virtual=/virtual|vmware|vbox|wsl|hyper-v|vethernet|docker|loopback|host-only/i;
const nets=Object.entries(os.networkInterfaces()).flatMap(([name,list])=>
 (list||[]).filter(a=>a.family==='IPv4'&&!a.internal&&/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a.address))
  .map(a=>({name,address:a.address,virt:virtual.test(name)}))
);
nets.sort((a,b)=>Number(a.virt)-Number(b.virt));
const host=(local||tunel)?'127.0.0.1':nets[0]?.address;
if(!host){console.error('Conecta el PC a tu red doméstica y vuelve a intentarlo.');process.exit(1)}
const url=(tunel?'/j/':'/')+require('node:crypto').randomBytes(tunel?18:5).toString('hex');
const game=fs.readFileSync(path.join(__dirname,'Fighting-Carrizal.html'));
const server=http.createServer((req,res)=>{
 res.setHeader('Cache-Control','private, no-store');
 res.setHeader('Referrer-Policy','no-referrer');
 res.setHeader('X-Robots-Tag','noindex, nofollow');
 res.setHeader('X-Frame-Options','DENY');
 res.setHeader('X-Content-Type-Options','nosniff');
 if(req.method!=='GET'||req.url!==url){res.writeHead(404);res.end();return}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Length':game.length});
 res.end(game)
});
let child;
server.on('error',e=>{console.error(e.message);process.exitCode=1});
server.listen(0,host,async()=>{
 const base='http://'+host+':'+server.address().port;
 const link=base+url;
 if(local){
  try{
   const res=await fetch(link),other=await fetch(link+'/index.html');
   if(!game.equals(Buffer.from(await res.arrayBuffer()))||other.status!==404)throw Error('Falló la prueba');
   console.log('HTML verificado. Otras rutas bloqueadas.');
  }finally{server.close()}
  return
 }
 if(tunel){
  console.log('Creando enlace HTTPS temporal de Cloudflare...');
  child=spawn(path.join(__dirname,'cloudflared.exe'),['tunnel','--no-autoupdate','--url',base],{windowsHide:true});
  let log='',shown=false;
  const read=chunk=>{
   log=(log+chunk.toString()).slice(-4000);
   const m=log.match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com\b/i);
   if(!shown&&m){
    shown=true;
    console.log('\nFIGHTING CARRIZAL (SOLO / CUALQUIER RED)\n\nAbre este enlace en el móvil (Chrome o Safari):\n\n  '+m[0]+url+'\n\nSolo entrega el archivo del juego. Cierra esta ventana cuando cargue.\n');
   }
  };
  child.stderr.on('data',read);child.stdout.on('data',read);
  child.on('error',e=>{console.error(e.message);process.exit(1)});
  child.on('exit',()=>{if(!shown)console.error('Tunel cerrado.',log.slice(-450));process.exit(1)});
  setTimeout(()=>{if(!shown){console.error('No se pudo crear el enlace.');child.kill()}},45000).unref();
  return
 }
 console.log('\nFIGHTING CARRIZAL\n\nEn el móvil conectado a la misma Wi-Fi, abre esta dirección en el navegador:\n\n  '+link+'\n\nUsa solo una red de confianza. Cierra esta ventana para dejar de compartir.\n')
});
process.on('exit',()=>child?.kill());
process.on('SIGINT',()=>process.exit());
