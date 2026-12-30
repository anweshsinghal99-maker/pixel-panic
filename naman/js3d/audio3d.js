// 3D sound. Everything is synthesised here; only 3d.html loads this file.
let ac,out,beat=0,nextBeat=0,music=read('music',true),sfx=read('sfx',true),hiss,echo,foot=0;
function unlock(){
 if(!window.AudioContext)return;
 if(!ac){
  ac=new AudioContext();
  out=ac.createDynamicsCompressor();out.connect(ac.destination);
  hiss=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);
  const d=hiss.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  echo=ac.createGain();const wait=ac.createDelay(1),back=ac.createGain(),soft=ac.createBiquadFilter();
  wait.delayTime.value=.17;back.gain.value=.38;soft.type='lowpass';soft.frequency.value=3200;
  echo.connect(out);echo.connect(wait);wait.connect(soft);soft.connect(back);back.connect(wait);soft.connect(out);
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
 const root=784*2**(Math.min(combo-1,6)/12);
 [1,1.26,1.5,2].forEach((m,i)=>{tone(root*m,.55,.05,i*.06,'sine',root*m,echo);tone(root*m*2.76,.18,.012,i*.06,'sine',root*m*2.76,echo)});
 noise(.35,.07,'highpass',3000,0,7000,echo);tone(180,.22,.09,0,'sine',60)
}
// A heavy space boot: a low thud and a soft scuff.
function step(){
 foot^=1;tone(foot?105:92,.11,.075,0,'sine',45);noise(.07,.028,'lowpass',520)
}
// Sonar pulse, placed left or right of the camera.
function warn(danger,foe){
 let to=out;
 if(foe&&ac.createStereoPanner){
  const dx=foe.x-round.p.x,dz=foe.y-round.p.y,len=Math.hypot(dx,dz)||1;
  to=ac.createStereoPanner();to.pan.value=Math.max(-1,Math.min(1,(dz*Math.sin(yaw)-dx*Math.cos(yaw))/len));to.connect(out)
 }
 const vol=.06+.1*danger;
 tone(130+60*danger,.32,vol,0,'sine',62,to);tone(520+260*danger,.12,vol*.3,0,'triangle',420,to)
}
function fx(key,v=1,foe){
 if(!sfx||!ac)return;
 if(key==='gem')return gem(v);
 if(key==='step')return step();
 if(key==='warn')return warn(v,foe);
 const notes={boom:[160,93,55],lob:[370,600,880],land:[1320],ui:[620,830],count:[440],go:[660,990,1320],power:[330,495,660,990],
 panic:[440,220,440,220,440],win:[523,659,784,988,1047,1568],lose:[370,294,220,147,73]}[key];
 const length=key==='ui'?.05:['win','lose','panic'].includes(key)?.22:.115;
 notes.forEach((f,i)=>tone(f,length*1.7,.054,i*length*.63,'triangle',f,echo))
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
  if(i%2===0)tone(hz(base+[0,0,12,7,0,12,7,0][i/2]),.24,.06,at,'triangle');
  let n=[12,null,19,24,null,15,null,22,19,null,12,19,null,24,26,null][i];
  if(n!=null)tone(hz(base+n),.22,.012,at,'sine',hz(base+n),echo);
  if(fast&&i%4===0)tone(78,.18,.07,at,'sine');
  if(stage){
   if(i%4===0)tone(110,.3,.12,at,'sine',38);
   if(i===0){tone(hz(base),gap*16,.022,at,'sawtooth');tone(hz(base+7),gap*16,.018,at,'sawtooth')}
  }
  if(stage===2){
   tone(hz(base+24+[0,3,7,10][i%4]),.14,.014,at,'triangle',hz(base+24+[0,3,7,10][i%4]),echo);
   if(i===0){noise(gap*16,.05,'bandpass',300,at,5000);tone(110,gap*16,.02,at,'sawtooth',880)}
  }
  beat++;nextBeat+=gap
 }
}
