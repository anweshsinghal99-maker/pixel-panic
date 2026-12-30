// Camera-relative controls: left/right turn at the next opening, down turns around.
const offset={left:3,right:1};
function open(n,d){return graph[n][d]!=null}
steer=(p,key)=>{
 if(key===3){p.go=true;return}
 if(key===1){
  if(p.next!==null){[p.n,p.next]=[p.next,p.n];p.progress=1-p.progress}
  p.d=(p.d+2)%4;p.turn=null;p.go=true;return
 }
 p.turn=key===0?'right':'left';p.go=true
};
runPlayer=(p,dt)=>{
 for(const k of ['active','cool','flash'])p[k]=Math.max(0,p[k]-dt);
 travel(p,dt*heroes[p.type][3]*(p.type===2&&p.active?1.62:1),a=>{
  if(!a.go)return null;
  if(a.turn){
   const d=(a.d+offset[a.turn])%4;
   if(open(a.n,d)){a.turn=null;return d}
  }
  if(open(a.n,a.d))return a.d;
  // Follow a plain corner automatically; wait at a fork.
  const sides=[1,3].map(o=>(a.d+o)%4).filter(d=>open(a.n,d));
  if(sides.length===1)return sides[0];
  a.go=false;return null
 })
};
// Start every round facing an open corridor.
const make=fresh;
fresh=type=>{const r=make(type);r.p.d=[0,3,2,1].find(d=>open(r.p.n,d));r.p.turn=null;r.p.go=false;return r};
help=(first=false)=>{
 popup('HOW TO PLAY','<p>Collect <strong>9 crystals</strong> in 60 seconds and dodge the guardians. Two crystals are out at a time. Watch the mini map!</p><p><strong>W / ↑</strong> run. <strong>A D / ← →</strong> turn at the next opening. <strong>S / ↓</strong> turn around. On a phone, swipe the same way.</p><p><strong>Space</strong> or tap the ability for Glitch and Shadow. Press P to pause.</p>'+primary(first?'READY':'GOT IT',first?'begin':'close'))
};
$('#blur').onclick=e=>{e.stopPropagation();blurOn=!blurOn;save('blur3d',blurOn);blurLabel();e.target.blur()};
