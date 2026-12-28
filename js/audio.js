let ac,beat=0,nextBeat=0,music=read('music',true),sfx=read('sfx',true);
function unlock(){
 if(!window.AudioContext)return;
 ac??=new AudioContext();if(ac.state==='suspended')ac.resume()
}
function tone(f,len,vol,delay=0,wave='square'){
 const o=ac.createOscillator(),g=ac.createGain(),at=ac.currentTime+delay;
 o.type=wave;o.frequency.value=f;o.connect(g);g.connect(ac.destination);
 g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(vol,at+.006);
 g.gain.exponentialRampToValueAtTime(.0001,at+len);
 o.start(at);o.stop(at+len+.01)
}
function fx(key,v=1){
 if(!sfx||!ac)return;
 const notes={boom:[160,93,55],lob:[370,600,880],land:[1320],ui:[620,830],count:[440],go:[660,990,1320],power:[330,495,660,990],gem:[700+v*40,1050+v*60],
 warn:[164,123],panic:[440,220,440,220,440],win:[523,659,784,988,1047,1568],lose:[370,294,220,147,73]}[key];
 const length=key==='ui'?.05:['win','lose','panic'].includes(key)?.22:.115;
 notes.forEach((f,i)=>tone(f,length*1.7,.054,i*length*.63))
}
// Original two-voice pulse sequencer, scheduled against the audio clock.
function musicTick(){
 if(!music||!ac||state==='PAUSED'||state==='LOST'||state==='WON')return;
 const fast=state==='PLAYING'&&round.time>=45;
 const now=ac.currentTime;
 if(nextBeat<now)nextBeat=now;
 while(nextBeat<now+.055){
  const base=[45,48,41,43][Math.floor(beat/16)%4],i=beat%16;
  const hz=n=>440*2**((n-69)/12);
  if(i%2===0)tone(hz(base+[0,0,12,7,0,12,7,0][i/2]),.22,.06,nextBeat-now,'triangle');
  let n=[12,null,19,24,null,15,null,22,19,null,12,19,null,24,26,null][i];
  if(n!=null)tone(hz(base+n),.18,.012,nextBeat-now);
  if(fast&&i%4===0)tone(78,.18,.07,nextBeat-now,'sine');
  beat++;nextBeat+=fast?.101:.135
 }
}
