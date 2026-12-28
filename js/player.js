const heroes=[
 ['Classic','Balanced movement','#ffda37',5.6],
 ['Cyber','Faster movement','#39f8ff',5.95],
 ['Glitch','Burst of speed','#ff529b',5.45],
 ['Shadow','Phase past enemies','#b088ff',5.25]
];
function steer(p,d){
 p.wish=d;
 if(p.next!==null&&d===(p.d+2)%4){
  [p.n,p.next]=[p.next,p.n];p.progress=1-p.progress;p.d=d;
 }
}
function activate(p){
 if(p.type<2||p.cool>0)return;
 p.active=p.type===2?2.3:1.8;p.cool=p.type===2?9:12;fx('power');
}
function runPlayer(p,dt){
 for(const k of ['active','cool','flash'])p[k]=Math.max(0,p[k]-dt);
 travel(p,dt*heroes[p.type][3]*(p.type===2&&p.active?1.62:1),a=>{
  if(graph[a.n][a.wish]!=null){let d=a.wish;a.wish=null;return d}
  return a.moving?a.d:null;
 });
}
