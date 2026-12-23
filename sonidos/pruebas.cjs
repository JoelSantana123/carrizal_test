const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const tab=await browser.newPage();
  const errors=[];
  tab.on('pageerror',e=>errors.push(e.message));
  await tab.goto(pathToFileURL(path.resolve(__dirname,'../Fighting-Carrizal.html')).href);
  await tab.keyboard.press('ArrowDown');
  await tab.evaluate(()=>{window.requestAnimationFrame=()=>{}});
  await tab.waitForTimeout(100);
  console.log(await tab.evaluate(()=>{
   enabled=true;mode='training';stage=2;
   const check=(id,key,name,frames=100)=>{
    choices=[id,1];startFight();players[1].x=510;recentSfx.clear();
    input(key);
    for(let i=0;i<frames;i++)tick(1/120);
    if(!recentSfx.has(name))throw Error(name+' '+[...recentSfx.keys()])
   };
   check(0,'KeyW','hojas');
   check(3,'KeyW','pillow');
   check(4,'KeyH','mini');
   check(6,'KeyW','campana');
   check(8,'KeyW','brote');
   check(9,'KeyH','jaula');
   check(9,'KeyH','canario',143);
   check(10,'KeyH','suela');
   check(10,'KeyL','aro');
   check(11,'KeyL','alas');
   for(const [id,x,frames,expected] of [
    [10,206,28,['nudillos','patada','balon']],
    [9,212,34,['manopla','felpa','relleno']]
   ]){
    choices=[id,1];startFight();players[1].x=x;
    const play=sound,heard=[];
    sound=k=>{heard.push(k);play(k)};
    try{
     for(const key of expected){
      heard.length=0;input('KeyF');
      for(let j=0;j<frames;j++)tick(1/120);
      if(!heard.includes(key)||heard.some(k=>['metal','clink','tip','crush','thump','padel','bell'].includes(k)))
       throw Error(key+' '+heard.join(','))
     }
    }finally{sound=play}
   }
   for(let id=0;id<12;id++){
    const f={p:{id},crutch:true};
    for(let k=0;k<4;k++){
     const m={name:'aerial'+k,row:k};
     const key=hitSfx(f,m,10,false,true);
     if(!muestras[key]||hitSfx(f,m,10,true,true)!=='guardia')throw Error('Aéreo '+id+' '+k);
     if(k<3&&!muestras[hitSfx(f,{powered:true,k},16,false,true)])throw Error('Cargado '+id+' '+k)
    }
   }
   for(const k of Object.keys(muestras)){
    sound(k);
    if(!soundsSfx.get(k)?.length)throw Error(k)
   }
   return soundsSfx.size+' muestras comprobadas'
  }));
  if(errors.length)throw Error(errors.join('\n'))
 }finally{await browser.close()}
})()
