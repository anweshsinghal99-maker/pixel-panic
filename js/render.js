const $=s=>document.querySelector(s),canvas=$('#scene'),ctx=canvas.getContext('2d');
const layer=document.createElement('canvas'),bg=layer.getContext('2d');
let w,h,ratio,unit,mode;
const stars=Array.from({length:105},()=>[Math.random(),Math.random(),Math.random()*7]);
function resize(){
 w=innerWidth;h=innerHeight;ratio=Math.min(devicePixelRatio,2);
 for(const c of [canvas,layer]){c.width=w*ratio;c.height=h*ratio;c.getContext('2d').scale(ratio,ratio)}
 unit=Math.min(w/(W+.7),h*.78/H);mode=null
}
resize();window.addEventListener('resize',resize);
let forest;
function backdrop(game){
 mode=game;const g=bg;
 g.imageSmoothingEnabled=false;
 if(!forest||forest.width!==Math.ceil(300*w/h))forest=jungle(Math.ceil(300*w/h));
 g.drawImage(forest,0,0,w,h);
 if(game){
  g.fillStyle='#011b1bb8';g.fillRect(0,0,w,h);
  const x=w/2-unit*W/2,y=h/2-unit*H/2;
  g.fillStyle='#081817';g.fillRect(x-5,y-5,W*unit+10,H*unit+12);
  g.fillStyle='#d3a54b';g.fillRect(x-2,y-2,W*unit+4,H*unit+4);
  g.drawImage(ruins(),x,y,W*unit,H*unit)
 }else{
  const v=g.createRadialGradient(w/2,h*.49,0,w/2,h*.49,Math.min(w*.72,h*.78));
  v.addColorStop(0,'#001917dc');v.addColorStop(.51,'#032521a8');v.addColorStop(1,'#04232328');
  g.fillStyle=v;g.fillRect(0,0,w,h);
 }
}
function ambient(g,t,game){
 const s=h/300;
 for(const side of [0,1]){
  let x=w*.055+11*s;
  if(!game||x+10*s<(w-unit*W)/2)torch(g,side?w-x:x,.58*h,s,t+side*3);
 }
 for(const [a,b,z] of stars){
  let x=a*w+9*Math.sin(t+z),y=(b*h+t*(3+z))%h;
  if(game&&Math.abs(x-w/2)<unit*(W/2+.1)&&Math.abs(y-h/2)<unit*(H/2+.1))continue;
  g.globalAlpha=.5+.4*Math.sin(t*2+z);g.fillStyle=z>5?'#b4f669':'#ffe18b';
  g.fillRect(x,y,2+s*.5,2+s*.5);
  if(z>6){g.fillStyle='#60b451';g.fillRect(x+3,y-2,5,3)}
 }
 g.globalAlpha=1
}
function launches(g,r,u,t){
 const elapsed=3-r.ready;
 const f=Math.max(0,Math.min(1,(elapsed-.2)/.93));
 cannon(g,0,maxY*u,u,false,Math.max(0,1-f*4)*(elapsed>.2));
 cannon(g,maxX*u,maxY*u,u,true,r.flights.reduce((a,b)=>Math.max(a,1-b.age*5),0));
 if(f<1&&elapsed>.2){
  const x=r.p.x*f,y=maxY+(r.p.y-maxY)*f-3.3*Math.sin(Math.PI*f);
  g.save();g.translate(x*u,y*u);g.rotate(f*2*Math.PI);sprite(g,r.p.type,0,0,u*1.25,t,0,true);g.restore()
 }
 for(const shot of r.flights){
  const [x,y]=point(shot.n),v=shot.age/.72;
  g.strokeStyle='#afffff';g.lineWidth=2;g.beginPath();g.arc(x*u,y*u,u*(.58-.25*v),0,7);g.stroke();
  for(let j=4;j>=0;j--){
   const q=Math.max(0,v-j*.04),a=maxX+(x-maxX)*q,b=maxY+(y-maxY)*q-3.4*Math.sin(Math.PI*q);
   if(j){g.fillStyle='#c2fffeaa';g.fillRect(a*u,b*u,u*.13,u*.13)}
   else diamond(g,a*u,b*u,u,t)
  }
 }
}
function burst(r,x,y,color,num=18){
 for(let i=0;i<num;i++){
  let a=Math.random()*6.28,f=Math.random()*6;
  r.particles.push({x,y,vx:f*Math.cos(a),vy:f*Math.sin(a),color,life:.38+Math.random()*.4})
 }
}
function updateParticles(r,dt){
 r.particles=r.particles.filter(p=>(p.life-=dt)>0);
 for(let p of r.particles){p.x+=dt*p.vx;p.y+=dt*p.vy;p.vy+=dt*5}
}
function render(t){
 const game=document.body.classList.contains('playing');
 if(mode!==game)backdrop(game);
 const g=ctx;g.imageSmoothingEnabled=false;g.drawImage(layer,0,0,w,h);
 ambient(g,t,game);
 if(!game){
  if(state==='MENU'){
   const size=Math.min(w*.044,h*.061);
   for(let [x,y,k,p] of [[.204,.305,1,0],[.77,.67,.84,0],[.163,.746,.62,1],[.82,.22,.67,1]]){
    if(w<h){x=x<.5?.1:.9;y=y<.5?.24:.77}
    diamond(g,x*w,y*h,size*k,t,p)
   }
   let c=$('.mascot').getContext('2d');c.clearRect(0,0,300,160);
   for(let i=0;i<5;i++){c.fillStyle=i%2?'#ff3577':'#ffc233';c.fillRect(30+i*12+(t*120+i*19)%35,73+i*14,17+i*4,4)}
   sprite(c,0,169,75,134,t,0,true);
  }else document.querySelectorAll('.card canvas').forEach((c,i)=>{
   const k=c.getContext('2d');k.clearRect(0,0,200,200);sprite(k,i,109,95,148,t)
  });
  return;
 }
 const r=round,p=r.p,u=unit,tm=3-r.ready+r.time+r.end;
 g.save();g.translate(w/2-midX*u,h/2-midY*u);
 if(r.shake&&state!=='PAUSED')g.translate(Math.sin(120*tm)*r.shake*16,Math.cos(91*tm)*r.shake*14);
 for(let x of [4,maxX-4])torch(g,x*u,0,u/24,t+x);
 for(const n of r.gems){
  let [x,y]=point(n);
  g.fillStyle='#32241d99';g.fillRect((x-.32)*u,(y+.31)*u,u*.64,u*.13);
  diamond(g,x*u,(y-.09)*u,.86*u,tm)
 }
 for(const e of r.foes){
  g.save();g.translate(e.x*u,e.y*u);
  g.fillStyle='#30201599';g.fillRect(-.39*u,.3*u,.78*u,.14*u);
  if(e.chase){g.fillStyle=['#ff1463','#b239ff','#00ccff','#ff862b'][e.type-4]+'33';g.beginPath();g.arc(0,0,u*.53,0,Math.PI*2);g.fill()}
  const catchSize=state==='LOST'&&distance(e,p)<.7?1+.38*Math.sin(r.end*5):1;
  sprite(g,e.type,0,0,u*1.04*catchSize,tm,e.d,e.chase);g.restore()
 }
 launches(g,r,u,tm);
 if(r.ready<=1.87){
 g.fillStyle='#30201599';g.fillRect((p.x-.4)*u,(p.y+.32)*u,.8*u,.14*u);
 if(p.active||r.near||state==='READY_COUNTDOWN'){
  g.strokeStyle=p.active?'#dd8bff':r.near?'#ff2255':'#fff477';g.lineWidth=2;
  g.beginPath();g.arc(p.x*u,p.y*u,u*(.6+.07*Math.sin(t*11)),0,Math.PI*2);g.stroke()
 }
 g.globalAlpha=p.type===3&&p.active?.52:1;
 sprite(g,p.type,p.x*u,p.y*u,u*(1.04+p.flash)*(state==='LOST'?Math.max(0,1-r.end*2):1),tm,p.d,p.moving);g.globalAlpha=1;
 }
 for(let b of r.particles){g.globalAlpha=Math.min(1,b.life*2);g.fillStyle=b.color;g.fillRect(b.x*u,b.y*u,u*.11,u*.11)}g.globalAlpha=1;
 g.textAlign='center';g.fillStyle='white';
 if(r.time-r.last<.8){
  g.font='bold '+Math.max(12,u*.5)+'px monospace';g.fillText('+'+r.combo*100+(r.combo>1?' ×'+r.combo:''),p.x*u,(p.y-.6-r.time+r.last)*u)
 }
 g.restore();
 if(state==='READY_COUNTDOWN'||(r.time>=45&&r.time<46)){
  g.font='bold '+(state==='READY_COUNTDOWN'?u*(1.2+r.ready%1*.4):u*1.45)+'px monospace';
  g.textAlign='center';g.lineWidth=8;g.strokeStyle='#100829';g.fillStyle=r.time?'#ff4186':'white';
  let msg=r.time?'PANIC MODE':Math.ceil(r.ready);
  let cy=r.time?h/2+u:h/2-(midY-.55)*u;g.strokeText(msg,w/2,cy);g.fillText(msg,w/2,cy)
 }
 if(r.time-r.last<.48){
  const q=(r.time-r.last)/.48,from=r.pickup;
  const x=w/2+((from[0]-midX)*u)*(1-q)-q*Math.min(30,w*.05);
  const y=(h/2+(from[1]-midY)*u)*(1-q)+h*.055*q;
  g.globalAlpha=1-q*.65;diamond(g,x,y,u*(.59-.26*q),tm);g.globalAlpha=1
 }
 satchel(r);hud(r)
}


