
const soundsSfx=new Map(),chargingSfx=new Map(),recentSfx=new Map();
function prepareSfx(key){
 if(soundsSfx.has(key))return;
 const data=muestras[key];
  const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0));
  const pcm=new Int16Array(bytes.buffer,44);
  const buffer=audio.createBuffer(1,pcm.length,44100);
  const channel=buffer.getChannelData(0);
  for(let i=0;i<pcm.length;i++)channel[i]=pcm[i]/32768;
  soundsSfx.set(key,buffer)
}
function playSfx(key,offset=0){
 if(!enabled||!audio||!Object.hasOwn(muestras,key))return;
 prepareSfx(key);
 const now=audio.currentTime;
 if(key!=='charge'&&now-(recentSfx.get(key)??-1)<.021)return true;
 recentSfx.set(key,now);
 const node=audio.createBufferSource(),gain=audio.createGain();
 node.buffer=soundsSfx.get(key);gain.gain.value=.29;
 if(['swing','whizz','hit','kick','tap','slam','nudillos','directo','manopla','felpa','pico','patada','roce','talon','gancho','peso'].includes(key))
  node.playbackRate.value=.965+Math.random()*.07;
 node.connect(gain);gain.connect(audio.destination);node.start(now,offset);
 return {node,gain}
}
function chargeAudioSfx(){
 const active=page==='fight'&&enabled&&!document.hidden?players.filter(f=>f.pose==='charge'&&f.ground&&!f.stun&&!f.move&&!f.ledge&&f.lives):[];
 for(const [f,v] of chargingSfx){
  if(active.includes(f)&&f.phase<1)continue;
  const t=audio.currentTime;
  v.gain.gain.setTargetAtTime(0,t,.006);v.node.stop(t+.028);
  chargingSfx.delete(f)
 }
 for(const f of active)if(!chargingSfx.has(f)&&f.phase<1){
  const voice=playSfx('charge',.79*Math.max(0,f.phase));
  if(voice)chargingSfx.set(f,voice)
 }
}
document.addEventListener('visibilitychange',chargeAudioSfx);
// Orden de heavyBook y airRowNames. Un solo material por contacto.
const heavySounds=[
 ['gancho','gancho','talon'], ['padel','padel','padel'],
 ['peso','mordisco','chola'], ['muleta','pillow','muleta'],
 ['tambor','roce','tambor'], ['cristal','padel','cristal'],
 ['chola','campana','chola'], ['peso','gancho','peso'],
 ['ramas','ramas','ramas'], ['relleno','relleno','relleno'],
 ['talon','talon','talon'], ['pico','alas','alas'],
 ['gancho','gancho','talon'],
 ['gancho','gancho','talon'],
 ['cristal','cristal','cristal'],
 ['gancho','gancho','directo']
];
const aerialSounds=[
 ['gancho','directo','talon','peso'], ['directo','padel','gancho','peso'],
 ['orejas','mordisco','patada','crujido'], ['pillow','muleta','plastico','pillow'],
 ['roce','plastico','chola','peso'], ['padel','cristal','talon','peso'],
 ['chola','chola','chola','peso'], ['gancho','patada','peso','peso'],
 ['patada','patada','talon','crujido'], ['orejas','felpa','relleno','relleno'],
 ['talon','talon','talon','talon'], ['alas','pico','alas','peso'],
 ['plastico','patada','talon','peso'],
 ['patada','patada','talon','peso'],
 ['cristal','patada','talon','cristal'],
 ['gancho','directo','talon','peso']
];
function hitSfx(f,m,damage,block,strong){
 if(block)return 'guardia';
 const id=f.p.id,n=m.name;
 if(n==='washer')return 'tambor';
 // rumHit ya reproduce la rotura y el corte.
 if(id===5&&f.glass&&(m.powered?m.k!==1:isRum(n)))return null;
 if(m.powered)return m.weak?'nudillos':heavySounds[id][m.k];
 if(m.row!=null&&m.row<4&&n==='aerial'+m.row){
  if(id===3&&m.row===1&&!f.crutch)return 'nudillos';
  return aerialSounds[id][m.row]
 }
 switch(id){
 case 15:
  if(n==='duoCube')return 'plastico';
  if(n==='duoSpin'||n==='aerial4')return 'patada';
  if(n==='lowKick')return 'directo';
  if(n==='cross'||n==='jab')return damage<=2?'manopla':'nudillos';
  break;
 case 0:
  if(n==='hat')return 'roce';
  if(n==='wheel')return 'peso';
  break;
 case 1:
  if(n==='bread')return 'crujido';
  if(n==='rise'||n==='rescue')return 'padel';
  break;
 case 2:
  if(n==='bite')return 'mordisco';
  if(n==='jab'||n==='cross')return 'manopla';
  break;
 case 3:
  if(n==='rise'||n==='rescue')return 'pillow';
  if(f.crutch&&['jab','cross','hook','lowKick'].includes(n))return 'muleta';
  break;
 case 4:
  if(n==='cloth')return 'roce';
  if(n==='puzzle'||n==='tablet')return 'plastico';
  if(n==='lowKick')return 'chola';
  break;
 case 5:
  if(isRum(n))return 'cristal';
  break;
 case 6:
  if(['clog','flyingClog','lowKick'].includes(n))return 'chola';
  if(n==='cake')return 'manopla';
  break;
 case 7:
  if(strong&&['hook','rise','rescue','ult'].includes(n))return 'peso';
  break;
 case 8:
  if(n==='chip')return 'crujido';
  if(['mint','vine','rescue','aroma'].includes(n))return 'ramas';
  break;
 case 9:
  if(n==='stool')return 'plastico';
  if(n==='cage')return 'jaula';
  if(n==='bird')return 'pico';
  if(n==='jab'||n==='bear'||n==='ult')return 'manopla';
  return strong||n==='hook'?'relleno':'felpa';
 case 10:
  if(['pass','bouncePass','dunkBall','ult'].includes(n))return 'balon';
  if(['rise','kickFinish'].includes(n))return 'talon';
  if(['kick','cross','slide','lowKick'].includes(n))return 'patada';
  break;
 case 11:
  if(['jab','cross','hook','ult'].includes(n))return strong?'alas':'pico';
  if(n==='rescue'||n==='rise')return 'alas';
  break;
 case 12:
  if(n==='filmWhip')return 'roce';
  if(n==='instaStone')return 'peso';
  if(n==='cineFlash')return 'cristal';
  if(n==='cineHolo')return 'palmas';
  if(n==='lowKick'||n==='rise'||n==='rescue')return 'patada';
  break;
 case 13:
  if(n==='moyaScooter')return 'metal';
  if(n==='gtaHub')return 'peso';
  if(n==='moyaKiss')return 'palmas';
  if(n==='lowKick'||n==='rise'||n==='rescue')return 'patada';
  break;
 case 14:
  if(n==='jdCape'||n==='rise'||n==='ult')return 'cristal';
  if(n==='cross'||n==='hook'||n==='lowKick'||n==='jdPearl')return 'patada';
  if(n==='jdPrompt')return 'plastico';
  break;
 }
 if(n==='lowKick'||n==='sweep')return 'patada';
 return strong?'gancho':damage<=6?'nudillos':'directo'
}
