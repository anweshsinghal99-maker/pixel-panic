const dirs=[[1,0],[0,1],[-1,0],[0,-1]], W=28,H=19;
const maxX=W-1,maxY=H-1,midX=maxX/2,midY=maxY/2;
const id=(x,y)=>y*W+x, point=n=>[n%W,Math.floor(n/W)];
const paths=new Set();
const graph={};
const sample=list=>list[Math.floor(Math.random()*list.length)];
function shuffle(list){
 for(let i=list.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]
 }
 return list
}
function axis(gaps){
 const a=[1];for(const gap of shuffle(gaps))a.push(a.at(-1)+gap);return a
}
// Remove random links between junctions, retaining loops and testing connectivity.
function carve(){
 const xs=axis([2,2,2,3,3,3,3,3,4]),ys=axis([2,2,2,2,2,3,3]);
 const edges=[],links=new Map();
 for(const y of ys)for(const x of xs){
  const n=id(x,y);links.set(n,new Set());
  for(const other of [id(xs[xs.indexOf(x)-1],y),id(x,ys[ys.indexOf(y)-1])]){
   if(!links.has(other))continue;
   edges.push([n,other]);links.get(n).add(other);links.get(other).add(n)
  }
 }
 let cut=0;
 for(const [a,b] of shuffle(edges)){
  if(links.get(a).size<3||links.get(b).size<3)continue;
  links.get(a).delete(b);links.get(b).delete(a);
  const seen=new Set([a]);
  for(const n of seen)for(const v of links.get(n))seen.add(v);
  if(seen.size<links.size){links.get(a).add(b);links.get(b).add(a)}
  else if(++cut===27)break
 }
 paths.clear();
 for(const n in graph)delete graph[n];
 for(const [a,b] of edges)if(links.get(a).has(b)){
  for(let n=b;n<=a;n+=a-b<W?1:W)paths.add(n)
 }
 for(const n of paths)graph[n]=dirs.map(([dx,dy])=>n+dx+dy*W).map(v=>paths.has(v)?v:null);
 return [...links.keys()].filter(n=>links.get(n).size>=3)
}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function actor(n,type){const [x,y]=point(n);return {x,y,n,type,next:null,d:0,moving:false,progress:0}}
function travel(a,step,choose){
 while(step>0){
  if(a.next===null){
   const d=choose(a);
   if(d==null||graph[a.n][d]==null){a.moving=false;return}
   a.d=d;a.next=graph[a.n][d];a.moving=true;
  }
  const part=Math.min(1-a.progress,step);
  a.progress+=part;step-=part;
  if(a.progress>=1){a.n=a.next;a.next=null;a.progress=0}
  const [x,y]=point(a.n);
  a.x=x+dirs[a.d][0]*a.progress;a.y=y+dirs[a.d][1]*a.progress;
 }
}
