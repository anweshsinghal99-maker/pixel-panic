let state='MENU',round,choice=0;
function read(k,fallback){
 try{return JSON.parse(localStorage.getItem('panic.'+k))??fallback}catch{return fallback}
}
function save(k,v){try{localStorage.setItem('panic.'+k,JSON.stringify(v))}catch{}}
let bestScore=read('bestScore',read('scores',[])[0]?.score||0);
function fresh(type){
 const start=sample(carve());
 return {p:{...actor(start,type),cool:0,active:0,flash:0},foes:spawn(start),time:0,ready:3,
 gems:new Set(),flights:[],used:new Set(),taken:0,score:0,combo:0,last:-10,warn:0,shake:0,near:false,particles:[],end:0};
}
