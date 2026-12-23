'use strict';
// Tema original de menú. Un solo reloj para bajo, acordes, batería y melodía.
let musicLevel=2,menuMix,beatTime=0,beatIndex=0,noiseBuffer;
try{const n=Number(localStorage.fcMusic);if(Number.isInteger(n)&&n>=0&&n<=4)musicLevel=n}catch{}
function musicVolume(delta=1){
 musicLevel=(musicLevel+delta+5)%5;
 try{localStorage.fcMusic=musicLevel}catch{}
 menuMusic()
}
function unlockMenuAudio(){
 if(!enabled)return;
 try{
  audio??=new AudioContext();
  if(audio.state==='suspended')audio.resume().catch(()=>{});
  menuMusic()
 }catch{}
}
for(const event of ['pointerdown','keydown'])window.addEventListener(event,unlockMenuAudio,true);
document.addEventListener('visibilitychange',()=>menuMusic());
function menuMusic(){
 if(!audio)return;
 const t=audio.currentTime;
 const active=enabled&&musicLevel&&!document.hidden&&['home','settings','controls','gallery','select','stage','room','waiting'].includes(page);
 if(!active&&!menuMix)return;
 if(!menuMix){
  menuMix=audio.createGain();menuMix.gain.value=0;menuMix.connect(audio.destination);
  noiseBuffer=audio.createBuffer(1,Math.floor(audio.sampleRate*.16),audio.sampleRate);
  const data=noiseBuffer.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 }
 const level=active?musicLevel*.062:0;
 if(menuMix.level!==level){
  menuMix.gain.setTargetAtTime(level,t,level?.09:.035);menuMix.level=level
 }
 if(!active||audio.state!=='running')return;
 if(beatTime<t)beatTime=t+.025;
 const step=60/124/4;
 while(beatTime<t+.16){
  menuBeat(beatIndex,beatTime,step);beatIndex=(beatIndex+1)%256;beatTime+=step
 }
}
function menuBeat(index,at,step){
 const pos=index%16,bar=Math.floor(index/16);
 const chord=[[38,53,57,60,64],[34,53,57,62,65],[41,52,57,60,65],[36,52,55,60,62],
  [38,53,57,60,64],[34,53,57,62,65],[31,53,58,62,65],[33,52,55,61,64]][bar%8];
 function note(type,midi,amp,len,delay=0){
  const t=at+delay,g=audio.createGain(),noise=type==='noise';
  const o=noise?audio.createBufferSource():audio.createOscillator();
  if(noise)o.buffer=noiseBuffer;
  else{
   o.type=type;
   o.frequency.setValueAtTime(midi?440*2**((midi-69)/12):146,t);
   if(!midi)o.frequency.exponentialRampToValueAtTime(43,t+.09)
  }
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(amp,t+.005);
  g.gain.exponentialRampToValueAtTime(.0001,t+len);
  o.connect(g);g.connect(menuMix);o.start(t);o.stop(t+len+.01)
 }
 if([0,6,8].includes(pos)||pos===14&&bar%2)note('sine',0,.47,.23);
 if(pos===4||pos===12){note('noise',0,.15,.145);note('triangle',53,.14,.12)}
 if(pos%2===0)note('noise',0,pos%4?.054:.024,pos%4?.073:.038);
 if([0,3,6,8,11,14].includes(pos))note('triangle',chord[0]+(pos===6?12:pos===11?7:0),.26,.36);
 if([2,7,10].includes(pos))chord.slice(1).forEach((m,i)=>note('triangle',m,.066,.38,i*.008));
 const seq=bar%2?[3,0,2,0,4,0,0,0,2,0,0,1,0,0,0,0]:[1,0,0,2,0,3,0,0,4,0,3,0,0,2,0,0];
 const k=seq[pos];
 if(k&&bar%8!==7){
  const pitch=chord[k]+12+(bar>=8&&pos===8?12:0);
  note('triangle',pitch,.122,.47);note('sine',pitch,.042,.56,step*3)
 }
 if(bar%8===7&&pos%3===0)note('triangle',[76,73,69,67,64,69][pos/3],.11,.39)
}
