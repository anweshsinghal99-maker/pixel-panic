const screenEl=$('#screen'),dialog=$('dialog'),pad=n=>String(n).padStart(6,'0');
const primary=(label,action)=>'<button class="primary" data-do="'+action+'"><i class="tri"></i>'+label+'</button>';
const link=(label,action)=>'<button class="link" data-do="'+action+'">'+label+'</button>';
function page(html,game=false){
 dialog.close();document.body.classList.toggle('playing',game);
 $('#pause').hidden=$('#hud').hidden=$('footer').hidden=!game;
 $('#best').hidden=game;$('#record').textContent=pad(scores[0]?.score||0);
 screenEl.innerHTML=html?'<section>'+html+'</section>':'';
}
function menu(){
 state='MENU';round=null;
 page('<canvas class="mascot" width="300" height="160"></canvas><canvas class="logo" aria-label="Pixel Panic" width="400" height="192"></canvas><div class="edition">&#9670; &nbsp;SPACE RUNNERS&nbsp; &#9670;</div><div class="tag">9 CRYSTALS. 60 SECONDS. ZERO MERCY.</div>'+primary('PLAY','select')+link('<i>?</i> How to play','help'));
 logo($('.logo'))
}
function select(){
 state='CHARACTER_SELECTION';mode=null;
 page('<h1>CHOOSE YOUR RUNNER</h1><div class="grid">'+heroes.map(([name,info,color],i)=>'<button data-do="pick" data-i="'+i+'" class="card" style="--c:'+color+'"><canvas width="200" height="200"></canvas>'+name+'<small>'+info+'</small></button>').join('')+'</div>'+primary('START','start')+link('← Back','menu'));pick(choice)
}
function pick(i){
 choice=i;document.querySelectorAll('.card').forEach((c,j)=>{c.classList.toggle('selected',j===i);c.setAttribute('aria-pressed',i===j)})
}
function start(){
 if(!read('templeSeen',false))return help(true);
 begin()
}
function begin(){
 save('templeSeen',true);round=fresh(choice);mode=null;state='READY_COUNTDOWN';page('',true);fx('count')
}
function popup(title,content){
 dialog.innerHTML='<h2>'+title+'</h2>'+content;if(!dialog.open)dialog.showModal()
}
function help(first=false){
 popup('HOW TO PLAY','<p>Collect <strong>9 crystals</strong> in 60 seconds. Watch where your cannon lands. Two gems at a time. Each pickup launches another until all nine are out. Dodge the guardians!</p><p>Use <strong>WASD</strong>, arrow keys or swipe. Turn early to queue your next move.</p><p><strong>Space</strong> or tap the ability to boost with Glitch or phase through guardians with Shadow. Press P to pause.</p>'+primary(first?'READY':'GOT IT',first?'begin':'close'))
}
let before;
function pause(){
 if(!['PLAYING','READY_COUNTDOWN'].includes(state))return;
 before=state;state='PAUSED';pausedMenu()
}
function pausedMenu(){
 popup('PAUSED',primary('RESUME','resume')+link('Restart','begin')+link('Sound','audio')+link('Main menu','menu'))
}
function resume(){dialog.close();state=before;previous=undefined}
function closeBox(){if(state==='PAUSED')pausedMenu();else dialog.close()}
function audioIcon(){
 $('#sound').innerHTML='<svg viewBox="0 0 24 24"><path d="M3 9H7L12 5V19L7 15H3Z '+(music||sfx?'M15 8Q19 12 15 16M18 5Q25 12 18 19':'M16 9L22 15M16 15L22 9')+'"/></svg>'
}
function audioSettings(){
 pause();audioIcon();
 popup('SOUND','<button data-do="music">Music　<strong>'+(music?'ON':'OFF')+'</strong></button><button data-do="sfx">SFX　　 <strong>'+(sfx?'ON':'OFF')+'</strong></button>'+primary('DONE','close'))
}
function board(){
 popup('LOCAL TOP 5',scores.map(({name,score},i)=>'<strong>0'+(i+1)+'　'+name+'　'+pad(score)+'</strong>').join('')||'<p>Play a round to set a score.</p>');
 dialog.insertAdjacentHTML('beforeend',link('Close','close'))
}
function result(){
 const win=state==='WON';
 page('');screenEl.innerHTML='<section class="result"><h1 style="color:'+(win?'var(--ice)':'var(--pink)')+'">'+(win?'YOU SURVIVED THE PANIC!':'THE PANIC GOT YOU!')+'</h1><b>'+pad(round.score)+'</b><p>CRYSTALS　'+(round.taken)+' / 9</p>'+primary('Play Again','begin')+link('Main Menu','menu')+'</section>';
 if(round.score>(scores[4]?.score??0)){
  popup(round.score>(scores[0]?.score||0)?'NEW BEST!':'TOP FIVE!','<label for="initials">ENTER INITIALS</label><input id="initials" maxlength="3" autocomplete="off" placeholder="AAA">'+primary('SAVE','submit')+link('Skip','close'));$('#initials').focus()
 }
}
function submit(){
 const name=($('#initials').value.toUpperCase().replace(/[^A-Z0-9]/g,'')||'AAA').slice(0,3);
 scores.push({name,score:round.score});scores.sort((a,b)=>b.score-a.score);scores.length=Math.min(5,scores.length);
 save('scores',scores);$('#record').textContent=pad(scores[0].score);dialog.close()
}
function label(q,s){let el=$(q);if(el.textContent!==s)el.textContent=s}
function hud(r){
 let lv=difficulty(r.time).level;
 label('#clock','◷ '+Math.ceil(60-r.time)+'s');label('#count','◆ '+(r.taken)+'/9');label('#points',pad(r.score));
 label('#level',['01 · WARMUP','02 · HUNT','03 · AMBUSH','04 · PANIC MODE'][lv]);
 $('#clock').style.color=$('#level').style.color=lv===3?'#ff497d':'';
 label('#ability',choice<2?heroes[choice][0]:(choice===2?'BOOST ':'PHASE ')+(r.p.active?'ACTIVE':r.p.cool?Math.ceil(r.p.cool)+'s':'[SPACE]'))
}
const actions={select,menu,pick,start,begin,help:()=>help(),pause,resume,close:closeBox,sound:audioSettings,audio:audioSettings,best:board,submit,
 music(){music=!music;save('music',music);audioSettings()},
 sfx(){sfx=!sfx;save('sfx',sfx);audioSettings()},
 ability(){if(state==='PLAYING')activate(round.p)}};
document.addEventListener('click',e=>{
 let b=e.target.closest('button');if(!b)return;
 unlock();const action=b.dataset.do||b.id;b.blur();actions[action]?.(Number(b.dataset.i));if(action!=='ability')fx('ui')
});
dialog.oncancel=e=>{e.preventDefault();if(state==='PAUSED'&&dialog.querySelector('[data-do=resume]'))resume();else closeBox()};
const keys={arrowright:0,d:0,arrowdown:1,s:1,arrowleft:2,a:2,arrowup:3,w:3};
window.addEventListener('keydown',e=>{
 let k=e.key.toLowerCase(),d=keys[k];
 if(dialog.open){
  if(k==='enter'&&e.target.id==='initials')submit();
  else if(k==='p'&&state==='PAUSED'&&!e.repeat)resume();
  return
 }
 if(e.repeat)return;
 unlock();
 if(k==='enter'&&document.activeElement.tagName!=='BUTTON'){screenEl.querySelector('.primary')?.click();return}
 if(state==='CHARACTER_SELECTION'){
  if(d!=null)pick((choice+[1,2,3,2][d])%4);
  if(k==='escape')menu()
 }
 if(['PLAYING','READY_COUNTDOWN'].includes(state)){
  if(d!=null){e.preventDefault();steer(round.p,d)}
  if(k===' '){e.preventDefault();if(state==='PLAYING')activate(round.p)}
  if(k==='p'||k==='escape'){e.preventDefault();pause()}
 }
});
let touch;
screenEl.onpointerdown=e=>{if(!document.body.classList.contains("playing"))return;touch=[e.clientX,e.clientY];screenEl.setPointerCapture(e.pointerId)};
screenEl.onpointermove=e=>{
 if(!touch||!['PLAYING','READY_COUNTDOWN'].includes(state))return;
 let x=e.clientX-touch[0],y=e.clientY-touch[1];if(Math.hypot(x,y)<18)return;
 steer(round.p,Math.abs(x)>Math.abs(y)?x>0?0:2:y>0?1:3);touch=[e.clientX,e.clientY]
};
screenEl.onlostpointercapture=()=>touch=null;
window.addEventListener('blur',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
menu();audioIcon();requestAnimationFrame(frame);


