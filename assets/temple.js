// Draw at native pixel resolution, then scale the still layers with nearest-neighbour filtering.
function pixelLayer(width,height,paint){
 const c=document.createElement('canvas');c.width=width;c.height=height;
 const g=c.getContext('2d');
 const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))};
 paint(box,g);return c
}
function seedRandom(s){
 return ()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}
}
function idol(b,x,y){
 b(x+1,y+2,14,12,'#132e2a');b(x+2,y+1,12,11,'#847444');
 b(x+3,y+1,10,2,'#ebc773');b(x+4,y+3,8,8,'#b49250');
 for(let a of [3,9]){
  b(x+a,y+5,4,4,'#423826');b(x+a+1,y+6,2,2,'#ffcf55');
  b(x+a,y+4,4,1,'#ffe499');b(x+a+1,y+10,2,3,'#ffdf88')
 }
 b(x+7,y+6,2,4,'#ffe49a');b(x+6,y+11,4,2,'#443027')
}
function ruins(){
 const rand=seedRandom(Math.random()*1e7|0);
 return pixelLayer(W*16,H*16,(b,g)=>{
  b(0,0,W*16,H*16,'#1a2821');
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
   const x=i*16,y=j*16,n=id(i,j),edge=!i||!j||i===maxX||j===maxY;
   if(paths.has(n)){
    b(x,y,16,16,'#725940');
    b(x,y,15,15,['#b29668','#b89d70','#b2976c','#ad9064'][rand()*4|0]);
    b(x,y,15,1,'#c8ac7b');b(x,y,1,15,'#c5a671');
    for(let m=0;m<6;m++)b(x+rand()*14,y+rand()*14,2,1,rand()<.5?'#a68960':'#c5a676');
    if(rand()<.24)for(let m=0;m<4;m++)b(x+m*2,y+4+m,2,1,'#866949');
    if(!paths.has(n-W))b(x,y,16,3,'#472d254f');
    if(!paths.has(n-1))b(x,y,2,16,'#42261e30');
    continue
   }
   // Shadow, vertical face, bevel, stone cap.
   b(x,y,16,15,'#0c2724');b(x+1,y+2,14,12,'#345143');b(x+2,y+9,12,4,'#47634b');
   b(x,y,15,11,edge?'#566751':'#337251');
   b(x+1,y,13,1,edge?'#b3ad78':'#83ae65');
   b(x,y+1,1,9,'#7b9767');b(x+1,y+10,14,1,'#214d3e');
   if(edge){
    b(x+3,y+2,9,7,'#354f41');b(x+4,y+3,7,5,'#718261');
    b(x+6,y+4,3,3,'#374f41');
    if((i+j)%5===2)idol(b,x,y);
   }else if(rand()<.115)idol(b,x,y);
   else{
    for(let m=0;m<20;m++){
     const a=rand()*13|0,d=rand()*10|0;
     b(x+a,y+d,3,2,['#286548','#458344','#246044','#609a47','#387840'][rand()*5|0]);
     if(d<4&&rand()<.55)b(x+a,y+d,2,1,'#a4c34e')
    }
    if(rand()<.43)for(let k=0;k<3;k++)b(x+2+k*4,y+9,2,rand()*5,'#4a8736');
    if(rand()<.07){b(x+5,y+4,4,2,'#ff8862');b(x+6,y+3,2,4,'#ffb24e')}
   }
  }
 })
}
function jungle(width){
 const rand=seedRandom(735);
 return pixelLayer(width,300,(b,g)=>{
  const grad=g.createLinearGradient(0,0,0,300);
  ['#06282c','#14706a','#58b39a','#edcf87','#265f52','#062a28'].forEach((c,i)=>grad.addColorStop(i/5,c));
  b(0,0,width,300,grad);
  for(let k=0;k<35;k++)b(rand()*width,80+rand()*92,rand()*74,2,'#fff1a237');
  for(let k=0;k<2;k++){
   for(let x=0;x<width;x+=3){
    let y=140+Math.sin(x*.035+k)*20+Math.sin(x*.08)*5+rand()*8+k*36;
    b(x,y,3,300-y,k?'#286963':'#3e9181')
   }
  }
  for(const side of [0,1]){
   g.save();if(side){g.translate(width,0);g.scale(-1,1)}
   const mid=width*.19;
   for(let j=0;j<9;j++){
    let a=mid-10-j*7,y=130+j*9;
    b(a,y,20+j*14,10,'#225149');b(a-2,y,24+j*14,2,'#618960');
    b(mid-3-j,y,7+2*j,8,'#477562');
    for(let k=0;k<4;k++)b(mid-3-j,y+2*k,7+2*j,1,'#375f56')
   }
   b(mid-9,114,18,16,'#275c51');b(mid-12,112,24,4,'#51876b');b(mid-4,120,8,10,'#123e39');
   // Ruined gateway columns.
   const col=Math.floor(width*.055);
   for(let j=0;j<12;j++){
    let y=56+j*18;
    b(col-2,y,26,18,'#092526');b(col,y,22,16,'#37564b');b(col+15,y,6,16,'#65775a');
    b(col+1,y+1,19,2,'#879169');b(col+3,y+4,10,9,'#183e3a');
    b(col+5,y+6,6,5,'#57705a');b(col+7,y+7,2,3,'#2f5142')
   }
   for(let y of [50,70,207,222]){
    b(col-8,y,38,9,'#183430');b(col-7,y,36,6,'#88774c');b(col-7,y,36,2,'#e3b966')
   }
   g.save();g.translate(col-5,55);g.scale(2,2);idol(b,0,0);g.restore();
   for(let j=0;j<34;j++){
    let a=rand()*width*.44,len=rand()*85+(a<width*.15?60:0);
    b(a,0,1,len,'#123e34');
    for(let y=3;y<len;y+=6){let d=rand()>.5?1:-1;b(a+2*d-1,y,3,3,'#215c3c');b(a+3*d-1,y+2,2,2,'#4a8942')}
   }
   for(let j=0;j<180;j++){
    const a=rand()*width*.58,y=rand()*.75*(width*.55-a)*300/width-20;
    b(a,y,18,12,'#092c29');b(a+4,y+10,11,5,'#11503c')
   }
   // Layered fern silhouettes.
   for(let k=0;k<3;k++)for(let j=0;j<65;j++){
    const a=rand()*width*.58,y=228+rand()*80+Math.min(55,a*.55)+k*18;
    const sign=rand()<.5?-1:1;
    for(let d=0;d<19;d++){
     const top=y-d*1.8+d*d*.032;
     b(a+sign*d,top,2+6*Math.sin(d/6),4,['#176044','#0a4133','#052722'][k]);
     b(a+sign*d,top,2,2,['#5a974a','#307644','#14513b'][k])
    }
   }
   g.restore()
  }
  const shade=g.createLinearGradient(0,0,0,300);
  shade.addColorStop(0,'#00111577');shade.addColorStop(.45,'#00121500');shade.addColorStop(1,'#00100ae0');b(0,0,width,300,shade)
 })
}
function torch(g,x,y,s,t){
 g.save();g.translate(x,y);g.scale(s,s);
 let glow=g.createRadialGradient(0,0,0,0,0,24+Math.sin(t*7)*2);
 glow.addColorStop(0,'#ffb43fc9');glow.addColorStop(1,'#ff660000');
 g.fillStyle=glow;g.fillRect(-28,-28,56,56);
 const b=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 b(-4,4,8,10,'#452d1c');b(-2,4,3,9,'#ba6631');b(-7,3,14,4,'#51331e');b(-7,3,14,2,'#ffb239');
 for(let i=-4;i<=4;i++){
  let l=Math.floor(11-Math.abs(i)*1.8+2.7*Math.sin(Math.floor(t*10)+i));
  b(i,3-l,1,l,'#fd6219');if(l>3)b(i,6-l,1,l-3,'#ffca2b')
 }
 b(-2,-1,5,4,'#fff8a4');
 for(let i=0;i<3;i++)b(Math.floor(5*Math.sin(t*3+i*12)),-Math.floor((t*13+i*6)%18)-5,1,2,'#ffcc49');
 g.restore()
}
function cannon(g,x,y,u,gem,kick){
 g.save();g.translate(x,y);g.scale((gem?-1:1)*u/20,u/20);
 const b=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const gold=gem?'#4dffe3':'#ffcc45',shade=gem?'#159e96':'#bd5421';
 b(-10,5,21,5,'#281b17');b(-9,5,19,2,gold);
 g.save();g.rotate(-.76);g.translate(-kick*4,0);
 b(-6,-7,21,14,'#181725');b(-5,-5,18,9,'#444854');b(-4,-4,17,3,'#838891');
 b(6,-6,3,12,shade);b(6,-6,3,6,gold);b(11,-9,6,18,'#281d21');b(12,-8,4,16,shade);b(12,-8,4,9,gold);
 if(gem){b(17,-5,2,10,'#8ffffb');b(1,-6,2,12,gold)}
 if(kick>.4){b(17,-4,6,8,gold);b(20,-2,7,4,'#fffac6')}
 g.restore();b(-6,-4,12,12,'#211c21');b(-5,-3,10,10,shade);b(-4,-2,8,7,gold);b(-2,0,4,4,'#65402a');g.restore()
}
function satchel(r){
 const c=$('#bag');if(c.dataset.n==String(r.taken))return;
 c.dataset.n=r.taken;
 const pic=pixelLayer(38,30,b=>{
  b(10,3,18,8,'#492719');b(13,5,12,7,'#180f11');
  b(4,11,30,16,'#241916');b(7,8,24,21,'#241916');b(6,11,26,14,'#a95527');b(8,10,22,17,'#d6843c');
  b(5,10,28,2,'#ffd26c');b(10,13,18,13,'#67351f');
  for(let i=0;i<9;i++){
   const x=12+i%3*5,y=14+Math.floor(i/3)*4;
   b(x,y,4,3,i<r.taken?'#0beace':'#301f1e');if(i<r.taken)b(x,y,2,1,'#fff')
  }
 });
 const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.clearRect(0,0,76,60);g.drawImage(pic,0,0,76,60)
}
