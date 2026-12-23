// Ejecutar con Node, Playwright y Chrome tras node empaquetar.cjs.
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const tab=await browser.newPage();
  const errors=[];
  tab.on('pageerror',e=>errors.push(e.message));
  await tab.goto(pathToFileURL(path.resolve(__dirname,'Fighting-Carrizal.html')).href);
  await tab.evaluate(()=>{window.requestAnimationFrame=()=>{};enabled=false});
  await tab.waitForTimeout(120);
  console.log(await tab.evaluate(()=>{
   const check=(ok,name)=>{if(!ok)throw Error(name)};
   const steps=n=>{for(let i=0;i<n;i++)tick(1/120)};
   accept(0);
   check(page==='select'&&choices.length===2,'Acceso directo al elenco');
   for(let format=0;format<formats.length;format++){
    check(choices.length===formats[format][1].length,'Plazas por formato');
    render(0);matchRule(0)
   }
   matchRule(0,3);matchRule(1);matchRule(2);matchRule(3);
   accept(10);accept(11);editSlot(0);accept(2);
   check(choices[1]===11&&choices[0]===2,'Edición de plazas');
   quickFight();
   check(page==='fight'&&players.length===4&&players.every(f=>f.lives===4&&cpuSlot(f.i))&&stage===1,'Equipos con CPU');
   Object.assign(rules,{format:0,watch:false,lives:3});
   change('home');accept(1);accept(11);quickFight();
   check(page==='fight'&&mode==='training'&&players[0].p.id===11,'Acceso a entrenamiento');
   mode='training';stage=2;lab.boxes=true;
   check(heavyImages.every(img=>img.naturalWidth===1254),'Hojas de potencia');
   check(plushArt[2].naturalWidth>0,'Poses de puñetazo de Marucoñeco');
   let count=0;
   for(let id=0;id<roster.length;id++)for(const zone of ['side','up','down'])for(const dir of [-1,1])for(const c of [0,1])for(const near of [true,false]){
    choices=[id,0];startFight();
    const [a,b]=players;
    a.x=320;a.face=dir;b.x=a.x+dir*(near?(zone==='up'?52:80):302);
    a.pose='charge';a.phase=c;a.chargeDir=zone;render(0);
    beginHeavy(a,{zone},c);
    steps(Math.ceil(120*a.move.start)+2);render(elapsed);
    steps(110);
    check(Number.isFinite(b.damage)&&(b.damage>0)===near,[id,zone,dir,c,near,b.damage]);
    count++
   }
   choices=[11,0];
   check(hangingBirds.naturalWidth===1254,'Poses de agarre');
   for(const side of [-1,1])for(const action of ['jump','attack','normal','roll','drop']){
    startFight();const [f,b]=players;f.skin=Number(side>0);
    f.ground=null;f.x=decks[0][side<0?0:1]+side*16;f.y=350;f.vy=30;
    check(tryGrabLedge(f,b,false)&&f.ledge===side,'Agarre de la bandada');
    steps(45);render(elapsed);ledgeAction(f,action);
    for(let i=0;i<10;i++){steps(5);render(elapsed)}
    check(!f.climb&&!f.ledge&&Number.isFinite(f.x+f.y),'Salida del borde '+action)
   }
   startFight();
   {
    const [f,b]=players;b.x=70;input('KeyH');steps(145);
    check(shots.length===4&&shots.every(s=>s.rest),'Cuatro pizcos en el suelo');
    for(const s of shots){b.x=s.x;steps(1)}
    check(!shots.length&&b.damage===16&&!b.stun&&!b.vx&&!b.vy,'Pan sin lanzamiento');
    b.x=355;input('KeyE');steps(112);render(elapsed);
    check(b.stain>4,'Mancha');
    impact(f,b,{name:'jab',damage:8},1,240);
    check(b.damage===26,'Daño extra de la mancha');steps(640);
    check(!b.stain,'Fin de la mancha')
   }
   for(let i=0;i<5;i++){
    startFight();const [f,b]=players;f.ground=b.ground=null;
    f.y=130;b.y=130+[-65,0,0,85,0][i];b.x=f.x+[18,70,-66,0,65][i];
    enqueue(4,{zone:['up','side','side','down','near'][i],dir:i===2?-1:1,axis:0});
    steps(25);render(elapsed);
    check(b.damage===[11,10,14,16,9][i],'Aéreo de bandada '+i);
    if(i===2)check(f.vx>0&&b.vx<0,'Retroceso del aletazo');
    if(i===3)check(b.vy>0&&f.vy>800,'Picado de bandada')
   }
   startFight();input('KeyL');steps(40);
   check(players[0].move.pitch<0&&players[0].vy<0&&!players[0].rescue,'Despegue de la bandada');
   const glide=key=>{
    startFight();input('KeyL');steps(26);keys.add(key);steps(50);keys.delete(key);
    const f=players[0];return [f.x,f.y]
   };
   const climb=glide('KeyA'),forward=glide('KeyD'),dive=glide('KeyS');
   check(climb[1]<forward[1]&&forward[1]<dive[1]&&climb[0]<forward[0],'Control del planeo');
   for(const dir of [1,-1]){
    startFight();const [f,b]=players;
    f.x=320-dir*170;f.face=dir;b.x=f.x+dir*220;
    enqueue(11,{zone:'side',dir,axis:0});steps(120);
    check(f.move?.stage===3&&b.damage===12&&f.x===320-dir*170,'Salen primero las tres pequeñas');
    steps(110);check(b.damage===29&&(f.x-(320-dir*170))*dir>250,'La líder remata y avanza')
   }
   startFight();groundAttack(players[0],{zone:'side'},0,true);steps(25);
   check(Number.isFinite(players[0].x),'Avance de la bandada');
   choices=[10,1];
   check(albaSheets.every(img=>img.naturalWidth),'Poses de Alba');
   startFight();players[1].x=206;
   for(const damage of [5,11,21]){
    input('KeyF');steps(28);check(players[1].damage===damage,'Combo de Alba '+damage)
   }
   for(const key of [true,false]){
    startFight();players[1].x=290;input('KeyH');steps(25);
    check(players[0].move.name==='slide'&&players[1].damage===6,'Entrada de Alba');
    if(key)input('KeyW');else enqueue(4,{zone:'up',dir:1,axis:0});
    steps(30);check(players[1].damage===17&&players[1].vy<0,'Cancelar hacia arriba')
   }
   for(const dir of [1,-1]){
    startFight();const [f,b]=players;f.x=320;b.x=320+dir*152;
    enqueue(15,{zone:'up',dir,axis:0});steps(70);render(elapsed);
    check(f.move?.scored&&Math.abs(f.y-f.move.hy-112)<1&&shots[0].vy>1000,'Mate y agarre');
    steps(50);check(b.damage===17&&!f.rescue,'Balón del mate')
   }
   for(let k=0;k<4;k++){
    startFight();const [f,b]=players;
    f.ground=b.ground=null;f.y=110;b.y=f.y+[-65,0,0,70][k];b.x=f.x+[18,70,-70,0][k];
    enqueue(4,{zone:['up','side','side','down'][k],dir:k===2?-1:1,axis:0});
    steps(15);render(elapsed);check(b.damage===4,'Primera patada '+k);
    b.queue.push({n:14,until:elapsed+.18,a:{dir:1,axis:1,zone:'side'}});
    steps(35);check(b.damage===13&&f.combo===2,'Enlace de patadas '+k)
   }
   startFight();{
    const [f,b]=players;f.ground=b.ground=null;f.y=b.y=100;
    enqueue(4,{zone:'near',dir:1,axis:0});steps(24);
    check(!b.damage,'Primera patada al aire');b.x=f.x+68;
    steps(18);check(b.damage===9,'Segunda independiente')
   }
   startFight();{
    const [f,b]=players;f.ground=null;f.y=260;b.x=f.x+66;lab.cpu=1;
    enqueue(4,{zone:'side',dir:1,axis:0});steps(17);
    check(!b.damage&&!f.move.linked.length,'El bloqueo no confirma la segunda patada');lab.cpu=0
   }
   function testLink(id,damage,charged=false){
    choices=[id,10];startFight();const [b,f]=players;
    f.x=150;f.face=1;b.x=205;b.face=-1;b.damage=damage;
    if(charged)beginHeavy(f,{zone:'up'},.65);else albaRise(f);
    for(let i=0;i<30&&!f.move?.dunkLink;i++)steps(1);
    check(f.move?.dunkLink,'Impacto ascendente');
    f.queue.push({n:15,until:elapsed+.11,a:{dir:1,axis:0,zone:'up'}});
    b.queue.push({n:14,until:elapsed+.8,a:{dir:1,axis:1,zone:'side'}});
    steps(65);return [f.combo,b.dodge,b.damage]
   }
   for(const charged of [false,true]){
    const damage=charged?10:30;
    check(testLink(0,damage,charged)[0]===2,'Mate confirmado contra Joel');
    const [combo,dodge,total]=testLink(7,damage,charged);
    check(combo===1&&dodge&&total===(charged?28:41),'Roberto puede esquivar el mate')
   }
   choices=[9,1];
   const springTest=n=>{
    startFight();const [f,b]=players;
    f.ground=null;f.y=130;b.x=f.x;
    keys.add('KeyL');input('KeyL');steps(n);render(elapsed);
    if(n>1)check(f.y>230&&f.vy>0&&!f.move.fired,'Seguir cayendo durante la carga');
    keys.delete('KeyL');steps(25);
    return [f.vy,b.damage]
   };
   const tap=springTest(1),charged=springTest(93);
   check(charged[0]<tap[0]&&charged[1]>tap[1]&&tap[1]>0,'Carga del taburete');
   startFight();players[1].x=212;
   for(let i=0;i<3;i++){input('KeyF');steps(34)}
   check(players[1].damage===25,'Combo de Marucoñeco');
   startFight();input('KeyE');steps(28);
   check(shots.length===3&&shots.every(s=>s.name==='bear'&&s.vx>0),'Tres ositos');
   for(const dodge of [false,true]){
    startFight();players[1].x=510;input('KeyH');steps(143);
    check(shots[0]?.name==='bird'&&!shots[0].diving,'Jaula y salida del canario');
    for(let i=0;i<145&&!shots[0]?.diving;i++)steps(1);
    check(shots[0]?.diving&&shots[0].time>=1,'Picado tras un segundo');
    if(dodge)directional(players[1],players[0],{n:14,a:{axis:-1,dir:-1}});
    steps(65);check(players[1].damage===(dodge?8:20),'Esquiva del canario')
   }
   for(const hit of [false,true]){
    startFight();players[1].x=hit?470:675;keys.add('KeyD');input('KeyH');
    steps(110);keys.delete('KeyD');check(shots[0]?.bounces===1&&shots[0].vy<0,'Primer bote de jaula');
    steps(58);
    if(hit)check(shots[0]?.name==='bird','Canario tras rebote');
    else{
     check(shots[0]?.bounces===2,'Segundo bote de jaula');
     steps(75);check(!shots.length,'Retirar jaula')
    }
   }
   for(let k=0;k<4;k++){
    startFight();const [f,b]=players;
    f.ground=b.ground=null;f.y=144;b.x=f.x+[0,85,-90,0][k];b.y=[20,144,144,260][k];
    const aimAir={zone:['up','side','side','down'][k],dir:k===2?-1:1};
    enqueue(4,aimAir);steps(23);render(elapsed);
    check(b.damage>0,'Aéreo '+k);
    if(k===3){
     check(f.vy<0&&b.vy>0,'Rebote del peluche');
     steps(32);enqueue(4,aimAir);steps(1);check(!f.move,'Bloquear repetición inmediata');
     steps(35);enqueue(4,aimAir);steps(1);
     check(f.move?.row===3&&f.move.damage===9,'Segundo meteoro debilitado');
     f.move=null;enqueue(4,aimAir);steps(1);check(!f.move,'Sin tercer meteoro');
     steps(130);check(f.ground&&f.dives===0,'Reiniciar al aterrizar')
    }
   }
   choices=[0,1];startFight();players[1].x=players[0].x+55;
   for(let j=0;j<90;j++){
    if([0,20,46].includes(j))enqueue(4,{dir:1,axis:0,zone:"near"});
    steps(1)
   }
   check(lab.hit.count===3,'Cadena de Joel');
   function racket(x){
    choices=[1,0];startFight();const [a,b]=players;
    b.x=a.x+x;beginHeavy(a,{zone:'side'},1);steps(24);return b.damage
   }
   check(racket(158)>racket(65),'Punta de pala');
   mode='party';rules.format=3;rules.watch=false;rules.lives=1;
   choices=[0,1,7,5];startFight();
   const [a,b,c,d]=players;
   impact(a,b,{damage:5},1,224);check(!b.damage,'Fuego amigo');
   c.damage=280;
   impact(a,c,{damage:30,launch:true},1,224);
   check(finish&&a.stop&&c.stop&&!d.stop&&!b.stop,'Remate y pausa selectiva');
   const v=c.vx;
   steerLaunch(c,1,false);check(c.vx!==v,'Influencia direccional');
   c.stun=.4;c.vy=640;c.techUntil=elapsed+.1;
   check(!floorResponse(c,decks[0])&&c.inv>0,'Recuperación');
   b.ground=null;
   launchVelocity(a,b,{spike:true},1,18,1);
   check(b.vy>0&&floorResponse(b,decks[0])&&b.vy<0,'Meteoro y rebote');
   return count+' pruebas de alcance y controles de impacto correctos'
  }));
  if(errors.length)throw Error(errors.join('\n'))
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
