import { newRun, adjacent, step, turn, cell, xy, moves, speed, modes } from './engine'
import { $, sheet, designs, art, heads, icons, floor } from './art.js'

let custom=null
const main=document.querySelector('main')
const board=$('game')
const g=board.getContext('2d',{alpha:false})
g.imageSmoothingEnabled=false
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const pad=[...document.querySelectorAll('[data-dir]')]
const descriptions=['No walls','Slow · Walls','Normal · Walls','Fast · Walls']
const dlg=$('dialog')
let run,phase,prior=[],moved=0,nextTick=0,started=0,played=0,impact=0,bursts=[],best=0,oldBest=0,closeHandler=null,pointer=null,record=false
const storage={
  get(key){try{return localStorage.getItem('appsnake.'+key)}catch{return null}},
  set(key,value){try{localStorage.setItem('appsnake.'+key,value)}catch{}}
}
const bestKey=()=> 'endless.3.'+(custom?'custom.'+custom.length:'demo')+'.'+run.mode.name
let audioCtx, effectBus, musicBus, track, loading, musicSource
let sound=storage.get('audio')!=='off', music=storage.get('music')!=='off'
let lastFrame=0,lastTime='',previewMusic=false
function savedLevel(name,fallback){
  const v=storage.get(name)
  return v===null?fallback:Math.max(0,Math.min(100,Number(v)||0))
}
let musicLevel=savedLevel('musicLevel',55),fxLevel=savedLevel('fxLevel',75)
designs.note=['......wwwwwww','...wwwwwwwwww','...wwwwwwwwww','...ww.....www','...ww.....www','...ww.....www','...ww.....www','...ww.....www','...ww...wwwww','.wwww..wwwwww','wwwww..wwwww.','wwwww........','wwww.........']
function showAudio(){
  for(const [id,label,on,icon] of [['sound','Sound effects',sound,'sound'],['music','Music',music,'note']]){
    const b=$(id)
    b.setAttribute('aria-pressed',String(on))
    b.title=label+(on?' on · Mute':' off · Enable')
    art(b.firstElementChild,icon)
  }
}
function ramp(node,value,seconds=.025){
  if(!node)return
  node.gain.cancelScheduledValues(audioCtx.currentTime)
  node.gain.setTargetAtTime(value,audioCtx.currentTime,seconds)
}
function unlock(){
  if(!music&&!sound)return
  try{
    if(!audioCtx){
      audioCtx=new (window.AudioContext||window.webkitAudioContext)()
      musicBus=audioCtx.createGain();effectBus=audioCtx.createGain()
      musicBus.gain.value=0;effectBus.gain.value=sound?fxLevel/100:0
      effectBus.connect(audioCtx.destination);musicBus.connect(audioCtx.destination)
    }
    if(audioCtx.state!=='running')audioCtx.resume().catch(()=>{})
  }catch{}
}
function syncMusic(){
  if(!audioCtx)return
  const live=!document.hidden&&music&&(previewMusic||phase==='moving'||phase==='count')
  const level=live?musicLevel*.006*(phase==='count'?.5:1):0
  ramp(musicBus,level,live?.095:.035)
  if(!live||!level||musicSource||loading)return
  loading=fetch('/fireflies.mp3').then(r=>{
    if(!r.ok)throw Error('Music file unavailable')
    return r.arrayBuffer()
  }).then(bytes=>audioCtx.decodeAudioData(bytes)).then(buffer=>{
    track=buffer
    musicSource=audioCtx.createBufferSource()
    musicSource.buffer=track;musicSource.loop=true
    musicSource.connect(musicBus);musicSource.start()
    syncMusic()
  }).catch(()=>{
    music=false;showAudio()
    $('status').textContent='Could not load music. Tap the note to retry.'
  }).finally(()=>{loading=null})
}
// Short, softly pitched arcade gestures with separate gain from the score.
function fx(type){
  if(!sound||!effectBus||document.hidden)return
  function chirp(wave,a,b,sec,volume,after=0){
    const t=audioCtx.currentTime+after,o=audioCtx.createOscillator(),v=audioCtx.createGain()
    o.type=wave;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+sec)
    v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(volume,t+.006)
    v.gain.exponentialRampToValueAtTime(.0001,t+sec)
    o.connect(v).connect(effectBus);o.start(t);o.stop(t+sec+.005)
  }
  if(type==='eat'){
    chirp('triangle',310,92,.085,.28)
    const pitch=[587,659,784,880,988][Math.max(0,run.combo-1)%5]
    chirp('sine',pitch*.84,pitch,.18,.17,.029)
    if(run.combo>1)chirp('sine',pitch*1.5,pitch*1.5,.22,.09,.092)
  }else if(type==='hit'){
    chirp('triangle',run.reason.includes('wall')?265:455,52,.34,.41)
    chirp('sine',142,48,.27,.32)
    chirp('triangle',510,110,.28,.14,.115)
    chirp('sine',840,1390,.36,.055,.49)
  }else if(type==='start'){
    chirp('triangle',235,530,.19,.16)
  }else if(type==='tick'){
    chirp('sine',775,740,.13,.16)
  }else{
    chirp('triangle',550,215,.084,.17)
  }
}
function toggleChannel(id){
  if(id==='music'){
    music=!music
    if(music&&!musicLevel){musicLevel=55;storage.set('musicLevel',55)}
    storage.set('music',music?'on':'off')
    previewMusic=music&&(phase==='ready'||phase==='paused')
  }else{
    sound=!sound
    if(sound&&!fxLevel){fxLevel=75;storage.set('fxLevel',75)}
    storage.set('audio',sound?'on':'off')
  }
  unlock();showAudio();syncMusic();ramp(effectBus,sound?fxLevel/100:0,.006)
  if(id==='sound'&&sound)fx('eat')
}
$('music').onclick=()=>toggleChannel('music')
$('sound').onclick=()=>toggleChannel('sound')
showAudio()
function mixPanel(){
  previewMusic=true;syncMusic()
  function done(){previewMusic=false;syncMusic();resume()}
  panel('Audio','<div id="mix"></div>',[['Resume',done]],done)
  for(const [id,label] of [['music','Music'],['sound','Sound effects']]){
    const row=document.createElement('div'),toggle=document.createElement('button'),slider=document.createElement('input')
    slider.type='range';slider.min=0;slider.max=100
    slider.setAttribute('aria-label',label+' volume')
    function update(){
      const enabled=id==='music'?music:sound
      slider.value=id==='music'?musicLevel:fxLevel
      toggle.textContent=label+' · '+(enabled?'On':'Off')
      toggle.setAttribute('aria-pressed',String(enabled))
    }
    toggle.onclick=()=>{toggleChannel(id);update()}
    slider.oninput=()=>{
      const n=+slider.value
      if(id==='music'){musicLevel=n;storage.set('musicLevel',n);previewMusic=true}
      else{fxLevel=n;storage.set('fxLevel',n)}
      if((id==='music'?music:sound)!==!!n)toggleChannel(id)
      update();syncMusic();ramp(effectBus,sound?fxLevel/100:0)
    }
    slider.onchange=()=>{if(id==='sound')fx('tap')}
    update();row.append(toggle,slider);$('mix').append(row)
  }
}
function reset(level){
  run=newRun(level,Math.random,custom?.length)
  $('upload').querySelector('span').textContent=custom?custom.length+' icons · Change':'Add screenshot'
  best=oldBest=Math.max(0,Number(storage.get(bestKey()))||0)
  prior=run.body.slice()
  played=moved=impact=0;bursts=[];pointer=null;record=false
  phase='ready';previewMusic=false;syncMusic()
  $('mode').textContent=run.mode.name
  $('rule').textContent=descriptions[level]
  $('choose').setAttribute('aria-label',run.mode.name+' · '+descriptions[level]+'. Choose mode')
  $('status').textContent=run.mode.name+', '+descriptions[level]+'. Ready to play.'
  refresh()
  clock(0)
}
function clock(ms){
  const label=[Math.floor(ms/60000),Math.floor(ms/1000)%60].map(n=>String(n).padStart(2,'0')).join(':')
  if(label!==lastTime){$('timer').textContent=label;lastTime=label}
  return label
}
function light(){
  for(const b of pad)b.classList.toggle('lit',phase!=='ready'&&(run.queue[0]||run.dir)===moves[b.dataset.dir])
}
function refresh(){
  main.classList.toggle('ready',phase==='ready')
  $('pause').disabled=!['moving','count'].includes(phase)
  $('count').hidden=phase!=='count'
  $('score').textContent=String(run.score).padStart(5,'0')
  $('score').style.fontSize=run.score>=100000?'1.5em':''
  $('eaten').textContent=run.eaten
  $('combo').textContent='×'+run.combo
  $('combo').style.opacity=run.combo?1:.64
  $('gauge').firstElementChild.style.width=(100*run.left/(run.budget||1))+'%'
  $('steps').textContent=run.left?run.left+(run.left===1?' step':' steps'):''
  $('pace').textContent=speed(run)
  $('best').textContent=best
  light()
}
function play(d){
  const auto=d===undefined
  if(auto)d=1
  unlock()
  // Turn the starter tail behind the head for a leftward first input.
  // The head stays in its original cell, and the first step is unobstructed.
  if(d===-1)run.body=[[6,9],[7,9],[8,9]].map(([x,y])=>cell(x,y))
  prior=run.body.slice()
  phase='moving';previewMusic=false;syncMusic();run.dir=d;$('status').textContent=run.mode.name+' game in progress.'
  started=performance.now();nextTick=started+(auto?250:0)
  fx('start')
  refresh()
}
function steer(d){
  if($('review').open)return
  if(dlg.open||!d)return
  if(phase==='ready')play(d)
  else if(phase==='moving'||phase==='count'&&!run.queue.length){
    turn(run,d);light()
  }
}
function tick(now){
  prior=run.body.slice()
  const lastScore=run.score
  step(run)
  moved=Math.max(nextTick,now-45)
  nextTick=moved+1000/speed(run)
  if(run.reason){
    phase='impact';syncMusic();impact=now;played+=now-started;fx('hit')
  }else if(run.score>lastScore){
    if(run.score>best){
      best=run.score;record=best>oldBest;storage.set(bestKey(),String(best))
    }
    bursts.push({pos:run.body[0],icon:run.trail.at(-1),points:run.score-lastScore,t:moved+790/speed(run)})
  }
  refresh()
}
// All board drawing uses 64 units per tile. Interpolate along one grid edge
// at a time, duplicating sprites at a wrapping edge for a seamless crossing.
function pos(p,q,f=0){
  let [x,y]=xy(p),[a,b]=xy(q??p)
  if(Math.abs(a-x)>1)a+=a>x?-12:12
  if(Math.abs(b-y)>1)b+=b>y?-20:20
  return [Math.round((x+.5+(a-x)*f)*64),Math.round((y+.5+(b-y)*f)*64)]
}
function copies(x,y,fn){
  fn(x,y)
  if(!run.mode.wrap)return
  if(x<32)fn(x+768,y)
  if(x>736)fn(x-768,y)
  if(y<32)fn(x,y+1280)
  if(y>1248)fn(x,y-1280)
}
function sparkle(x,y,r,col){
  g.fillStyle=col;g.fillRect(x-r,y-2,2*r,4);g.fillRect(x-2,y-r,4,r*2)
  if(r>7)g.fillRect(x-4,y-4,8,8)
}
function food(now){
  const bite=bursts.at(-1)
  const incoming=phase==='moving' && bite && now && now<bite.t
  if(incoming)return
  const [x,y]=pos(run.target)
  const dy=Math.round(3*Math.sin(now/340))
  const glow=g.createRadialGradient(x,y,9,x,y,62)
  glow.addColorStop(0,'#ffde6db0');glow.addColorStop(1,'#ffbb2400')
  g.fillStyle=glow;g.fillRect(x-62,y-62,124,124)
  g.drawImage((custom||icons)[run.icon],x-31,y-31+dy,62,62)
  sparkle(x+34,y-30,8+Math.round(4*Math.sin(now/270)),'#ffef98')
  sparkle(x-34,y+21,7+Math.round(3*Math.sin(now/320)),'#fff8ce')
  sparkle(x-24,y-39,4,'#ffc448')
}
// Build a single stepped silhouette, then shade its edges. A tiny surface
// keeps the curved spine aligned to the native pixel-art grid.
const skin=sheet(192,320)
const skinCtx=skin.getContext('2d')
function tail(pts,first){
  const spine=[]
  for(let i=pts.length-1;i>=first;i--){
    const [x,y]=pts[i]
    let [a,b]=pts[i-1]
    if(Math.abs(a-x)>384)a+=a>x?-768:768
    if(Math.abs(b-y)>640)b+=b>y?-1280:1280
    const count=i>first||first===1?12:1
    for(let n=0;n<count;n++){
      const u=n/12
      const r=Math.min(6,Math.round(2.5+1.85*(pts.length-1-i+u)))
      copies(x+(a-x)*u,y+(b-y)*u,(l,t)=>spine.push([Math.round(l/4),Math.round(t/4),r]))
    }
  }
  const c=skinCtx
  c.clearRect(0,0,192,320)
  function layer(yOffset,shrink,color){
    c.fillStyle=color
    for(const [x,y,size] of spine){
      const r=size-shrink,corner=Math.round(r*.5)
      c.fillRect(x-r,y+yOffset-r+corner,r*2,r*2-corner*2)
      c.fillRect(x-r+1,y+yOffset-r+1,r*2-2,r*2-2)
      c.fillRect(x-r+corner,y+yOffset-r,r*2-corner*2,r*2)
    }
  }
  layer(2,0,'#102829');layer(1,0,'#479a3a')
  layer(0,0,'#ffed87');layer(-1,0,'#beef4a')
  layer(0,1,'#8dd83b')
  for(let j=first;j<pts.length-1;j++){
    copies(...pts[j],(l,t)=>{
      const x=Math.round(l/4),y=Math.round(t/4)
      c.fillStyle='#59b636';c.fillRect(x-2,y-2,2,2);c.fillRect(x,y,2,2)
      c.fillStyle='#bbec4e';c.fillRect(x+2,y-3,2,2)
    })
  }
  g.drawImage(skin,0,0,768,1280)
}
// Head-local coordinates face right. All directions use the same jaw hinge.
const clamp01=n=>Math.min(1,Math.max(0,n))
const ease=n=>{n=clamp01(n);return n*n*(3-2*n)}
function mouth(now){
  if(!now||phase!=='moving')return false
  const bite=bursts.at(-1)
  const dt=bite?now-bite.t:Infinity
  const ahead=adjacent(run,run.body[0],run.queue[0]||run.dir)===run.target
  const windup=ahead?ease(1-(nextTick-now)/160):0
  if(dt>=0&&dt<120){
    // Cheeks puff on contact, then spring back to their normal size.
    const puff=Math.sin(Math.PI*dt/120)
    g.scale(1+.27*puff,1-.17*puff)
    g.drawImage(heads[1],-36,-33,72,66)
    return true
  }
  const eating=dt<0
  if(!eating&&!windup)return false
  const reach=eating?clamp01((now-moved)/(bite.t-moved)):0
  const wide=eating?(0.62+.38*ease(reach*3))*(1-ease((reach-.66)/.34)):.68*windup
  const gap=26*wide
  const ink='#28132b',lime='#9ce137',cream='#ffed9c'
  g.save()
  g.scale(1+.16*wide,1+.12*wide)
  // Dark throat with a curved hinge, a pink tongue and two tiny fangs.
  g.fillStyle=lime;g.fillRect(-35,-12-gap,33,33+gap*2)
  g.fillStyle=ink;g.fillRect(-17,6-gap,54,9+gap*2)
  g.fillStyle='#912348';g.fillRect(-12,10,41,4+gap)
  g.fillStyle='#ff6680';g.fillRect(-6,6+gap*.66,32,6+gap*.3)
  g.drawImage(heads[0],0,0,24,14,-36,-33-gap,78,43)
  g.fillStyle=ink;g.fillRect(-12,9-gap,54,4)
  g.fillStyle='#fff6d5'
  for(const x of [2,28]){
    g.fillRect(x,12-gap,8,10*wide);g.fillRect(x+2,12-gap,4,15*wide)
  }
  if(eating){
    // Pull the pickup toward the hinge as the jaws close.
    const slide=ease(reach)
    const size=62*(1-ease((reach-.29)/.71))
    g.save()
    g.translate(62-61*slide,10*slide)
    if(run.dir===-1)g.scale(-1,1)
    else if(run.dir!==1)g.rotate(-Math.sign(run.dir)*Math.PI/2)
    g.rotate(-slide*.5)
    if(size>1)g.drawImage((custom||icons)[bite.icon],-size/2,-size/2,size,size)
    g.restore()
  }
  g.fillStyle=ink;g.fillRect(-15,11+gap,56,5)
  g.fillStyle='#39943a';g.fillRect(-25,16+gap,62,13)
  g.fillStyle=cream;g.fillRect(-19,16+gap,60,8);g.fillRect(-15,24+gap,48,3)
  g.restore()
  return true
}
function crashHead(now){
  const t=now-impact
  const wall=run.reason.includes('wall')
  const squash=Math.sin(Math.PI*clamp01(t/210))
  const recoil=Math.sin(Math.PI*clamp01((t-115)/460))
  g.translate(wall?13*squash-35*recoil:-14*recoil,-15*recoil)
  g.rotate(wall?-.4*recoil:Math.sin(t/43)*.5*(1-ease(t/650)))
  g.scale(1-.48*squash+.18*recoil,1+.38*squash+.12*recoil)
  g.drawImage(heads[t<85?1:2],-36,-33,72,66)
  g.fillStyle='#ff5972';g.fillRect(20,18,19,6);g.fillRect(33,21,6,14)
}
function crashFX(now){
  const t=now-impact,wall=run.reason.includes('wall')
  const [x,y]=pos(run.body[0])
  const dx=Math.abs(run.dir)===1?run.dir:0,dy=Math.abs(run.dir)===12?run.dir/12:0
  const cx=x+dx*30,cy=y+dy*30
  g.save()
  const strength=1-clamp01(t/310)
  $('cabinet').style.transform='translate('+Math.round((dx||.4)*Math.sin(t/13)*strength*10)+'px,'+Math.round((dy||.4)*Math.cos(t/15)*strength*10)+'px)'
  g.fillStyle='rgba(255,90,50,'+strength*.26+')';g.fillRect(0,0,768,1280)
  // Radial shards on impact, followed by circling dazed stars.
  const f=clamp01(t/630)
  for(let i=0;i<19;i++){
    const a=2*Math.PI*i/19,r=22+(1-(1-f)**3)*(70+(i%5)*34)
    g.save();g.translate(cx+Math.cos(a)*r,cy+Math.sin(a)*r+105*f*f)
    g.rotate(a+f*4)
    g.fillStyle=['#fffad2','#ffbf28',wall?'#fc603b':'#df84ff'][i%3]
    g.globalAlpha=1-f*f;g.fillRect(-6,-5,12+strength*25,10)
    g.restore()
  }
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2+t/165
    sparkle(x+Math.cos(a)*66,y+(y<100?55:-55)+Math.sin(a)*22,12,i%2?'#fff4bd':'#ffcc42')
  }
  const labelX=Math.max(142,Math.min(626,x)),labelY=y+(y<200?150:-125)
  g.save();g.translate(labelX,labelY);g.rotate(wall?-.11:.11)
  const pop=(1+.25*Math.sin(Math.PI*clamp01(t/245)))*ease(t/85)
  g.scale(pop,pop);g.font='56px Valley,monospace';g.textAlign='center'
  g.strokeStyle='#28162e';g.lineWidth=14;g.lineJoin='round'
  g.fillStyle=wall?'#ffdb52':'#ff9abb'
  const label=wall?'BONK!':'OUCH!'
  g.strokeText(label,0,0);g.fillText(label,0,0);g.restore()
  // Little departing spirit, always rising into the visible board.
  if(t>480){
    const u=clamp01((t-480)/780)
    g.globalAlpha=.92*(1-ease((u-.76)/.24))
    g.translate(Math.min(695,Math.max(73,x))+Math.sin(u*7)*20,Math.max(240,y)-u*200)
    const flap=12*Math.sin(t/42)
    for(const s of [-1,1]){
      g.fillStyle='#fffbd4'
      g.fillRect(s*32,flap-8,s*30,14);g.fillRect(s*31,flap+6,s*20,9)
    }
    g.drawImage(heads[2],-35,-32,70,64)
    g.strokeStyle='#ffd759';g.lineWidth=6;g.beginPath();g.ellipse(0,-47,25,7,0,0,7);g.stroke()
  }
  g.restore()
}

function drawHead(x,y,now){
  const dead=!!run.reason
  const dir=run.dir||1
  const frame=dead?2:now%3300>3140?1:0
  g.save();g.translate(x,y)
  if(dir===-1)g.scale(-1,1)
  else if(dir!==1)g.rotate(Math.sign(dir)*Math.PI/2)
  if(now&&phase==='impact'){crashHead(now);g.restore();return}
  if(mouth(now)){g.restore();return}
  const bob=phase==='ready'?Math.round(2*Math.sin(now/340)):0
  g.translate(0,bob)
  g.drawImage(heads[frame],-36,-33,72,66)
  if(!dead&&(phase==='ready'||now%1750<415)){
    const w=phase==='ready'?15+Math.round(4*Math.sin(now/130)):10
    g.fillStyle='#ff5e71';g.fillRect(26,17,w,5);g.fillRect(26+w,14,8,4);g.fillRect(26+w,21,8,4)
  }
  g.restore()
}
function drawSnake(now,progress){
  const pts=run.body.map((p,i)=>pos(p,prior[i],progress))
  if(now&&phase==='impact'){
    // The shock travels from neck to tail. The underlying grid stays intact.
    for(let i=1;i<pts.length;i++){
      const f=clamp01((now-impact-i*22)/480)
      pts[i][1]-=Math.sin(f*Math.PI)*(run.reason.includes('wall')?22:47)
    }
  }
  const swallowing=now&&phase==='moving'&&now<bursts.at(-1)?.t
  const visible=run.trail.length-(swallowing?1:0)
  const greenStart=visible+1
  // Join only the green tail pieces, leaving app tiles entirely borderless.
  tail(pts,greenStart)
  for(let i=visible;i>0;i--){
    const icon=(custom||icons)[run.trail[i-1]]
    copies(...pts[i],(x,y)=>g.drawImage(icon,x-31,y-31,62,62))
  }
  copies(...pts[0],(x,y)=>drawHead(x,y,now))
}
function particles(now){
  bursts=bursts.filter(b=>now-b.t<625)
  for(const burst of bursts){
    if(now<burst.t)continue
    if(!burst.heard){fx('eat');burst.heard=true}
    const f=(now-burst.t)/625,[x,y]=pos(burst.pos)
    g.globalAlpha=Math.min(1,2.4*(1-f))
    for(let i=0;i<9;i++){
      const a=i*2*Math.PI/9,r=32+f*(60+i%3*18)
      sparkle(Math.round(x+Math.cos(a)*r),Math.round(y+Math.sin(a)*r+40*f*f),i%3?4:7,i%2?'#ffdb49':'#fff5bc')
    }
    g.font='32px Valley, monospace';g.textAlign='center';g.lineWidth=7;g.strokeStyle='#251429';g.fillStyle='#ffef61'
    const txt='+'+burst.points,ty=y<110?y+69+f*37:y-41-f*57,tx=Math.min(709,Math.max(59,x))
    g.strokeText(txt,tx,ty);g.fillText(txt,tx,ty)
  }
  g.globalAlpha=1
}
function paint(now){
  g.drawImage(floor,0,0,768,1280)
  const t=reduce.matches?0:now
  food(t)
  const progress=reduce.matches||phase!=='moving'||!moved?0:Math.max(0,(nextTick-now)/(nextTick-moved||1))
  drawSnake(t,progress)
  if(!reduce.matches)particles(now)
  else if(bursts.length){fx('eat');bursts=[]}
  if(phase==='impact'&&!reduce.matches)crashFX(now)
}
function frame(now){
  if(phase==='moving'){
    if(now>=nextTick)tick(now)
    if(phase==='moving')clock(played+Math.max(0,now-started))
  }else if(phase==='count'){
    const n=Math.ceil((nextTick-now)/1000)
    if(n<=0){
      phase='moving';syncMusic();started=now;moved=0;nextTick=now;prior=run.body.slice();refresh();fx('start')
    }else if($('count').textContent!==String(n)){
      $('count').textContent=n;fx('tick')
    }
  }else if(phase==='impact'&&now>=impact+(reduce.matches?450:1260)){
    $('cabinet').style.transform='';finish()
  }
  if(now-lastFrame>=(phase==='moving'||phase==='impact'?0:33)){
    paint(now);lastFrame=now
  }
  requestAnimationFrame(frame)
}
function closePanel(fn){
  dlg.close();closeHandler=null;fn?.()
}
function panel(title,copy,actions,back){
  closeHandler=back
  $('title').textContent=title
  $('copy').innerHTML=copy
  $('options').replaceChildren()
  for(const [idx,[label,fn]] of actions.entries()){
    const b=document.createElement('button')
    b.type='button';b.textContent=label
    if(idx===0)b.className='gold'
    b.onclick=()=>{unlock();closePanel(fn)}
    $('options').append(b)
  }
  dlg.showModal()
}
dlg.addEventListener('cancel',e=>{e.preventDefault();closePanel(closeHandler)})
function hold(){
  if(phase!=='moving'&&phase!=='count')return false
  if(phase==='moving')played+=Math.max(0,performance.now()-started)
  phase='paused';syncMusic();run.queue=[];pointer=null;refresh()
  return true
}
function resume(){
  phase='count';syncMusic();nextTick=performance.now()+3000
  $('count').textContent='3';refresh();fx('tick')
}
function pause(){
  if(!hold())return
  clock(played)
  panel('Paused',run.mode.name+' · '+clock(played)+' · '+run.score+' points',[['Resume',resume],['Audio',mixPanel],['Restart',()=>reset(run.level)]],resume)
}
function finish(){
  phase='end';previewMusic=false;syncMusic();refresh()
  const level=run.level
  const result=run.reason+'<span class="total">'+run.score+'</span>'+(record?'New personal best!':'Best score · '+best)+'<br>'+run.eaten+' eaten · Best combo ×'+run.best+'<br>'+run.mode.name+' · '+clock(played)
  panel('Game over',result,[['Play again',()=>reset(level)],['Choose mode',()=>{reset(level);modesPanel()}]],()=>reset(level))
}
function restart(){
  if(phase==='impact')return
  if(!hold()){reset(run.level);return}
  panel('Restart?', 'This will end your current run.',[['Keep playing',resume],['Restart',()=>reset(run.level)]],resume)
}
function choose(index){
  if(phase==='impact'||index===run.level)return
  if(hold()){
    panel('Switch mode?', 'Start a new '+modes[index].name+' game and end your current run?',[['Keep playing',resume],['Switch mode',()=>reset(index)]],resume)
  }else{fx('tap');reset(index)}
}
function modesPanel(){
  if(phase==='impact')return
  const playing=hold()
  const back=playing?resume:()=>{}
  const options=modes.map((m,i)=>[m.name+' / '+(m.wrap?'No walls':m.initial+' per sec'),()=>reset(i)])
  options.push([playing?'Resume':'Back',back])
  panel('Choose mode',playing?'Selecting a mode starts a new run.':'Free wraps around the edges. The other modes have walls.',options,back)
}
function info(phone){
  if(phase==='impact')return
  const playing=hold()
  const back=playing?resume:()=>{}
  const copy=phone?'On a shared Wi-Fi network, run npm run dev:phone on your computer and open the Network URL on your phone.':'Before playing, choose Add screenshot to use 5–60 icons from your app drawer.<br><br>Swipe the board, tap the pad, or use the arrow keys or WASD. Space pauses the game.<br><br>Catch the glowing app to grow. Collect the next one before the step counter runs out for a combo.<br><br>In Free mode, cross an edge to appear on the other side. In every mode, avoid your tail.'
  panel(phone?'Play on phone':'How to play',copy,[[playing?'Resume':'Got it',back]],back)
}
$('play').onclick=()=>play()
$('pause').onclick=pause
$('restart').onclick=restart
$('phone').onclick=()=>info(true)
$('help').onclick=()=>info(false)
$('prev').onclick=()=>choose((run.level+3)%4)
$('next').onclick=()=>choose((run.level+1)%4)
$('choose').onclick=modesPanel
document.addEventListener('pointerdown',unlock,{capture:true,passive:true})
for(const b of pad){
  b.addEventListener('pointerdown',e=>{
    if(e.button===0){e.preventDefault();steer(moves[b.dataset.dir])}
  })
  b.onclick=e=>{if(e.detail===0)steer(moves[b.dataset.dir])}
}
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return
  if($('review').open)return
  if(dlg.open){
    if(e.code==='Space'&&!$('mix')&&phase==='paused'&&!e.repeat){e.preventDefault();closePanel(closeHandler)}
    return
  }
  const key=e.key.toLowerCase()
  const d=({arrowup:-12,w:-12,arrowdown:12,s:12,arrowleft:-1,a:-1,arrowright:1,d:1})[key]
  if(d){e.preventDefault();if(!e.repeat)steer(d)}
  else if(['Space','Escape','KeyP'].includes(e.code)&&['count','moving'].includes(phase)){
    e.preventDefault();if(!e.repeat)pause()
  }else if(phase==='ready'&&e.target===document.body&&['Space','Enter'].includes(e.code)){
    e.preventDefault();play()
  }
})
board.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return
  pointer={id:e.pointerId,x:e.clientX,y:e.clientY}
  board.setPointerCapture(e.pointerId)
})
function swipe(e){
  if(pointer?.id!==e.pointerId)return
  const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y
  if(Math.max(Math.abs(dx),Math.abs(dy))<13||Math.abs(dx)===Math.abs(dy))return
  steer(Math.abs(dx)>Math.abs(dy)?Math.sign(dx):Math.sign(dy)*12)
  pointer.x=e.clientX;pointer.y=e.clientY
}
board.addEventListener('pointermove',swipe)
board.addEventListener('pointerup',e=>{swipe(e);pointer=null})
board.addEventListener('pointercancel',()=>{pointer=null})
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();syncMusic()})
window.addEventListener('blur',pause)
reset(0)
requestAnimationFrame(frame)

// Find repeated icon edges in a small raster. Sample each side near its
// midpoint so the same test works for round and rounded-square icons.
function findIcons(source){
  const w=300,h=Math.round(source.height*w/source.width)
  const tiny=sheet(w,h),ctx=tiny.getContext('2d')
  ctx.drawImage(source,0,0,w,h)
  const a=ctx.getImageData(0,0,w,h).data
  const diff=(p,q)=>Math.min(150,(Math.abs(a[p]-a[q])+Math.abs(a[p+1]-a[q+1])+Math.abs(a[p+2]-a[q+2]))/3)
  const edges=[]
  for(let r=10;r<=31;r++){
    const hits=[]
    for(let y=r+4;y<h-r-4;y+=2)for(let x=r+4;x<w-r-4;x+=2){
      const mid=(y*w+x)*4
      let total=0,low=200
      for(const step of [4,-4,4*w,-4*w]){
        const p=mid+step*r,side=(Math.abs(step)===4?w:1)*4*Math.round(r*.23)
        let v=0
        for(const off of [-side,0,side])v+=diff(p+off-step*3,p+off+step*2)
        v/=3
        low=Math.min(low,v);total+=v
        if(low<18)break
      }
      if(low>=18&&total>185){
        // Wallpaper just outside opposite sides usually matches. Reject
        // internal glyphs and text that only supply one high-contrast edge.
        const gap=(r+3)*4
        const outside=diff(mid-gap,mid+gap)+diff(mid-gap*w,mid+gap*w)
        const score=total/4+low-.67*outside
        if(score>53)hits.push({x,y,score})
      }
    }
    const good=[]
    for(const p of hits.sort((a,b)=>b.score-a.score)){
      if(good.every(q=>Math.hypot(q.x-p.x,q.y-p.y)>r*2.1))good.push(p)
      if(good.length>=90)break
    }
    const aligned=good.filter(p=>good.some(q=>p!==q&&Math.abs(p.y-q.y)<5)&&good.some(q=>p!==q&&Math.abs(p.x-q.x)<5))
    edges.push({r,aligned,weight:r*aligned.reduce((t,p)=>t+p.score,0)})
  }
  const {r,aligned}=edges.sort((a,b)=>b.weight-a.weight)[0]
  const m=source.width/w
  return {size:aligned.length?2*r*m:source.width*.13,points:aligned.sort((a,b)=>a.y-b.y).map(p=>({x:p.x*m,y:p.y*m}))}
}
const review=$('review'),photo=$('photo'),view=$('imageView'),scale=$('size')
let source=null,chosen=[],drag=null,detected=null,job=0
function clean(){
  job++;source=null;chosen=[];detected=null;drag=null
  view.width=view.height=1
  $('thumbs').replaceChildren();review.classList.remove('editing')
}
function message(t){$('note').textContent=t}
function diameter(){return Math.round(source.width*Number(scale.value)/100)}
function limit(p){
  const r=diameter()/2
  return {x:Math.max(r,Math.min(source.width-r,p.x)),y:Math.max(r,Math.min(source.height-r,p.y))}
}
function sprite(point){
  const {x,y}=limit(point),d=diameter()
  const canvas=sheet(128),ctx=canvas.getContext('2d')
  ctx.beginPath();ctx.roundRect(0,0,128,128,27);ctx.clip()
  ctx.imageSmoothingQuality='high'
  ctx.drawImage(source,x-d/2,y-d/2,d,d,0,0,128,128)
  return canvas
}
function reviewDraw(hint=''){
  const ctx=view.getContext('2d'),d=diameter()
  ctx.drawImage(source,0,0)
  ctx.fillStyle='#05092360';ctx.fillRect(0,0,source.width,source.height)
  const line=Math.max(2,source.width/210)
  for(const point of chosen){
    const {x,y}=limit(point)
    ctx.drawImage(source,x-d/2,y-d/2,d,d,x-d/2,y-d/2,d,d)
    ctx.lineWidth=line;ctx.strokeStyle='#c2ff52';ctx.strokeRect(x-d/2,y-d/2,d,d)
  }
  message(hint||(!chosen.length?'Tap at least 5 icons to play.':chosen.length===60?'60 selected. Remove one to add another.':chosen.length+' selected · 5 to 60 icons'))
  $('apply').disabled=chosen.length<5
  $('apply').textContent=chosen.length?'Use '+chosen.length+' icons':'Use icons'
  if(!drag){
    $('thumbs').replaceChildren(...chosen.map(point=>{
      const img=new Image()
      img.src=sprite(point).toDataURL();img.alt=''
      return img
    }))
  }
}
function autoSelect(){
  scale.value=100*detected.size/source.width
  chosen=detected.points.slice(0,60).map(limit)
  reviewDraw(detected.points.length>60?'First 60 selected. Tap to swap icons.':'')
}
function pick(){
  photo.value=''
  photo.click()
}
$('upload').onclick=()=>{
  if(!custom){pick();return}
  message('Using '+custom.length+' icons. Choose another screenshot or switch back to samples.')
  review.showModal()
}
$('replace').onclick=pick
$('cancel').onclick=()=>review.close()
review.addEventListener('close',clean)
$('demo').onclick=()=>{custom=null;review.close();reset(run.level)}
$('clear').onclick=()=>{chosen=[];reviewDraw()}
$('detect').onclick=autoSelect
$('apply').onclick=()=>{
  if(chosen.length<5||!source)return
  custom=chosen.map(sprite)
  review.close()
  reset(run.level)
}
scale.oninput=()=>reviewDraw()
photo.onchange=async()=>{
  const file=photo.files[0]
  if(!file)return
  clean()
  const id=job
  if(!review.open)review.showModal()
  message('Finding your icons…')
  const url=URL.createObjectURL(file)
  try{
    const img=new Image()
    img.src=url;await img.decode()
    if(id!==job)return
    const factor=Math.min(1,1600/Math.max(img.naturalWidth,img.naturalHeight))
    const width=Math.round(img.naturalWidth*factor),height=Math.round(img.naturalHeight*factor)
    if(Math.min(width,height)<100||height>width*5)throw Error()
    source=sheet(width,height)
    source.getContext('2d').drawImage(img,0,0,width,height)
    img.removeAttribute('src')
    view.width=width;view.height=height
    detected=findIcons(source)
    review.classList.add('editing')
    autoSelect()
  }catch{
    if(id===job){clean();message('Could not read this image. Try a PNG or JPEG screenshot.')}
  }finally{URL.revokeObjectURL(url);if(id===job)photo.value=''}
}
function point(e){
  const b=view.getBoundingClientRect()
  return limit({x:(e.clientX-b.left)*source.width/b.width,y:(e.clientY-b.top)*source.height/b.height})
}
function near(a,b){
  const p=limit(a)
  return Math.abs(p.x-b.x)<diameter()*.58&&Math.abs(p.y-b.y)<diameter()*.58
}
view.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  const p=point(e)
  drag={id:e.pointerId,index:chosen.findIndex(q=>near(q,p)),p,moving:false}
  view.setPointerCapture(e.pointerId)
}
view.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId||drag.index<0)return
  const p=point(e)
  if(Math.hypot(p.x-drag.p.x,p.y-drag.p.y)>diameter()*.12)drag.moving=true
  if(drag.moving){chosen[drag.index]=p;reviewDraw()}
}
view.onpointerup=e=>{
  if(!drag||drag.id!==e.pointerId)return
  const {index,moving,p}=drag
  drag=null
  if(!moving){
    if(index>=0)chosen.splice(index,1)
    else if(chosen.length<60)chosen.push(p)
  }
  reviewDraw()
}
view.onpointercancel=()=>{drag=null}
