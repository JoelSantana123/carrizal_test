'use strict';
const formats=[
 ['Duelo 1 vs 1',[0,1]],['1 vs 1 vs 1',[0,1,2]],['FFA de 4',[0,1,2,3]],
 ['Equipos 2 vs 2',[0,0,1,1]],['Equipos 2 vs 1',[0,0,1]],['Desafío 1 vs 3',[0,1,1,1]]
];
const rules={format:0,watch:false,lives:3,humans:1,cpuLevel:1};
const cpuLevelNames=['Fácil','Normal','Difícil','Jefe'];
const party=()=>mode==='party';
const groups=()=>formats[rules.format][1];
const teams=()=>(party()||online())&&rules.format>=3;
const sideOf=i=>teams()?groups()[i]:i;
const cpuSlot=i=>online()?(kothActive()?(roomSlotOf(i)<0||!net.humans[roomSlotOf(i)]):!net.humans[i]):(party()?(rules.watch||i>=rules.humans):i!==0);
const watching=()=>online()?(isKothSpectator()||!players[mine()]?.lives):(party()&&(rules.watch||!players.some(f=>!cpuSlot(f.i)&&f.lives>0)));
const slotName=i=>{
 if(cpuSlot(i))return 'CPU'+(i+1);
 if(online()){
  const rs=roomSlotOf(i);
  return rs===myRoomSlot()?'TÚ':'J'+(rs+1);
 }
 return party()&&rules.humans>1?'J'+(i+1):'TÚ';
};
const tint=i=>teams()?['#ff7569',blue][sideOf(i)]:[gold,blue,'#ff82bc','#8fff93'][i];
const teamName=i=>sideOf(i)?'AZUL':'ROJO';
const competitors=()=>players.filter(f=>f.lives>0);
const enemies=(f,b)=>b.lives>0&&sideOf(f.i)!==sideOf(b.i);
function nearestEnemy(f,point=f){
 let best,fallback,score=Infinity;
 for(const b of players){
  if(!enemies(f,b))continue;
  if(!fallback)fallback=b;
  const dx=b.x-point.x,dy=b.y-point.y;
  const d=dx*dx+(point===f?dy:Math.max(0,-dy,dy-hurtHeight(b)))**2;
  if(d<score){score=d;best=b}
 }
 return best||fallback
}
// Los impactos son independientes, pero los objetos y el impulso del ataque se crean una sola vez.
function strikeGroup(f,active){
 const m=f.move;
 if(!m||m.hit&&!m.contacts)return;
 if(players.length===2||m.name==='bite'){
  const target=nearestEnemy(f);
  if(target)strike(f,target);
  return
 }
 m.contacts??=[];
 let anyHit=!!m.hit;
 for(const b of active){
  if(!enemies(f,b))continue;
  const last=m.contacts[b.i]||{};
  m.hit=last.hit;m.first=last.first;m.finisher=last.finisher;m.lastTick=last.lastTick;if(m.name==="fiesta")m.last=last.last;
  strike(f,b);
  m.contacts[b.i]={hit:m.hit,first:m.first,finisher:m.finisher,lastTick:m.lastTick,last:m.last};
  anyHit||=!!m.hit
 }
 m.hit=anyHit
}
function lineup(t){
 choices.forEach((id,i)=>{
  const x=320+(i-(choices.length-1)/2)*153,c=tint(i);
  oval(ctx,x,253,57,6,'#16193199');
  fighter(roster[id],x,253,page==='ko'?85:142,i<choices.length/2?1:-1,'idle',0,t+i,false,false,null,choiceSkins[i]||0);
  plaque(x,261,142,page==='ko'?52:45,ink,c);
  label(id===10||id===14||id===15?roster[id].short:roster[id].name,x,268,2,paper,'center',1);
  label(slotName(i)+(teams()?' / '+teamName(i):'')+(page==='ko'?' / '+(players[i].lives||'KO'):''),x,289,1,c);
  if(page==='ko'&&players[i]?.stats)label('KO '+(players[i].stats.kos||0)+' / '+(players[i].stats.dmg||0)+'% / C'+(players[i].stats.maxCombo||0),x,301,1,paper)
 })
}
function partyHud(t){
 const w=620/players.length;
 for(const f of players){
  const x=10+w*f.i,c=tint(f.i);
  ctx.save();if(!f.lives)ctx.globalAlpha=.55;
  plaque(x+w/2,6,w-6,43,ink,c);
  portrait(f.p,x+8,10,35,32,f.skin);
  label(slotName(f.i)+' '+(f.p.short||f.p.name),x+47,12,1,c,'left');
  for(let i=0;i<f.lives;i++)rect(ctx,x+47+i*8,27,6,7,c);
  label(f.lives?f.damage+'%':'KO',x+w-34,24,2,f.damage>=100?'#ff785f':paper,'center',1);
  rect(ctx,x+45,41,(w-58)*f.energy/100,3,f.energy>=100?gold:c);
  rect(ctx,x+45,38,(w-58)*Math.max(0,f.shield)/100,1,paper);
  if(f.lives){
   const info=f.p.id===14?(f.jdEnchant>0?'ENCANTADA '+Math.ceil(f.jdEnchant)+'S':''):f.p.id===12?(f.cameraMode?'CAMARA LISTA!':''):f.p.id===9?(f.plushReady?'OSITO LISTO!':f.plushFill?'OSITO '+f.plushFill+'/3':''):
    f.p.id===7?'GEMAS '+(f.armed||f.gems):f.p.id===6?'TORTITAS '+f.cakes:
    f.p.id===5?f.glass?'ROTA '+Math.ceil(f.glass)+' S':'RON '+f.wear+'%':f.p.id===3?'CORNETTO '+Math.floor(f.cornetto)+'%':'';
   if(info){plaque(x+w/2,50,98,14,ink);label(info,x+w/2,54,1,c)}
  }
  ctx.restore()
 }
 if(burst&&t-burst.at<1)banner(slotName(burst.i)+' FUERA!',54);
 if(!burst?.final)competitors().forEach(offscreen);
 if(!watching()){
  const me=players[mine()]||players[0];
  if(me){skillHud(me);aimHud(me);if(tactile)updatePad(me)}
  footer('A D MOVER   ESPACIO SALTO   CLIC GOLPE   ESC PAUSA')
 }else{
  footer('ESPECTADOR   /   ESC O CLIC PARA PAUSAR');
  plaque(320,304,258,22,ink);
  label((rules.watch?'SOLO CPU':'ESPECTADOR')+' / '+competitors().length+' EN PIE',320,311,1,gold)
 }
}
function partyResult(t){
 backdrop(t);rect(ctx,0,0,640,336,'#10132baa');
 banner(!winner?'EMPATE':teams()?'GANA EL EQUIPO '+teamName(winner.i):'GANA '+winner.p.name+' / '+slotName(winner.i),20);
 lineup(t);
 buttons(65,250,33);footer()
}
