'use strict';
const screenGame=document.querySelector('canvas'), ctx=screenGame.getContext('2d');
ctx.scale(2,2);ctx.imageSmoothingEnabled=false;
const ink='#10132a', paper='#fff6d8', gold='#ffbf27', orange='#ff6924', blue='#5ee5fe';
function rect(c,x,y,w,h,color){
 c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
}
function line(c,x,y,u,v,col,size=1){
 c.save();
 c.strokeStyle=col;c.lineWidth=size;c.lineCap='square';
 c.beginPath();c.moveTo(Math.round(x),Math.round(y));c.lineTo(Math.round(u),Math.round(v));c.stroke();
 c.restore()
}
function oval(c,x,y,w,h,col){
 if(w<=0||h<=0)return;
 c.fillStyle=col;c.beginPath();
 c.ellipse(Math.round(x),Math.round(y),Math.max(.5,w),Math.max(.5,h),0,0,Math.PI*2);
 c.fill()
}
function layer(w,h){
 const a=document.createElement('canvas');a.width=w;a.height=h;return a.getContext('2d')
}
function drawWithFlash(flash,fn,gain=.9){
 fn();
 if(!flash)return;
 ctx.save();
 ctx.globalCompositeOperation='lighter';
 ctx.globalAlpha=Math.min(1,ctx.globalAlpha*gain);
 ctx.shadowBlur=0;
 fn();
 ctx.restore()
}
const alphabet={
 '%':[17,2,2,4,8,8,17],
 A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[15,16,16,16,16,16,15],D:[30,17,17,17,17,17,30],
 E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],G:[15,16,16,23,17,17,15],H:[17,17,17,31,17,17,17],
 I:[31,4,4,4,4,4,31],J:[7,2,2,2,2,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],
 M:[17,27,21,21,17,17,17],N:[17,25,25,21,19,19,17],O:[14,17,17,17,17,17,14],P:[30,17,17,30,16,16,16],
 Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],
 U:[17,17,17,17,17,17,14],V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,21,10],X:[17,17,10,4,10,17,17],
 Y:[17,17,10,4,4,4,4],Z:[31,1,2,4,8,16,31],0:[14,17,19,21,25,17,14],1:[4,12,4,4,4,4,14],
 2:[30,1,1,14,16,16,31],3:[30,1,1,14,1,1,30],4:[18,18,18,31,2,2,2],5:[31,16,16,30,1,1,30],
 6:[14,16,16,30,17,17,14],7:[31,1,2,4,8,8,8],8:[14,17,17,14,17,17,14],9:[14,17,17,15,1,1,14],
 '?':[14,17,1,2,4,0,4],'!':[4,4,4,4,4,0,4],'.':[0,0,0,0,0,0,4],',':[0,0,0,0,0,4,8],':':[0,4,0,0,4,0,0],
 '+':[0,4,4,31,4,4,0],'-':[0,0,0,31,0,0,0],'/':[1,1,2,4,8,16,16],'<':[0,2,4,8,4,2,0],'>':[0,8,4,2,4,8,0],
 '↑':[4,14,21,4,4,4,4],'↓':[4,4,4,4,21,14,4],'←':[0,4,8,31,8,4,0],'→':[0,4,2,31,2,4,0]
};
function label(str,x,y,s=1,color=paper,align='center',bold=0,c=ctx){
 str=String(str).toUpperCase();
 const width=(str.length*6-1)*s+bold;
 x=Math.round(x-(align==='center'?width/2:align==='right'?width:0));
 for(const letter of str){
 const a=letter.normalize('NFD')[0];
 if(letter!==a){rect(c,x+2*s,y-1.6*s,s*1.6,s,color)}
 alphabet[a]?.forEach((row,j)=>{for(let k=0;k<5;k++)if(row&(16>>k))rect(c,x+k*s,y+j*s,s+bold,s,color)});
 x+=6*s;
 }
}
function drawLogo(){
 const c=layer(400,140);
 const letters=[];
 for(const [word,s,y] of [['FIGHTING',5,9],['CARRIZAL',7,58]]){
 [...word].forEach((a,i)=>{
 const mid=(i-3.5)*(6*s+(s===5?2:1)),h=y+Math.round(mid*mid*.00061);
 alphabet[a].forEach((r,j)=>{for(let k=0;k<5;k++)if(r&(16>>k)){
 letters.push([Math.round(200+mid+(k-2.5)*s+(3-j)*.85),h+j*s,s+2,s+1,j])
 }})
 })
 }
 for(const [edge,dy,col] of [[6,6,ink],[5,0,ink],[2,5,'#912534'],[1,3,'#ec4122'],[0,0,null]]){
 for(const [x,y,w,h,j] of letters)rect(c,x-edge,y+dy-edge,w+2*edge,h+2*edge,col||['#ffdc62','#ffbc2b','#ffa322','#ff9020','#ff7718','#ff6016','#ff4918'][j])
 }
 for(const [x,y,w,h,j] of letters)if(j===0)rect(c,x,y,w,2,'#fff5b3');
 for(const d of [-1,1])for(let i=0;i<3;i++){
 const x=200+d*(141+i*2),y=30+i*10;
 line(c,x,y,x+d*(41-10*i),y-6,ink,9);line(c,x,y,x+d*(41-10*i),y-6,i?orange:gold,5)
 }
 return c.canvas
}
const logo=drawLogo();



