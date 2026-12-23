'use strict';
const paseo=(()=>{
 const c=layer(640,360),r=(...p)=>rect(c,...p),l=(...p)=>line(c,...p),o=(...p)=>oval(c,...p);
 let seed=2148;
 const rand=n=>{seed=seed*16807%2147483647;return Math.floor(seed/2147483647*n)};
 const g=c.createLinearGradient(0,0,0,210);
 g.addColorStop(0,'#308bde');g.addColorStop(.52,'#67d5f6');g.addColorStop(1,'#ffecb6');r(0,0,640,220,g);
 o(493,81,39,39,'#fff9c956');o(493,81,31,31,'#fffcd7');
 function cloud(x,y,s){
 for(let j=0;j<2;j++){
 for(let i=0;i<9;i++){
 let h=Math.round((7+Math.sin(i*.39)*13+rand(9))*s);
 o(x+i*15*s,y-j*4-h/2,Math.round(20*s),Math.round(h/2),j?'#fff9e6':'#beebf4')
 }
 }
 r(x-30,y,160*s,3,'#cef4fc')
 }
 cloud(-18,83,1.35);cloud(527,112,1.35);cloud(102,136,.75);cloud(390,146,.8);cloud(-12,153,.65);
 for(let i=0;i<28;i++)r(rand(640),100+rand(80),8+rand(38),1,'#fff9e69a');
 for(const [x,y] of [[152,66],[167,59],[177,71],[510,129],[524,124]]){
 l(x-4,y-2,x,y+1,'#395476');l(x,y+1,x+4,y-1,'#395476')
 }
 function island(points,cols,base){
 for(let i=1;i<points.length;i++){
 const [a,b]=points[i-1],[u,v]=points[i];
 for(let x=a;x<u;x++){
 const t=(x-a)/(u-a),y=Math.floor(b+(v-b)*t+Math.sin(x*.31)*1.6+rand(3));
 r(x,y,1,base-y,cols[0]);r(x,y,1,2+rand(3),cols[1]);
 if(v>b)l(x,y,x-(base-y)*.65,base,cols[2]);
 }
 }
 }
 island([[0,134],[85,147],[137,165],[182,150],[224,178],[265,186],[319,204],[416,174],[462,169],[511,146],[548,153],[605,130],[640,147]],['#789ac1','#a2b9cb','#5e89b1'],208);
 island([[0,119],[57,145],[101,147],[138,180],[173,193],[224,206]],['#486994','#789695','#365c87'],208);
 island([[362,208],[411,196],[439,180],[452,179],[477,191],[506,195],[532,180],[585,161],[640,149]],['#547291','#829889','#3d6087'],208);
 r(0,207,640,40,'#1685bf');r(0,207,640,9,'#28b7db');r(0,225,640,24,'#1db6cd');
 for(let i=0;i<420;i++)r(rand(640),207+rand(37),rand(14)+1,1,['#79e5e3','#e5fbef','#086ba8','#52d0d5'][rand(4)]);
 for(let i=0;i<32;i++)r(450+rand(69),208+rand(27),rand(21),1,'#ffefbd');
 for(const x of [190,421]){
 r(x,218,14,2,'#304d72');l(x+7,217,x+7,204,paper);
 for(let j=0;j<7;j++)r(x+6-j,216,1,-11+j*1.6,paper)
 }
 function house(x,y,w,h){
 let [face,side]=[['#ffe2ac','#c7836f'],['#fff5dc','#a399a4'],['#f88b58','#ae5054'],['#ffc852','#e07b4f'],['#89d4cf','#498398']][rand(5)];
 r(x,y,w,h,face);r(x,y,Math.ceil(w/4),h,side);
 r(x-1,y-2,w+2,3,side);r(x-1,y-3,w+2,2,paper);
 if(rand(2)){r(x+w/3,y-8,w/3,5,face);l(x+w/2,y-8,x+w/2,y-20,'#415574');r(x+w/2-4,y-17,9,1,'#415574')}
 for(let a=x+Math.ceil(w/4)+3;a<x+w-5;a+=9)for(let b=y+5;b<y+h-6;b+=13){
 r(a,b,5,7,side);r(a,b,4,5,'#335779');r(a,b,4,1,'#192e50');r(a-1,b+6,7,1,paper)
 }
 }
 for(let i=0;i<12;i++){
 let x=i*12,y=149+i*6-rand(22);house(x,y,24,245-y);
 x=632-i*11;y=146+i*6-rand(18);house(x,y,27,246-y);
 }
 house(-10,157,63,89);house(587,167,63,79);
 function palm(x,y,h,dir){
 const u=x+dir*22,v=y-h;
 for(let i=0;i<h;i++){
 let a=x+dir*22*(i/h)**1.8;
 r(a-7+i*.024,y-i,15-i*.05,1,'#292034');r(a-2,y-i,8-i*.025,1,i%10<3?'#713c37':'#a05a3e');r(a+3,y-i,2,1,'#ec9053')
 }
 for(const d of [-1,1])for(let i=0;i<6;i++){
 let length=(42+rand(53))*(i===5?.63:1),rise=18+i*11;
 let col=['#112438','#153942','#115555','#177062','#328957','#78a947'][i];
 for(let j=0;j<length;j++){
 let t=j/length,a=u+d*j,b=v-rise*Math.sin(t*1.85)+(54-i*4)*t*t;
 let drop=(9+rand(14))*(1-t*.7);
 if(rand(6)!==0)l(a,b,a+d*drop*.57,b+drop,col,2);
 r(a,b,2,3,col);if(i>1&&j%3)r(a,b,2,1,'#aed059')
 }
 }
 }
 palm(29,250,176,1);palm(614,252,159,-1);
 for(let side of [0,1]){
 const x=side?563:77,dir=side?-1:1;
 r(x-3,124,7,130,'#19263c');r(x+1,125,2,129,'#48617a');
 l(x,126,x+dir*12,114,'#19263c',4);l(x+dir*12,114,x+dir*27,114,'#19263c',4);
 r(x+dir*26-10,114,21,6,'#1c344b');r(x+dir*26-8,119,16,2,paper);
 for(let j=0;j<2;j++)for(let i=0;i<81;i++)r(x-i*dir,135+j*9+Math.sin(i/30)*11-i*.38,1,2,'#202a42');
 }
 r(0,242,640,16,'#484960');r(0,242,640,3,'#ffe79d');r(0,248,640,6,'#9b7780');
 for(let i=0;i<640;i+=23){r(i,226,3,17,'#233047');r(i,226,1,17,'#597088')}
 r(0,225,640,3,'#243047');r(0,225,640,1,'#fff3c9');r(0,234,640,2,'#2a4054');
 r(0,256,640,104,'#56546a');r(0,256,640,13,'#c59483');r(0,269,640,5,'#362f48');
 for(let i=0;i<640;i+=36){l(i,256,i+(i-320)*.06,268,'#865f62');r(i,266,34,3,i%72?'#f8c465':'#f9dfbb')}
 r(0,277,640,3,'#ecb854');r(0,280,640,1,'#d58a48');r(0,319,640,41,'#49475e');
 for(let i=0;i<640;i+=126)r(i,313,78,6,'#e5c4a0');
 for(let i=0;i<1450;i++)r(rand(640),275+rand(76),1+rand(6),1,['#393851','#737080','#a69491','#545068'][rand(4)]);
 for(let x of [15,40,599,624]){
 r(x-9,248,19,10,ink);r(x-3,224,7,25,'#ff6c30');r(x-5,236,11,15,'#ed4e23');r(x-4,231,9,6,paper);r(x-7,248,15,3,orange)
 }
 return c.canvas;
})();
function backdrop(t){
 ctx.drawImage(paseo,0,0);
 for(let i=0;i<13;i++){
 let x=155+(i*79+t*6)%365,y=211+(i*13)%14;
 if(Math.sin(t*3+i)>0)rect(ctx,x,y,6,1,paper)
 }
}
