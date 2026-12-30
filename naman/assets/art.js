// Hand-drawn pixel lettering. Each byte is one row of seven pixels.
const glyphs={
 P:[126,127,99,127,126,96,96],I:[63,63,12,12,12,63,63],X:[99,99,54,28,54,99,99],
 E:[127,127,96,126,96,127,127],L:[96,96,96,96,96,127,127],
 A:[62,127,99,127,127,99,99],N:[99,115,123,127,111,103,99],C:[62,127,96,96,96,127,62]
};
function logo(c){
 let g=c.getContext('2d');
 function line(word,y,colors){
  for(let depth=10;depth>=0;depth--){
   let x=15;
   for(const ch of word){
    glyphs[ch].forEach((bits,j)=>{
     for(let k=0;k<7;k++)if(bits&(64>>k)){
      g.fillStyle=depth>7?'#221814':depth>4?'#613517':depth?'#a5501c':colors[j];
      g.fillRect(x+k*10-(ch==='I'?10:0),y+j*11+depth,10,11);
     }
    });
    x+=ch==='I'?70:80;
   }
  }
 }
 line('PIXEL',4,['#fffde1','#fff8a2','#ffed75','#ffda41','#ffbf21','#ffad1e','#ff9519']);
 line('PANIC',99,['#ffffff','#fffbe5','#fff6cc','#fff0b8','#ffe9a0','#ffdd86','#ffcf70']);
}
// Space themes, one per runner (Classic, Cyber, Glitch, Shadow).
const themes=[
 {sky:['#070a24','#182061','#3b2a6e'],neb:'#8a6cff',planet:['#ffca57','#c9772d'],floor:'#3c3f6e',wall:'#6b5a8e',top:'#ffd45a',bg:'#0b0d2a'},
 {sky:['#020f1f','#06334f','#0b5c6e'],neb:'#2bfaff',planet:['#62e6ff','#1668b0'],floor:'#1d4258',wall:'#35708c',top:'#62f4ff',bg:'#041826'},
 {sky:['#17041f','#4a0b4f','#8a1f68'],neb:'#ff529b',planet:['#ff8fd0','#a12890'],floor:'#4a2352',wall:'#8a3d7e',top:'#ff6fc0',bg:'#1c0722'},
 {sky:['#030208','#130a2b','#271552'],neb:'#7b4fd8',planet:['#a98cff','#3d2582'],floor:'#241d40',wall:'#46376e',top:'#b088ff',bg:'#0a0716'}
];
const themeIndex=()=>round?round.p.type:choice;

// The nine crystals: o outline, w white, l light, m mid, d dark.
const shapes={
 pebble:['..oo..','.owlo.','owwlmo','owwlmo','owwlmo','owwldo','owwldo','.olldo','..ooo.'],
 nugget:['..ooo..','.owllo.','owwllmo','owwllmo','owwllmo','owwlmdo','owwlmdo','.olmmdo','..ooooo'],
 cut:['..ooooooooo..','.owwlllmmmmo.','owwlllmmmmmdo','owllmmmmmmddo','ooooooooooooo','.olwllmmmmdo.','..olwlmmmdo..','...olwmmdo...','....olmdo....','.....omo.....','......o......'],
 cluster:['......oo......','.....owlo.....','....owwlmo....','....owwlmmo...','....owlwldo...','....owlwldo...','.oo.olwlldo.oo','owloolwlldoolo','owlmolwlldomdo','owlmdolwlodmdo','.olmdolwlodmo.','..olmdowodmo..','..oooooooooo..'],
 crown:['.......oo.......','......owlo......','.....owwlmo.....','.oo..owwlmmo.oo.','owlo.owlwlmooolo','owlmoowlwldoomdo','owlmoowlwldomddo','oowlmowlwldomodo','owomdowlwldoomdo','owwoodwlwldoodmo','owlmooowwldolmdo','.olmdolwwlomdmo.','..olmdowwodmmo..','..oooooooooooo..']
};
const crystals=[
 ['Citrine','pebble','#fffbe0','#fdefa8','#e0c26c'],['Amber','nugget','#fae2bd','#f0ad5e','#c96c36'],
 ['Ruby','cut','#f0a0a8','#db3d54','#8e1f34'],['Amethyst','cluster','#e3cdfa','#9d5ef0','#5526b0'],
 ['Sapphire','cut','#b3d6fa','#4a7df0','#2430a0'],['Emerald','cluster','#cefcd9','#63ce82','#35714d'],
 ['Rose','crown','#f9d8ec','#ea68b4','#a12870'],['Diamond','crown','#b4f1fc','#7cc4e4','#4b8fbc'],
 ['Rainbow','crown','#dcfdb8','#85f792','#55b868']
];
const crystalArt=crystals.map(([,shape,l,m,d])=>{
 const art=shapes[shape],c=document.createElement('canvas');
 c.width=art[0].length;c.height=art.length;const g=c.getContext('2d');
 const colors={o:'#26102a',w:'#fff',l,m,d};
 art.forEach((row,j)=>[...row].forEach((s,i)=>{if(colors[s]){g.fillStyle=colors[s];g.fillRect(i,j,1,1)}}));
 return c
});
// s is the width of the largest (16 pixel) crystal, so smaller ones stay smaller.
function crystal(g,k,x,y,s,t){
 const art=crystalArt[k],u=s/16;
 g.save();g.imageSmoothingEnabled=false;
 g.drawImage(art,x-art.width*u/2,y-art.height*u/2+Math.sin(t*3+x)*s*.07,art.width*u,art.height*u);g.restore()
}

const cat=[
'      a       a  ',
'      aa     aa  ',
'      ahhaaaaha  ',
'     ahhhhhhhhaa ',
'     ahaaaaaaaaab',
'    bhaaaaddaaadb',
'    baaaaaddaaadb',
'    baaaccaawwwwb',
'     baaaawwwdww ',
'      bbaaaaaab  ',
'     rrrrrrrrr   ',
'  a  baaawwaaab  ',
' aa baaaawwwbbaa ',
'  aaaaaaawwwb    ',
'   bbaaaaaab     '];
// Suit and trim colours for each runner's space suit.
const suits=[['#fdf6ff','#ffb52e','#b9aed0'],['#e4fbff','#19d8ff','#8fb6c9'],['#fff0f8','#ff3d98','#caa0bd'],['#4b3a72','#b088ff','#2a1f47']];
function sprite(g,type,x,y,size,t,d=0,moving=false){
 const enemy=type>=4,phase=Math.floor(t*(moving?10:3))%4;
 g.save();g.translate(x,y+Math.sin(t*(moving?16:4)+type)*size*.042);g.scale((d===2?-1:1)*size/17,size/17);g.translate(-8.5,-8);
 function box(x,y,w,l,c){g.fillStyle=c;g.fillRect(x,y,w+.025,l+.025)}
 // Filled pixel ellipse.
 function oval(cx,cy,rx,ry,c){for(let j=-ry;j<=ry;j++){const half=Math.round(rx*Math.sqrt(1-(j/(ry+.5))**2));box(cx-half,cy+j,half*2+1,1,c)}}
 if(enemy)[meteor,bug,octo][type-4]();else astronaut();
 g.restore();

 function astronaut(){
  const [a,b,h]=[['#ffda30','#ff9227','#fff899'],['#2bfaff','#0089d3','#baffff'],['#ff528f','#b52984','#ffbbef'],['#a575ff','#5c32bf','#dec4ff']][type];
  const [suit,trim,shade]=suits[type],dark='#100c2a';
  // Backpack, suit and a four-frame walk.
  box(1,9,4,6,dark);box(2,10,3,4,shade);box(2,11,2,1,trim);
  box(4,9,11,7,dark);box(5,10,9,5,suit);box(5,12,9,1,trim);box(5,14,9,1,shade);
  box(14,11,3,3,dark);box(14,11,2,2,suit);
  const step=moving?[[-1,1],[0,0],[1,-1],[0,0]][phase]:[0,0];
  [6,11].forEach((lx,i)=>{const up=moving&&phase===(i?1:3)?1:0;box(lx+step[i]-.5,14.5-up,4,3,dark);box(lx+step[i],14.5-up,3,2,suit)});
  // Helmet: rim, glass, then the cat inside.
  oval(11,4,8,7,dark);oval(11,4,7,6,suit);oval(11,4,6,5,type===3?'#120b24':'#1b2a58');
  const fur={a,b,h,d:dark,w:'#fff',c:'#ff9161'};
  g.save();g.translate(4.6,-.4);g.scale(.74,.82);
  cat.slice(0,9).forEach((row,j)=>[...row].forEach((s,i)=>{if(fur[s])box(i,j,1,1,fur[s])}));
  g.restore();
  box(6,1,1,3,'#ffffff99');box(7,0,2,1,'#ffffff99');
  box(2,3,3,4,dark);box(2.5,3.5,2,3,type===3?trim:'#ff8fc7');
  box(8,10,6,1,trim);
  if(type===1){box(5,4,13,1,'#62f4ffaa');box(7,11,1,3,trim);box(11,13,3,1,trim)}
  if(type===2&&Math.floor(t*9)%5<2){box(2,2,7,1,'#50ffe3');box(10,7,9,1,'#f45dca');box(0,12,5,1,'#50ffe3')}
  if(type===3){box(12,3,2,1,'#fff');box(15,3,2,1,'#fff')}
 }
 function meteor(){
  oval(8,8,7,7,'#24102e');oval(8,8,6,6,'#5b3563');oval(6,6,3,2,'#73457a');
  for(const [x,y,w,l] of [[3,4,4,1],[6,5,1,2],[11,3,1,3],[12,11,3,1],[5,12,1,2],[6,12,3,1]])box(x,y,w,l,'#ff8a3d');
  box(4,7,3,1,'#14091c');box(10,7,3,1,'#14091c');box(5,8,3,2,'#ffd23f');box(10,8,3,2,'#ffd23f');box(6,12,6,1,'#24102e');
  const spin=t*3;for(let i=0;i<3;i++)box(8+9*Math.cos(spin+i*2.1),8+9*Math.sin(spin+i*2.1),2,2,'#8a4f8f');
 }
 function bug(){
  const lift=phase%2;
  [[1,11],[4,13],[11,13],[14,11]].forEach(([x,y],i)=>{box(x,y-(i%2===lift?1:0),2,3,'#24104a');box(x+(i<2?-1:1),y+2-(i%2===lift?1:0),2,2,'#7a46d8')});
  oval(8,6,8,6,'#1d0f45');oval(8,6,7,5,'#6a3fe0');oval(7,4,5,2,'#4f7dff');box(4,2,3,1,'#cfe0ff');
  oval(8,10,5,3,'#24104a');box(4,9,3,2,'#ffd23f');box(10,9,3,2,'#ffd23f');box(5,8,2,1,'#24104a');box(10,8,2,1,'#24104a');
 }
 function octo(){
  for(let i=0;i<5;i++){const x=1+i*3.3,sway=(i+phase)%2;box(x,11,2,4,'#b93fd0');box(x+(i<2?-1:i>2?1:0)*(1+sway),14,2,2,'#e45cf0')}
  oval(8,6,8,7,'#1c1356');oval(8,6,7,6,'#3b3fb8');oval(8,8,5,5,'#d955e6');box(4,2,3,1,'#cfe0ff');box(3,3,1,2,'#cfe0ff');
  oval(9,8,3,3,'#ffffff');oval(10,8,1,2,'#140a30');box(10,6,1,1,'#fff');
 }
}
function diamond(g,x,y,s,t,pink=false){
 g.save();g.translate(x,y+Math.sin(t*3+x)*s*.08);g.scale(s/14,s/14);
 const c=pink?['#ff3696','#ff91ea','#ab237e','#ff56bc']:['#04defc','#86ffff','#2277ea','#0aa9ff'];
 const halo=g.createRadialGradient(0,0,0,0,0,15);
 halo.addColorStop(0,c[0]+'ab');halo.addColorStop(1,c[0]+'00');g.fillStyle=halo;g.fillRect(-15,-15,30,30);
 for(let i=0;i<7;i++){
  const w=[1,3,5,6,5,3,1][i];g.fillStyle=c[0];g.fillRect(-w,i*2-7,2*w,2)
 }
 g.shadowBlur=0;
 for(let j=0;j<2;j++)for(let i=0;i<2;i++){
  g.fillStyle=c[j*2+i];g.beginPath();g.moveTo(0,0);g.lineTo(i?6:-6,0);g.lineTo(0,j?7:-7);g.fill()
 }
 g.fillStyle='white';g.fillRect(-2,-4,2,3);g.fillRect(-3,-2,2,2);
 g.restore()
}

