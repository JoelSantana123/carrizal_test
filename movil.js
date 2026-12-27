'use strict';
const forceTouch=/[?&]movil=1/.test(location.search);
let tactile=forceTouch||/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||(matchMedia('(pointer:coarse)').matches&&!matchMedia('(any-pointer:fine)').matches);
let vibeOn=true;
try{vibeOn=localStorage.fcVibe!=='off'}catch{}
function haptic(ms=12){
 if(!tactile||!vibeOn||!enabled)return;
 try{navigator.vibrate?.(ms)}catch{}
}
const fingers=new Map();
let stickAim=null,throwAim=null;

document.head.insertAdjacentHTML('beforeend',`<style>
body.touch{touch-action:none;overscroll-behavior:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;background:radial-gradient(ellipse at 50% 20%,#243050,#0b1021 74%)}
#pad,#mobileNav{display:none}
.touch{--u:min(12.2dvh,6.9vw,62px);--safeL:max(env(safe-area-inset-left),10px);--safeR:max(env(safe-area-inset-right),10px);--safeT:max(env(safe-area-inset-top),8px);--safeB:max(env(safe-area-inset-bottom),10px)}
.touch canvas{image-rendering:auto}
.touch.playing canvas{width:min(100vw,177.77778dvh);max-height:100dvh}
.touch.playing #pad{display:block}
#pad{position:fixed;inset:0;pointer-events:none;color:#fff6e2;font-family:Arial,sans-serif;z-index:10}
#topBar{position:fixed;top:var(--safeT);left:var(--safeL);display:flex;flex-direction:column;gap:5px;pointer-events:none;z-index:12}
#topBar button{pointer-events:auto;touch-action:none;width:calc(var(--u)*.66);height:calc(var(--u)*.56);border:2px solid #7f95c488;border-radius:12px;background:rgba(24,31,56,.62);backdrop-filter:blur(3px);color:#fff6e2;font:900 clamp(9px,calc(var(--u)*.2),13px) Arial,sans-serif;display:flex;align-items:center;justify-content:center;padding:0;box-shadow:0 3px #090e2288}
#joyZone{position:fixed;left:0;bottom:0;width:44vw;height:66dvh;pointer-events:auto;touch-action:none}
#stick{position:absolute;left:calc(var(--safeL) + var(--u)*1.45);bottom:calc(var(--safeB) + var(--u)*1.35);width:calc(var(--u)*2.35);height:calc(var(--u)*2.35);transform:translate(-50%,50%);border-radius:50%;background:radial-gradient(circle,rgba(15,22,46,.34) 46%,rgba(55,75,122,.36) 49%,rgba(128,162,226,.22) 100%);border:2px solid rgba(154,184,242,.48);box-shadow:0 6px 18px rgba(6,10,24,.38);opacity:.64;transition:opacity .12s;pointer-events:none;display:flex;align-items:center;justify-content:center}
#stick.active{opacity:.96;border-color:rgba(255,205,92,.85)}
#stick span{position:absolute;width:42%;height:42%;border-radius:50%;background:radial-gradient(circle at 35% 30%,#8da5d8,#3f507c);border:2px solid #c9dcff;box-shadow:0 4px 10px rgba(7,11,26,.6)}
#stick i{position:absolute;font-style:normal;font-weight:900;font-size:calc(var(--u)*.24);color:rgba(255,246,216,.55);pointer-events:none}
#stick i.u{top:5%}#stick i.d{bottom:5%}#stick i.l{left:7%}#stick i.r{right:7%}
#rightPad{position:fixed;right:var(--safeR);bottom:var(--safeB);width:calc(var(--u)*3.85);height:calc(var(--u)*3.95);pointer-events:none}
#rightPad button{position:absolute;pointer-events:auto;touch-action:none;border:2px solid rgba(152,178,226,.72);border-radius:50%;background:rgba(30,39,68,.72);backdrop-filter:blur(3px);box-shadow:0 4px rgba(8,12,28,.75),inset 0 2px rgba(255,255,255,.22);color:#fff6e2;font:900 clamp(7.5px,calc(var(--u)*.145),11px) Arial,sans-serif;letter-spacing:0;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:1px;padding:1px;line-height:1.02;text-align:center;transition:transform .05s,box-shadow .05s,opacity .15s}
#rightPad button b{font-size:calc(var(--u)*.35);line-height:1}
#rightPad button span{max-width:96%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.touch button.pressed{transform:translateY(2px) scale(.95);box-shadow:inset 0 0 0 3px #fffb !important}
#rightPad [data-pad="strike"]{right:calc(var(--u)*1.02);bottom:calc(var(--u)*.1);width:calc(var(--u)*1.46);height:calc(var(--u)*1.46);background:rgba(255,184,37,.86);border-color:#ffeca8;color:#11152a;box-shadow:0 5px rgba(178,74,18,.88),inset 0 2px #fff8}
#rightPad [data-pad="heavy"]{right:0;bottom:calc(var(--u)*.96);width:calc(var(--u)*1.04);height:calc(var(--u)*1.04);background:rgba(255,105,36,.84);border-color:#ffd09e;color:#11152a;box-shadow:0 4px rgba(145,42,14,.88)}
#rightPad [data-pad="special"]{right:calc(var(--u)*2.54);bottom:calc(var(--u)*.26);width:calc(var(--u)*1.22);height:calc(var(--u)*1.22);background:rgba(93,227,255,.84);border-color:#d2faff;color:#0e152c;box-shadow:0 4px rgba(20,115,165,.88)}
#rightPad [data-pad="alt"]{right:calc(var(--u)*2.42);bottom:calc(var(--u)*1.58);width:calc(var(--u)*1.02);height:calc(var(--u)*1.02);background:rgba(155,124,255,.8);border-color:#e2d4ff;color:#11152a;box-shadow:0 4px rgba(74,48,150,.85)}
#rightPad [data-pad="jump"]{right:calc(var(--u)*1.12);bottom:calc(var(--u)*1.72);width:calc(var(--u)*1.14);height:calc(var(--u)*1.14);background:rgba(76,198,255,.82);border-color:#c6f3ff;color:#0e152c;box-shadow:0 4px rgba(24,102,158,.86)}
#rightPad [data-pad="guard"]{right:calc(var(--u)*.04);bottom:calc(var(--u)*2.14);width:calc(var(--u)*1.02);height:calc(var(--u)*1.02);background:rgba(52,70,112,.82);border-color:#9fc0ff}
#rightPad [data-pad="grab"]{right:calc(var(--u)*1.16);bottom:calc(var(--u)*2.98);width:calc(var(--u)*.98);height:calc(var(--u)*.76);border-radius:18px;background:rgba(46,56,92,.78)}
#rightPad [data-pad="ult"]{right:calc(var(--u)*2.32);bottom:calc(var(--u)*2.74);width:calc(var(--u)*.9);height:calc(var(--u)*.9);background:rgba(48,54,82,.5);border-color:rgba(130,148,186,.45);opacity:.32;transform:scale(.82)}
#rightPad [data-pad="ult"].ready{width:calc(var(--u)*1.12);height:calc(var(--u)*1.12);background:radial-gradient(circle at 35% 30%,#ff553d,#b81c28);border-color:#ffe568;color:#fff6d8;opacity:1;transform:scale(1);box-shadow:0 0 18px #ffbf27cc,0 4px #630c18;animation:fcPulse .9s infinite alternate}
@keyframes fcPulse{from{transform:scale(.97)}to{transform:scale(1.06)}}
#rightPad button.ledgeMode{border-color:#ffe47a;box-shadow:0 0 10px #ffbf2788,0 4px #090e22aa}
#rightPad button.cd{opacity:.58}
#pharmaTip{display:none;position:fixed;top:var(--safeT);left:50%;transform:translateX(-50%);background:rgba(16,19,42,.82);border:2px solid #5ee5fe;border-radius:14px;padding:4px 12px;font:900 12px Arial,sans-serif;color:#fff6d8;pointer-events:none;z-index:12}
.touch.playing #pharmaTip.on{display:block}
.touch .hint{font:700 12px/1.5 Arial;color:#e5e9fb;text-align:center;padding:8px}
@media (orientation:portrait){
.touch{--u:min(7.8dvh,13.6vw,60px)}
.touch.playing canvas{width:100vw;align-self:start;margin-top:max(10px,env(safe-area-inset-top))}
#topBar{flex-direction:row;top:calc(56.25vw + max(14px,env(safe-area-inset-top)));left:10px}
#joyZone{top:calc(56.25vw + max(52px,env(safe-area-inset-top)));width:44vw;height:auto}
#stick{left:22vw;bottom:max(22px,calc(var(--safeB) + var(--u)*1.3))}
#rightPad{right:8px;bottom:max(14px,var(--safeB))}
.touch:not(.playing) canvas{align-self:start;margin-top:max(12px,env(safe-area-inset-top))}
.touch:not(.playing) #mobileNav{position:fixed;display:flex;flex-wrap:wrap;justify-content:center;align-content:center;gap:10px;inset:calc(56.25vw + max(12px,env(safe-area-inset-top))) 10px max(16px,env(safe-area-inset-bottom));overflow:auto}
#mobileNav button{pointer-events:auto;touch-action:none;border:2px solid #63769a;border-radius:16px;background:#272f4c;box-shadow:0 4px #090e22;color:#fff4db;font:900 14px Arial,sans-serif;min-height:44px;width:44%}
#mobileNav button:first-of-type{background:#ffbf27;color:#11152b;border-color:#ffe29d}
#mobileNav .hint{width:100%;font-size:14px}
}
</style>`);

function padBtn(id,icon,name){
 return `<button data-pad="${id}"><b>${icon}</b><span>${name}</span></button>`
}
document.body.insertAdjacentHTML('beforeend',`<div id="pad">
<div id="topBar">
 <button data-pad="pause" aria-label="Pausa">Ⅱ</button>
 <button data-pad="taunt" aria-label="Burla">★</button>
 <button data-pad="full" aria-label="Pantalla completa">⛶</button>
</div>
<div id="pharmaTip">TOCA LA PANTALLA PARA LANZAR RECETAS</div>
<div id="joyZone">
 <div id="stick"><i class="u">▲</i><i class="d">▼</i><i class="l">◀</i><i class="r">▶</i><span></span></div>
</div>
<div id="rightPad">
 ${padBtn('ult','⚡','FINAL')}
 ${padBtn('grab','✊','AGARRE')}
 ${padBtn('alt','◆','EXTRA')}
 ${padBtn('jump','↑','SALTO')}
 ${padBtn('guard','⬡','ESCUDO')}
 ${padBtn('special','✦','ESP.')}
 ${padBtn('heavy','💥','FUERTE')}
 ${padBtn('strike','✹','GOLPE')}
</div>
</div><div id="mobileNav"></div>`);

const pad=document.querySelector('#pad'),nav=document.querySelector('#mobileNav');
const joyZone=document.querySelector('#joyZone'),stickEl=document.querySelector('#stick'),knob=stickEl.querySelector('span');
const pharmaTip=document.querySelector('#pharmaTip');
const padBtns=Object.fromEntries([...pad.querySelectorAll('[data-pad]')].map(el=>[el.dataset.pad,el]));
const touchTips='La palanca izquierda elige la dirección de todos tus ataques y especiales. Toca Golpe, Especial o Extra al instante; mantén Fuerte para cargar. Escudo + palanca esquiva.';

function resetStickVisual(){
 stickEl.classList.remove('active');
 stickEl.style.left='';stickEl.style.top='';stickEl.style.bottom='';
 knob.style.transform='';
}
function resetPad(){
 for(const finger of fingers.values())finger.el?.classList?.remove('pressed');
 fingers.clear();stickAim=throwAim=null;resetStickVisual();held=null;keys.clear()
}
function syncPad(){
 resetPad();
 document.body.classList.toggle('touch',tactile);
 document.body.classList.toggle('playing',page==='fight'&&!watching());
 nav.replaceChildren();
 if(!tactile||page==='fight')return;
 const hint=document.createElement('div');hint.className='hint';
 hint.textContent=page==='controls'?touchTips:page==='select'?party()?'Elige / '+slotName(picking):(picking?'Elige a tu rival':'Elige a tu luchador'):'En horizontal el combate ocupa toda la pantalla.';
 nav.append(hint);
 if(localSelect()){
  const button=(name,action)=>{
   const btn=document.createElement('button');btn.textContent=name;btn.onclick=action;nav.append(btn)
  };
  hint.textContent=locked.every(Boolean)?'Todo listo':(slotName(picking)==='TÚ'?'Elige a tu luchador':'Elige para '+slotName(picking));
  button(locked.every(Boolean)?'¡A luchar!':'Completar y luchar',quickFight);
  button('Azar',()=>accept(selectableCount()));
  if(party()){
   button(formatNames[rules.format],()=>matchRule(0));
   button(rules.watch?'Solo CPU':'Jugar',()=>matchRule(1));
   button(rules.lives+' vidas',()=>matchRule(2))
  }
  button(stageNames[stage],()=>matchRule(3));
  choices.forEach((v,i)=>button(slotName(i)+' · '+(locked[i]?roster[v].short||roster[v].name:'Elegir'),()=>editSlot(i)));
  if(cursor<selectableCount()&&!locked.every(Boolean))button('Aspecto',()=>stepPreviewSkin(visibleIdAt(cursor),1));
  button('Volver',back);return
 }
 const options=page==='vs'?['Empezar']:list();
 options.forEach((v,n)=>{
  const btn=document.createElement('button');btn.textContent=v;
  btn.onclick=()=>{accept(n);syncPad()};nav.append(btn)
 });
 if(page!=='home'){
  const btn=document.createElement('button');btn.textContent='Volver';btn.onclick=back;nav.append(btn)
 }
}
function mobileAim(f,axis){
 const a=throwAim||stickAim;
 const zone=a?.zone||'near';
 const enemy=nearestEnemy(f);
 const autoDir=enemy?Math.sign(enemy.x-f.x)||f.face:f.face;
 const dir=a?.dir||axis||(zone==='near'&&f.ground?autoDir:f.face);
 return {zone,dir,axis}
}
function updateJoyFromPointer(u,e){
 const dx=e.clientX-u.x,dy=e.clientY-u.y,len=Math.hypot(dx,dy);
 const r=u.radius,k=Math.min(1,r/Math.max(1,len));
 knob.style.transform=`translate(${dx*k}px,${dy*k}px)`;
 const dead=r*.22,adx=Math.abs(dx),ady=Math.abs(dy);
 const vertical=len>=dead&&ady>adx*1.05;
 const left=len>=dead&&dx<-dead&&!(vertical&&adx<r*.34);
 const right=len>=dead&&dx>dead&&!(vertical&&adx<r*.34);
 const down=len>=r*.42&&dy>r*.42&&ady>adx*.75;
 if(left)keys.add('KeyA');else keys.delete('KeyA');
 if(right)keys.add('KeyD');else keys.delete('KeyD');
 if(down)keys.add('KeyS');else keys.delete('KeyS');
 const zone=len<dead?'near':vertical?(dy<0?'up':'down'):'side';
 const dir=adx>=dead?Math.sign(dx):0;
 stickAim={zone,dir};
 // Smash-style shield roll: tilting the stick while holding shield triggers a dodge!
 if(keys.has('KeyR')&&zone!=='near'&&!u.rolled&&page==='fight'){
  const f=players[mine()];
  if(f&&!f.ledge&&!f.move&&!f.stun){
   u.rolled=true;keys.delete('KeyR');
   enqueue(14,aim(f));haptic(12)
  }
 }
 if(zone==='near')u.rolled=false;
}
function fireCarmenTouch(f,e){
 const b=screenGame.getBoundingClientRect();
 const px=(e.clientX-b.left)*640/b.width,py=(e.clientY-b.top)*360/b.height;
 const wx=camX+(px-320)/zoom,wy=300+(py-camY)/zoom;
 if(online()&&net.side)sendControls({n:'rx',x:wx,y:wy});
 else carmenFirePharma(f,wx,wy);
 haptic(14)
}
screenGame.addEventListener('pointerdown',e=>{
 if(!tactile||e.pointerType!=='touch'||page!=='fight'||watching())return;
 const f=players[mine()];
 if(f?.p.id===3&&f.pharma>0){
  e.preventDefault();fireCarmenTouch(f,e)
 }
});
joyZone.addEventListener('pointerdown',e=>{
 if(page!=='fight'||watching())return;
 if([...fingers.values()].some(u=>u.id==='stick'))return;
 e.preventDefault();
 joyZone.setPointerCapture(e.pointerId);
 const zr=joyZone.getBoundingClientRect(),sr=stickEl.getBoundingClientRect();
 const rad=Math.max(44,sr.width*.44);
 const cx=Math.max(zr.left+rad+6,Math.min(zr.right-rad-6,e.clientX));
 const cy=Math.max(zr.top+rad+6,Math.min(zr.bottom-rad-6,e.clientY));
 stickEl.style.left=(cx-zr.left)+'px';
 stickEl.style.top=(cy-zr.top)+'px';
 stickEl.style.bottom='auto';
 stickEl.classList.add('active');
 const u={id:'stick',el:stickEl,x:cx,y:cy,radius:rad,rolled:false};
 fingers.set(e.pointerId,u);
 updateJoyFromPointer(u,e)
});
joyZone.addEventListener('pointermove',e=>{
 const u=fingers.get(e.pointerId);
 if(u?.id==='stick')updateJoyFromPointer(u,e)
});
function releaseJoy(e){
 const u=fingers.get(e.pointerId);
 if(!u||u.id!=='stick')return;
 fingers.delete(e.pointerId);
 stickAim=null;resetStickVisual();
 for(const k of ['KeyA','KeyD','KeyS'])keys.delete(k)
}
for(const ev of ['pointerup','pointercancel','lostpointercapture'])joyZone.addEventListener(ev,releaseJoy);

pad.addEventListener('pointerdown',e=>{
 const el=e.target.closest('[data-pad]');if(!el||page!=='fight')return;
 e.preventDefault();const id=el.dataset.pad;
 if(id==='pause'){back();return}
 if(id==='full'){
  if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{});
  else document.documentElement.requestFullscreen?.().catch(()=>{});
  return
 }
 if(watching())return;
 if([...fingers.values()].some(u=>u.id===id))return;
 const f=players[mine()];if(!f)return;
 el.setPointerCapture(e.pointerId);el.classList.add('pressed');
 const u={id,el,f,spring:false,bite:false};
 fingers.set(e.pointerId,u);
 const a=aim(f);

 // Contextual ledge buttons: Strike=Attack, Heavy=Normal Getup, Guard=Roll, Jump=Jump, Special=Drop!
 if(f.ledge){
  if(id==='strike'||id==='alt'){enqueue(4,a);haptic(14)}
  else if(id==='heavy'){enqueue(18,a);haptic(10)}
  else if(id==='guard'){enqueue(14,a);haptic(12)}
  else if(id==='jump'){input('Space');haptic(10)}
  else if(id==='special'){enqueue(19,a);haptic(8)}
  else if(id==='grab'){enqueue(14,a);haptic(12)}
  return
 }

 // Carmen Rosa ultimate: buttons also fire toward stick aim if not tapping canvas directly
 if(f.p.id===3&&f.pharma>0&&['strike','heavy','special','alt'].includes(id)){
  const dx=a.zone==='up'||a.zone==='down'?0:a.dir*190;
  const dy=a.zone==='up'?-190:a.zone==='down'?190:0;
  if(online()&&net.side)sendControls({n:'rx',x:f.x+dx,y:f.y-60+dy});
  else carmenFirePharma(f,f.x+dx,f.y-60+dy);
  haptic(14);return
 }

 if(id==='strike'){
  if(keys.has('KeyR')){throwAim=stickAim;enqueue(13,a);haptic(12)}
  else{enqueue(4,a);haptic(10)}
 }else if(id==='heavy'){
  if(f.ground&&!f.carrying){held={time:elapsed,player:f,keyboard:true,heavy:true};haptic(8)}
  else{enqueue(4,a);haptic(10)}
 }else if(id==='special'){
  const n=specialIndex(f,a);
  if(n===15&&f.p.id===9)u.spring=true;
  if(n===7&&f.p.id===2)u.bite=true;
  enqueue(n,a);haptic(12)
 }else if(id==='alt'){
  if(f.p.id===9)u.spring=true;
  enqueue(8,a);haptic(12)
 }else if(id==='jump'){
  input('Space');haptic(8)
 }else if(id==='guard'){
  if(stickAim&&stickAim.zone!=='near'){
   enqueue(14,a);haptic(12)
  }else{
   keys.add('KeyR');
   if(!f.ground&&f.flight&&f.stun)f.techUntil=elapsed+.14;
   haptic(8)
  }
 }else if(id==='grab'){
  throwAim=stickAim;enqueue(13,a);haptic(10)
 }else if(id==='ult'){
  input('KeyT');haptic(26)
 }else if(id==='taunt'){
  input('KeyY');haptic(8)
 }
});

function releaseBtn(e){
 const u=fingers.get(e.pointerId);
 if(!u||u.id==='stick')return;
 const {id,el,f}=u;
 const fire=e.type==='pointerup'&&page==='fight'&&players[mine()]===f;
 fingers.delete(e.pointerId);el.classList.remove('pressed');
 if(id==='guard')keys.delete('KeyR');
 if(id==='heavy'&&held?.heavy){
  if(fire&&f.ground&&!f.carrying&&!f.ledge){
   const c=chargeLevel();
   enqueue(5,aim(f),c);haptic(14+Math.round(c*18))
  }
  held=null
 }
}
for(const ev of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(ev,releaseBtn);

window.addEventListener('pointerdown',e=>{
 if(e.pointerType==='touch'&&!tactile){tactile=true;syncPad()}
 else if(e.pointerType==='mouse'&&tactile&&!forceTouch){tactile=false;resetPad();syncPad()}
},true);
window.addEventListener('keydown',()=>{
 if(tactile&&!forceTouch){tactile=false;resetPad();syncPad()}
},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&page==='fight')back()});
window.addEventListener('orientationchange',resetPad);
document.addEventListener('contextmenu',e=>{if(tactile)e.preventDefault()});
syncPad();

function setBtnText(btn,icon,text,isLedge=false){
 if(!btn)return;
 const b=btn.firstElementChild,s=btn.lastElementChild;
 if(b&&b.textContent!==icon)b.textContent=icon;
 if(s&&s.textContent!==text)s.textContent=text;
 btn.classList.toggle('ledgeMode',isLedge);
}
function updatePad(f){
 if(!f)return;
 padBtns.ult?.classList.toggle('ready',f.energy>=100);
 pharmaTip.classList.toggle('on',f.p.id===3&&f.pharma>0);
 if(f.ledge){
  setBtnText(padBtns.strike,'✹','ATQ. BORDE',true);
  setBtnText(padBtns.heavy,'▲','SUBIR',true);
  setBtnText(padBtns.guard,'⇆','RODAR',true);
  setBtnText(padBtns.special,'↓','SOLTAR',true);
  setBtnText(padBtns.alt,'✹','ATQ.',true);
  return
 }
 const a=mobileAim(f,Number(keys.has('KeyD'))-Number(keys.has('KeyA')));
 const spIdx=specialIndex(f,a);
 const spName=spIdx>=15?[rescueNames[f.p.id],'IMPULSO','CAÍDA'][spIdx-15]:skillName(f,spIdx-7);
 const altName=skillName(f,1);
 const guardText=stickAim&&stickAim.zone!=='near'?'ESQUIVA':'ESCUDO';
 setBtnText(padBtns.strike,'✹',f.carrying?'LANZAR':'GOLPE',false);
 setBtnText(padBtns.heavy,'💥',held?.heavy?'SOLTAR':'FUERTE',false);
 setBtnText(padBtns.special,'✦',spName.slice(0,8).toUpperCase(),false);
 setBtnText(padBtns.alt,'◆',altName.slice(0,8).toUpperCase(),false);
 setBtnText(padBtns.guard,guardText==='ESQUIVA'?'⇆':'⬡',guardText,false);
 padBtns.alt?.classList.toggle('cd',!f.rescue);
 const slot=spIdx>=15?-1:spIdx-7;
 const readyOverride=slot===3&&f.p.id===4&&!!marucaNearWasher(f)||slot===0&&f.p.id===7&&skillName(f,0)==='Soltar'||slot===3&&f.p.id===9&&!!f.plushReady;
 padBtns.special?.classList.toggle('cd',slot>=0&&f.cd[slot]>0&&!readyOverride);
}
function touchHelp(){
 backdrop(0);sheet(24,12,592,310);banner('CONTROLES TÁCTILES',23);
 const lines=[
  ['PALANCA IZQ.','Apunta TODOS tus golpes y especiales. Suave anda, borde corre.'],
  ['GOLPE','Ataque instantáneo hacia la palanca. Atrás en aire: back-air.'],
  ['FUERTE','Mantén para cargar ataque potente y suelta hacia la palanca.'],
  ['ESPECIAL','Instantáneo según palanca: centro, lado, ↓ o ↑ recuperación.'],
  ['BOTÓN EXTRA','Activa directo el especial W: rueda, pan, caca, puzle, rezo...'],
  ['ESCUDO / ESQ.','Quieto bloquea y hace tech al caer. Con palanca esquiva.'],
  ['AGARRE / SALTO','Agarra y lanza hacia la palanca. Salto x2 en el aire.'],
  ['EN EL BORDE','Los botones cambian a Atq. borde, Subir, Rodar, Salto y Soltar.'],
  ['FINAL / CARMEN','Final brilla al 100%. Con Carmen toca el rival para recetas.']
 ];
 lines.forEach(([a,b],i)=>{label(a,42,68+i*26,1,blue,'left',1);label(b,186,68+i*26,1,paper,'left')});
 footer()
}
