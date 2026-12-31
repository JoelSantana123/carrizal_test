// node pruebas-primas.cjs [index.html | public/index.html | Fighting-Carrizal.html]
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const tab=await browser.newPage();
  const errors=[];
  tab.on('pageerror',e=>errors.push(e.message));
  await tab.goto(pathToFileURL(path.resolve(__dirname,process.argv[2]||'Fighting-Carrizal.html')).href);
  await tab.evaluate(()=>{window.requestAnimationFrame=()=>{};enabled=false});
  await tab.waitForFunction(()=>duoSheets.every(i=>i.naturalWidth),null,{polling:100,timeout:5000});
  console.log(await tab.evaluate(()=>{
   let count=0;
   function check(ok,msg){if(!ok)throw Error(msg);count++}
   function steps(n){for(let i=0;i<n;i++)tick(1/120)}
   check(roster[15].name==='Alexia y Adriana'&&roster[15].short==='Ale y Adri'&&skinDef(15,0).name==='Clásico','Nombre del dúo y aspecto inicial');
   accept(0);
   for(const secret of [true,false]){
    moyaUnlocked=secret;
    cursor=0;moveSelectCursor(0,-1);render(0);
    check(visibleIdAt(cursor)===15&&targets.some(t=>t.n===cursor&&t.x+t.w/2===320),'Fila del dúo');
    const duo=targets.find(t=>t.n===cursor);
    check(targets.filter(t=>t.n>=0&&t.n<cursor).every(t=>t.w===duo.w&&t.h===duo.h&&t.y+t.h<duo.y),'Casilla del mismo tamaño que el resto');
    moveSelectCursor(0,-1);moveSelectCursor(0,1);
    check(visibleIdAt(cursor)===15,'Acceso desde la segunda fila');
    change('gallery');cursor=visiblePosOf(15);render(0);change('select')
   }
   accept(visiblePosOf(15));accept(1);quickFight();
   check(players[0].p===primas&&players.length===2,'El dúo ocupa una sola plaza');
   mode='training';stage=2;choices=[15,1];
   function setup(x=207){
    startFight();players[1].x=x;return players
   }
   const [a,b]=setup();
   for(const d of [5,11,21]){
    input('KeyF');steps(38);render(elapsed);
    check(b.damage===d,'Cadena '+d+' / '+b.damage)
   }
   check(a.combo===5,'Cinco impactos');
   for(const [keys,x,damage] of [['HF',282,11],['HW',282,15],['E',348,10],['T',207,32],['Q',207,10],['Y',207,0]]){
    const [f,target]=setup(x);
    input('Key'+keys[0]);steps(25);
    if(keys[1])input('Key'+keys[1]);
    for(let i=0;i<14;i++){steps(15);render(elapsed)}
    check(target.damage===damage,keys+' / '+target.damage);
    if(keys==='Q')check(f.partner.lead===1,'Cambio de líder')
   }
   setup(60);input('KeyE');steps(140);
   check(shots.length===2&&shots.every(s=>s.bounced),'Rebote de los dos cubitos');
   function lift(apart){
    const [f]=setup(500);steps(1);
    if(apart)f.partner.apart=.56;
    input('KeyL');steps(32);
    check(!f.rescue&&f.vy<0,'Porté');return f.y
   }
   check(lift(false)<lift(true),'Mayor altura juntas');
   for(let i=0;i<5;i++){
    const [f,target]=setup();
    f.ground=target.ground=null;
    f.y=130;target.y=130+[-65,0,0,85,0][i];target.x=f.x+[18,70,-66,0,65][i];
    enqueue(4,{zone:['up','side','side','down','near'][i],dir:i===2?-1:1,axis:0});
    steps(25);render(elapsed);
    check(target.damage===[11,10,13,14,7][i],'Aéreo '+i+' / '+target.damage)
   }
   for(const zone of ['side','up','down'])for(const dir of [-1,1])for(const charge of [0,1])for(const near of [true,false]){
    const [f,target]=setup();
    f.x=320;f.face=dir;target.x=f.x+dir*(near?(zone==='up'?52:80):302);
    f.pose='charge';f.phase=charge;f.chargeDir=zone;render(0);
    beginHeavy(f,{zone},charge);steps(Math.ceil(120*f.move.start)+2);render(elapsed);
    steps(110);
    check(Number.isFinite(target.damage)&&(target.damage>0)===near,[zone,dir,charge,near,target.damage])
   }
   for(const side of [-1,1])for(const action of ['jump','attack','normal','roll','drop']){
    const [f,target]=setup(350);
    f.ground=null;f.x=decks[0][side<0?0:1]+side*16;f.y=350;f.vy=30;
    check(tryGrabLedge(f,target,false)&&f.ledge===side,'Agarre en el borde');
    steps(45);render(elapsed);ledgeAction(f,action);
    for(let i=0;i<10;i++){steps(5);render(elapsed)}
    check(!f.climb&&!f.ledge&&Number.isFinite(f.x+f.y),'Salida del borde '+action)
   }
   {
    const [f,target]=setup();
    input('KeyC');steps(46);render(elapsed);
    check(target.damage>0,'Agarre y lanzamiento');
    steps(100);
    impact(target,f,{name:'hook',damage:10,launch:true},-1,240);
    check(!duoTogether(f),'Separación por golpe fuerte');
    steps(140);check(duoTogether(f),'Reagrupación')
   }
   mode='party';choices=[15,15,15,15];
   for(const format of [2,3]){
    Object.assign(rules,{format,humans:4,watch:false});startFight();render(0);steps(201);
    const f=players[0];f.x=300;f.partner.x=263;
    for(const enemy of players.slice(1))enemy.x=355;
    f.move={name:'jab',time:.06,duration:.2};f.phase=.3;
    strikeGroup(f,players);strikeGroup(f,players);
    for(const enemy of players.slice(1))check(enemy.damage===(enemies(f,enemy)?3:0),'Un contacto por rival '+[format,enemy.i,enemy.damage]);
    rules.watch=true;startFight();
    for(let i=0;i<100;i++){steps(12);render(elapsed)}
    check(players.every(f=>Number.isFinite(f.x+f.y+f.damage)),'CPU x4')
   }
   return count+' comprobaciones de Alexia y Adriana'
  }));
  if(errors.length)throw Error(errors.join('\n'))
 }finally{await browser.close()}
})();
