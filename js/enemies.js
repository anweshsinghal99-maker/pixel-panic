const enemySpeedScale=.82; // Keep the original difficulty curve at 82% speed.
function difficulty(t){
 return {level:Math.min(3,Math.floor(t/15)),speed:(3.15+t*.027)*enemySpeedScale,range:5+t*.115}
}
function spawn(start){
 const distances=field(start),pool=[...paths].filter(n=>distances[n]>=11);
 const foes=[];
 for(let i=0;i<4;i++){
  const spaced=pool.filter(n=>foes.every(e=>distance(e,actor(n,0))>5));
  const n=sample(spaced.length?spaced:pool.filter(n=>!foes.some(e=>e.n===n)));
  foes.push({...actor(n,i+4),route:i===3?2:0})
 }
 return foes
}
// Breadth-first distances from the goal give a shortest path on this unweighted grid.
function field(goal){
 const queue=[goal],cost={[goal]:0};
 for(const n of queue)for(const v of graph[n])if(v!=null&&cost[v]==null){
  cost[v]=cost[n]+1;queue.push(v);
 }
 return cost;
}
function aim(e,p,diff,foes){
 let target=p.next??p.n;
 // The orange guardian circles the perimeter in reverse and pursues at close range.
 const reverse=e.type===7;
 e.chase=e.type<6||distance(e,p)<diff.range*(reverse?.75:1);
 if(!e.chase){
  const stops=[id(W-2,1),id(W-2,H-2),id(1,H-2),id(1,1)];
  if(e.n===stops[e.route])e.route=(e.route+(reverse?3:1))%4;
  target=stops[e.route];
 }else if(e.type===5&&p.moving&&distance(e,p)>2){
  let heading=p.d;
  for(let i=0;i<[1,2,5,7][diff.level];i++){
   const options=graph[target];
   if(options[heading]==null){
    if(diff.level<2)break;
    heading=[1,3].map(v=>(heading+v)%4).find(h=>options[h]!=null);
    if(heading==null)break;
   }
   target=options[heading];
  }
 }
 const costs=field(target);
 let best=Infinity,dir;
 graph[e.n].forEach((v,i)=>{
  if(v==null)return;
  const crowded=foes.some(f=>f!==e&&(f.n===v||f.next===v));
  const value=costs[v]+(crowded?2.6:0)+(e.moving&&i===(e.d+2)%4? (diff.level===3?0:1.3):0);
  if(value<best){best=value;dir=i}
 });
 return dir;
}
function advanceEnemy(e,r,dt){
 const diff=difficulty(r.time);
 travel(e,dt*diff.speed*[1,.94,.9,.88][e.type-4],a=>aim(a,r.p,diff,r.foes));
}

