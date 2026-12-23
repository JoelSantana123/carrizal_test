const fs=require('fs'),path=require('path');
const local=file=>path.join(__dirname,file);
const read=file=>fs.readFileSync(local(file),'utf8');
const files=fs.readdirSync(__dirname).filter(p=>p.endsWith('.wav')&&!p.startsWith('escucha'));
const audio=Object.fromEntries(files.map(p=>[p.slice(0,-4),fs.readFileSync(local(p)).toString('base64')]));
let game=read('../../Fighting-Carrizal.html');
function insert(from,to){
 if(game.split(from).length!==2)throw Error(from);
 game=game.replace(from,()=>to)
}
// La prueba usa el mismo banco y el mismo entrenamiento que el juego.
insert('function sound(id){',read('prueba.js')+'\nfunction sound(id){');
insert('if(playSfx(id))return;', "if(usePack&&playSfx(id))return;\n if(!usePack)id=({hojas:'open',mini:'bark',campana:'bell',cristal:'clink',plato:'shatter',brote:'heal',jaula:'clink',canario:'shatter',aro:'slam',bote:'thump',suela:'whizz',alas:'whizz',kick:'hit',guardia:'block',salida:'launch',roce:'swing',talon:'slam',relleno:'slam',gancho:'slam'})[id]|| (Object.hasOwn(muestras,id)&&!['charge','ready','windup','swing','whizz','hit','slam','tap','finish','launch','block','crush','padel','pillow','bark'].includes(id)?'hit':id);");
insert("const active=page==='fight'&&enabled", "const active=usePack&&page==='fight'&&enabled");
insert('function labSound(){','function labSound(){\n if(!usePack)toggle01();');
insert('<title>Fighting Carrizal</title>','<title>Fighting Carrizal · Prueba de sonido</title>');
fs.writeFileSync(local('Combate.html'),game);
fs.writeFileSync(local('Escuchar.html'),read('panel.html').replace('/*AUDIOS*/{}',()=>JSON.stringify(audio)));
