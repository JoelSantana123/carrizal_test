let usePack=true;
const compare01=document.createElement('button');
compare01.style.cssText='position:fixed;bottom:2px;right:4px;padding:3px 8px;border:1px solid #ffc83a;background:#11182e;color:#ffe588;border-radius:4px;font:bold 11px Arial;z-index:53;opacity:.92';
compare01.textContent='F8 · PACKS 01-03';
document.body.appendChild(compare01);
function toggle01(){
 usePack=!usePack;chargeAudioSfx();
 compare01.textContent=usePack?'F8 · PACKS 01-03':'F8 · ORIGINAL';
 compare01.blur()
}
compare01.onclick=toggle01;
window.addEventListener('keydown',e=>{if(e.code==='F8'&&!e.repeat){e.preventDefault();toggle01()}});

