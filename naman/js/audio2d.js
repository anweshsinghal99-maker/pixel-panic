// 2D sound. Everything is synthesised here; only index.html loads this file.
let ac,out,beat=0,nextBeat=0,music=read('music',true),sfx=read('sfx',true),hiss,foot=0;
function unlock(){
 if(!window.AudioContext)return;
 if(!ac){
  ac=new AudioContext();
  out=ac.createDynamicsCompressor();out.connect(ac.destination);
  hiss=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);
  const d=hiss.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 }
 if(ac.state==='suspended')ac.resume()
}
function envelope(vol,len,at,to){
 const g=ac.createGain();
 g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(vol,at+.006);
 g.gain.exponentialRampToValueAtTime(.0001,at+len);g.connect(to);return g
}
function tone(f,len,vol,delay=0,wave='square',end=f,to=out){
 const o=ac.createOscillator(),at=ac.currentTime+delay;
 o.type=wave;o.frequency.setValueAtTime(f,at);o.frequency.exponentialRampToValueAtTime(end,at+len);
 o.connect(envelope(vol,len,at,to));o.start(at);o.stop(at+len+.02)
}
function noise(len,vol,type,f,delay=0,end=f,to=out){
 const s=ac.createBufferSource(),q=ac.createBiquadFilter(),at=ac.currentTime+delay;
 s.buffer=hiss;s.loop=true;q.type=type;q.frequency.setValueAtTime(f,at);q.frequency.exponentialRampToValueAtTime(end,at+len);
 s.connect(q);q.connect(envelope(vol,len,at,to));s.start(at,Math.random()*.5);s.stop(at+len+.02)
}
function gem(combo){
 const root=988*2**(Math.min(combo-1,6)/12);
 [1,1.335,2].forEach((m,i)=>{tone(root*m,.16,.035,i*.05);tone(root*m,.3,.045,i*.05,'sine')});
 noise(.16,.08,'highpass',4200)
}
// A light, quick tick.
function step(){
 foot^=1;tone(foot?330:290,.045,.028,0,'triangle',150);noise(.025,.018,'bandpass',2200)
}
function warn(danger){
 const vol=.035+.05*danger,f=196+120*danger;
 tone(f,.09,vol);tone(f*.75,.11,vol,.1)
}
function fx(key,v=1,foe){
 if(!sfx||!ac)return;
 if(key==='gem')return gem(v);
 if(key==='step')return step();
 if(key==='warn')return warn(v,foe);
 const notes={boom:[160,93,55],lob:[370,600,880],land:[1320],ui:[620,830],count:[440],go:[660,990,1320],power:[330,495,660,990],
 panic:[440,220,440,220,440],win:[523,659,784,988,1047,1568],lose:[370,294,220,147,73]}[key];
 const length=key==='ui'?.05:['win','lose','panic'].includes(key)?.22:.115;
 notes.forEach((f,i)=>tone(f,length*1.7,.054,i*length*.63))
}
// Music builds after the 7th crystal, and again after the 8th.
function musicTick(){
 if(!music||!ac||state==='PAUSED'||state==='LOST'||state==='WON')return;
 const playing=state==='PLAYING',fast=playing&&round.time>=45;
 const stage=playing?Math.max(0,Math.min(2,round.taken-6)):0;
 const now=ac.currentTime;
 if(nextBeat<now)nextBeat=now;
 while(nextBeat<now+.055){
  const base=[45,48,41,43][Math.floor(beat/16)%4],i=beat%16,at=nextBeat-now,gap=fast?.101:.135;
  const hz=n=>440*2**((n-69)/12);
  if(i%2===0)tone(hz(base+[0,0,12,7,0,12,7,0][i/2]),.22,.06,at,'triangle');
  let n=[12,null,19,24,null,15,null,22,19,null,12,19,null,24,26,null][i];
  if(n!=null)tone(hz(base+n),.18,.012,at);
  if(fast&&i%4===0)tone(78,.18,.07,at,'sine');
  if(stage){
   if(i%4===0)tone(130,.14,.08,at,'sine',45);
   tone(hz(base+24+[0,7,12,7][i%4]),.08,.01,at);
  }
  if(stage===2){
   if(i%2)noise(.05,.035,'highpass',6000,at);
   if(i%8===0)tone(hz(base+12),gap*8,.016,at,'square',hz(base+36));
  }
  beat++;nextBeat+=gap
 }
}
