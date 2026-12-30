const $=s=>document.querySelector(s),canvas=$('#scene'),ctx=canvas.getContext('2d');
const layer=document.createElement('canvas'),bg=layer.getContext('2d');
let w,h,ratio,unit,mode;
const stars=Array.from({length:105},()=>[Math.random(),Math.random(),Math.random()*7]);
function resize(){
 w=innerWidth;h=innerHeight;ratio=Math.min(devicePixelRatio,2);
 for(const c of [canvas,layer]){c.width=w*ratio;c.height=h*ratio;c.getContext('2d').scale(ratio,ratio)}
 unit=Math.min(w/25.7,h*.78/17);mode=null
}
resize();window.addEventListener('resize',resize);
let forest,forestTheme,drawnTheme;
function backdrop(game){
 mode=game;drawnTheme=themeIndex();const g=bg;
 document.body.dataset.runner=drawnTheme;
 g.imageSmoothingEnabled=false;
 if(!forest||forestTheme!==drawnTheme||forest.width!==Math.ceil(300*w/h))forestTheme=drawnTheme,forest=jungle(Math.ceil(300*w/h));
 g.drawImage(forest,0,0,w,h);
 if(game){
  g.fillStyle='#02031ab8';g.fillRect(0,0,w,h);
  const x=w/2-unit*12.5,y=h/2-unit*8.5;
  g.fillStyle='#05040f';g.fillRect(x-5,y-5,25*unit+10,17*unit+12);
  g.fillStyle=themes[drawnTheme].top;g.fillRect(x-2,y-2,25*unit+4,17*unit+4);
  g.drawImage(ruins(),x,y,25*unit,17*unit)
 }else{
  const v=g.createRadialGradient(w/2,h*.49,0,w/2,h*.49,Math.min(w*.72,h*.78));
  v.addColorStop(0,'#04041ac8');v.addColorStop(.51,'#06062080');v.addColorStop(1,'#06062010');
  g.fillStyle=v;g.fillRect(0,0,w,h);
 }
}
function ambient(g,t,game){
 const s=h/300;
 for(const side of [0,1]){
  let x=w*.055+11*s;
  if(!game||x+10*s<(w-unit*25)/2)torch(g,side?w-x:x,.58*h,s,t+side*3);
 }
 for(const [a,b,z] of stars){
  let x=a*w+9*Math.sin(t+z),y=(b*h+t*(3+z))%h;
  if(game&&Math.abs(x-w/2)<unit*12.6&&Math.abs(y-h/2)<unit*8.6)continue;
  g.globalAlpha=.5+.4*Math.sin(t*2+z);g.fillStyle=z>5?themes[themeIndex()].top:'#eef0ff';
  g.fillRect(x,y,2+s*.5,2+s*.5);
  if(z>6){g.fillStyle='#ffffff55';g.fillRect(x-1,y-6,2,6)}
 }
 g.globalAlpha=1
}
function launches(g,r,u,t){
 const elapsed=3-r.ready;
 const f=Math.max(0,Math.min(1,(elapsed-.2)/.93));
 cannon(g,0,16*u,u,false,Math.max(0,1-f*4)*(elapsed>.2));
 cannon(g,24*u,16*u,u,true,r.flights.reduce((a,b)=>Math.max(a,1-b.age*5),0));
 if(f<1&&elapsed>.2){
  const x=r.p.x*f,y=16+(r.p.y-16)*f-3.3*Math.sin(Math.PI*f);
  g.save();g.translate(x*u,y*u);g.rotate(f*2*Math.PI);sprite(g,r.p.type,0,0,u*1.25,t,0,true);g.restore()
 }
 for(const shot of r.flights){
  const [x,y]=point(shot.n),v=shot.age/.72;
  g.strokeStyle='#afffff';g.lineWidth=2;g.beginPath();g.arc(x*u,y*u,u*(.58-.25*v),0,7);g.stroke();
  for(let j=4;j>=0;j--){
   const q=Math.max(0,v-j*.04),a=24+(x-24)*q,b=16+(y-16)*q-3.4*Math.sin(Math.PI*q);
   if(j){g.fillStyle='#c2fffeaa';g.fillRect(a*u,b*u,u*.13,u*.13)}
   else crystal(g,[...r.used].indexOf(shot.n),a*u,b*u,u*1.1,t)
  }
 }
}
function burst(r,x,y,color,num=18){
 for(let i=0;i<num;i++){
  let a=Math.random()*6.28,f=Math.random()*6;
  r.particles.push({x,y,vx:f*Math.cos(a),vy:f*Math.sin(a),color,life:.38+Math.random()*.4})
 }
}
// Crystal shatter: flat shards and a ring across the tile.
function shatter(r,x,y,color){
 r.particles.push({x,y,vx:0,vy:0,color,life:.4,ring:true});
 for(let i=0;i<16;i++){
  const a=i/16*6.28+Math.random()*.3,f=2+Math.random()*4;
  r.particles.push({x,y,vx:f*Math.cos(a),vy:f*Math.sin(a)-1,color:i%4?color:'#ffffff',life:.45+Math.random()*.3,spin:a,size:.12+Math.random()*.12})
 }
}
function updateParticles(r,dt){
 r.particles=r.particles.filter(p=>(p.life-=dt)>0);
 for(let p of r.particles){p.x+=dt*p.vx;p.y+=dt*p.vy;p.vy+=dt*5}
}

const alarm=document.createElement('div');
alarm.style.cssText='position:fixed;inset:0;pointer-events:none;opacity:0;box-shadow:inset 0 0 14vmin 3vmin #ff1744';
document.body.append(alarm);
function alarmGlow(t){
 const d=state==='PLAYING'&&round?round.danger||0:0;
 alarm.style.opacity=d*(.6+.4*Math.sin(t*(6+10*d)))
}
const stepGap=.2;
function render(t){
 alarmGlow(t);
 const game=document.body.classList.contains('playing');
 if(mode!==game||drawnTheme!==themeIndex())backdrop(game);
 const g=ctx;g.imageSmoothingEnabled=false;g.drawImage(layer,0,0,w,h);
 ambient(g,t,game);
 if(!game){
  if(state==='MENU'){
   const size=Math.min(w*.044,h*.061);
   for(let [x,y,k,p] of [[.204,.305,1,4],[.77,.67,.84,2],[.163,.746,.7,6],[.82,.22,.75,8]]){
    if(w<h){x=x<.5?.1:.9;y=y<.5?.24:.77}
    crystal(g,p,x*w,y*h,size*k*1.7,t)
   }
   let c=$('.mascot').getContext('2d');c.clearRect(0,0,300,160);
   for(let i=0;i<5;i++){c.fillStyle=i%2?'#ff3577':'#ffc233';c.fillRect(30+i*12+(t*120+i*19)%35,73+i*14,17+i*4,4)}
   sprite(c,0,169,82,120,t,0,true);
  }else document.querySelectorAll('.card canvas').forEach((c,i)=>{
   const k=c.getContext('2d');k.clearRect(0,0,200,200);sprite(k,i,109,95,148,t)
  });
  return;
 }
 const r=round,p=r.p,u=unit,tm=3-r.ready+r.time+r.end;
 g.save();g.translate(w/2-12*u,h/2-8*u);
 if(r.shake&&state!=='PAUSED')g.translate(Math.sin(120*tm)*r.shake*16,Math.cos(91*tm)*r.shake*14);
 for(let x of [4,20])torch(g,x*u,0,u/24,t+x);
 for(const n of r.gems){
  let [x,y]=point(n);
  g.fillStyle='#32241d99';g.fillRect((x-.32)*u,(y+.31)*u,u*.64,u*.13);
  crystal(g,[...r.used].indexOf(n),x*u,(y-.09)*u,1.05*u,tm)
 }
 for(const e of r.foes){
  g.save();g.translate(e.x*u,e.y*u);
  g.fillStyle='#30201599';g.fillRect(-.39*u,.3*u,.78*u,.14*u);
  if(e.chase){g.fillStyle=['#ff8a3d','#5b7bff','#e45cf0'][e.type-4]+'33';g.beginPath();g.arc(0,0,u*.53,0,Math.PI*2);g.fill()}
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
  for(let b of r.particles){
  g.globalAlpha=Math.min(1,b.life*2.5);g.fillStyle=g.strokeStyle=b.color;
  if(b.ring){const q=1-b.life/.4;g.lineWidth=u*.14*(1-q)+1;g.beginPath();g.arc(b.x*u,b.y*u,u*(.3+1.3*q),0,7);g.stroke()}
  else if(b.size){
   const a=b.spin+b.life*14,s=b.size*u;g.beginPath();
   [[0,1],[2.4,.6],[3.9,.7]].forEach(([o,k])=>g.lineTo(b.x*u+Math.cos(a+o)*s*k,b.y*u+Math.sin(a+o)*s*k));g.fill()
  }else g.fillRect(b.x*u,b.y*u,u*.11,u*.11)
 }g.globalAlpha=1;
 g.textAlign='center';g.fillStyle='white';
 if(r.time-r.last<.8){
  g.font='bold '+Math.max(12,u*.5)+'px monospace';g.fillText('+'+r.combo*100+(r.combo>1?' ×'+r.combo:''),p.x*u,(p.y-.6-r.time+r.last)*u)
 }
 g.restore();
 if(state==='READY_COUNTDOWN'||(r.time>=45&&r.time<46)){
  g.font='bold '+(state==='READY_COUNTDOWN'?u*(1.2+r.ready%1*.4):u*1.45)+'px monospace';
  g.textAlign='center';g.lineWidth=8;g.strokeStyle='#100829';g.fillStyle=r.time?'#ff4186':'white';
  let msg=r.time?'PANIC MODE':Math.ceil(r.ready);
  let cy=r.time?h/2+u:h/2-7.45*u;g.strokeText(msg,w/2,cy);g.fillText(msg,w/2,cy)
 }
 if(r.time-r.last<.48){
  const q=(r.time-r.last)/.48,from=r.pickup;
  const x=w/2+((from[0]-12)*u)*(1-q)-q*Math.min(30,w*.05);
  const y=(h/2+(from[1]-8)*u)*(1-q)+h*.055*q;
  g.globalAlpha=1-q*.65;crystal(g,[...r.used].indexOf(id(...from)),x,y,u*(.8-.3*q),tm);g.globalAlpha=1
 }
 satchel(r);hud(r)
}


