// Third-person 3D renderer. Game rules stay in js/; this file only draws them.
const $=s=>document.querySelector(s),canvas=$('#scene');
// Keep the 3D leaderboard and first-run help separate from the 2D game.
{
 const read2d=read,save2d=save,own=k=>['scores','templeSeen'].includes(k)?k+'3d':k;
 read=(k,f)=>read2d(own(k),f);save=(k,v)=>save2d(own(k),v);scores=read('scores',[]);
}
THREE.ColorManagement.enabled=false;
const renderer=new THREE.WebGLRenderer({canvas,antialias:true});
renderer.outputColorSpace=THREE.LinearSRGBColorSpace;
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
const scene=new THREE.Scene();scene.background=new THREE.Color('#0b2f30');scene.fog=new THREE.Fog('#0b2f30',7,24);
const camera=new THREE.PerspectiveCamera(68,1,.1,80);
scene.add(new THREE.HemisphereLight('#e8fff0','#3a2d1c',2));
const sun=new THREE.DirectionalLight('#ffe2ad',1.6);sun.position.set(-6,14,4);scene.add(sun);
const lamp=new THREE.PointLight('#ffb347',3,7);scene.add(lamp);

const geo=new THREE.BoxGeometry(1,1,1);
const lit=(color,extra={})=>new THREE.MeshLambertMaterial({color,...extra});
const glow=(color,extra={})=>new THREE.MeshBasicMaterial({color,...extra});
function block(parent,material,w,h,d,x=0,y=0,z=0){
 const m=new THREE.Mesh(geo,material);m.scale.set(w,h,d);m.position.set(x,y,z);parent.add(m);return m
}
function pixels(base,flecks,seams){
 const c=document.createElement('canvas');c.width=c.height=16;const g=c.getContext('2d');
 g.fillStyle=base;g.fillRect(0,0,16,16);
 for(let i=0;i<46;i++){g.fillStyle=sample(flecks);g.fillRect(Math.random()*15|0,Math.random()*15|0,2,1)}
 if(seams){g.fillStyle=seams;g.fillRect(0,0,16,1);g.fillRect(0,8,16,1);g.fillRect(0,0,1,8);g.fillRect(8,8,1,8)}
 const t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;return t
}
const stone=lit('#ffffff'),moss=lit('#ffffff'),sand=lit('#ffffff');
let painted=-1;
function paint(){
 const k=themeIndex();if(k===painted)return;painted=k;
 const th=themes[k];
 stone.map=pixels(th.wall,['#00000055','#ffffff22'],'#00000066');
 moss.map=pixels(th.wall,['#00000044','#ffffff22',th.top+'66'],th.top+'99');
 sand.map=pixels(th.floor,['#ffffff18','#00000033'],'#ffffff28');
 for(const m of [stone,moss,sand])m.needsUpdate=true;
 scene.background.set(th.bg);scene.fog.color.set(th.bg);lamp.color.set(th.top);
}
// Stars and a ringed planet around the station.
const starPos=[];
for(let i=0;i<900;i++){const a=Math.random()*6.28,e=Math.random()*1.3-.25,d=45;starPos.push(12+d*Math.cos(a)*Math.cos(e),d*Math.sin(e),8+d*Math.sin(a)*Math.cos(e))}
const starGeo=new THREE.BufferGeometry();starGeo.setAttribute('position',new THREE.Float32BufferAttribute(starPos,3));
scene.add(new THREE.Points(starGeo,new THREE.PointsMaterial({color:'#eef0ff',size:2,sizeAttenuation:false,fog:false})));
const planet=new THREE.Mesh(new THREE.SphereGeometry(5,20,14),lit('#ffca57',{fog:false}));planet.position.set(34,6,-22);scene.add(planet);
const saturn=new THREE.Mesh(new THREE.RingGeometry(7,9,40),glow('#fff2c3',{fog:false,side:THREE.DoubleSide,transparent:true,opacity:.6}));saturn.rotation.x=-1.2;planet.add(saturn);

let maze=new THREE.Group(),torches=[];scene.add(maze);
function buildMaze(){
 paint();planet.material.color.set(themes[themeIndex()].planet[0]);
 scene.remove(maze);maze.children.forEach(m=>m.isInstancedMesh&&m.dispose());
 maze=new THREE.Group();scene.add(maze);torches=[];
 const walls=[],floors=[];
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)(paths.has(id(x,y))?floors:walls).push([x,y]);
 const put=(material,list,w,h,d,level)=>{
  const mesh=new THREE.InstancedMesh(geo,material,list.length),o=new THREE.Object3D();
  list.forEach(([x,y],i)=>{
   const tall=!x||!y||x===W-1||y===H-1?.5:0;
   o.position.set(x,level+(level>0?tall:tall/2),y);o.scale.set(w,h+(level>0?0:tall),d);o.updateMatrix();mesh.setMatrixAt(i,o.matrix)
  });
  maze.add(mesh)
 };
 put(sand,floors,1,.2,1,-.1);put(stone,walls,1,1,1,.5);put(moss,walls,1.04,.14,1.04,1.05);
 
 // A beacon on every few walls that face a corridor.
 walls.forEach(([x,y])=>{
  if((x*5+y*11)%9||!paths.has(id(x,y+1)))return;
  block(maze,lit('#b9aed0'),.1,.28,.1,x,.68,y+.56);
  torches.push(block(maze,glow(themes[themeIndex()].top),.14,.22,.14,x,.93,y+.56))
 });
 for(const [x,color] of [[0,'#ffcc45'],[24,'#4dffe3']]){
  block(maze,lit('#444854'),.7,.5,.7,x,1.75,16);block(maze,glow(color),.3,.3,.3,x,2.1,16)
 }
}

const ball=new THREE.SphereGeometry(.5,16,12);
function orb(parent,material,w,h,d,x=0,y=0,z=0){const m=block(parent,material,w,h,d,x,y,z);m.geometry=ball;return m}
// The cat, now in a space suit and bubble helmet.
function runner(type){
 const g=new THREE.Group(),body=new THREE.Group();g.add(body);
 const fur=lit(heroes[type][2],{transparent:true,emissive:heroes[type][2],emissiveIntensity:.3});
 const [s,t]=suits[type];
 const suit=lit(s,{transparent:true,emissive:s,emissiveIntensity:.15}),trim=lit(t,{transparent:true,emissive:t,emissiveIntensity:.4});
 const dark=lit('#100c2a',{transparent:true}),eyes=glow(type===3?'#ffffff':'#100c2a',{transparent:true}),pink=lit('#ff8fc7',{transparent:true});
 const glass=lit('#bfe4ff',{transparent:true,opacity:.2,depthWrite:false});
 block(body,suit,.4,.34,.3,0,.36,0);block(body,trim,.42,.07,.32,0,.3,0);
 const tail=block(body,suit,.28,.3,.16,0,.4,-.22);block(tail,trim,1.05,.2,1.05,0,0,0);
 block(body,fur,.08,.08,.34,.1,.24,-.3).rotation.x=.7;
 block(body,fur,.34,.28,.28,0,.72,0);
 for(const x of [-.11,.11]){block(body,fur,.09,.13,.08,x,.9,0);block(body,pink,.04,.07,.02,x,.89,.045);block(body,eyes,.06,.08,.02,x*.75,.75,.145)}
 block(body,pink,.06,.04,.03,0,.68,.15);
 orb(body,glass,.66,.62,.62,0,.78,0);
 const collar=block(body,trim,.42,.08,.36,0,.52,0);
 for(const x of [-.32,.32])orb(body,type===3?trim:pink,.1,.16,.16,x,.74,0);
 const legs=[-.11,.11].map(x=>block(body,suit,.15,.22,.16,x,.11,0));
 for(const x of [-.26,.26])block(body,suit,.1,.26,.14,x,.37,0);
 return {g,body,tail:collar,legs,mats:[fur,suit,trim,dark,eyes,pink]}
}
// 4: Meteor Core, 5: Alien Bug, 6: Alien Octo.
function guardian(i){
 const g=new THREE.Group(),color=['#ff8a3d','#5b7bff','#e45cf0'][i];
 const self=c=>lit(c,{emissive:c,emissiveIntensity:.4}),yellow=glow('#ffd23f');
 if(i===0){
  const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(.37),self('#5b3563'));rock.position.y=.5;g.add(rock);
  for(const [x,y,z] of [[-.38,.8,0],[.4,.3,-.1],[.3,.85,-.2]])block(g,self('#8a4f8f'),.12,.12,.12,x,y,z);
  for(const x of [-.14,.14]){block(g,yellow,.13,.07,.03,x,.55,.33);block(g,self(color),.05,.3,.05,x*1.9,.46,.2)}
 }else if(i===1){
  orb(g,self('#6a3fe0'),.72,.5,.66,0,.5,0);orb(g,self('#24104a'),.5,.36,.4,0,.36,.18);
  for(const x of [-.12,.12])block(g,yellow,.11,.08,.03,x,.4,.39);
  for(const x of [-.34,.34])for(const z of [-.2,.16])block(g,self('#7a46d8'),.09,.32,.09,x,.18,z).rotation.z=x;
 }else{
  orb(g,self('#d955e6'),.5,.48,.46,0,.48,0);orb(g,lit('#6f7cff',{transparent:true,opacity:.35,depthWrite:false}),.72,.7,.68,0,.55,0);
  orb(g,glow('#ffffff'),.22,.24,.08,0,.52,.23);orb(g,glow('#140a30'),.1,.14,.05,0,.52,.27);
  for(const x of [-.27,-.09,.09,.27])for(const z of [-.12,.12])block(g,self(color),.09,.24,.09,x,.16,z).rotation.z=x*1.4;
 }
 const ring=new THREE.Mesh(new THREE.RingGeometry(.36,.5,16),glow(color,{transparent:true,opacity:.5,side:THREE.DoubleSide}));
 ring.rotation.x=-Math.PI/2;ring.position.y=.03;g.add(ring);
 return {g,ring}
}
// The nine crystals use the same pixel art as the 2D game.
const gemMaps=crystalArt.map(c=>{const t=new THREE.CanvasTexture(c);t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;return t});
function gemSlot(){
 const g=new THREE.Group(),m=new THREE.Sprite(new THREE.SpriteMaterial({map:gemMaps[0]}));g.add(m);
 // Beam so crystals can be spotted over the walls.
 const beam=block(g,glow('#ffffff',{transparent:true,opacity:.25,depthWrite:false}),.07,4,.07,0,2.4,0);
 scene.add(g);return {g,m,beam}
}
const actors=new THREE.Group();scene.add(actors);
let hero,foes=[],shown,builtFor=-1;
const gems=Array.from({length:4},gemSlot);
const bits=Array.from({length:120},()=>{const m=block(scene,glow('#ffffff'),.07,.07,.07);m.visible=false;return m});

const shardGeo=new THREE.TetrahedronGeometry(.13);
const shards=Array.from({length:24},()=>{const m=new THREE.Mesh(shardGeo,glow('#ffffff',{transparent:true}));m.visible=false;scene.add(m);return m});
const flash=new THREE.PointLight('#ffffff',0,6);scene.add(flash);
const halo=new THREE.Mesh(new THREE.RingGeometry(.8,1,32),glow('#ffffff',{transparent:true,depthWrite:false,side:THREE.DoubleSide}));
halo.rotation.x=-Math.PI/2;halo.visible=false;scene.add(halo);
function drawShatter(r){
 const b=r.blast,on=b&&b.life>0;
 shards.forEach((m,i)=>{
  const p=r.shards?.[i];m.visible=!!p;
  if(p){m.position.set(p.x,p.z,p.y);m.rotation.set(p.spin,p.spin*.7,0);m.material.opacity=Math.min(1,p.life*2.5);m.material.color.set(i%4?b.color:'#ffffff')}
 });
 halo.visible=!!on;flash.intensity=on?b.life*18:0;
 if(on){
  halo.position.set(b.x,.08,b.y);halo.scale.setScalar(.3+(.4-b.life)*4);halo.material.opacity=b.life*2.2;halo.material.color.set(b.color);
  flash.position.set(b.x,1,b.y);flash.color.set(b.color)
 }
}

// Motion blur: a radial smear around the runner, mixed with the previous frames.
const target=()=>new THREE.WebGLRenderTarget(2,2);
let sharp=target(),trail=target(),next=target();
const quadCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),quad=new THREE.PlaneGeometry(2,2);
const vertex='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const pass=(fragmentShader,uniforms)=>{
 const s=new THREE.Scene(),material=new THREE.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader,depthTest:false});
 s.add(new THREE.Mesh(quad,material));return {s,u:uniforms}
};
const smear=pass(`uniform sampler2D now,old;uniform float radial,keep;uniform vec2 centre;varying vec2 v;
void main(){vec2 d=v-centre;float amount=radial*smoothstep(.08,.45,length(d));vec4 c=vec4(0.);
for(int i=0;i<10;i++)c+=texture2D(now,v-d*amount*float(i)/9.);
gl_FragColor=mix(c/10.,texture2D(old,v),keep);}`,{now:{value:null},old:{value:null},radial:{value:0},keep:{value:0},centre:{value:new THREE.Vector2(.5,.4)}});
const show=pass('uniform sampler2D map;varying vec2 v;void main(){gl_FragColor=texture2D(map,v);}',{map:{value:null}});

let w,h,clean=true;
function resize(){
 w=innerWidth;h=innerHeight;renderer.setSize(w,h,false);
 canvas.style.width=w+'px';canvas.style.height=h+'px';
 camera.aspect=w/h;camera.fov=w<h?82:68;camera.updateProjectionMatrix();
 const size=renderer.getDrawingBufferSize(new THREE.Vector2());
 for(const t of [sharp,trail,next])t.setSize(size.x,size.y);
 sharp.samples=4;clean=true
}
resize();window.addEventListener('resize',resize);
let blurOn=read('blur3d',true);
function blurLabel(){$('#blur').textContent='BLUR '+(blurOn?'ON':'OFF')}
blurLabel();

function burst(r,x,y,color,num=18){
 for(let i=0;i<num;i++){
  const a=Math.random()*6.28,f=Math.random()*3;
  r.particles.push({x,y,z:.6,vx:f*Math.cos(a),vy:f*Math.sin(a),vz:1+Math.random()*3,color,life:.38+Math.random()*.4})
 }
}
// Crystal shatter: shards fly out in depth, with a flash and a ring.
function shatter(r,x,y,color){
 r.shards=Array.from({length:24},()=>{
  const a=Math.random()*6.28,f=1+Math.random()*3;
  return {x,y,z:.65,vx:f*Math.cos(a),vy:f*Math.sin(a),vz:1+Math.random()*3.5,spin:Math.random()*6,life:.55+Math.random()*.35}
 });
 r.blast={x,y,color,life:.4}
}
function updateParticles(r,dt){
 if(r.blast)r.blast.life-=dt;
 r.shards=(r.shards||[]).filter(p=>(p.life-=dt)>0);
 for(const p of r.shards){p.x+=dt*p.vx;p.y+=dt*p.vy;p.z=Math.max(.05,p.z+dt*p.vz);p.vz-=dt*8;p.spin+=dt*11}
 r.particles=r.particles.filter(p=>(p.life-=dt)>0);
 for(const p of r.particles){p.x+=dt*p.vx;p.y+=dt*p.vy;p.z=Math.max(.05,p.z+dt*p.vz);p.vz-=dt*7}
}
const face=d=>Math.atan2(dirs[d][0],dirs[d][1]);
const ease=(from,to,k)=>from+Math.atan2(Math.sin(to-from),Math.cos(to-from))*k;
let yaw=0,last=0;
const eye=new THREE.Vector3(),look=new THREE.Vector3(),proj=new THREE.Vector3();

function newActors(r){
 actors.clear();hero=runner(r.p.type);actors.add(hero.g);
 foes=r.foes.map((e,i)=>{const f=guardian(i);actors.add(f.g);return f});
}
function placeGem(slot,x,height,z,k){
 const art=crystalArt[k];slot.g.visible=true;slot.g.position.set(x,height,z);
 slot.m.material.map=gemMaps[k];slot.m.scale.set(art.width*.048,art.height*.048,1);slot.beam.material.color.set(crystals[k][3])
}
function drawRound(r,t,dt){
 const p=r.p,moving=state==='PLAYING'&&p.moving;
 hero.g.position.set(p.x,0,p.y);hero.g.rotation.y=ease(hero.g.rotation.y,face(p.d),1-Math.exp(-dt*18));
 hero.body.position.y=moving?Math.abs(Math.sin(t*14))*.07:0;
 hero.legs.forEach((l,i)=>l.position.z=moving?Math.sin(t*14+i*Math.PI)*.12:0);
 hero.tail.rotation.x=Math.sin(t*12)*.18;
 hero.mats.forEach(m=>m.opacity=p.type===3&&p.active?.4:1);
 hero.g.scale.setScalar(state==='LOST'?Math.max(.01,1-r.end*1.6):1+p.flash*.8);
 r.foes.forEach((e,i)=>{
  const f=foes[i];f.g.position.set(e.x,Math.sin(t*6+i)*.05,e.y);
  f.g.rotation.y=ease(f.g.rotation.y,face(e.d),1-Math.exp(-dt*14));f.ring.visible=e.chase
 });
 gems.forEach(s=>s.g.visible=false);let n=0;
 for(const g of r.gems){const [x,y]=point(g);const s=gems[n++];placeGem(s,x,.65+Math.sin(t*3+x)*.09,y,[...r.used].indexOf(g));s.beam.visible=true}
 for(const f of r.flights){
  const [x,y]=point(f.n),v=Math.min(1,f.age/.72),s=gems[n++];
  placeGem(s,24+(x-24)*v,2.1+(.65-2.1)*v+Math.sin(Math.PI*v)*3,16+(y-16)*v,[...r.used].indexOf(f.n));s.beam.visible=false
 }
}
function chase(r,dt){
 const p=r.p;yaw=ease(yaw,face(p.d),1-Math.exp(-dt*9));
 const fx_=Math.sin(yaw),fz=Math.cos(yaw);
 eye.set(p.x-fx_*2.1,3.1,p.y-fz*2.1);look.set(p.x+fx_*1.6,.2,p.y+fz*1.6);
 if(state==='READY_COUNTDOWN'){
  const k=Math.pow(Math.min(1,r.ready/2.4),2);
  eye.lerp(proj.set(12,19,22),k);look.lerp(proj.set(12,0,9),k)
 }
 camera.position.copy(eye);
 const panic=state==='PLAYING'?Math.max(0,r.time-45)/15:0;
 const shake=(state==='PAUSED'?0:r.shake*.3)+(blurOn?panic*.07:0);
 camera.position.x+=Math.sin(r.time*47+r.end*90)*shake;camera.position.y+=Math.cos(r.time*61+r.end*70)*shake;
 camera.lookAt(look);
}
function drawMap(r,t){
 const g=$('#map').getContext('2d'),u=10;
 g.clearRect(0,0,250,170);g.fillStyle=themes[r.p.type].wall;
 for(const n of paths){const [x,y]=point(n);g.fillRect(x*u,y*u,u,u)}
 const dot=(x,y,c,s)=>{g.fillStyle='#08201c';g.fillRect((x+.5)*u-s/2-1,(y+.5)*u-s/2-1,s+2,s+2);g.fillStyle=c;g.fillRect((x+.5)*u-s/2,(y+.5)*u-s/2,s,s)};
 for(const n of r.gems)dot(...point(n),crystals[[...r.used].indexOf(n)][3],8);
 for(const f of r.flights)if(Math.floor(t*10)%2)dot(...point(f.n),'#ffffff',6);
 r.foes.forEach((e,i)=>dot(e.x,e.y,['#ff8a3d','#5b7bff','#e45cf0'][i],9));
 g.save();g.translate((r.p.x+.5)*u,(r.p.y+.5)*u);g.rotate(r.p.d*Math.PI/2);
 g.fillStyle=heroes[r.p.type][2];g.strokeStyle='#000';g.lineWidth=2;
 g.beginPath();g.moveTo(9,0);g.lineTo(-6,-7);g.lineTo(-3,0);g.lineTo(-6,7);g.closePath();g.stroke();g.fill();g.restore()
}
function menuArt(t){
 if(state==='MENU'){
  const c=$('.mascot')?.getContext('2d');if(!c)return;c.clearRect(0,0,300,160);sprite(c,0,169,82,120,t,0,true)
 }else document.querySelectorAll('.card canvas').forEach((c,i)=>{
  const k=c.getContext('2d');k.clearRect(0,0,200,200);sprite(k,i,109,95,148,t)
 })
}

const alarm=document.createElement('div');
alarm.style.cssText='position:fixed;inset:0;pointer-events:none;opacity:0;box-shadow:inset 0 0 14vmin 3vmin #ff1744';
document.body.append(alarm);
function alarmGlow(t){
 const d=state==='PLAYING'&&round?round.danger||0:0;
 alarm.style.opacity=d*(.6+.4*Math.sin(t*(6+10*d)))
}
const stepGap=Math.PI/14; // one thud per stride of the 3D legs
function render(t){
 alarmGlow(t);
 const dt=Math.min(.1,Math.max(0,t-last));last=t;
 const playing=document.body.classList.contains('playing'),r=round;
 if(!r&&!paths.size)carve();
 document.body.dataset.runner=themeIndex();
 if(!r&&painted!==themeIndex()&&maze.children.length)buildMaze();
 if(r&&shown!==r){shown=r;buildMaze();newActors(r);yaw=face(r.p.d);clean=true}
 else if(!maze.children.length)buildMaze();
 torches.forEach((m,i)=>m.scale.y=.22+Math.sin(t*11+i)*.05);
 let strength=0;
 if(r){
  drawRound(r,state==='PAUSED'?r.time:t,dt);drawShatter(r);
  if(playing){chase(r,dt);lamp.position.set(r.p.x,2,r.p.y)}
  bits.forEach((m,i)=>{const p=r.particles[i];m.visible=!!p;if(p){m.position.set(p.x,p.z,p.y);m.material.color.set(p.color)}});
 }
 if(!playing){
  menuArt(t);
  camera.position.set(12+Math.sin(t*.12)*9,13,18+Math.cos(t*.12)*3);camera.lookAt(12,0,8)
 }else{
  // Clear for 5s, builds steadily, then jumps in the last 15s.
  const time=r.time;
  if(blurOn&&state==='PLAYING')strength=Math.min(1,Math.max(0,time-5)/55*.65+(time>=45?.2+(time-45)/100:0));
  drawMap(r,t);satchel(r);hud(r);
  const count=state==='READY_COUNTDOWN',panic=r.time>=45&&r.time<47;
  const banner=$('#banner');banner.textContent=count?Math.ceil(r.ready):panic?'PANIC MODE':'';banner.style.color=panic?'#ff4186':'#fff';
  $('#pop').textContent=r.time-r.last<.8?'+'+r.combo*100+(r.combo>1?' ×'+r.combo:''):''
 }
 if(state==='PAUSED')return;
 renderer.setRenderTarget(sharp);renderer.render(scene,camera);
 proj.set(r?r.p.x:12,.5,r?r.p.y:8).project(camera);
 smear.u.centre.value.set((proj.x+1)/2,(proj.y+1)/2);
 smear.u.now.value=sharp.texture;smear.u.old.value=trail.texture;
 smear.u.radial.value=strength*.16;
 smear.u.keep.value=clean?0:Math.pow(strength*.74,dt*60||1);
 if(!strength)smear.u.keep.value=0;
 renderer.setRenderTarget(next);renderer.render(smear.s,quadCam);
 show.u.map.value=next.texture;renderer.setRenderTarget(null);renderer.render(show.s,quadCam);
 [trail,next]=[next,trail];clean=false
}
