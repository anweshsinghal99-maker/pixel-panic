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
const drone=[
'       hhh       ',
'    hhaaaaahh    ',
'   haaaaaaaaab   ',
'  haaaaaaaaaaab  ',
'  aadddddddddaa  ',
' aaddwdddddwddaa ',
' badddwdddwdddab ',
' baadddddddddaab ',
'  bbaaahhhaaabb  ',
'    bbbbbbbbb    '];
function sprite(g,type,x,y,size,t,d=0,moving=false){
 const enemy=type>=4,pal=enemy?
 [['#ff395c','#a7064a','#ffa090'],['#b055ff','#6223c4','#edafff'],['#18ddeb','#0974c3','#9affff'],['#ff862b','#ba3818','#ffe590']][type-4]:
 [['#ffda30','#ff9227','#fff899'],['#2bfaff','#0089d3','#baffff'],['#ff528f','#b52984','#ffbbef'],['#a575ff','#5c32bf','#dec4ff']][type];
 let [a,b,h]=pal,r=['#ff445c','#306cff','#50ffe3','#f45dca'][type],dark='#100c2a';
 const phase=Math.floor(t*(moving?10:3))%2;
 g.save();g.translate(x,y+Math.sin(t*(moving?16:4)+type)*size*.042);g.scale((d===2?-1:1)*size/17,size/17);g.translate(-8.5,enemy?-5:-8);
 function box(x,y,w,l,c){g.fillStyle=c;g.fillRect(x,y,w+.025,l+.025)}
 if(!enemy){
  box(-3,9+phase,10,2,r);box(-6,8+phase,5,2,r);box(-8,8+phase,2,1,r);
  box(moving&&phase?2:6,15,4,2,b);box(moving&&phase?13:11,15-phase,3,2,a);
 }else{
  box(5,11,2,phase+1,h);box(3,-1,11,2,'#ffce54');box(7,-3,3,3,'#ffde6c');box(8,-2,1,1,a);box(10,11,2,2-phase,h);
  if(type===5){box(1,-2,2,6,a);box(14,-2,2,6,a)}
  if(type===7){
   for(const x of [1,14]){box(x,-2,2,6,b);box(x,-3,2,3,h);box(x-1,7+phase,4,2,a)}
  }
  if(type===6){box(-2,3,3,4,h);box(16,3,3,4,h)}
 }
 const colors={a,b,h,r,d:dark,w:'#fff',c:'#ff9161'};
 (enemy?drone:cat).forEach((row,j)=>[...row].forEach((s,i)=>{
  if(colors[s])box(i,j,1,1,colors[s])
 }));
 if(!enemy){
  if(type===1){box(8,5,9,3,dark);box(10,6,6,1,h);box(5,5,3,4,b)}
  if(type===2){box(4,4,14,1,r);box(2,3,4,1,r);box(13,0,2,2,h);box(7,13,3,1,r)}
  if(type===3){box(5,4,12,5,dark);box(9,6,2,1,r);box(14,6,2,1,r);box(5,3,12,1,b)}
  if(d===3||d===1){box(9,d===3?4:7,2,1,dark);box(14,d===3?4:7,2,1,dark)}
  if(t%4<.13&&type===0)box(9,5,7,1,a);
 }
 g.restore();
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

