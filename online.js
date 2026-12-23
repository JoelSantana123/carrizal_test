'use strict';
// The host simulates both fighters. Only inputs travel back from player two.
function emptyRemote(seq=0){
 return {seq,at:0,a:{dir:players[1]?.face||-1,axis:0,zone:'near'},down:false,guard:false,jumpHeld:false,spring:false,bite:false,lift:false,glide:false,charging:0}
}
const net={side:0,paired:false,invite:'',code:'',status:'',ping:0,round:0,seq:0,remote:emptyRemote(),sounds:[],poll:0};
const online=()=>mode==='online';
const mine=()=>online()?net.side:0;
const remote=f=>online()&&f.i===1&&!net.side;
const actor=f=>party()?(cpuSlot(f.i)?'C'+(f.i+1):'TÚ'):online()?(f.i===mine()?'TÚ':'RIVAL'):f.i?'CPU':'TÚ';
function netSend(m,fast=false){
 const data=JSON.stringify(m);
 const ch=net.dc?.readyState==='open'?net.dc:net.ws;
 if(!ch||!(ch.readyState===1||ch.readyState==='open'))return;
 if(m.k==='state'&&ch.bufferedAmount>64000)return;
 ch.send(data)
}
function stopDirect(){
 if(net.poll){clearInterval(net.poll);net.poll=0}
 net.dc?.close();net.pc?.close();net.dc=net.pc=null
}
async function signal(m){
 if(!window.RTCPeerConnection)return;
 try{
  if(!net.pc){
   const pc=net.pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});
   const use=dc=>{
    net.dc=dc;
    dc.onmessage=e=>receive(e.data,false);
    dc.onerror=()=>dc.close()
   };
   pc.onicecandidate=e=>{if(e.candidate&&net.pc===pc)netSend({k:'ice',v:e.candidate})};
   pc.onconnectionstatechange=()=>{if(net.pc===pc&&['disconnected','failed'].includes(pc.connectionState))stopDirect()};
   pc.ondatachannel=e=>use(e.channel);
   if(!net.side){
    use(pc.createDataChannel('duelo'));
    await pc.setLocalDescription(await pc.createOffer());
    if(net.pc===pc)netSend({k:'sdp',v:pc.localDescription})
   }
  }
  const pc=net.pc;
  if(m?.k==='ice')await pc.addIceCandidate(m.v);
  if(m?.k==='sdp'&&m.v?.type===(net.side?'offer':'answer')){
   await pc.setRemoteDescription(m.v);
   if(net.side){
    await pc.setLocalDescription(await pc.createAnswer());
    if(net.pc===pc)netSend({k:'sdp',v:pc.localDescription})
   }
  }
 }catch{ /* The room socket stays available if ICE fails. */ }
}
function connectRoom(){
 mode='online';net.status='CONECTANDO...';change('room');
 const ws=net.ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+location.pathname);
 ws.onmessage=e=>receive(e.data,true);
 ws.onclose=e=>{
  if(net.ws!==ws)return;
  stopDirect();net.paired=false;net.ws=null;net.invite='';
  net.status=e.code===4001?'PLAZA OCUPADA':'SALA CERRADA';
  change('room')
 }
}
const hasRoomUrl=()=>/^\/duelo\/[a-f0-9]{36}$/.test(location.pathname);
const isHostOrigin=()=>['127.0.0.1','localhost'].includes(location.hostname)&&hasRoomUrl();
const isWebHosting=()=>location.protocol.startsWith('http')&&!hasRoomUrl();
const iceConfig={iceServers:[
 {urls:'stun:stun.l.google.com:19302'},
 {urls:'stun:stun1.l.google.com:19302'},
 {urls:'stun:stun.cloudflare.com:3478'}
]};

function gatherIce(pc,timeoutMs=2400){
 return new Promise(resolve=>{
  if(pc.iceGatheringState==='complete')return resolve();
  const done=()=>{pc.removeEventListener('icegatheringstatechange',onState);clearTimeout(t);resolve()};
  const onState=()=>{if(pc.iceGatheringState==='complete')done()};
  pc.addEventListener('icegatheringstatechange',onState);
  const t=setTimeout(done,timeoutMs)
 })
}

function wireWebChannel(dc){
 net.dc=dc;
 dc.onopen=()=>{
  if(net.dc!==dc)return;
  if(net.poll){clearInterval(net.poll);net.poll=0}
  net.paired=true;net.ping=0;net.status='CONECTADO P2P';netChoose()
 };
 dc.onmessage=e=>receive(e.data,false);
 dc.onclose=()=>{
  if(net.dc!==dc)return;
  stopDirect();net.paired=false;net.status='RIVAL DESCONECTADO';
  if(online())change('room')
 };
 dc.onerror=()=>{try{dc.close()}catch{}}
}

async function createWebRoom(){
 if(!window.RTCPeerConnection){net.status='NAVEGADOR SIN WEBRTC';return}
 stopDirect();net.ws?.close();net.ws=null;
 mode='online';net.side=0;net.paired=false;net.code='';net.invite='';
 net.status='CREANDO SALA WEB...';change('room');
 try{
  const pc=net.pc=new RTCPeerConnection(iceConfig);
  wireWebChannel(pc.createDataChannel('duelo'));
  await pc.setLocalDescription(await pc.createOffer());
  await gatherIce(pc);
  if(net.pc!==pc)return;
  const r=await fetch('/api/sala',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'create',offer:pc.localDescription})});
  const d=await r.json();
  if(!r.ok||!d.code)throw new Error(d.error||'Error al crear sala');
  net.code=d.code;
  net.invite=location.origin+location.pathname+'?sala='+d.code;
  net.status='SALA '+d.code+' - ESPERANDO RIVAL';
  net.poll=setInterval(async()=>{
   if(net.pc!==pc||net.paired){clearInterval(net.poll);net.poll=0;return}
   try{
    const pr=await fetch('/api/sala?code='+encodeURIComponent(d.code));
    if(!pr.ok)return;
    const pd=await pr.json();
    if(pd.answer&&!pc.currentRemoteDescription){
     clearInterval(net.poll);net.poll=0;
     net.status='CONECTANDO CON RIVAL...';
     await pc.setRemoteDescription(pd.answer)
    }
   }catch{}
  },1200)
 }catch(e){
  stopDirect();net.status='NO SE PUDO CREAR SALA';
 }
}

async function joinWebRoom(rawCode){
 const code=String(rawCode||'').trim().toUpperCase();
 if(!/^[A-Z0-9]{4}$/.test(code)){alert('Código de sala no válido (4 caracteres).');return}
 if(!window.RTCPeerConnection){net.status='NAVEGADOR SIN WEBRTC';return}
 stopDirect();net.ws?.close();net.ws=null;
 mode='online';net.side=1;net.paired=false;net.code=code;net.invite='';
 net.status='UNIENDO A SALA '+code+'...';change('room');
 try{
  const r=await fetch('/api/sala?code='+encodeURIComponent(code));
  const d=await r.json();
  if(!r.ok||!d.offer)throw new Error(d.error||'Sala no encontrada');
  const pc=net.pc=new RTCPeerConnection(iceConfig);
  pc.ondatachannel=e=>wireWebChannel(e.channel);
  await pc.setRemoteDescription(d.offer);
  await pc.setLocalDescription(await pc.createAnswer());
  await gatherIce(pc);
  if(net.pc!==pc)return;
  const jr=await fetch('/api/sala',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'join',code,answer:pc.localDescription})});
  if(!jr.ok){const jd=await jr.json().catch(()=>({}));throw new Error(jd.error||'No se pudo unir')}
  net.status='CONECTANDO P2P...'
 }catch(e){
  stopDirect();net.status=(e.message||'SALA NO DISPONIBLE').toUpperCase().slice(0,32)
 }
}

function createNewRoom(){
 if(isWebHosting()){createWebRoom();return}
 net.status='CREANDO NUEVA SALA...';
 fetch('/nueva-sala',{method:'POST'}).then(r=>r.ok?r.json():Promise.reject()).then(d=>{
  if(d?.url)location.assign(d.url);
 }).catch(()=>{net.status='NO SE PUDO CREAR SALA'})
}
function leaveRoom(){
 net.ws?.close();net.ws=null;stopDirect();net.paired=false;net.side=0;net.invite='';net.code='';
 mode='cpu';change('home')
}
function roomOptions(){
 if(!online()){
  if(hasRoomUrl())return ['Volver a la sala',...(isHostOrigin()?['Nueva sala']:[]),'Unirse','Volver'];
  return ['Crear sala','Unirse','Volver']
 }
 if(!net.ws&&!net.pc)return ['Reintentar',...(isHostOrigin()||isWebHosting()?['Nueva sala']:[]),'Salir al menú'];
 return [...(net.paired?['Volver a elegir']:[]),...(net.code&&!net.paired?['Copiar código']:[]),...(net.invite?['Copiar enlace']:[]),...(isHostOrigin()||isWebHosting()?['Nueva sala']:[]),'Salir de la sala']
}
function roomAction(n){
 const option=roomOptions()[n];
 if(option==='Volver a la sala'||option==='Reintentar'){
  if(hasRoomUrl())connectRoom();
  else if(net.code&&net.side)joinWebRoom(net.code);
  else if(isWebHosting())createWebRoom();
  return
 }
 if(option==='Volver a elegir'){change('select',choices[mine()]||0);return}
 if(option==='Nueva sala'){createNewRoom();return}
 if(option==='Crear sala'){
  if(isWebHosting()){createWebRoom();return}
  alert('En el PC abre Jugar-online.cmd en la carpeta del juego. En la versión web (Vercel) podrás crear salas directamente aquí.');return
 }
 if(option==='Unirse'){
  const raw=prompt(isWebHosting()?'Escribe el código de 4 letras (ej. K7M2) o pega el enlace de invitación':'Pega la invitación completa de tu amigo')?.trim();
  if(!raw)return;
  const webCode=raw.match(/^[A-Za-z0-9]{4}$/)?.[0]||raw.match(/[?&]sala=([A-Za-z0-9]{4})/i)?.[1];
  if(webCode&&isWebHosting()){joinWebRoom(webCode);return}
  if(/^(https:\/\/[a-z0-9-]+\.trycloudflare\.com|http:\/\/(127\.0\.0\.1|localhost):\d+)\/duelo\/[a-f0-9]{36}$/.test(raw))location.assign(raw);
  else alert('Código o invitación no válida.');
  return
 }
 if(option==='Copiar código'){
  if(!navigator.clipboard)return prompt('Código de sala',net.code);
  navigator.clipboard.writeText(net.code).then(()=>{net.status='SALA '+net.code+' - CÓDIGO COPIADO!'}).catch(()=>prompt('Código de sala',net.code));
  return
 }
 if(option==='Copiar enlace'){
  const link=net.invite;
  if(!navigator.clipboard)return prompt('Copia la invitación',link);
  navigator.clipboard.writeText(link).then(()=>{net.status=(net.code?'SALA '+net.code+' - ':'')+'ENLACE COPIADO!'}).catch(()=>prompt('Copia la invitación',link));
  return
 }
 leaveRoom()
}
function roomScreen(t){
 showcase(t);rect(ctx,0,0,640,336,'#10102a77');banner('DUELO ONLINE',26);
 if(typeof openPadConfig==='function'){
  rect(ctx,506,26,118,24,ink);rect(ctx,508,28,114,20,gold);
  label('CONFIG. MANDO',565,35,1,ink,'center',1);
  menuAction(506,26,118,24,openPadConfig)
 }
 sheet(124,72,392,246);
 label(online()?net.status:hasRoomUrl()?'SALA LISTA PARA RECONECTAR':'PARTIDA PRIVADA 1 VS 1',320,88,2,gold);
 if(online()&&net.code&&!net.paired){
  plaque(320,113,180,28,ink,blue);
  label('CÓDIGO: '+net.code,320,120,2,paper,'center',1);
  label('Pasa este código o copia el enlace a tu amigo.',320,147,1,paper);
  buttons(164,228,33);
 }else{
  label(!online()?(hasRoomUrl()?'Puedes volver a tu sala o abrir una nueva sin cerrar la consola.':isWebHosting()?'Crea una sala web con código o únete a la de tu amigo.':'Abre Jugar-online.cmd en el PC para invitar.'):net.invite?'Comparte el enlace o el código y mantén esta pestaña abierta.':'Solo dos jugadores por sala.',320,124,1,paper);
  buttons(152,228,35);
 }
 footer('ENTER  ACEPTAR      ESC  VOLVER')
}
function netChoose(){
 net.picked=[false,false];net.votes=[false,false];picking=0;choices=[0,1];choiceSkins=[0,0];
 change('select')
}
function picked(i,id,skin=0){
 if(net.picked[i]||!Number.isInteger(id)||!roster[id]||!['select','waiting','room'].includes(page))return;
 choices[i]=id;choiceSkins[i]=clampSkin(id,skin);net.picked[i]=true;
 if(net.picked.every(Boolean))change('stage',stage);
 else if(!i){net.status='ESPERANDO AL RIVAL';change('waiting')}
}
function netRound(){
 net.round++;net.lastState=0;net.sounds=[];net.remote=emptyRemote();net.votes=[false,false];
 netSend({k:'round',round:net.round,choices,skins:choiceSkins,stage});change('vs')
}
function vote(i,v){
 if(page!=='ko'||![0,1].includes(v))return;
 net.votes[i]=true;
 if(v===1){netSend({k:'choose'});netChoose()}
 else if(net.votes.every(Boolean))netRound()
}
function pauseOnline(on){
 if(on&&page!=='fight')return;
 if(!on&&!['pause','controls','padconfig'].includes(page))return;
 net.remote=emptyRemote(net.remote.seq||0);change(on?'pause':'fight')
}
function onlineAction(n){
 if(page==='select'){
  const id=n===roster.length?Math.floor(Math.random()*roster.length):n;
  const skin=n===roster.length?Math.floor(Math.random()*skinCount(id)):(previewSkins[id]||0);
  if(net.side){choices[1]=id;choiceSkins[1]=skin;netSend({k:'pick',id,skin});net.status='ESPERANDO ESCENARIO';change('waiting')}
  else picked(0,id,skin)
 }else if(page==='stage'&&!net.side){stage=n;netRound()}
 else if(page==='ko'){
  if(n===2)return leaveRoom();
  if(net.side){net.votes[1]=true;netSend({k:'vote',n})}else vote(0,n)
 }else if(page==='pause'||page==='fight'){
  if(n===1){if(!net.side){netSend({k:'choose'});netChoose()}else netSend({k:'choose'});return}
  if(n===2){prev='pause';change('controls');return}
  if(n===3)return leaveRoom();
  const on=page==='fight';
  netSend({k:'pause',on});pauseOnline(on)
 }else if(page==='controls'){
  change(prev,2)
 }else if(page==='padconfig'){
  padConfigAccept(n)
 }else if(page==='waiting'){
  backOnline()
 }
}
function backOnline(){
 sound('back');
 if(page==='fight'||page==='pause'){onlineAction(0);return}
 if(page==='controls'){change(prev,2);return}
 if(page==='stage'){
  if(!net.side){netSend({k:'choose'});netChoose()}
  return
 }
 if(page==='waiting'){
  if(!net.side){net.picked[0]=false;change('select',choices[0]||0)}
  else{netSend({k:'unpick'});change('select',choices[1]||0)}
  return
 }
 if(page==='ko'){onlineAction(1);return}
 if(page==='select'){
  net.status=net.paired?'SALA CONECTADA':'ESPERANDO AL RIVAL';
  change('room');return
 }
 if(page==='room'){
  if(net.paired&&(net.ws||net.dc)){change('select',choices[mine()]||0);return}
  leaveRoom();return
 }
}
function sendControls(action){
 if(!online()||!net.side||page!=='fight')return;
 const f=players[1];if(!f)return;
 const a=aim(f),gp=typeof padInput==='function'?padInput(mine()):null,useGp=!!(gp&&gp.active);
 netSend({k:'input',round:net.round,seq:++net.seq,axis:useGp?gp.axis:a.axis,down:useGp?gp.down:keys.has('KeyS'),
  guard:useGp?gp.guard:keys.has('KeyR'),jumpHeld:useGp?gp.jumpHeld:keys.has('Space'),
  spring:useGp?gp.spring:springHeld(),bite:useGp?gp.bite:biteHeld(),lift:useGp?gp.lift:flightHeld(),glide:useGp?gp.glide:glideHeld(),charging:useGp?gp.charging:chargeLevel(),
  dir:action?.dir||(useGp?gp.dir:a.dir),zone:action?.zone||(useGp?gp.zone:a.zone),action},true)
}
const unit=x=>x===1||x===-1?x:0;
function readControls(m){
 if(page!=='fight'||m.round!==net.round||!Number.isSafeInteger(m.seq)||m.seq<=(net.remote.seq||0))return;
 const f=players[1],a={dir:unit(m.dir)||f.face,axis:unit(m.axis),zone:['up','side','near','down'].includes(m.zone)?m.zone:'near'};
 net.remote={seq:m.seq,at:performance.now(),a,guard:!!m.guard,down:!!m.down,jumpHeld:!!m.jumpHeld,spring:!!m.spring,bite:!!m.bite,lift:!!m.lift,glide:!!m.glide,charging:Number.isFinite(m.charging)?Math.min(1,Math.max(0,m.charging)):0};
 const q=m.action;
 if(!q)return;
 if(q.n==='rx'&&f.p.id===3&&Number.isFinite(q.x)&&Number.isFinite(q.y)&&Math.abs(q.x)<3000&&Math.abs(q.y)<3000){
  carmenFirePharma(f,q.x,q.y);return
 }
 if(![2,4,5,7,8,9,10,11,12,13,14,15,16,17,18,19].includes(q.n)||f.queue.length>=3)return;
 if(f.ground&&(q.n===16||q.n===17))return;
 const qa={dir:unit(q.dir)||a.dir,axis:a.axis,zone:['up','side','near','down'].includes(q.zone)?q.zone:a.zone};
 f.queue.push({n:q.n,a:qa,charge:q.n===5&&Number.isFinite(q.charge)?Math.max(0,Math.min(1,q.charge)):0,until:elapsed+.11})
}
function snapshot(){
 const fighters=players.map(({p,queue,ground,_netX,_netY,recentMoves,...f})=>({...f,id:p.id,gIdx:ground?decks.indexOf(ground):-1}));
 const projectiles=shots.map(({owner,launchedBy,ground,...s})=>({...s,owner:owner.i,by:launchedBy?.i}));
 netSend({k:'state',seq:++net.seq,round:net.round,fighters,projectiles,wardrobes,plates,sparks:sparks.slice(-40),elapsed,cdown:typeof countdown==='number'?countdown:0,burst,shake,finish,blows:blows.slice(-20),
  sounds:net.sounds.splice(0,16),winner:winner?.i},true)
}
function applyState(m){
 if(m.round!==net.round||m.seq<=net.lastState||!['vs','fight','ko','pause'].includes(page))return;
 net.lastState=m.seq;
 if(page==='vs')startFight();
 m.fighters.forEach((s,i)=>{
  const f=players[i];if(!f)return;
  if(i===1&&(f.lives!==s.lives||s.stun))held=null;
  const prevX=f.x,prevY=f.y,sameLife=f.lives===s.lives&&Number.isFinite(prevX)&&Number.isFinite(prevY);
  for(const k of ['climb','move','ledge','flight','exit','ground','hitBy'])if(!(k in s))f[k]=null;
  for(const k of ['carrying','pausedHit','sky','gliding','plushReady','cameraMode'])if(!(k in s))f[k]=false;
  for(const k of ['load','stop','recoil','lag','land','brake','jumpFX','stride','smokeAt','plushFill','shieldStun'])if(!(k in s))f[k]=0;
  Object.assign(f,s,{p:roster[s.id],ground:s.gIdx>=0?(decks[s.gIdx]||null):null});
  if(!Number.isFinite(f.x))f.x=Number.isFinite(prevX)?prevX:320;
  if(!Number.isFinite(f.y))f.y=Number.isFinite(prevY)?prevY:300;
  f._netX=f.x;f._netY=f.y;
  // Smooth client interpolation unless teleporting / respawning!
  if(sameLife&&Math.hypot(f.x-prevX,f.y-prevY)<150){
   f.x=prevX+(f.x-prevX)*.38;f.y=prevY+(f.y-prevY)*.38
  }
 });
 shots=m.projectiles.map(s=>({...s,owner:players[s.owner],launchedBy:players[s.by]}));
 wardrobes=m.wardrobes;plates=m.plates;sparks=m.sparks;elapsed=m.elapsed;if(typeof m.cdown==='number')countdown=m.cdown;burst=m.burst;shake=m.shake;finish=m.finish;blows=m.blows||[];
 m.sounds.forEach(sound);
 if(m.winner!=null&&page!=='ko'){winner=players[m.winner];change('ko')}
}
function interpolateClient(dt){
 if(!online()||!net.side||page!=='fight')return;
 const k=1-Math.exp(-dt*28);
 for(const f of players){
  if(Number.isFinite(f._netX)){
   f.x+=(f._netX-f.x)*k;f.y+=(f._netY-f.y)*k
  }
 }
 for(const s of shots){
  if(Number.isFinite(s.vx))s.x+=s.vx*dt*.55;
  if(Number.isFinite(s.vy))s.y+=s.vy*dt*.55;
 }
}
function receive(data,server){
 if(!online()||typeof data!=='string')return;
 let m;try{m=JSON.parse(data)}catch{return}
 if(!m||typeof m.k!=='string')return;
 if(server&&m.k==='hello'){
  net.side=m.i;net.invite=m.invite;net.status='ESPERANDO AL RIVAL';change('room');return
 }
 if(server&&m.k==='gone'){
  stopDirect();net.paired=false;net.status='RIVAL DESCONECTADO';change('room');return
 }
 if(server&&m.k==='paired'){
  net.paired=true;net.ping=0;netChoose();if(!net.side)signal();return
 }
 if(!net.paired)return;
 if(server&&['sdp','ice'].includes(m.k)){signal(m);return}
 if(m.k==='ping'){netSend({k:'pong',t:m.t},true);return}
 if(m.k==='pong'){net.ping=Math.round(performance.now()-m.t);return}
 if(m.k==='pause'){pauseOnline(!!m.on);return}
 if(!net.side){
  if(m.k==='pick')picked(1,m.id,m.skin);
  if(m.k==='unpick'&&['select','waiting','stage','room'].includes(page)){
   net.picked[1]=false;
   if(page==='stage'){net.status='ESPERANDO AL RIVAL';change('waiting')}
  }
  if(m.k==='choose'&&['fight','pause','ko','stage','waiting'].includes(page)){
   netSend({k:'choose'});netChoose()
  }
  if(m.k==='input')readControls(m);
  if(m.k==='vote')vote(1,m.n);
 }else{
  if(m.k==='choose')netChoose();
  if(m.k==='round'){
   net.round=m.round;choices=m.choices;choiceSkins=Array.isArray(m.skins)?m.skins.map((s,i)=>clampSkin(choices[i]||0,s)):[0,0];stage=m.stage;net.lastState=0;net.votes=[false,false];change('vs')
  }
  if(m.k==='state')applyState(m)
 }
}
function networkFrame(ms){
 if(!online()||!net.paired)return;
 if(ms>(net.nextPing||0)){net.nextPing=ms+1200;netSend({k:'ping',t:performance.now()},true)}
 if(!net.side&&net.remote.at&&ms-net.remote.at>400)net.remote=emptyRemote(net.remote.seq||0);
 if(page==='fight'||page==='ko'){
  if(ms>(net.nextSend||0)){
   net.nextSend=ms+(page==='ko'?220:24);
   if(net.side){autoRelease();sendControls()}else snapshot()
  }
  if(page==='fight'){
   plaque(320,41,95,17,ink);
   label((net.dc?.readyState==='open'?'P2P':'SALA')+' '+net.ping+' MS',320,46,1,paper,'center',1)
  }
  if(page==='ko'&&net.votes[mine()])label('ESPERANDO AL RIVAL',320,259,1,gold)
 }
}
if(/^\/duelo\/[a-f0-9]{36}$/.test(location.pathname))connectRoom();
else{
 const qSala=new URLSearchParams(location.search).get('sala');
 if(qSala&&/^[A-Za-z0-9]{4}$/.test(qSala))joinWebRoom(qSala)
}
requestAnimationFrame(frame);
