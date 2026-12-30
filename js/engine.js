// A gem reserves its destination on launch. Landed and flying gems share two slots.
function launch(r){
 if(r.used.size>=9||r.gems.size+r.flights.length>=2)return;
 const costs=field(r.p.n);
 const others=[...r.gems,...r.flights.map(f=>f.n)].map(field);
 const pool=[...paths].filter(n=>!r.used.has(n)&&costs[n]>=7);
 const fair=pool.filter(n=>costs[n]<=21&&others.every(d=>d[n]>=8)&&r.foes.every(e=>distance(e,actor(n,0))>2.5));
 const n=sample(fair.length?fair:pool);
 r.used.add(n);r.flights.push({n,age:0});fx('lob');burst(r,maxX,maxY,'#44ffec',8)
}
function advanceFlights(r,dt){
 for(const f of r.flights){
  f.age+=dt;
  if(f.age>=.72){r.gems.add(f.n);burst(r,...point(f.n),'#70ffeb',8);fx('land')}
 }
 r.flights=r.flights.filter(f=>f.age<.72)
}
function collect(r){
 for(const n of r.gems){
  const [x,y]=point(n);
  if(Math.hypot(r.p.x-x,r.p.y-y)>.55)continue;
  r.pickup=[x,y];r.gems.delete(n);r.taken++;launch(r);r.combo=r.time-r.last<4?r.combo+1:1;r.last=r.time;
  r.score+=100*r.combo;r.p.flash=.24;r.shake=.1;
  burst(r,x,y,'#62ffff');fx('gem',r.combo);
  if(r.taken===9){r.score+=Math.ceil(60-r.time)*10;finish(true)}
 }
}
function collision(r){
 const dist=Math.min(...r.foes.map(e=>distance(r.p,e)));
 r.near=dist<2.8;r.warn-=r.dt;
 if(r.p.type===3&&r.p.active)return;
 if(dist<.68)finish(false);
 else if(r.near&&r.warn<=0){fx('warn');r.warn=.78}
}
function tick(dt){
 const r=round;
 if(state==='READY_COUNTDOWN'){
  let prev=Math.ceil(r.ready);r.ready=Math.max(0,r.ready-dt);
  if(r.ready<2.8&&!r.fired){r.fired=true;fx('boom');burst(r,0,maxY,'#ffba40')}
  advanceFlights(r,dt);
  if(r.ready<=1.87&&!r.used.size){burst(r,r.p.x,r.p.y,'#ffda56');launch(r)}
  if(r.ready<=1.52&&r.used.size===1)launch(r);

  if(r.ready<=0){state='PLAYING';fx('go')}
  else if(prev!==Math.ceil(r.ready))fx('count');
 }else if(state==='PLAYING'){
  r.dt=dt;
  if(r.time<45&&r.time+dt>=45)fx('panic');
  r.time+=dt;
  if(r.time>=60-1e-9){r.time=60;finish(false);return}
  r.shake=Math.max(0,r.shake-dt);
  advanceFlights(r,dt);runPlayer(r.p,dt);
  for(const e of r.foes)advanceEnemy(e,r,dt);
  collision(r);if(state==='PLAYING')collect(r);
 }else if(state==='WON'||state==='LOST'){
  r.end+=dt;if(!r.shown&&r.end>.86){r.shown=true;result()}
 }
 if(r&&state!=='PAUSED')updateParticles(r,dt);
}
function finish(win){
 state=win?'WON':'LOST';round.shake=.3;
 burst(round,round.p.x,round.p.y,win?'#54fffb':'#ff487b',44);fx(win?'win':'lose');
}
let previous;
function frame(ms){
 let delta=previous===undefined?0:(ms-previous)/1000;previous=ms;
 if(delta>2){pause();delta=0}
 while(delta>0){let step=Math.min(delta,1/90);tick(step);delta-=step}
 render(ms/1000);musicTick();requestAnimationFrame(frame);
}


