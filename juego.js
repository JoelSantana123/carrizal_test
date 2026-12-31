'use strict';
let page='home',cursor=0,mode='cpu',choices=[0,1],picking=0,age=0,now=0,homePair=null;
let moyaUnlocked=false,randomSecretHits=0,moyaUnlockAt=-9;
const isFighterVisible=id=>id!==13||moyaUnlocked;
const visibleIds=()=>roster.map(p=>p.id).filter(isFighterVisible);
const selectableCount=()=>visibleIds().length;
const visibleIdAt=idx=>{const ids=visibleIds();return ids[idx]??ids[0]??0};
const visiblePosOf=id=>{const i=visibleIds().indexOf(id);return i>=0?i:0};
function triggerRandomSecret(){
 if(moyaUnlocked)return false;
 randomSecretHits++;
 if(randomSecretHits>=6){
  moyaUnlocked=true;moyaUnlockAt=now;
  sound('win');sound('super');
  return true
 }
 return false
}
function rollHome(){
 const pool=visibleIds();
 const a=pool.splice(Math.floor(Math.random()*pool.length),1)[0];
 const b=pool[Math.floor(Math.random()*pool.length)]??a;
 homePair=[a,b];
}
let audio,enabled=true,targets=[];
try{enabled=localStorage.fcSound!=='off'}catch{}
function sound(id){
 if(mode==='online'&&page==='fight'&&!net.side&&net.sounds.length<16)net.sounds.push(id);
 if(!enabled)return;
 try{
 audio??=new AudioContext();
 if(audio.state==='suspended')audio.resume();
 if(playSfx(id))return;
 const [start,end,len,shape]={
 ready:[940,1880,.24,'sine'],windup:[410,83,.145,'triangle'],tap:[315,70,.066,'triangle'],
 crush:[172,29,.29,'sawtooth'],finish:[380,23,.5,'square'],launch:[680,84,.27,'triangle'],
 thump:[128,32,.21,'sine'],metal:[1410,272,.26,'square'],slap:[515,122,.105,'sawtooth'],
 leaf:[1420,130,.18,'triangle'],tip:[2190,1620,.17,'sine'],
 wood:[148,36,.26,'sawtooth'],bell:[1180,880,.57,'sine'],motor:[65,210,.67,'sawtooth'],clink:[1590,1130,.13,'sine'],cut:[2290,260,.13,'triangle'],shatter:[3810,115,.38,'sawtooth'],rocket:[167,1300,.47,'triangle'],
 padel:[640,107,.11,'triangle'],engine:[124,32,.35,'sawtooth'],open:[1250,560,.1,'triangle'],heal:[480,1510,.3,'triangle'],
 sumCharge:[90,940,1.08,'triangle'],sumBoom:[270,30,.43,'sawtooth'],hiss:[980,102,.59,'sawtooth'],tick:[325,210,.08,'triangle'],blast:[2400,68,.65,'triangle'],whizz:[740,103,.28,'triangle'],super:[100,910,.41,'sawtooth'],
 pee:[980,440,.14,'sine'],poop:[220,72,.16,'triangle'],treat:[680,1420,.16,'triangle'],
 yelp:[860,1380,.13,'sawtooth'],bark:[520,890,.11,'square'],spin:[260,690,.42,'triangle'],
 pillow:[210,95,.16,'sine'],drop:[1120,660,.09,'sine'],yawn:[340,175,.38,'sine'],
 nav:[480,655,.055],ok:[480,980,.12],back:[420,180,.1],jump:[155,490,.13],
 swing:[190,48,.09,'triangle'],hit:[180,38,.11,'sawtooth'],slam:[108,25,.22,'sawtooth'],
 block:[880,280,.09],win:[250,990,.46,'triangle']
 }[id];
 const a=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime;
 a.type=shape||'square';a.frequency.value=start;a.frequency.exponentialRampToValueAtTime(end,t+len);
 v.gain.value=.055;v.gain.exponentialRampToValueAtTime(.0001,t+len);a.connect(v);v.connect(audio.destination);a.start();a.stop(t+len)
 }catch{}
}
const main=['Combate','Entrenamiento','Galería','Ajustes','Online (2-4P)','Salir'];
function list(){
 switch(page){
 case 'room':return roomOptions();
 case 'waiting':return ['Cambiar luchador'];
 case 'home':return main;
 case 'pause':return mode==='training'?labList():online()?['Continuar','Cambiar luchador','Controles','Salir de la sala']:['Continuar','Reiniciar','Controles','Menú principal'];
 case 'ko':return online()?(kothActive()?['Siguiente duelo','Cambiar luchador','Salir de la sala']:['Revancha','Cambiar luchador','Salir de la sala']):['Revancha',party()?'Cambiar combate':'Cambiar luchador','Menú principal'];
 case 'settings':return ['Sonido '+(enabled?'ON':'OFF'),'Vibración '+(vibeOn?'ON':'OFF'),'Controles','Configurar mando','Pantalla completa','Música '+musicLevel*25+'%','Volver'];
 case 'padconfig':return typeof padConfigRows==='function'?padConfigRows():[];
 case 'stage':return stageNames;
 case 'select':return [...visibleIds().map(id=>roster[id].name),'?'];
 case 'gallery':return visibleIds().map(id=>roster[id].name);
 case 'exit':return ['Volver al juego'];
 default:return []
 }
}
function change(next,n=0){
 if(next==='home'&&page!=='settings')homePair=null;
 if(next==='vs'&&typeof prewarmMatchSkins==='function')prewarmMatchSkins();
 page=next;menuMusic();age=0;cursor=n;targets=[];keys.clear();held=null;pointer.active=false;screenGame.style.cursor=next==='fight'?'none':'default';syncPad()
}
function selectMode(id){
 locked=[false,false];mode=id;choices=[0,1];choiceSkins=[0,0];picking=0;change('select')
}
function navigate(d){
 const len=list().length;if(!len)return;
 cursor=(cursor+d+len)%len;sound('nav')
}
let prev='settings';
function accept(n=cursor){
 if(page==='padconfig')return padConfigAccept(n);
 if(page==='pause'&&mode==='training'&&n===9)return labChange(n);
 if(page==='room')return roomAction(n);
 if(online()){sound('ok');return onlineAction(n)}
 sound('ok');
 switch(page){
 case 'home':
 if(!n)openMatch();
 else if(n===1)selectMode('training');
 else change(['','','gallery','settings','room','exit'][n]);break;
 case 'settings':
 if(!n){enabled=!enabled;try{localStorage.fcSound=enabled?'on':'off'}catch{}if(enabled)sound('ok')}
 if(n===1){vibeOn=!vibeOn;try{localStorage.fcVibe=vibeOn?'on':'off'}catch{}if(vibeOn)haptic(18)}
 if(n===2){prev=page;change('controls')}
 if(n===3){openPadConfig()}
 if(n===4){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>{})}
 if(n===5)musicVolume();if(n===6)change('home',3);break;
 case 'padconfig':padConfigAccept(n);break;
 case 'exit':change('home');break;
 case 'gallery':cursor=n;break;
 case 'select':pickLocal(n);break;
 case 'stage':stage=n;change('vs');break;
 case 'vs':startFight();break;
 case 'controls':change(prev,2);break;
 case 'pause':
 if(mode==='training')return labChange(n);
 if(!n)change('fight');if(n===1)startFight();if(n===2){prev=page;change('controls')}if(n===3)change('home');break;
 case 'ko':
 if(n===0)startFight();if(n===1){if(party())openMatch(true);else selectMode(mode)};if(n===2)change('home')
 }
}
function back(){
 if(page==='padconfig'){if(padListen){padListen=false;sound('back')}else closePadConfig();return}
 if(online())return backOnline();
 sound('back');
 if(page==='fight')change('pause');
 else if(page==='pause')change('fight');
 else if(page==='controls')change(prev,2);
 else if(page==='select'){
  if(locked.some(Boolean))editSlot(locked.lastIndexOf(true));
  else change('home',mode==='training'?1:0)
 }
 else if(page==='vs')change('stage',stage);
 else if(page==='stage')change('select',visiblePosOf(choices[picking]));
 else change('home',page==='settings'?3:page==='gallery'?2:0)
}
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 const k=e.code;
 if(k.startsWith('Arrow')||k==='Space'||k==='Enter')e.preventDefault();
 if(e.repeat)return;
 if(k==='Escape'){back();return}
 if(online()&&net.paired&&['room','select','ko'].includes(page)&&/^Digit[1-6]$/.test(k)){
  sendQuickChat(Number(k[5])-1);return
 }
 if(mode==='training'&&page==='pause'&&k==='KeyM')return labChange(9);
 if(mode==='training'&&page==='fight'&&labKey(k))return;
 if(mode==='training'&&page==='pause'&&cursor>=2&&cursor<=6&&['ArrowLeft','ArrowRight'].includes(k)){labChange(cursor,k==='ArrowLeft'?-1:1);sound('nav');return}
 if(page==='fight'){if(!watching()){keys.add(k);input(k)}return}
 if(selectorKey(k)){e.preventDefault();return}
 if(page==='padconfig'){
  if(k==='KeyC'){padConfigToggleListen();return}
  if(['KeyA','ArrowLeft'].includes(k)){padConfigStep(-1);return}
  if(['KeyD','ArrowRight'].includes(k)){padConfigStep(1);return}
  if(['KeyW','ArrowUp'].includes(k)){navigate(-1);return}
  if(['KeyS','ArrowDown'].includes(k)){navigate(1);return}
  if(['Space','Enter','NumpadEnter','KeyF'].includes(k)){padConfigAccept();return}
  return
 }
 if(page==='settings'&&cursor===5&&['ArrowLeft','ArrowRight'].includes(k)){musicVolume(k==='ArrowLeft'?-1:1);return}
 if(page==='select'&&online()&&k==='KeyR'){onlineAction(selectableCount());return}
 if((page==='select'||page==='gallery')&&cursor<selectableCount()&&['KeyQ','KeyE','KeyZ','KeyC'].includes(k)){
  stepPreviewSkin(visibleIdAt(cursor),k==='KeyQ'||k==='KeyZ'?-1:1);return
 }
 if(page==='select'&&['KeyW','KeyS','ArrowUp','ArrowDown'].includes(k)&&typeof moveSelectCursor==='function'){
  moveSelectCursor(0,k==='KeyW'||k==='ArrowUp'?-1:1);return
 }
 if(page==='gallery'&&['KeyW','KeyS','ArrowUp','ArrowDown'].includes(k)){
  const nVis=selectableCount(),cols=Math.ceil(nVis/2);
  cursor=cursor>=nVis?0:(cursor+cols)%nVis;
  sound('nav');return
 }
 if(['KeyW','KeyA','ArrowUp','ArrowLeft'].includes(k))navigate(-1);
 if(['KeyS','KeyD','ArrowDown','ArrowRight'].includes(k))navigate(1);
 if(['Space','Enter','NumpadEnter','KeyF'].includes(k))accept()
});
window.addEventListener('keyup',e=>{keys.delete(e.code);if(e.code==='KeyG'&&held?.keyboard)releaseAttack()});
window.addEventListener('blur',()=>{keys.clear();if(page==='fight'){if(online()){if(players.length<=2)onlineAction(0)}else change('pause')}});
function target(e){
 let b=screenGame.getBoundingClientRect(),x=(e.clientX-b.left)*640/b.width,y=(e.clientY-b.top)*360/b.height;
 return targets.find(a=>x>=a.x&&x<a.x+a.w&&y>=a.y&&y<a.y+a.h)
}
screenGame.onpointermove=e=>{
 if(e.pointerType==='touch')return;
 if(page==='fight'){if(!watching())setPointer(e);return}
 const a=target(e);screenGame.style.cursor=a?'pointer':'default';
 if(a&&a.n>=0&&cursor!==a.n){cursor=a.n;sound('nav')}
};
screenGame.oncontextmenu=e=>{if(page==='select'||page==='gallery'||page==='fight')e.preventDefault()};
screenGame.onpointerdown=e=>{
 if(page==='fight'){if(watching()){back();return}if(e.pointerType!=='touch')pointerAttack(e);return}
 if(e.button===2&&(page==='select'||page==='gallery')){
  const a=target(e);
  if(a&&a.n>=0&&a.n<selectableCount())cursor=a.n;
  if(cursor<selectableCount())stepPreviewSkin(visibleIdAt(cursor),1);
  return
 }
 if(e.button!==0)return;
 const a=target(e);
 if(a){
  if(a.action)a.action();
  else if(a.n===-1)back();
  else if(a.n===-10)stepPreviewSkin(visibleIdAt(cursor),-1);
  else if(a.n===-11)stepPreviewSkin(visibleIdAt(cursor),1);
  else if(a.n<=-20)setPreviewSkin(visibleIdAt(cursor),-20-a.n);
  else accept(a.n)
 }
};
function footer(str='↑ ↓  ELEGIR      ENTER  ACEPTAR      ESC  VOLVER'){
 rect(ctx,0,336,640,24,ink);rect(ctx,0,335,640,1,'#68607b');
 if(tactile&&!(page==='fight'&&watching()))str=page==='fight'?'PALANCA APUNTA / TOCA GOLPE, FUERTE, ESP. O EXTRA':page==='vs'?'TOCA PARA EMPEZAR':page==='select'||page==='gallery'?'TOCA PERSONAJE / TOCA < > ASPECTO':'TOCA UNA OPCIÓN';
 label(str,320,345,1,paper);
 if(page!=='home'&&page!=='fight'){
 label('< VOLVER',14,345,1,gold,'left');targets.push({x:0,y:336,w:82,h:24,n:-1})
 }
}
function plaque(x,y,w,h,fill,border=ink){
 for(let i=0;i<h;i++){
 let k=Math.floor((h/2-i)/4);
 rect(ctx,x-w/2+k,y+i,w,1,border);
 if(i>=2&&i<h-2)rect(ctx,x-w/2+k+2,y+i,w-4,1,fill)
 }
}
function banner(str,y){
 plaque(320,y,Math.max(145,str.length*13+28),30,ink);
 label(str,320,y+8,2,gold,'center',1)
}
function buttons(y,w=212,gap=32){
 list().forEach((v,i)=>{
 let sel=i===cursor,b=y+i*gap,wide=w+(sel?12:0);
 plaque(320,b+3,wide,27,'#0c1024');
 plaque(320,b,wide,27,sel?gold:'#20223b');
 if(sel){
 rect(ctx,326-wide/2,b+2,wide-5,2,'#ffec85');
 rect(ctx,316-wide/2,b+22,wide-4,3,orange);
 for(let d of [-1,1]){
 let x=320+d*(wide/2+13+Math.round(Math.sin(now*6)*2));
 line(ctx,x,b+6,x-d*6,b+13,ink,7);line(ctx,x,b+20,x-d*6,b+13,ink,7);
 line(ctx,x,b+6,x-d*6,b+13,gold,3);line(ctx,x,b+20,x-d*6,b+13,gold,3)
 }
 }
 label(v,320,b+7,2,sel?ink:paper,'center',1);
 targets.push({x:320-wide/2,y:b,w:wide,h:gap,n:i})
 })
}
function showcase(t){
 if(!homePair)rollHome();
 backdrop(t);
 for(let i=0;i<2;i++){
 const p=roster[homePair[i]]||roster[i];
 let x=i?521:119;
 oval(ctx,x,314,p.id===2?48:70,9,'#231a369c');
 const pose=p.id===0?(t%8>6.8?'cap':t%8<5?'taunt':'idle'):(t%8>6.2?'taunt':'idle');
 fighter(p,x,314,181,i?-1:1,pose,0,t+i)
 }
}
function sheet(x,y,w,h){
 rect(ctx,x,y+4,w,h,ink);rect(ctx,x,y,w,h,ink);rect(ctx,x+3,y+3,w-6,h-6,'#272940');
 rect(ctx,x+4,y+4,w-8,2,'#575774')
}
function drawSkinBar(who,x,y,col){
 if(!who)return;
 const listS=skinList(who.id),cur=clampSkin(who.id,previewSkins[who.id]);
 rect(ctx,x-71,y,142,21,ink);rect(ctx,x-69,y+2,138,17,'#1d2038');rect(ctx,x-69,y+2,138,1,'#4d5072');
 label('<',x-61,y+7,1,gold,'center',1);label('>',x+61,y+7,1,gold,'center',1);
 targets.push({x:x-71,y,w:24,h:21,n:-10},{x:x+47,y,w:24,h:21,n:-11});
 label(listS[cur].name,x,y+3,1,col);
 const step=18,x0=x-((listS.length-1)*step)/2;
 listS.forEach((sk,k)=>{
  const sx=Math.round(x0+k*step)-7,sy=y+12,act=k===cur;
  rect(ctx,sx-1,sy-1,16,8,act?gold:'#4e5273');
  rect(ctx,sx,sy,7,6,sk.sw[0]);rect(ctx,sx+7,sy,7,6,sk.sw[1]);
  targets.push({x:sx-2,y:sy-2,w:18,h:11,n:-20-k})
 })
}
function galleryScreen(t){
 const col=gold;
 backdrop(t);rect(ctx,0,0,640,336,'#13173c66');banner('GALERÍA',15);
 const ids=visibleIds(),nVis=ids.length,who=cursor>=nVis?null:roster[ids[cursor]];
 const names=list(),bw=37;
 names.forEach((v,i)=>{
 const fid=ids[i];
 const cols=Math.ceil(names.length/2),row=Number(i>=cols),count=row?names.length-cols:cols;
 const x=320+(i-row*cols-(count-1)/2)*Math.min(40,310/cols),y=53+row*57,sel=i===cursor;
 rect(ctx,x-18,y,bw,55,ink);rect(ctx,x-16,y+2,bw-4,51,sel?col:'#474865');
 if(i<nVis)portrait(roster[fid],x-17,y+4,35,36,previewSkins[fid]);
 else label('?',x,y+9,4,sel?ink:paper,'center',2);
 menuText(i===nVis?'Azar':roster[fid].short||v,x,y+46,8,sel?ink:paper,'center',34);
 targets.push({x:x-18,y,w:bw,h:55,n:i})
 });
 if(who){
 sheet(476,100,148,185);label('HABILIDADES',550,115,1,gold);
 skills.forEach((s,i)=>label(['LADO','W / DIAG','CENTRO','ABAJO','T','Y'][i]+' / '+skillName({p:who},i),489,143+i*20,1,paper,'left'))
 }
 sheet(183,169,274,155);
 if(who){
 const titleLine=who.name+' / '+who.alias;
 label(titleLine,320,178,titleLine.length>20?1:2,col,'center',1);
 who.bio.forEach((s,i)=>label(s,320,198+i*10));
 ['Peso','Fuerza','Velocidad','Defensa','Salto','Alcance','Dificultad'].forEach((n,i)=>{
 const y=234+i*12;
 label(n,205,y,1,paper,'left');
 for(let k=0;k<10;k++)rect(ctx,292+k*12,y,10,7,k<who.stats[i]?col:ink);
 label(who.stats[i],428,y)
 })
 }else{label('Sorpresa',320,210,3,gold);label('Se elegirá al confirmar',320,255)}
 if(who){
  oval(ctx,89,273,63,7,'#13172c99');
  fighter(who,89,274,3,1,!who.id?'taunt':'idle',0,t,false,false,null,previewSkins[who.id]);
  drawSkinBar(who,89,306,col)
 }
 footer('← → PERSONAJE   /   CLIC DER. O Q E ASPECTO')
}
function versus(t){
 if(stage===1)streetView(t);else if(stage===2)vargasView(t);else if(stage===3)stadiumView(t);else if(stage===4)rooftopView(t);else backdrop(t);rect(ctx,0,0,640,336,'#10102a66');
 banner(stageNames[stage],16);plaque(320,63,246,21,ink);label((party()||online()&&(choices.length>2||teams()))?formats[rules.format][0]+' / '+rules.lives+' VIDAS':stage===1?'KO POR LOS LADOS O POR ARRIBA':tactile?'SALTO X2 / ESPECIAL ↑ RESCATE':'ESPACIO X2 / MAYÚS + CLIC ↑ RESCATE',320,70,1,paper);
 if(party()||choices.length>2||teams())lineup(t);else{
 choices.forEach((n,i)=>{
 let x=i?489:151;
 fighter(roster[n],x,262,3,i?-1:1,'idle',0,t+i,false,false,null,choiceSkins[i]||0);
 plaque(x,269,192,42,ink);label(roster[n].name,x,280,n===15?1:n>=9?2:3,i?blue:gold,'center',2)
 });
 label('VS',320,148,9,ink,'center',3);label('VS',320,142,9,orange,'center',3);
 }
 if(online()){footer('PREPÁRATE');if(!net.side&&age>2.1)startFight();return}
 footer('ENTER O CLIC  COMENZAR');targets.push({x:0,y:0,w:640,h:336,n:0});
 if(age>2.1)startFight()
}
function help(){
 if(tactile)return touchHelp();
 backdrop(0);sheet(48,11,544,311);banner('CONTROLES',19);
 if(typeof openPadConfig==='function'){
  rect(ctx,454,19,126,24,ink);rect(ctx,456,21,122,20,gold);
  label('CONFIGURAR MANDO',517,28,1,ink,'center',1);
  menuAction(454,19,126,24,openPadConfig)
 }
 const rows=[
 ['A / D   y   S','Mantén para correr / bajar de plataforma o caer rápido'],
 ['Espacio','Salto y segundo salto en el aire'],
 ['Clic izquierdo','Apunta desde tu personaje. Mantén y suelta para cargar'],
 ['Cerca / lado','Combo de tres clics / directo o embestida al correr'],
 ['Arriba / abajo','Gancho o patada baja. En el aire sube o pica'],
 ['Mayús + clic','Especial según la mira. También vale el clic derecho'],
 ['W / botón central','Rueda, pan, caca, almohada, puzle, contra o rezo'],
 ['Centro / abajo','Corona, colada o galleta / flexión, barrida o mordida'],
 ['Especial ↑','Recuperación desde suelo o aire. S baja de plataforma'],
 ['R / X','Mantén el escudo / esquiva en suelo o aire'],
 ['C o R + clic','Agarra de cerca y apunta para lanzar al rival'],
 ['T / Y','Definitiva con 100 de energía / burla'],
 ['Mando (1-4P)','Stick, A golpe/carga, B esp., X/Y salto, LT/RT escudo, C-Stick']];
 rows.forEach(([key,desc],i)=>{
 label(key,68,58+i*18,1,i===5?gold:blue,'left',1);
 label(desc,223,58+i*18,1,paper,'left')
 });
 label('Toque corto de salto = Short Hop / R al caer = Tech / P en selector = 2-4P local.',320,298,1,gold);
 footer('ESC  VOLVER')
}
function render(t){
 targets=[];
 switch(page){
 case 'room':roomScreen(t);break;
 case 'waiting':backdrop(t);banner(net.status,125);buttons(195);footer();break;
 case 'home':titleMenu(t);break;
 case 'settings':optionsMenu(t);break;
 case 'select':battleSelect(t);break;
 case 'gallery':galleryScreen(t);break;
 case 'stage':stagePicker(t);break;
 case 'vs':versus(t);break;
 case 'controls':help();break;
 case 'padconfig':drawPadConfig(t);break;
 case 'fight':arena(elapsed);break;
 case 'ko':case 'pause':
 if(page==='ko'&&(party()||players.length>2||teams())){
  partyResult(t);
  if(online()){
   for(let s=0;s<4;s++)if(net.humans[s])drawChatBubble(s,110+s*140,48);
   drawQuickChatBar(308);
  }
  return
 }
 if(page==='ko')backdrop(t);else arena(elapsed);rect(ctx,0,0,640,336,'#070d24ad');
 if(page==='pause'&&mode==='training'){banner('ENTRENAMIENTO',10);buttons(47,310,29);footer('ENTER CAMBIAR   /   ESC CONTINUAR');break}
 const koWinTag=online()&&kothActive()&&net.koth.lastWinner>=0?' J'+(net.koth.lastWinner+1):(winner?.i&&mode==='cpu'?' CPU':' J'+((winner?.i||0)+1));
 banner(page==='pause'?'PAUSA':!winner?'EMPATE':'KO! GANA '+winner.p.name+koWinTag,page==='ko'&&online()&&kothActive()?28:65);
 if(page==='ko'&&online()&&kothActive()){
  plaque(320,66,430,22,ink,gold);
  label('SIGUIENTE: '+kothSpecLabel(),320,73,1,gold)
 }
 if(page==='ko'){
 players.forEach(f=>{
 const won=f===winner,x=f.i?522:118;
 const pose=f.p.id===0?(won?'taunt':'back'):(won?'win':'lose');
 fighter(f.p,x,272,168,f.i?-1:1,pose,0,t,false,false,f);
 plaque(x,276,144,44,ink,won?gold:ink);
 label(f.p.short||f.p.name,x,282,1,won?gold:paper,'center',1);
 label('KO '+(f.stats?.kos||0)+' / DANO '+(f.stats?.dmg||0)+'%',x,295,1,paper);
 label('MAX COMBO '+(f.stats?.maxCombo||0),x,307,1,blue)
 });
 if(online()){
  for(let s=0;s<4;s++)if(net.humans[s])drawChatBubble(s,118+s*135,104);
  drawQuickChatBar(312)
 }
 }
 buttons(page==='ko'&&online()&&kothActive()?102:122,232,37);footer(page==='ko'&&online()?'1-6 CHAT RAPIDO    ENTER ACEPTAR    ESC CAMBIAR':undefined);break;
 case 'exit':
 backdrop(t);sheet(125,94,390,164);label('Hasta otra!',320,124,3,gold,'center',1);
 label('Puedes cerrar esta pestaña.',320,170);buttons(202);footer();break
 }
}
let last=performance.now();
function frame(ms){
 const dt=Math.max(0,Math.min(.06,(ms-last)/1000));last=ms;age+=dt;now+=dt;
 if(typeof pollGamepads==='function')pollGamepads(dt);
 if(page==='fight'&&(!online()||!net.side)){
 let remaining=dt*(mode==="training"?labRates[lab.rate]:1);while(remaining>0&&page==='fight'){let step=Math.min(remaining,1/120);tick(step);remaining-=step}
 }else if(page==='fight'&&typeof interpolateClient==='function'){
 interpolateClient(dt);
 }
 chargeAudioSfx();menuMusic();render(now);networkFrame(ms);requestAnimationFrame(frame)
}

