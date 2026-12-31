'use strict';
// Alternate skins (full 1:1 sprite sets) and clothing-preserving palette recolors.
function loadImg(src){const i=new Image();i.src=src;return i}
const customSets={
 joelnoche:{
  base:loadImg('personajes/joelnoche.png'),
  extra:loadImg('personajes/santananoche.png'),
  air:loadImg('personajes/joelairenoche.png'),
  steps:loadImg('personajes/pasosjoelnoche.png'),
  extras:loadImg('personajes/extrasjoelnoche.png')
 },
 joelrosa:{
  base:loadImg('personajes/joelrosa.png'),
  extra:loadImg('personajes/santanarosa.png'),
  air:loadImg('personajes/joelairerosa.png'),
  steps:loadImg('personajes/pasosjoelrosa.png'),
  extras:loadImg('personajes/extrasjoelrosa.png')
 },
 joelrayas:{
  base:loadImg('personajes/joelrayas.png'),
  extra:loadImg('personajes/santanarayas.png'),
  air:loadImg('personajes/joelairerayas.png'),
  steps:loadImg('personajes/pasosjoelrayas.png'),
  extras:loadImg('personajes/extrasjoelrayas.png')
 }
};

const joelCustomHeavy=[
 [29,58,371,342,156,125],[494,16,705,384,597,168],
 [814,82,1185,317,915,97],[1244,50,1555,350,1377,132]
];
const joelCustomRescue=[
 [105,467,323,265,264],[619,421,360,358,787],[1150,440,365,319,1309]
];
const joelCustomClimb=[
 [151,850,230,300,328,870],[692,875,215,250,804,979],[1188,850,288,300,1310,1027]
];

const SKINS=[
 // 0 Joel
 [
  {name:'Clásico',sw:['#24232c','#e4cfa9']},
  {name:'Noche',sw:['#181920','#f2f3f7'],custom:'joelnoche',hatStyle:'beanieDark'},
  {name:'Rosa',sw:['#f06292','#9c385c'],custom:'joelrosa',hatStyle:'capPink'},
  {name:'Rayas',sw:['#f2f4f8','#1a1b22'],custom:'joelrayas',hatStyle:'beanieWhite'}
 ],
 // 1 Carlo
 [
  {name:'Clásico',sw:['#272e47','#545864']},
  {name:'Pista',sw:['#1f8f54','#c7f547'],hue:120,tint:[38,165,92],amt:.44},
  {name:'Rojo',sw:['#c92a35','#2a2630'],hue:165,tint:[218,48,56],amt:.45},
  {name:'Celeste',sw:['#3b82f6','#dce8ff'],hue:20,tint:[85,158,255],amt:.38,bright:1.12}
 ],
 // 2 Nala
 [
  {name:'Clásico',sw:['#f2f0ea','#222228']},
  {name:'Canela',sw:['#e3a966','#5e3920'],preserveSkin:false,hue:15,tint:[228,164,88],amt:.45},
  {name:'Husky',sw:['#9cc5eb','#2a3a54'],preserveSkin:false,hue:195,tint:[115,172,235],amt:.42},
  {name:'Rosa',sw:['#f5b5d2','#522c46'],preserveSkin:false,hue:310,tint:[242,152,198],amt:.40}
 ],
 // 3 Carmen Rosa
 [
  {name:'Clásico',sw:['#c99ad9','#252630']},
  {name:'Menta',sw:['#68d4b0','#1d3838'],hue:160,tint:[75,200,165],amt:.28},
  {name:'Coral',sw:['#f2796b','#382228'],hue:65,tint:[238,108,92],amt:.28},
  {name:'Dorada',sw:['#f0c454','#33291b'],hue:105,tint:[236,188,70],amt:.30}
 ],
 // 4 Maruca
 [
  {name:'Clásico',sw:['#df7171','#6e8eb8']},
  {name:'Lavanda',sw:['#9b7de6','#4c527a'],hue:245,tint:[152,118,228],amt:.26},
  {name:'Esmeralda',sw:['#4eb883','#2e5754'],hue:135,tint:[74,188,132],amt:.26},
  {name:'Ocre',sw:['#e8a848','#4e4234'],hue:40,tint:[230,164,68],amt:.26}
 ],
 // 5 Leandro
 [
  {name:'Clásico',sw:['#d9873b','#383d4d']},
  {name:'Arehucas',sw:['#228a58','#f0c243'],hue:135,tint:[42,168,102],amt:.32},
  {name:'Nocturno',sw:['#7f4ee8','#222436'],hue:235,tint:[132,82,232],amt:.34},
  {name:'Fuego',sw:['#e03e3e','#ffba38'],hue:330,tint:[230,68,52],amt:.34}
 ],
 // 6 Lita
 [
  {name:'Clásico',sw:['#b46ce0','#f0cf5b']},
  {name:'Celeste',sw:['#4db8f0','#fff0a6'],hue:215,tint:[76,178,238],amt:.30},
  {name:'Rubí',sw:['#d94366','#ffd27a'],hue:70,tint:[222,66,98],amt:.30},
  {name:'Oliva',sw:['#68b86a','#e8df82'],hue:130,tint:[96,186,102],amt:.30}
 ],
 // 7 Roberto
 [
  {name:'Clásico',sw:['#424c66','#ff825e']},
  {name:'Titanio',sw:['#3aa8d9','#a6f0ff'],hue:185,tint:[62,172,224],amt:.38},
  {name:'Amatista',sw:['#9b54db','#f5a6ff'],hue:260,tint:[158,86,224],amt:.38},
  {name:'Ámbar',sw:['#e69b2e','#ffe082'],hue:35,tint:[232,152,42],amt:.36}
 ],
 // 8 Estrella
 [
  {name:'Clásico',sw:['#4cb874','#d8f7a6']},
  {name:'Otoño',sw:['#e07b39','#ffd166'],hue:245,tint:[226,118,52],amt:.30},
  {name:'Lila',sw:['#a56de8','#f5c2ff'],hue:160,tint:[164,108,232],amt:.30},
  {name:'Océano',sw:['#2fa5d6','#9ff2ff'],hue:75,tint:[48,168,218],amt:.30}
 ],
 // 9 Marucoñeco
 [
  {name:'Clásico',sw:['#7bc4e8','#f2cf7e']},
  {name:'Fresa',sw:['#eb6b99','#ffe0b5'],preserveSkin:false,hue:145,tint:[236,102,152],amt:.32},
  {name:'Lima',sw:['#7cd957','#fff29c'],preserveSkin:false,hue:255,tint:[122,218,86],amt:.32},
  {name:'Sombra',sw:['#68649c','#a8b8ff'],preserveSkin:false,hue:40,tint:[98,92,164],amt:.42}
 ],
 [
  {name:'Telde',sw:['#171f4a','#d71e2a']},
  {name:'Cancha',sw:['#1b413e','#18ba79'],hue:145},
  {name:'Violeta',sw:['#30204c','#a63ed9'],hue:284}
 ],
 [{name:'Rabiche',sw:['#bb6882','#53bba5']},{name:'Turqué',sw:['#607ccc','#974f99']}],
 // 12 Belén
 [
  {name:'UNAM',sw:['#f2efe8','#1f305e']},
  {name:'Letterboxd',sw:['#00e054','#ff8000'],hue:135,tint:[46,204,102],amt:.28},
  {name:'Estreno',sw:['#d13b56','#ffe6be'],hue:340,tint:[212,62,88],amt:.28},
  {name:'Cine Noir',sw:['#454d63','#e8d5a8'],hue:220,tint:[78,86,112],amt:.36}
 ],
 // 13 Moya
 [
  {name:'Fiesta',sw:['#ffffff','#ff44aa']},
  {name:'Neón',sw:['#5ee5fe','#c47dff'],hue:195,tint:[86,220,255],amt:.28},
  {name:'GTA Hub',sw:['#6d4aff','#2c5cff'],hue:245,tint:[105,82,245],amt:.32},
  {name:'Dorado',sw:['#ffd338','#ff6924'],hue:42,tint:[250,198,52],amt:.30}
 ],
 // 14 José Daniel
 [
  {name:'Original',sw:['#1f2a44','#4ef3ff']},
  {name:'Claude',sw:['#d97757','#2b211e'],hue:18,tint:[217,119,87],amt:.34},
  {name:'Netherite',sw:['#3b3544','#b46bff'],hue:275,tint:[145,92,235],amt:.30},
  {name:'Esmeralda',sw:['#1c6e46','#5ef278'],hue:135,tint:[46,204,113],amt:.32}
 ],
 [
  {name:'Clásico',sw:['#df354d','#cdaaff']},
  {name:'Menta',sw:['#1de1bb','#97e8ff'],hue:155,tint:[42,202,165],amt:.28},
  {name:'Atardecer',sw:['#ffaf50','#ef5388'],hue:45,tint:[243,125,61],amt:.25},
  {name:'Noche',sw:['#74adff','#5b59ca'],hue:232,tint:[60,87,203],amt:.26}
 ]
];

let _drawSkin=0;
let choiceSkins=[0,0];
const previewSkins=Array(roster.length).fill(0);

const skinList=id=>SKINS[id]||SKINS[0];
const skinCount=id=>skinList(id).length;
const clampSkin=(id,s)=>{const n=skinCount(id);return ((Number(s)||0)%n+n)%n};
const skinDef=(id,s)=>skinList(id)[clampSkin(id,s)];
const customSet=(id,s=_drawSkin)=>{const d=skinDef(id,s);return d.custom?customSets[d.custom]||null:null};
const joelHatStyle=s=>skinDef(0,s).hatStyle||'cap';

function rgbToHsv(r,g,b){
 r/=255;g/=255;b/=255;
 const mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;
 let h=0;
 if(d>1e-5){
  if(mx===r)h=((g-b)/d+(g<b?6:0))*60;
  else if(mx===g)h=((b-r)/d+2)*60;
  else h=((r-g)/d+4)*60;
 }
 return [h,mx>1e-5?d/mx:0,mx]
}
function hsvToRgb(h,s,v){
 h=((h%360)+360)%360;
 const c=v*s,x=c*(1-Math.abs((h/60)%2-1)),m=v-c;
 let r=0,g=0,b=0;
 if(h<60){r=c;g=x}else if(h<120){r=x;g=c}else if(h<180){g=c;b=x}
 else if(h<240){g=x;b=c}else if(h<300){r=x;b=c}else{r=c;b=x}
 return [Math.round((r+m)*255),Math.round((g+m)*255),Math.round((b+m)*255)]
}

const recolorCache=new WeakMap();
function skinSheet(img,id,role=''){
 if(!img||('complete' in img&&!img.complete))return img;
 const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height;
 if(!w||!h)return img;
 const s=clampSkin(id,_drawSkin);
 if(!s)return img;
 const def=skinDef(id,s);
 if(def.custom&&customSets[def.custom]){
  const m=customSets[def.custom][role];
  if(m&&m.naturalWidth)return m;
  return img
 }
 let map=recolorCache.get(img);
 if(!map){map=new Map();recolorCache.set(img,map)}
 const key=id+':'+s;
 if(map.has(key))return map.get(key);
 const c=document.createElement('canvas');c.width=w;c.height=h;
 c.naturalWidth=w;c.naturalHeight=h;
 const g=c.getContext('2d',{willReadFrequently:true});
 g.drawImage(img,0,0);
 try{
  const idata=g.getImageData(0,0,w,h),d=idata.data;
  const keepSkin=def.preserveSkin!==false;
  const shift=def.hue||0,tint=def.tint,amt=def.amt||0,bright=def.bright||1;
  for(let i=0;i<d.length;i+=4){
   if(d[i+3]<12)continue;
   const r=d[i],gg=d[i+1],b=d[i+2];
   const [hh,ss,vv]=rgbToHsv(r,gg,b);
   // Preserve crisp dark outlines and bright specular/eye whites
   if(vv<.135||(ss<.075&&vv>.92))continue;
   // Preserve warm human skin and natural brown hair tones
   if(keepSkin&&hh>=7&&hh<=48&&ss>=.17&&ss<=.74&&vv>=.15&&r>gg&&gg>b&&(r-b)>(vv<.32?10:20))continue;
   let nr=r,ng=gg,nb=b;
   if(ss>=.18&&shift){
    [nr,ng,nb]=hsvToRgb(hh+shift,Math.min(1,ss*1.04),Math.min(1,vv*bright));
   }else if(tint&&amt>0){
    const lum=(r*.299+gg*.587+b*.114)/255;
    const k=amt*(ss<.18?1:.55);
    const tr=tint[0]*Math.min(1.25,.35+lum*1.15);
    const tg=tint[1]*Math.min(1.25,.35+lum*1.15);
    const tb=tint[2]*Math.min(1.25,.35+lum*1.15);
    nr=Math.min(255,Math.round(r*(1-k)+tr*k));
    ng=Math.min(255,Math.round(gg*(1-k)+tg*k));
    nb=Math.min(255,Math.round(b*(1-k)+tb*k));
   }
   d[i]=nr;d[i+1]=ng;d[i+2]=nb;
  }
  g.putImageData(idata,0,0);
 }catch{
  map.set(key,img);return img
 }
 map.set(key,c);
 return c
}

function stepPreviewSkin(id,delta){
 if(id==null||id<0||id>=roster.length)return;
 previewSkins[id]=clampSkin(id,previewSkins[id]+delta);
 sound('nav')
}
function setPreviewSkin(id,idx){
 if(id==null||id<0||id>=roster.length)return;
 previewSkins[id]=clampSkin(id,idx);
 sound('nav')
}
function autoDistinctSkin(id,chosen,slot){
 // If a match has the same fighter already picked with the same skin, nudge CPU/random cleanly.
 let s=clampSkin(id,chosen);
 const used=new Set();
 for(let i=0;i<slot;i++)if(choices[i]===id)used.add(choiceSkins[i]||0);
 if(!used.has(s))return s;
 for(let k=1;k<skinCount(id);k++){
  const cand=(s+k)%skinCount(id);
  if(!used.has(cand))return cand
 }
 return s
}
function prewarmMatchSkins(){
 const prev=_drawSkin;
 try{
  choices.forEach((id,i)=>{
   const sk=clampSkin(id,choiceSkins[i]||0);
   if(!sk||skinDef(id,sk).custom)return;
   _drawSkin=sk;
   const list=[];
   if(id<=4){
    const b=[0,1,4,6,8][id],e=[2,3,5,7,9][id];
    if(sheets[b])list.push(sheets[b]);
    if(sheets[e])list.push(sheets[e]);
    if(id===0&&typeof joelSheet!=='undefined')list.push(joelSheet);
    if(id===1&&typeof aerialSheet!=='undefined')list.push(aerialSheet);
    if(id===2&&typeof nalaAerialSheet!=='undefined')list.push(nalaAerialSheet);
    if(id===3&&typeof carmenAerialSheet!=='undefined')list.push(carmenAerialSheet);
    if(id===4&&typeof marucaAerialSheet!=='undefined')list.push(marucaAerialSheet);
   }else if(id===12&&typeof belenSheets!=='undefined'){
    list.push(belenSheets[0],belenSheets[1]);
   }else if(id===13&&typeof moyaSheets!=='undefined'){
    list.push(moyaSheets[0]);
   }else if(id===15){
    list.push(...duoSheets);
   }else if(id===14&&typeof jdSheets!=='undefined'){
    list.push(jdSheets[0],jdSheets[1],jdSheets[2],jdSheets[3]);
   }
   for(const img of list)if(img?.naturalWidth)skinSheet(img,id);
  });
 }finally{_drawSkin=prev}
}
