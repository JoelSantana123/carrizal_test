'use strict';
// One short-lived room. Only the two random paths serve the packaged game.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {randomBytes}=require('node:crypto'),{spawn}=require('node:child_process');
const {WebSocketServer}=require('ws');
const local=process.argv.includes('--local');
let paths=[0,1].map(()=>'/duelo/'+randomBytes(18).toString('hex'));
const gamePath=path.join(__dirname,'Fighting-Carrizal.html');
const peers=[null,null];
let invite='',publicBase='',tunnel;
const server=http.createServer((req,res)=>{
 res.setHeader('Cache-Control','private, no-store');
 res.setHeader('Referrer-Policy','no-referrer');
 res.setHeader('X-Robots-Tag','noindex, nofollow');
 res.setHeader('X-Frame-Options','DENY');
 if(req.method==='POST'&&req.url==='/nueva-sala'&&req.headers.origin===localOrigin&&publicBase){
  peers.forEach((p,idx)=>{if(p){try{p.close(1000,'Nueva sala')}catch{}peers[idx]=null}});
  paths=[0,1].map(()=>'/duelo/'+randomBytes(18).toString('hex'));
  invite=publicBase+paths[1];
  console.log('\n--- NUEVA SALA ---');
  console.log('TU PARTIDA: '+localOrigin+paths[0]);
  console.log('INVITACION: '+invite);
  res.writeHead(200,{'Content-Type':'application/json; charset=utf-8'});
  res.end(JSON.stringify({url:paths[0],invite}));return
 }
 if(req.method!=='GET'||!paths.includes(req.url)){res.writeHead(404);res.end();return}
 const game=fs.readFileSync(gamePath);
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Length':game.length});
 res.end(game)
});
const wss=new WebSocketServer({noServer:true,maxPayload:128*1024,perMessageDeflate:false});
function send(p,m){if(p?.readyState===1)p.send(JSON.stringify(m))}
server.on('upgrade',(req,socket,head)=>{
 const i=paths.indexOf(req.url);
 if(i<0||![localOrigin,invite&&new URL(invite).origin].includes(req.headers.origin)||
    (!i&&req.headers.origin!==localOrigin)){socket.destroy();return}
 wss.handleUpgrade(req,socket,head,p=>{
  if(peers[i]){p.close(4001,'Plaza ocupada');return}
  peers[i]=p;p.alive=true;
  send(p,{k:'hello',i,invite:i?'':invite});
  if(peers[1-i])peers.forEach(q=>send(q,{k:'paired'}));
  p.on('error',()=>p.terminate());
  p.on('pong',()=>p.alive=true);
  p.on('message',(buf,binary)=>{
   if(binary||i&&buf.length>16384)return;
   if(i){
    let m;try{m=JSON.parse(buf)}catch{return}
    if(!['sdp','ice','pick','unpick','choose','input','ping','pong','pause','vote'].includes(m?.k))return
   }
   const other=peers[1-i];
   if(other?.readyState!==1)return;
   if(other.bufferedAmount>1024*1024){other.terminate();return}
   other.send(buf.toString())
  });
  p.on('close',()=>{peers[i]=null;send(peers[1-i],{k:'gone'})})
 })
});
setInterval(()=>peers.forEach(p=>{if(p){if(!p.alive)p.terminate();else{p.alive=false;p.ping()}}}),10000).unref();
let localOrigin;
server.listen(0,'127.0.0.1',()=>{
 localOrigin='http://127.0.0.1:'+server.address().port;
 const room=base=>{
  publicBase=base;
  invite=base+paths[1];
  console.log('TU PARTIDA: '+localOrigin+paths[0]);
  console.log('INVITACION: '+invite);
  console.log('Comparte solo la invitacion. Deja esta ventana abierta. Ctrl+C para cerrar la sala.');
  if(!local)spawn('rundll32.exe',['url.dll,FileProtocolHandler',localOrigin+paths[0]],{windowsHide:true})
 };
 if(local){room(localOrigin);return}
 console.log('Creando enlace temporal de Cloudflare...');
 const exe=path.join(__dirname,'cloudflared.exe');
 tunnel=spawn(exe,['tunnel','--no-autoupdate','--url',localOrigin],{windowsHide:true});
 let log='';
 function read(chunk){
  log=(log+chunk.toString()).slice(-4000);
  const url=log.match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com\b/i);
  if(!invite&&url)room(url[0])
 }
 tunnel.stderr.on('data',read);tunnel.stdout.on('data',read);
 tunnel.on('error',e=>{console.error(e.message);process.exit(1)});
 tunnel.on('exit',()=>{console.error('Tunel cerrado. Si no conecto, comprueba internet y vuelve a abrir el lanzador.',log.slice(-450));process.exit(1)});
 setTimeout(()=>{if(!invite){console.error('No se pudo obtener la invitacion.');tunnel.kill()}},45000).unref()
});
process.on('exit',()=>tunnel?.kill());
process.on('SIGINT',()=>process.exit());
