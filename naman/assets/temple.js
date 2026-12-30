// Outer-space scenery. Each still layer is drawn small, then scaled with hard pixel edges.
function pixelLayer(width,height,paint){
 const c=document.createElement('canvas');c.width=width;c.height=height;
 const g=c.getContext('2d');
 const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))};
 paint(box,g);return c
}
function seedRandom(s){
 return ()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}
}
// The maze: a space station floating among asteroid blocks.
function ruins(){
 const theme=themes[themeIndex()],rand=seedRandom(91);
 return pixelLayer(400,272,b=>{
  b(0,0,400,272,theme.bg);
  for(let j=0;j<17;j++)for(let i=0;i<25;i++){
   const x=i*16,y=j*16,n=id(i,j);
   if(paths.has(n)){
    b(x,y,16,16,theme.floor);b(x,y,16,1,'#ffffff1c');b(x,y,1,16,'#ffffff12');
    b(x+2,y+2,1,1,'#ffffff55');b(x+13,y+13,1,1,'#ffffff55');
    if(!paths.has(n-W))b(x,y,16,3,'#00000055');
    continue
   }
   b(x,y,16,16,'#05030f');b(x,y,15,13,theme.wall);b(x,y+13,15,2,'#00000088');
   b(x+1,y,13,2,theme.top);b(x,y+1,1,11,'#ffffff30');
   for(let k=0;k<3;k++){const a=rand()*10+1,c=rand()*7+3;b(x+a,y+c,4,3,'#00000045');b(x+a,y+c+3,4,1,'#ffffff30')}
   if(rand()<.08){b(x+6,y+5,4,4,theme.top);b(x+7,y+6,2,2,'#fff')}
  }
 })
}
// The full-screen sky: stars, nebula clouds and two planets.
function jungle(width){
 const theme=themes[themeIndex()],rand=seedRandom(735+themeIndex());
 return pixelLayer(width,300,(b,g)=>{
  const grad=g.createLinearGradient(0,0,0,300);
  theme.sky.forEach((c,i)=>grad.addColorStop(i/2,c));b(0,0,width,300,grad);
  for(let k=0;k<420;k++){
   const x=rand()*width,y=rand()*300;
   b(x,y,3+rand()*14,2+rand()*4,theme.neb+(k%3?'0c':'18'))
  }
  for(let k=0;k<240;k++){const s=rand()<.08?2:1;b(rand()*width,rand()*300,s,s,rand()<.2?theme.top:'#e8ecff')}
  const planet=(x,y,r,ring)=>{
   for(let j=-r;j<=r;j++){const half=Math.sqrt(r*r-j*j);b(x-half,y+j,half*2,1,theme.planet[(j+r)%11<4?1:0]);b(x+half*.35,y+j,half*.65,1,'#00000050')}
   if(ring)for(let a=0;a<6.3;a+=.02){const px=x+Math.cos(a)*r*1.8,py=y+Math.sin(a)*r*.45-Math.cos(a)*r*.25;if(Math.sin(a)>0||Math.hypot(px-x,py-y)>r)b(px,py,2,2,'#fff2c3aa')}
  };
  planet(width*.11,218,30,true);planet(width*.88,62,19,false);
  // Cratered moon surface along the bottom.
  for(let x=0;x<width;x+=3){const y=268+Math.sin(x*.04)*9+rand()*3;b(x,y,3,300-y,theme.wall);b(x,y,3,2,theme.top);b(x,y+12,3,300,'#00000066')}
 })
}
// A blinking space beacon.
function torch(g,x,y,s,t){
 const color=themes[themeIndex()].top;
 g.save();g.translate(x,y);g.scale(s,s);
 const b=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const glow=g.createRadialGradient(0,0,0,0,0,20);
 glow.addColorStop(0,color+(Math.sin(t*4)>0?'bb':'44'));glow.addColorStop(1,color+'00');
 g.fillStyle=glow;g.fillRect(-22,-22,44,44);
 b(-1,2,3,11,'#b9aed0');b(-6,12,13,3,'#5a5478');b(-3,-3,7,7,color);b(-1,-1,3,3,'#fff');
 g.restore()
}
function cannon(g,x,y,u,gem,kick){
 g.save();g.translate(x,y);g.scale((gem?-1:1)*u/20,u/20);
 const b=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const gold=gem?'#4dffe3':'#ffcc45',shade=gem?'#159e96':'#bd5421';
 b(-10,5,21,5,'#181728');b(-9,5,19,2,gold);
 g.save();g.rotate(-.76);g.translate(-kick*4,0);
 b(-6,-7,21,14,'#181725');b(-5,-5,18,9,'#8d8aa8');b(-4,-4,17,3,'#e4e2f4');
 b(6,-6,3,12,shade);b(6,-6,3,6,gold);b(11,-9,6,18,'#181728');b(12,-8,4,16,shade);b(12,-8,4,9,gold);
 if(kick>.4){b(17,-4,6,8,gold);b(20,-2,7,4,'#fffac6')}
 g.restore();b(-6,-4,12,12,'#181728');b(-5,-3,10,10,shade);b(-4,-2,8,7,gold);g.restore()
}
// The crystal case fills with each collected crystal in its own colour.
function satchel(r){
 const c=$('#bag');if(c.dataset.n==String(r.taken))return;
 c.dataset.n=r.taken;
 const pic=pixelLayer(38,30,b=>{
  b(12,2,14,5,'#b9aed0');b(14,4,10,3,'#181728');
  b(5,7,28,22,'#181728');b(7,9,24,18,'#d9d5ee');b(9,11,20,14,'#2a2650');
  for(let i=0;i<9;i++){
   const x=11+i%3*6,y=12+Math.floor(i/3)*4;
   b(x,y,4,3,i<r.taken?crystals[i][3]:'#181728');if(i<r.taken)b(x,y,2,1,'#fff')
  }
 });
 const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.clearRect(0,0,76,60);g.drawImage(pic,0,0,76,60)
}
