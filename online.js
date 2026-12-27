'use strict';
// Star-topology host-authoritative P2P supporting 2, 3, and 4 players + CPU backfill!
// Slot 0 = Host (simulates all fighters). Slots 1..3 = WebRTC Guests (or CPU if empty).
function emptyRemote(slot=1,seq=0){
 return {seq,at:0,a:{dir:(typeof players!=='undefined'&&players[slot]?.face)||-1,axis:0,zone:'near'},down:false,guard:false,jumpHeld:false,spring:false,bite:false,lift:false,glide:false,charging:0}
}
const QUICK_CHATS=['¡Listo!','¡Revancha!','Espera 1m','¡Jajaja!','¡Buena!','Cambia modo'];
const net={
 side:0,paired:false,invite:'',code:'',hostToken:'',guestToken:'',storage:'',
 status:'',ping:0,round:0,seq:0,lastState:0,
 peers:{},pc:null,dc:null,ws:null,
 humans:[true,false,false,false],
 picked:[false,false],votes:[false,false],
 remotes:[null,emptyRemote(1),emptyRemote(2),emptyRemote(3)],
 sounds:[],poll:0,answering:new Set(),nextPing:0,nextSend:0,
 chat:[null,null,null,null],
 koth:{on:false,active:[0,1],queue:[],streak:0,king:-1,scoredRound:0},
 leaving:false,reconnecting:false,reconnectTries:0,reconnectTimer:0,graceTimer:0
};
const online=()=>mode==='online';
const myRoomSlot=()=>online()?net.side:0;
const kothActive=()=>online()&&!!net.koth.on;
const roomSlotOf=fi=>kothActive()?(net.koth.active[fi]??-1):fi;
const mine=()=>online()?(net.koth.on?net.koth.active.indexOf(net.side):net.side):0;
const isKothSpectator=()=>kothActive()&&mine()<0;
const remote=f=>{
 if(!online()||net.side)return false;
 const s=roomSlotOf(f.i);
 return s>0&&!!net.humans[s]
};
const remoteOf=f=>{const s=roomSlotOf(f?.i??1);return net.remotes[s]||emptyRemote(s)};
const actor=f=>{
 if(party())return cpuSlot(f.i)?'C'+(f.i+1):(rules.humans>1?'J'+(f.i+1):'TÚ');
 if(online()){
  const s=roomSlotOf(f.i);
  if(s<0||!net.humans[s])return 'C'+(f.i+1);
  return s===myRoomSlot()?'TÚ':'J'+(s+1)
 }
 return f.i?'CPU':'TÚ'
};

function sendQuickChat(idx){
 if(!online()||!net.paired)return;
 const text=QUICK_CHATS[idx];if(!text)return;
 const from=myRoomSlot();
 net.chat[from]={text,at:now};
 sound('open');
 netSend({k:'chat',idx,from})
}
function drawChatBubble(roomSlot,cx,y){
 const entry=net.chat[roomSlot];
 if(!entry||now-entry.at>4.5)return;
 const fade=now-entry.at>3.8?Math.max(0,(4.5-(now-entry.at))/.7):1;
 const w=Math.max(66,entry.text.length*6.4+16);
 ctx.save();ctx.globalAlpha=fade;
 rect(ctx,cx-w/2,y,w,17,gold);rect(ctx,cx-w/2+1,y+1,w-2,15,'#141c3c');
 label(entry.text,cx,y+5,1,paper,'center',1);
 ctx.restore()
}
function drawQuickChatBar(y){
 if(!online()||!net.paired)return;
 const n=QUICK_CHATS.length,bw=90,gap=4,x0=320-(n*bw+(n-1)*gap)/2;
 QUICK_CHATS.forEach((txt,i)=>{
  const bx=x0+i*(bw+gap);
  rect(ctx,bx,y,bw,18,ink);rect(ctx,bx+1,y+1,bw-2,16,'#223057');
  label((i+1)+':'+txt,bx+bw/2,y+5,1,'#d4e6ff','center');
  menuAction(bx,y,bw,18,()=>sendQuickChat(i))
 })
}

function syncKothRoster(){
 const conn=[0,1,2,3].filter(s=>net.humans[s]);
 const act=net.koth.active.filter(s=>s>=0&&conn.includes(s));
 const q=net.koth.queue.filter(s=>conn.includes(s)&&!act.includes(s));
 for(const s of conn)if(!act.includes(s)&&!q.includes(s))q.push(s);
 while(act.length<2&&q.length)act.push(q.shift());
 while(act.length<2)act.push(-1);
 net.koth.active=act.slice(0,2);
 net.koth.queue=q;
 if(net.koth.king>=0&&!conn.includes(net.koth.king)){net.koth.king=-1;net.koth.streak=0}
}
function kothRecordWinner(winFightIdx){
 if(!kothActive()||net.side||net.koth.scoredRound===net.round)return;
 net.koth.scoredRound=net.round;
 const winSlot=net.koth.active[winFightIdx]??-1;
 const loseSlot=net.koth.active[1-winFightIdx]??-1;
 if(winSlot>=0){
  if(winSlot===net.koth.king)net.koth.streak++;
  else{net.koth.king=winSlot;net.koth.streak=1}
 }
 net.koth.lastWinner=winSlot;
 if(net.koth.queue.length>0){
  const nextChallenger=net.koth.queue.shift();
  if(loseSlot>=0&&net.humans[loseSlot])net.koth.queue.push(loseSlot);
  net.koth.active=[winSlot>=0?winSlot:0,nextChallenger];
 }
 syncKothRoster();
 net.votes=Array.from({length:2},(_,i)=>{const s=roomSlotOf(i);return s<0||!net.humans[s]});
 netSend({k:'koth',koth:{...net.koth,active:[...net.koth.active],queue:[...net.koth.queue]}})
}
function kothSpecLabel(){
 if(!kothActive())return '';
 const a0=net.koth.active[0],a1=net.koth.active[1];
 const p0=a0>=0?'J'+(a0+1):'CPU1',p1=a1>=0?'J'+(a1+1):'CPU2';
 const kingTxt=net.koth.king>=0?' / REY: J'+(net.koth.king+1)+' ('+net.koth.streak+')':'';
 const qPos=net.koth.queue.indexOf(myRoomSlot());
 return (qPos>=0?'ESPECTADOR (COLA #'+(qPos+1)+') — ':'REY DE LA PISTA — ')+p0+' VS '+p1+kingTxt
}

function onlineHumanCount(){
 return net.humans.filter(Boolean).length
}
function onlineSlotCount(){
 return kothActive()?2:groups().length
}
function refreshOnlinePaired(){
 if(!net.side){
  const activePeers=Object.values(net.peers).some(p=>p?.dc?.readyState==='open');
  net.paired=activePeers||net.ws?.readyState===1;
 }
}
function netSend(m,fast=false,toSlot=null){
 const data=JSON.stringify(m);
 if(net.side){
  const ch=net.dc?.readyState==='open'?net.dc:net.ws;
  if(!ch||!(ch.readyState===1||ch.readyState==='open'))return;
  if(m.k==='state'&&ch.bufferedAmount>64000)return;
  try{ch.send(data)}catch{}
  return
 }
 // Host sends to one specific peer or broadcasts to all connected guests!
 if(toSlot!=null){
  const p=net.peers[toSlot];
  const ch=p?.dc?.readyState==='open'?p.dc:null;
  if(ch&&!(m.k==='state'&&ch.bufferedAmount>64000)){try{ch.send(data)}catch{}}
  return
 }
 let sentAny=false;
 for(const s of [1,2,3]){
  const ch=net.peers[s]?.dc;
  if(ch?.readyState==='open'){
   if(m.k==='state'&&ch.bufferedAmount>64000)continue;
   try{ch.send(data);sentAny=true}catch{}
  }
 }
 if(!sentAny&&net.ws?.readyState===1){
  if(!(m.k==='state'&&net.ws.bufferedAmount>64000)){try{net.ws.send(data)}catch{}}
 }
}

function stopDirect(){
 if(net.poll){clearInterval(net.poll);net.poll=0}
 net.answering.clear();
 for(const s of [1,2,3]){
  const p=net.peers[s];
  if(p){try{p.dc?.close()}catch{}try{p.pc?.close()}catch{}}
  delete net.peers[s]
 }
 try{net.dc?.close()}catch{}
 try{net.pc?.close()}catch{}
 net.dc=net.pc=null;
 net.humans=[true,false,false,false]
}

// Legacy local WebSocket + 1v1 P2P upgrade (Jugar-online.cmd)
async function signal(m){
 if(!window.RTCPeerConnection)return;
 try{
  if(!net.pc){
   const pc=net.pc=new RTCPeerConnection(iceConfig);
   const use=dc=>{
    net.dc=dc;
    dc.onmessage=e=>receive(e.data,false,1);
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
 }catch{}
}
function connectRoom(){
 mode='online';net.status='CONECTANDO...';change('room');
 const ws=net.ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+location.pathname);
 ws.onmessage=e=>receive(e.data,true,1);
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
const defaultIceServers=[
 {urls:'stun:stun.l.google.com:19302'},
 {urls:'stun:stun1.l.google.com:19302'},
 {urls:'stun:stun.cloudflare.com:3478'},
 {urls:'stun:stun.relay.metered.ca:80'},
 {
  urls:[
   'turn:openrelay.metered.ca:80',
   'turn:openrelay.metered.ca:443',
   'turn:openrelay.metered.ca:443?transport=tcp'
  ],
  username:'openrelayproject',
  credential:'openrelayproject'
 }
];
const iceConfig={iceServers:defaultIceServers,iceCandidatePoolSize:2};

async function refreshIceServers(){
 try{
  const r=await fetch('/api/sala?ice=1');
  if(!r.ok)return;
  const d=await r.json();
  if(Array.isArray(d.iceServers)&&d.iceServers.length)iceConfig.iceServers=d.iceServers
 }catch{}
}

// Smart ICE gathering: finish immediately on 'complete' or once relay arrives;
// if srflx arrives, give TURN relay up to 1.6s more so symmetric NAT / CGNAT peers always get relay candidates!
function gatherIce(pc,timeoutMs=4800){
 return new Promise(resolve=>{
  if(pc.iceGatheringState==='complete')return resolve();
  let gotSrflx=false,graceTimer=0,settled=false;
  const done=()=>{
   if(settled)return;settled=true;
   pc.removeEventListener('icegatheringstatechange',onState);
   pc.removeEventListener('icecandidate',onCand);
   clearTimeout(t);clearTimeout(graceTimer);resolve()
  };
  const onState=()=>{if(pc.iceGatheringState==='complete')done()};
  const onCand=e=>{
   const c=e.candidate?.candidate||'';
   if(!c)return;
   if(c.includes(' typ relay')){clearTimeout(graceTimer);graceTimer=setTimeout(done,250)}
   else if(c.includes(' typ srflx')&&!gotSrflx){gotSrflx=true;graceTimer=setTimeout(done,1600)}
  };
  pc.addEventListener('icegatheringstatechange',onState);
  pc.addEventListener('icecandidate',onCand);
  const t=setTimeout(done,timeoutMs)
 })
}

function freeServerSlot(slot,token){
 if(!net.code||!net.hostToken)return;
 fetch('/api/sala',{method:'POST',headers:{'Content-Type':'application/json'},
  body:JSON.stringify({action:'free',code:net.code,slot,token,hostToken:net.hostToken})}).catch(()=>{})
}

function syncFormatToHumans(){
 if(net.koth.on){
  rules.format=0;
  syncKothRoster();
 }else{
  const need=onlineHumanCount();
  if(groups().length<need){
   rules.format=need>=4?2:1; // auto-bump to 1v1v1 (3P) or FFA 4 (4P)
  }
 }
 const count=onlineSlotCount();
 const ids=visibleIds();
 while(choices.length<count)choices.push(ids[choices.length%ids.length]);
 if(choices.length>count)choices=choices.slice(0,count);
 while(choiceSkins.length<count)choiceSkins.push(0);
 if(choiceSkins.length>count)choiceSkins=choiceSkins.slice(0,count);
 while(net.picked.length<count)net.picked.push(false);
 if(net.picked.length>count)net.picked=net.picked.slice(0,count);
 for(let i=0;i<count;i++){
  const s=roomSlotOf(i);
  if(s<0||!net.humans[s])net.picked[i]=true;
 }
}

function broadcastLobby(extra={}){
 if(!online()||net.side)return;
 syncFormatToHumans();
 netSend({
  k:'lobby',
  page:extra.page||page,
  format:rules.format,
  lives:rules.lives,
  cpuLevel:rules.cpuLevel,
  stage,
  humans:[...net.humans],
  choices:[...choices],
  skins:[...choiceSkins],
  picked:[...net.picked],
  koth:{...net.koth,active:[...net.koth.active],queue:[...net.koth.queue]},
  ...extra
 })
}

function onHostPeerOpen(slot,dc,token){
 if(!dc||net.peers[slot]?.dc!==dc)return;
 if(net.graceTimer){clearTimeout(net.graceTimer);net.graceTimer=0}
 if(net.peers[slot].opened){
  // Re-sync lobby if guest asks again via hello_guest
  netSend({k:'welcome',slot},false,slot);
  broadcastLobby();
  return
 }
 net.peers[slot].opened=true;
 net.humans[slot]=true;
 net.remotes[slot]=emptyRemote(slot);
 refreshOnlinePaired();
 syncFormatToHumans();
 const count=onlineHumanCount();
 net.status='SALA '+net.code+' ('+count+'/4 CONECTADOS)';
 // Send immediate welcome + full room state to the new guest (and update everyone else!)
 netSend({k:'welcome',slot},false,slot);
 if(page==='select'){
  const fi=kothActive()?net.koth.active.indexOf(slot):slot;
  if(fi>=0&&fi<net.picked.length)net.picked[fi]=false;
  broadcastLobby({page:'select'})
 }else if(page==='room'||page==='waiting'){
  broadcastLobby({page:'room'})
 }else if(page==='fight'||page==='pause'){
  // Reconnecting / joining mid-match: drop straight back into the live match (as fighter or KotH spectator!)
  const fi=kothActive()?net.koth.active.indexOf(slot):slot;
  if(fi>=0&&players[fi])notice(players[fi],'J'+(slot+1)+' CONECTADO!',1.6);
  netSend({
   k:'round',round:net.round,rejoin:true,
   format:rules.format,lives:rules.lives,cpuLevel:rules.cpuLevel,
   humans:[...net.humans],choices:[...choices],skins:[...choiceSkins],stage,
   koth:{...net.koth,active:[...net.koth.active],queue:[...net.koth.queue]}
  },false,slot)
 }else{
  broadcastLobby({page:'room'})
 }
 sound('ok')
}

function onHostPeerClose(slot,dc,token){
 if(net.peers[slot]?.dc!==dc)return;
 try{net.peers[slot]?.pc?.close()}catch{}
 delete net.peers[slot];
 net.humans[slot]=false;
 net.remotes[slot]=emptyRemote(slot);
 freeServerSlot(slot,token);
 refreshOnlinePaired();
 if(net.koth.on)syncKothRoster();
 if(page==='fight'||page==='pause'){
  const fi=kothActive()?net.koth.active.indexOf(slot):slot;
  if(fi>=0&&players[fi])notice(players[fi],'J'+(slot+1)+' RECONECTANDO...',2.4);
  if(!net.paired){
   // 14s grace window for Wi-Fi / 4G micro-drop auto-reconnect before returning to room!
   if(net.graceTimer)clearTimeout(net.graceTimer);
   net.graceTimer=setTimeout(()=>{
    net.graceTimer=0;
    if(online()&&!net.side&&!net.paired&&(page==='fight'||page==='pause')){
     net.status='RIVAL DESCONECTADO';
     change('room')
    }
   },14000);
   return
  }
  broadcastLobby({page})
 }else if(page==='select'||page==='stage'||page==='waiting'){
  if(!net.paired){
   net.status='SALA '+net.code+' - ESPERANDO JUGADORES';
   change('room');return
  }
  const fi=kothActive()?net.koth.active.indexOf(slot):slot;
  if(fi>=0&&fi<net.picked.length)net.picked[fi]=true;
  broadcastLobby({page})
 }else if(online()){
  const count=onlineHumanCount();
  net.status=count>1?'SALA '+net.code+' ('+count+'/4 CONECTADOS)':'SALA '+net.code+' - ESPERANDO JUGADORES';
  broadcastLobby({page:'room'})
 }
}

async function acceptGuestOffer(slot,entry){
 if(!entry?.offer||!entry?.token||net.answering.has(entry.token))return;
 if(net.peers[slot]?.token===entry.token)return;
 net.answering.add(entry.token);
 try{
  // Clean up any stale peer on that slot
  if(net.peers[slot]){
   try{net.peers[slot].dc?.close()}catch{}
   try{net.peers[slot].pc?.close()}catch{}
   delete net.peers[slot];
  }
  const pc=new RTCPeerConnection(iceConfig);
  const peer={pc,dc:null,token:entry.token,ping:0};
  net.peers[slot]=peer;
  pc.ondatachannel=e=>{
   const dc=e.channel;
   peer.dc=dc;
   dc.onopen=()=>onHostPeerOpen(slot,dc,entry.token);
   dc.onmessage=ev=>receive(ev.data,false,slot);
   dc.onclose=()=>onHostPeerClose(slot,dc,entry.token);
   dc.onerror=()=>{try{dc.close()}catch{}};
   // In Chromium/Firefox, ondatachannel often delivers a channel ALREADY in 'open' state!
   if(dc.readyState==='open')onHostPeerOpen(slot,dc,entry.token)
  };
  pc.onconnectionstatechange=()=>{
   if(net.peers[slot]===peer&&['failed','closed'].includes(pc.connectionState)){
    onHostPeerClose(slot,peer.dc,entry.token)
   }
  };
  await pc.setRemoteDescription(entry.offer);
  await pc.setLocalDescription(await pc.createAnswer());
  await gatherIce(pc);
  if(net.peers[slot]!==peer)return;
  await fetch('/api/sala',{
   method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({action:'answer',code:net.code,slot,token:entry.token,hostToken:net.hostToken,answer:pc.localDescription})
  });
 }catch{
  if(net.peers[slot]?.token===entry.token){
   try{net.peers[slot].pc?.close()}catch{}
   delete net.peers[slot];
  }
 }finally{
  net.answering.delete(entry.token)
 }
}

async function createWebRoom(){
 if(!window.RTCPeerConnection){net.status='NAVEGADOR SIN WEBRTC';return}
 if(net.reconnectTimer){clearTimeout(net.reconnectTimer);net.reconnectTimer=0}
 if(net.graceTimer){clearTimeout(net.graceTimer);net.graceTimer=0}
 stopDirect();net.ws?.close();net.ws=null;
 mode='online';net.side=0;net.paired=false;net.code='';net.invite='';net.hostToken='';
 net.leaving=false;net.reconnecting=false;net.reconnectTries=0;
 net.chat=[null,null,null,null];
 net.koth={on:false,active:[0,1],queue:[],streak:0,king:-1,scoredRound:0};
 net.humans=[true,false,false,false];
 rules.format=0;rules.lives=3;rules.watch=false;
 net.status='CREANDO SALA WEB...';change('room');
 try{
  const r=await fetch('/api/sala',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'create'})});
  const d=await r.json();
  if(!r.ok||!d.code)throw new Error(d.error||'Error al crear sala');
  net.code=d.code;
  net.hostToken=d.hostToken||'';
  net.storage=d.storage||'';
  if(Array.isArray(d.iceServers)&&d.iceServers.length)iceConfig.iceServers=d.iceServers;
  net.invite=location.origin+location.pathname+'?sala='+d.code;
  net.status='SALA '+d.code+' - ESPERANDO JUGADORES';
  // Keep polling for new guests (up to 4 total!) while in room / select
  net.poll=setInterval(async()=>{
   if(!online()||net.side||!net.code){clearInterval(net.poll);net.poll=0;return}
   if(onlineHumanCount()>=4)return;
   try{
    const pr=await fetch('/api/sala?code='+encodeURIComponent(net.code));
    if(!pr.ok)return;
    const pd=await pr.json();
    if(!pd.slots)return;
    for(const s of [1,2,3]){
     const e=pd.slots[s];
     if(e&&e.offer&&!e.hasAnswer&&!net.answering.has(e.token)&&net.peers[s]?.token!==e.token){
      acceptGuestOffer(s,e)
     }
    }
   }catch{}
  },1100)
 }catch(e){
  stopDirect();net.status='NO SE PUDO CREAR SALA'
 }
}

function scheduleGuestReconnect(reason='MICROCORTE'){
 if(net.leaving||!online()||!net.code||!net.side)return;
 if(net.reconnectTries>=4){
  net.reconnecting=false;
  net.status=reason+' - PULSA REINTENTAR';
  if(page!=='room')change('room');
  return
 }
 net.reconnecting=true;
 net.reconnectTries++;
 const delay=net.reconnectTries*1600;
 net.status=reason+' - RECONECTANDO ('+net.reconnectTries+'/4)...';
 if(page!=='room')change('room');
 if(net.reconnectTimer)clearTimeout(net.reconnectTimer);
 net.reconnectTimer=setTimeout(()=>{
  net.reconnectTimer=0;
  if(!net.leaving&&online()&&net.code)joinWebRoom(net.code,true)
 },delay)
}

async function joinWebRoom(rawCode,isReconnect=false){
 const code=String(rawCode||'').trim().toUpperCase();
 if(!/^[A-Z0-9]{4}$/.test(code)){alert('Código de sala no válido (4 caracteres).');return}
 if(!window.RTCPeerConnection){net.status='NAVEGADOR SIN WEBRTC';return}
 if(net.reconnectTimer){clearTimeout(net.reconnectTimer);net.reconnectTimer=0}
 stopDirect();net.ws?.close();net.ws=null;
 mode='online';net.side=1;net.paired=false;net.code=code;net.invite='';net.guestToken='';
 net.leaving=false;
 if(!isReconnect){net.reconnecting=false;net.reconnectTries=0;net.chat=[null,null,null,null]}
 net.status=isReconnect?'RECONECTANDO ('+net.reconnectTries+'/4) A '+code+'...':'UNIENDO A SALA '+code+'...';
 if(page!=='room')change('room');
 try{
  await refreshIceServers();
  const pc=net.pc=new RTCPeerConnection(iceConfig);
  const dc=net.dc=pc.createDataChannel('duelo');
  let connectTimer=0;
  const onGuestOpen=()=>{
   if(net.dc!==dc)return;
   clearTimeout(connectTimer);
   if(net.poll){clearInterval(net.poll);net.poll=0}
   net.paired=true;net.ping=0;net.reconnecting=false;net.reconnectTries=0;
   net.humans[0]=true;net.humans[net.side]=true;
   net.status='CONECTADO (J'+(net.side+1)+') - ESPERANDO SALA';
   netSend({k:'hello_guest',slot:net.side})
  };
  dc.onopen=onGuestOpen;
  dc.onmessage=e=>receive(e.data,false,0);
  dc.onclose=()=>{
   if(net.dc!==dc)return;
   clearTimeout(connectTimer);
   const wasPaired=net.paired;
   stopDirect();net.paired=false;
   if(online()&&!net.leaving&&wasPaired)scheduleGuestReconnect('MICROCORTE');
   else if(online()){net.status='HOST DESCONECTADO';change('room')}
  };
  dc.onerror=()=>{try{dc.close()}catch{}};
  pc.oniceconnectionstatechange=()=>{
   if(net.pc!==pc||net.paired)return;
   if(pc.iceConnectionState==='failed'){
    clearTimeout(connectTimer);
    stopDirect();
    if(online()&&!net.leaving)scheduleGuestReconnect('RED INESTABLE');
   }
  };

  await pc.setLocalDescription(await pc.createOffer());
  await gatherIce(pc);
  if(net.pc!==pc)return;

  const r=await fetch('/api/sala',{
   method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({action:'offer',code,offer:pc.localDescription})
  });
  const d=await r.json();
  if(!r.ok||!d.slot)throw new Error(d.error||'Sala no disponible');
  net.side=d.slot;
  net.guestToken=d.token||'';
  net.status=(isReconnect?'RECONECTANDO ':'CONECTANDO ')+'COMO J'+(net.side+1)+'...';

  // Poll for Host's SDP answer for our assigned slot!
  let miss404=0;
  net.poll=setInterval(async()=>{
   if(net.pc!==pc||net.paired){clearInterval(net.poll);net.poll=0;return}
   try{
    const pr=await fetch('/api/sala?code='+encodeURIComponent(code)+'&slot='+d.slot+'&token='+encodeURIComponent(d.token||''));
    if(!pr.ok){
     if(pr.status===404&&++miss404>=4){clearInterval(net.poll);net.poll=0;stopDirect();net.reconnecting=false;net.status='SALA CERRADA O EXPIRADA'}
     return
    }
    miss404=0;
    const pd=await pr.json();
    if(pd.answer&&!pc.currentRemoteDescription){
     clearInterval(net.poll);net.poll=0;
     await pc.setRemoteDescription(pd.answer);
     if(dc.readyState==='open')onGuestOpen();
     else connectTimer=setTimeout(()=>{
      if(net.pc===pc&&!net.paired){
       stopDirect();
       if(online()&&!net.leaving)scheduleGuestReconnect('SIN CONEXION P2P');
      }
     },12000)
    }
   }catch{}
  },850)
 }catch(e){
  stopDirect();
  if(isReconnect&&online()&&!net.leaving&&!/no encontrada|expirada|llena/i.test(e.message||'')){
   scheduleGuestReconnect('SIN RED')
  }else{
   net.reconnecting=false;
   net.status=(e.message||'SALA NO DISPONIBLE').toUpperCase().slice(0,32)
  }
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
 net.leaving=true;net.reconnecting=false;net.reconnectTries=0;
 if(net.reconnectTimer){clearTimeout(net.reconnectTimer);net.reconnectTimer=0}
 if(net.graceTimer){clearTimeout(net.graceTimer);net.graceTimer=0}
 net.ws?.close();net.ws=null;stopDirect();net.paired=false;net.side=0;net.invite='';net.code='';net.hostToken='';net.guestToken='';
 net.chat=[null,null,null,null];
 net.koth={on:false,active:[0,1],queue:[],streak:0,king:-1,scoredRound:0};
 mode='cpu';rules.format=0;rules.lives=3;change('home')
}

function onlineRule(id,step=1){
 if(!online()||net.side)return;
 if(id===0){
  if(net.koth.on)net.koth.on=false;
  const minSlots=Math.max(2,onlineHumanCount());
  for(let tries=0;tries<formats.length;tries++){
   rules.format=(rules.format+step+formats.length)%formats.length;
   if(formats[rules.format][1].length>=minSlots)break
  }
 }else if(id===1){
  rules.lives=(rules.lives-1+step+5)%5+1
 }else if(id===2){
  rules.cpuLevel=(rules.cpuLevel+step+cpuLevelNames.length)%cpuLevelNames.length
 }else if(id===3){
  stage=(stage+step+stageNames.length)%stageNames.length
 }else if(id===4){
  net.koth.on=!net.koth.on;
  if(net.koth.on){rules.format=0;net.koth.king=-1;net.koth.streak=0;syncKothRoster()}
 }
 sound('nav');
 broadcastLobby()
}

function roomOptions(){
 if(!online()){
  if(hasRoomUrl())return ['Volver a la sala',...(isHostOrigin()?['Nueva sala']:[]),'Unirse','Volver'];
  return ['Crear sala (2-4P)','Unirse por código','Volver']
 }
 if(!net.ws&&!net.pc&&!net.poll&&!net.paired)return ['Reintentar',...(isHostOrigin()||isWebHosting()?['Nueva sala']:[]),'Salir al menú'];
 if(!net.side){
  return [
   ...(net.paired?['Elegir luchadores']:[]),
   ...(net.code?['Copiar código','Copiar enlace']:[]),
   ...(isHostOrigin()||isWebHosting()?['Nueva sala']:[]),
   'Salir de la sala'
  ]
 }
 return [
  ...(net.paired&&page==='room'?['Esperando al anfitrión']:[]),
  'Salir de la sala'
 ]
}
function roomAction(n){
 const option=roomOptions()[n];
 if(!option||option==='Esperando al anfitrión')return;
 if(option==='Volver a la sala'||option==='Reintentar'){
  if(hasRoomUrl())connectRoom();
  else if(net.code&&net.side)joinWebRoom(net.code);
  else if(isWebHosting())createWebRoom();
  return
 }
 if(option==='Elegir luchadores'){netChoose();return}
 if(option==='Nueva sala'){createNewRoom();return}
 if(option==='Crear sala (2-4P)'||option==='Crear sala'){
  if(isWebHosting()){createWebRoom();return}
  alert('En el PC abre Jugar-online.cmd en la carpeta del juego. En la versión web (Vercel) podrás crear salas de 2 a 4 jugadores directamente aquí.');return
 }
 if(option==='Unirse por código'||option==='Unirse'){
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
 showcase(t);rect(ctx,0,0,640,336,'#10102a88');
 banner(online()&&net.code?'SALA '+net.code:'ONLINE (2-4P)',18);
 if(typeof openPadConfig==='function'){
  rect(ctx,506,18,118,24,ink);rect(ctx,508,20,114,20,gold);
  label('CONFIG. MANDO',565,27,1,ink,'center',1);
  menuAction(506,18,118,24,openPadConfig)
 }

 if(!online()||(!net.paired&&!net.pc&&!net.poll&&!net.ws)){
  sheet(124,68,392,250);
  label(online()?net.status:hasRoomUrl()?'SALA LISTA PARA RECONECTAR':'PARTIDA PRIVADA (2 A 4 JUGADORES)',320,86,online()?1:2,gold);
  label(!online()?(hasRoomUrl()?'Puedes volver a tu sala o abrir una nueva sin cerrar la consola.':isWebHosting()?'1 vs 1, 1v1v1, 2 vs 1, 2 vs 2 o FFA de 4 (+ CPU). Un solo enlace para todos.':'Abre Jugar-online.cmd en el PC para invitar.'):'Comprueba el código o pide al anfitrión que cree una nueva sala.',320,122,1,paper);
  buttons(156,244,36);
  footer('ENTER  ACEPTAR      ESC  VOLVER');
  return
 }

 // Active 2-4P Lobby view!
 sheet(30,54,580,272);
 label(net.status,320,66,1,gold);

 // 4 Player / CPU Slot Cards
 const slotCount=kothActive()?4:onlineSlotCount();
 const cardW=134;
 const meRoom=myRoomSlot();
 for(let i=0;i<4;i++){
  const x=46+i*139,y=80;
  const activeSlot=i<slotCount;
  const isHuman=!!net.humans[i];
  const isMe=i===meRoom;
  const c=activeSlot?tint(i):'#4c5570';
  rect(ctx,x,y,cardW,66,isMe?gold:ink);
  rect(ctx,x+2,y+2,cardW-4,62,activeSlot?'#1c2544':'#13172b');
  rect(ctx,x+2,y+2,cardW-4,15,activeSlot?c:'#2b324a');
  const title='J'+(i+1)+(i===0?' HOST':isMe?' TU':'');
  label(title,x+cardW/2,y+6,1,activeSlot?ink:'#8b94b0','center',1);
  if(!activeSlot){
   label('INACTIVA',x+cardW/2,y+30,1,'#67708f');
   label('CAMBIA MODO',x+cardW/2,y+46,1,'#555d78')
  }else if(isHuman||(isMe&&net.paired)){
   oval(ctx,x+18,y+32,4,4,'#5ef278');
   label(isMe?'LISTO (TÚ)':'CONECTADO',x+cardW/2+6,y+29,1,'#9effac');
   const pPing=i===0?0:(!net.side?net.peers[i]?.ping||0:isMe?net.ping:0);
   let sub=teams()?'EQUIPO '+teamName(i):(pPing?pPing+' MS':'HUMANO');
   if(kothActive()){
    const qPos=net.koth.queue.indexOf(i);
    sub=i===net.koth.king?'REY ('+net.koth.streak+')':qPos>=0?'COLA #'+(qPos+1):'EN PISTA'
   }
   label(sub,x+cardW/2,y+46,1,kothActive()&&i===net.koth.king?gold:c)
  }else if(isMe&&!net.paired){
   label(net.reconnecting?'RECONECTANDO...':'CONECTANDO...',x+cardW/2,y+29,1,gold);
   label('SALA '+net.code,x+cardW/2,y+46,1,'#a7b4d4')
  }else if(!net.paired&&i===1){
   label('ESPERANDO...',x+cardW/2,y+29,1,'#a7b4d4');
   label('PASA EL ENLACE',x+cardW/2,y+46,1,'#7d8bb0')
  }else{
   label(kothActive()?'LIBRE':'CPU ('+cpuLevelNames[rules.cpuLevel]+')',x+cardW/2,y+29,1,kothActive()?'#7d8bb0':gold);
   label(kothActive()?'ENTRA EN COLA':teams()?'EQUIPO '+teamName(i):'RELLENO AUTO',x+cardW/2,y+46,1,'#a7b4d4')
  }
  drawChatBubble(i,x+cardW/2,y-19)
 }

 // Rules bar (clickable by Host, synced live to Guests!)
 const canEdit=!net.side;
 const ruleBtn=(x,w,title,val,id,hi=false)=>{
  rect(ctx,x,156,w,34,hi?gold:ink);
  rect(ctx,x+2,158,w-4,30,hi?'#3c3419':canEdit?'#2d3f6e':'#1a223d');
  label(title,x+7,162,1,hi?gold:blue,'left');
  label(val,x+7,175,1,paper,'left',1);
  if(canEdit){
   label('>',x+w-10,170,1,gold);
   menuAction(x,156,w,34,()=>onlineRule(id,1))
  }
 };
 ruleBtn(46,142,'MODO',kothActive()?'REY 1 VS 1':formats[rules.format][0].slice(0,12),0);
 ruleBtn(192,72,'VIDAS',rules.lives+' VID.',1);
 ruleBtn(268,84,'CPU',cpuLevelNames[rules.cpuLevel],2);
 ruleBtn(356,112,'ESCENARIO',stageNames[stage].slice(0,10),3);
 ruleBtn(472,122,'REY DE PISTA',net.koth.on?'ON (COLA)':'OFF',4,net.koth.on);

 // Compact action buttons below rules
 const opts=roomOptions();
 const bw=Math.min(182,Math.floor(548/Math.max(1,opts.length))-6);
 const rowY=204;
 opts.forEach((opt,i)=>{
  const sel=cursor===i;
  const x=320+(i-(opts.length-1)/2)*(bw+8);
  const primary=opt==='Elegir luchadores';
  const btnTxt=opts.length>=5?(opt==='Elegir luchadores'?'¡A luchar!':opt==='Salir de la sala'?'Salir sala':opt):opt;
  plaque(x,rowY,bw,28,sel?gold:primary?'#1c6e46':'#252c4a',sel?paper:ink);
  label(btnTxt,x,rowY+10,1,sel?ink:paper,'center',1);
  targets.push({x:x-bw/2,y:rowY,w:bw,h:30,n:i})
 });

 label(kothActive()?kothSpecLabel():!net.side?(net.paired?'Pasa el código/enlace a hasta 3 amigos o pulsa ELEGIR LUCHADORES.':'Comparte el código '+net.code+' o el enlace con hasta 3 amigos.'):'El anfitrión configura el modo y arranca la selección simultánea.',320,246,1,kothActive()?gold:paper);
 if(!net.side&&net.code){
  const noRedis=net.storage==='memory'&&!['127.0.0.1','localhost'].includes(location.hostname);
  label(noRedis?'AVISO: CONECTA UPSTASH REDIS EN VERCEL (STORAGE) PARA EVITAR 404':'ENLACE: ?SALA='+net.code+'   /   JUGADORES: '+onlineHumanCount()+'/'+slotCount,320,265,1,noRedis?orange:blue);
 }else if(net.side){
  label((net.paired?'CONECTADO EN SALA ':'CONECTANDO A SALA ')+net.code+' COMO J'+(net.side+1)+(net.paired?'   /   '+net.ping+' MS':'...'),320,265,1,blue);
 }
 drawQuickChatBar(296);
 footer(!net.side?'← → BOTON    ENTER ACEPTAR    1-6 CHAT RAPIDO    ESC SALIR':'1-6 CHAT RAPIDO    ESPERANDO AL ANFITRION    ESC SALIR')
}

function netChoose(){
 syncFormatToHumans();
 const count=onlineSlotCount();
 net.picked=Array.from({length:count},(_,i)=>{const s=roomSlotOf(i);return s<0||!net.humans[s]});
 net.votes=Array.from({length:count},(_,i)=>{const s=roomSlotOf(i);return s<0||!net.humans[s]});
 // Ensure default distinct picks for all slots (including CPUs!)
 const used=new Set(),ids=visibleIds();
 choices=Array.from({length:count},(_,i)=>{
  let id=choices[i]??ids[i%ids.length];
  if(!isFighterVisible(id))id=ids[i%ids.length];
  let guard=0;
  while(used.has(id)&&guard++<ids.length)id=ids[(ids.indexOf(id)+1)%ids.length];
  used.add(id);return id
 });
 choiceSkins=Array.from({length:count},(_,i)=>clampSkin(choices[i],choiceSkins[i]||0));
 picking=Math.max(0,mine());
 if(!net.side)broadcastLobby({page:'select'});
 change('select',visiblePosOf(choices[Math.max(0,mine())]??0))
}

function picked(roomSlot,id,skin=0){
 if(!Number.isInteger(id)||!roster[id]||!['select','waiting','room'].includes(page))return;
 const i=kothActive()?net.koth.active.indexOf(roomSlot):roomSlot;
 if(i<0||i>=onlineSlotCount())return;
 choices[i]=id;choiceSkins[i]=clampSkin(id,skin);net.picked[i]=true;
 if(!net.side){
  broadcastLobby({page:'select'});
  if(net.picked.every(Boolean)){
   broadcastLobby({page:'stage'});
   change('stage',stage)
  }
 }
}

function netRound(){
 syncFormatToHumans();
 net.round++;net.lastState=0;net.sounds=[];
 net.remotes=[null,emptyRemote(1),emptyRemote(2),emptyRemote(3)];
 net.votes=Array.from({length:onlineSlotCount()},(_,i)=>{const s=roomSlotOf(i);return s<0||!net.humans[s]});
 netSend({
  k:'round',round:net.round,
  format:rules.format,lives:rules.lives,cpuLevel:rules.cpuLevel,
  humans:[...net.humans],choices:[...choices],skins:[...choiceSkins],stage,
  koth:{...net.koth,active:[...net.koth.active],queue:[...net.koth.queue]}
 });
 change('vs')
}

function vote(roomSlot,v){
 if(page!=='ko'||![0,1].includes(v))return;
 if(v===1){netChoose();return}
 if(kothActive()){
  // In Rey de la Pista, Host or any active contender starts the next rotated match cleanly!
  const fi=net.koth.active.indexOf(roomSlot);
  if(fi>=0)net.votes[fi]=true;
  if(roomSlot===0||net.votes.every(Boolean))netChoose();
  return
 }
 net.votes[roomSlot]=true;
 if(net.votes.every(Boolean))netRound()
}

function pauseOnline(on){
 if(on&&page!=='fight')return;
 if(!on&&!['pause','controls','padconfig'].includes(page))return;
 for(const s of [1,2,3])net.remotes[s]=emptyRemote(s,net.remotes[s]?.seq||0);
 change(on?'pause':'fight')
}

function onlineAction(n){
 if(page==='select'){
  if(isKothSpectator()){sound('nav');return}
  const fi=mine();
  const ids=visibleIds(),nVis=ids.length;
  const isRand=n===nVis;
  if(isRand&&triggerRandomSecret()){
   net.picked[fi]=false;
   if(net.side)netSend({k:'unpick'});else broadcastLobby({page:'select'});
   cursor=visiblePosOf(13);return
  }
  if(net.picked[fi]){sound('nav');return}
  const id=isRand?ids[Math.floor(Math.random()*ids.length)]:ids[Math.min(nVis-1,Math.max(0,n))];
  const skin=isRand?Math.floor(Math.random()*skinCount(id)):(previewSkins[id]||0);
  if(net.side){
   choices[fi]=id;choiceSkins[fi]=skin;net.picked[fi]=true;
   netSend({k:'pick',id,skin});sound('ok')
  }else{
   picked(0,id,skin)
  }
 }else if(page==='stage'&&!net.side){
  stage=n;netRound()
 }else if(page==='ko'){
  if(n===2)return leaveRoom();
  if(net.side){const fi=mine();if(fi>=0)net.votes[fi]=true;netSend({k:'vote',n})}else vote(0,n)
 }else if(page==='pause'||page==='fight'){
  if(n===1){if(!net.side)netChoose();else netSend({k:'choose'});return}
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
  if(!net.side)netChoose();
  return
 }
 if(page==='waiting'){
  const fi=mine();
  if(!net.side){if(fi>=0)net.picked[fi]=false;broadcastLobby({page:'select'});change('select',visiblePosOf(choices[Math.max(0,fi)]||0))}
  else{netSend({k:'unpick'});change('select',visiblePosOf(choices[Math.max(0,fi)]||0))}
  return
 }
 if(page==='ko'){onlineAction(1);return}
 if(page==='select'){
  const fi=mine();
  if(fi>=0&&net.picked[fi]){
   net.picked[fi]=false;
   if(net.side)netSend({k:'unpick'});
   else broadcastLobby({page:'select'});
   return
  }
  if(!net.side){
   net.status='SALA '+net.code+' ('+onlineHumanCount()+'/4 CONECTADOS)';
   broadcastLobby({page:'room'});
   change('room');return
  }
  change('room');return
 }
 if(page==='room'){
  leaveRoom();return
 }
}

function sendControls(action){
 if(!online()||!net.side||page!=='fight'||isKothSpectator())return;
 const fi=mine(),f=players[fi];if(!f||!f.lives)return;
 const a=aim(f),gp=typeof padInput==='function'?padInput(fi):null,useGp=!!(gp&&gp.active);
 netSend({
  k:'input',round:net.round,seq:++net.seq,
  axis:useGp?gp.axis:a.axis,down:useGp?gp.down:keys.has('KeyS'),
  guard:useGp?gp.guard:keys.has('KeyR'),jumpHeld:useGp?gp.jumpHeld:keys.has('Space'),
  spring:useGp?gp.spring:springHeld(),bite:useGp?gp.bite:biteHeld(),
  lift:useGp?gp.lift:flightHeld(),glide:useGp?gp.glide:glideHeld(),
  charging:useGp?gp.charging:chargeLevel(),
  dir:action?.dir||(useGp?gp.dir:a.dir),zone:action?.zone||(useGp?gp.zone:a.zone),action
 },true)
}

const unit=x=>x===1||x===-1?x:0;
function readControls(m,slot=1){
 if(page!=='fight'||m.round!==net.round||!Number.isSafeInteger(m.seq))return;
 const prevR=net.remotes[slot]||emptyRemote(slot);
 if(m.seq<=(prevR.seq||0))return;
 const fi=kothActive()?net.koth.active.indexOf(slot):slot;
 const f=fi>=0?players[fi]:null;if(!f||!f.lives)return;
 const a={dir:unit(m.dir)||f.face,axis:unit(m.axis),zone:['up','side','near','down'].includes(m.zone)?m.zone:'near'};
 net.remotes[slot]={
  seq:m.seq,at:performance.now(),a,
  guard:!!m.guard,down:!!m.down,jumpHeld:!!m.jumpHeld,
  spring:!!m.spring,bite:!!m.bite,lift:!!m.lift,glide:!!m.glide,
  charging:Number.isFinite(m.charging)?Math.min(1,Math.max(0,m.charging)):0
 };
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
 if(winner&&kothActive())kothRecordWinner(winner.i);
 const fighters=players.map(({p,queue,ground,_netX,_netY,recentMoves,...f})=>({...f,id:p.id,gIdx:ground?decks.indexOf(ground):-1}));
 const projectiles=shots.map(({owner,launchedBy,ground,...s})=>({...s,owner:owner?.i??0,by:launchedBy?.i}));
 netSend({
  k:'state',seq:++net.seq,round:net.round,fighters,projectiles,
  wardrobes,plates,sparks:sparks.slice(-36),elapsed,
  cdown:typeof countdown==='number'?countdown:0,burst,shake,finish,
  blows:blows.slice(-16),sounds:net.sounds.splice(0,16),winner:winner?.i
 },true)
}

function applyState(m){
 if(m.round!==net.round||m.seq<=net.lastState||!['vs','fight','ko','pause','controls','padconfig'].includes(page))return;
 net.lastState=m.seq;
 if(page==='vs')startFight();
 if(players.length!==m.fighters.length){
  choices=m.fighters.map(s=>s.id);
  choiceSkins=m.fighters.map(s=>clampSkin(s.id,s.skin||0));
  startFight()
 }
 m.fighters.forEach((s,i)=>{
  const f=players[i];if(!f)return;
  if(i===mine()&&(f.lives!==s.lives||s.stun))held=null;
  const prevX=f.x,prevY=f.y,sameLife=f.lives===s.lives&&Number.isFinite(prevX)&&Number.isFinite(prevY);
  for(const k of ['climb','move','ledge','flight','exit','ground','hitBy'])if(!(k in s))f[k]=null;
  for(const k of ['carrying','pausedHit','sky','gliding','plushReady','cameraMode'])if(!(k in s))f[k]=false;
  for(const k of ['load','stop','recoil','lag','land','brake','jumpFX','stride','smokeAt','plushFill','shieldStun'])if(!(k in s))f[k]=0;
  Object.assign(f,s,{p:roster[s.id],ground:s.gIdx>=0?(decks[s.gIdx]||null):null});
  if(!Number.isFinite(f.x))f.x=Number.isFinite(prevX)?prevX:320;
  if(!Number.isFinite(f.y))f.y=Number.isFinite(prevY)?prevY:300;
  f._netX=f.x;f._netY=f.y;
  if(sameLife&&Math.hypot(f.x-prevX,f.y-prevY)<150){
   f.x=prevX+(f.x-prevX)*.38;f.y=prevY+(f.y-prevY)*.38
  }
 });
 shots=m.projectiles.map(s=>({...s,owner:players[s.owner],launchedBy:players[s.by]}));
 wardrobes=m.wardrobes;plates=m.plates;sparks=m.sparks;elapsed=m.elapsed;
 if(typeof m.cdown==='number')countdown=m.cdown;
 burst=m.burst;shake=m.shake;finish=m.finish;blows=m.blows||[];
 m.sounds.forEach(sound);
 if(m.winner!=null&&page!=='ko'){winner=players[m.winner]||null;change('ko')}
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

function applyLobbyGuest(m){
 if(Number.isInteger(m.format)&&formats[m.format])rules.format=m.format;
 if(Number.isInteger(m.lives)&&m.lives>=1&&m.lives<=5)rules.lives=m.lives;
 if(Number.isInteger(m.cpuLevel)&&m.cpuLevel>=0&&m.cpuLevel<cpuLevelNames.length)rules.cpuLevel=m.cpuLevel;
 if(Number.isInteger(m.stage)&&stageNames[m.stage])stage=m.stage;
 if(Array.isArray(m.humans))net.humans=m.humans.map(Boolean);
 if(Array.isArray(m.choices))choices=m.choices.slice();
 if(Array.isArray(m.skins))choiceSkins=m.skins.map((s,i)=>clampSkin(choices[i]||0,s));
 if(Array.isArray(m.picked))net.picked=m.picked.map(Boolean);
 if(m.koth&&typeof m.koth==='object'){
  net.koth={...net.koth,...m.koth,active:Array.isArray(m.koth.active)?m.koth.active.slice(0,2):[0,1],queue:Array.isArray(m.koth.queue)?m.koth.queue.slice():[]}
 }
 if(m.midMatch){
  net.status='PARTIDA EN CURSO - ESPERANDO SIGUIENTE RONDA';
  if(page!=='room'&&page!=='padconfig')change('room');
  return
 }
 if(page==='padconfig'||page==='controls')return;
 if(m.page==='select'&&page!=='select')change('select',visiblePosOf(choices[Math.max(0,mine())]||0));
 else if(m.page==='stage'&&page!=='waiting'){net.status='EL ANFITRION ELIGE ESCENARIO...';change('waiting')}
 else if(m.page==='room'&&page!=='room'){
  net.status='SALA '+net.code+' ('+onlineHumanCount()+'/4 CONECTADOS)';
  change('room')
 }
}

function receive(data,server,fromSlot=1){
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
  net.paired=true;net.humans=[true,true,false,false];net.ping=0;netChoose();if(!net.side)signal();return
 }
 if(m.k==='hello_guest'&&!net.side){
  const peer=net.peers[fromSlot];
  if(peer?.dc)onHostPeerOpen(fromSlot,peer.dc,peer.token);
  return
 }
 if(m.k==='welcome'&&net.side){
  if([1,2,3].includes(m.slot))net.side=m.slot;
  net.paired=true;net.humans[0]=true;net.humans[net.side]=true;return
 }
 if(!net.paired&&!net.side&&!net.peers[fromSlot])return;
 if(server&&['sdp','ice'].includes(m.k)){signal(m);return}
 if(m.k==='ping'){netSend({k:'pong',t:m.t},true,net.side?null:fromSlot);return}
 if(m.k==='pong'){
  const rtt=Math.round(performance.now()-m.t);
  if(net.side)net.ping=rtt;
  else if(net.peers[fromSlot]){
   net.peers[fromSlot].ping=rtt;
   const pings=Object.values(net.peers).filter(p=>p?.dc?.readyState==='open').map(p=>p.ping||0);
   net.ping=pings.length?Math.max(...pings):0
  }
  return
 }
 if(m.k==='chat'){
  const idx=m.idx,sender=net.side?m.from:fromSlot;
  if(QUICK_CHATS[idx]&&sender>=0&&sender<4){
   net.chat[sender]={text:QUICK_CHATS[idx],at:now};sound('open');
   if(!net.side)netSend({k:'chat',idx,from:sender})
  }
  return
 }
 if(m.k==='koth'&&net.side&&m.koth){
  net.koth={...net.koth,...m.koth,active:Array.isArray(m.koth.active)?m.koth.active.slice(0,2):[0,1],queue:Array.isArray(m.koth.queue)?m.koth.queue.slice():[]};
  return
 }
 if(m.k==='pause'){
  pauseOnline(!!m.on);
  if(!net.side)netSend({k:'pause',on:!!m.on});
  return
 }
 if(!net.side){
  if(m.k==='pick')picked(fromSlot,m.id,m.skin);
  if(m.k==='unpick'&&['select','waiting','stage','room'].includes(page)){
   const fi=kothActive()?net.koth.active.indexOf(fromSlot):fromSlot;
   if(fi>=0&&fi<net.picked.length)net.picked[fi]=false;
   broadcastLobby({page:'select'});
   if(page==='stage')change('select',visiblePosOf(choices[Math.max(0,mine())]||0))
  }
  if(m.k==='choose'&&['fight','pause','ko','stage','waiting'].includes(page)){
   netChoose()
  }
  if(m.k==='input')readControls(m,fromSlot);
  if(m.k==='vote')vote(fromSlot,m.n);
 }else{
  if(m.k==='lobby')applyLobbyGuest(m);
  if(m.k==='choose')netChoose();
  if(m.k==='round'){
   net.round=m.round;
   if(Number.isInteger(m.format)&&formats[m.format])rules.format=m.format;
   if(Number.isInteger(m.lives))rules.lives=m.lives;
   if(Number.isInteger(m.cpuLevel))rules.cpuLevel=m.cpuLevel;
   if(Array.isArray(m.humans))net.humans=m.humans.map(Boolean);
   if(m.koth&&typeof m.koth==='object'){
    net.koth={...net.koth,...m.koth,active:Array.isArray(m.koth.active)?m.koth.active.slice(0,2):[0,1],queue:Array.isArray(m.koth.queue)?m.koth.queue.slice():[]}
   }
   choices=m.choices;
   choiceSkins=Array.isArray(m.skins)?m.skins.map((s,i)=>clampSkin(choices[i]||0,s)):choices.map(()=>0);
   stage=m.stage;net.lastState=0;net.votes=choices.map(()=>false);
   if(m.rejoin)startFight();else change('vs')
  }
  if(m.k==='state')applyState(m)
 }
}

function networkFrame(ms){
 if(!online()||!net.paired)return;
 if(ms>(net.nextPing||0)){net.nextPing=ms+1200;netSend({k:'ping',t:performance.now()},true)}
 if(!net.side){
  for(const s of [1,2,3]){
   const r=net.remotes[s];
   if(r&&r.at&&ms-r.at>400)net.remotes[s]=emptyRemote(s,r.seq||0)
  }
 }
 if(page==='fight'||page==='ko'){
  if(ms>(net.nextSend||0)){
   net.nextSend=ms+(page==='ko'?220:(players.length>2?28:24));
   if(net.side){autoRelease();sendControls()}else snapshot()
  }
  if(page==='fight'){
   const tag=players.length>2?(onlineHumanCount()+'P '+net.ping+'MS'):((net.dc?.readyState==='open'||Object.keys(net.peers).length?'P2P':'SALA')+' '+net.ping+' MS');
   plaque(320,players.length>2?54:41,96,17,ink);
   label(tag,320,players.length>2?59:46,1,paper,'center',1);
   if(kothActive()){
    const kb=kothSpecLabel();
    plaque(320,280,Math.min(600,kb.length*6.2+22),18,ink,isKothSpectator()?gold:blue);
    label(kb,320,285,1,isKothSpectator()?gold:paper,'center',1)
   }
  }
  if(page==='ko'){
   if(kothActive()){
    const kb=kothSpecLabel();
    plaque(320,236,Math.min(560,kb.length*6.4+24),19,ink,gold);
    label('SIGUIENTE: '+kb,320,242,1,gold,'center',1)
   }
   drawQuickChatBar(312);
   for(let s=0;s<4;s++)drawChatBubble(s,110+s*140,290);
   if(mine()>=0&&net.votes[mine()])label('ESPERANDO A LOS DEMAS...',320,259,1,gold)
  }
 }
}

if(/^\/duelo\/[a-f0-9]{36}$/.test(location.pathname))connectRoom();
else{
 const qSala=new URLSearchParams(location.search).get('sala');
 if(qSala&&/^[A-Za-z0-9]{4}$/.test(qSala))joinWebRoom(qSala)
}
requestAnimationFrame(frame);
