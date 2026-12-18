import '@fontsource/space-grotesk/latin-700.css'
import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-700.css'
import './game.css'
import { danger, modes, moves, newRun, speed, step, turn, xy, type Run } from './engine'

type Action = (()=>void) | null

const $=(id:string)=>document.getElementById(id)!
const colors=['#6079ff','#fa5485','#20b9a9','#9061fb','#fda238','#2eafeb','#fd6257','#387beb','#c857c4','#09b97c','#765bfc','#e57725']
const marks=[
'<path d="M6 9q0-2 3-2h14q3 0 3 3v9q0 3-3 3H14l-5 4v-4q-3 0-3-3Z"/><path d="M10 13h12M10 17h8" stroke="COL" stroke-width="2"/>',
'<path d="M16 26C11 22 2 16 7 10q5-5 9 0 5-5 9 0c5 6-4 12-9 16"/>',
'<rect x="5" y="10" width="22" height="15" rx="4"/><rect x="11" y="7" width="10" height="6" rx="2"/><circle cx="16" cy="17" r="5" fill="COL"/>',
'<path d="M7 14v4m4-8v12m5-16v20m5-15v10m4-7v4" stroke="white" stroke-width="3" stroke-linecap="round"/>',
'<path d="M19 4 6 18h8l-1 10 13-15h-9Z"/>',
'<path d="M4 14 28 5 21 27 14 19 23 10 11 17Z"/>',
'<path d="M11 6 26 16 11 26Z"/>',
'<circle cx="16" cy="16" r="11"/><path stroke="COL" stroke-width="2.5" fill="none" d="M16 9v7l5 4"/>',
'<circle cx="16" cy="11" r="5"/><path d="M6 25a10 8 0 0 1 20 0Z"/>',
'<path d="M5 24 12 13 16 18 21 10 28 24Z"/><circle cx="10" cy="9" r="3"/>',
'<path d="M7 7h8v8H7zM17 7h8v8h-8zM7 17h8v8H7zM17 17h8v8h-8z"/>',
'<rect x="8" y="5" width="16" height="22" rx="3"/><path d="M11 11h10M11 16h10M11 21h7" stroke="COL" stroke-width="2"/>']
const icons=marks.map((m,i)=>'<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="9" fill="'+colors[i]!+'"/><g fill="white">'+m.replaceAll('COL',colors[i]!)+'</g></svg>')
const face=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
    <rect y="6" width="100" height="94" rx="30" fill="#00aa79"/>
    <rect width="100" height="92" rx="30" fill="#00f5a0"/>
    <path d="M18 12Q21 9 30 9" fill="none" stroke="#aaffdc" stroke-width="5" stroke-linecap="round"/>
    <g fill="white"><circle cx="29" cy="36" r="16"/><circle cx="71" cy="36" r="16"/></g>
    <g fill="#080b14"><circle cx="32" cy="38" r="11"/><circle cx="74" cy="38" r="11"/>
        <path d="M32 58H68Q68 78 50 78T32 58"/></g>
    <g fill="white"><circle cx="35" cy="34" r="3.5"/><circle cx="77" cy="34" r="3.5"/></g>
    <rect x="43" y="67" width="14" height="18" rx="6" fill="#ff7199"/>
    <path d="M14 57h9m54 0h9" stroke="#00c383" stroke-width="5" stroke-linecap="round"/>
</svg>
`
const lost=face.replace(/<circle[^>]*\/>/g,'').replace(/<path d="M32 58[^>]+\/>/,'<path d="M20 29l15 15m0-15L20 44M65 29l15 15m0-15L65 44M38 68q12-13 24 0" fill="none" stroke="#080b14" stroke-width="6"/>').replace(/<rect x="43"[^>]+\/>/,'')
const templates=[...document.querySelectorAll<HTMLButtonElement>('[data-level]')],buttons=[...document.querySelectorAll<HTMLButtonElement>('[data-dir]')]
const labels=modes.map(mode=>mode.name)
const infoPanel=$('info') as HTMLDialogElement
let run:Run,phase='ready',deadline=0,elapsed=0,last=0,pointer:{id:number,x:number,y:number}|null=null,closeAction:Action=null
const touch=matchMedia('(pointer: coarse)').matches||navigator.maxTouchPoints>0
const timeString=()=>[Math.floor(elapsed/60000),Math.floor(elapsed/1000)%60].map(n=>String(n).padStart(2,'0')).join(':')
function piece(pos:number,content:string,name:string){
  const [x,y]=xy(pos)
  return '<div class="'+name+'" style="left:'+x/12*100+'%;top:'+y*5+'%">'+content+'</div>'
}
function draw(){
  let html=''
  html+=piece(run.target,icons[run.icon]!,'food')
  for(let n=1;n<run.body.length;n++)html+=piece(run.body[n]!,icons[run.trail[n-1]!]!,'body')
  html+=piece(run.body[0]!,run.reason?lost:face,'head')
  const queued=run.queue[0]
  $('grid').classList.toggle('wrapping',run.mode.wrap)
  $('grid').classList.toggle('warning',danger(run))
  $('pieces').innerHTML=html
  $('score').textContent=String(run.score)
  $('eaten').textContent=String(run.eaten)
  $('combo').textContent=run.combo?'×'+run.combo:'—'
  $('meter').style.width=run.left?(run.left/run.budget*80)+'%':'0'
  $('budget').textContent=run.left?run.left+(run.left===1?' step':' steps'):''
  $('pace').textContent=speed(run)+' cells/s'
  $('time').textContent=timeString()
  ;($('pause') as HTMLButtonElement).disabled=!['moving','count'].includes(phase)
  $('notice').hidden=phase!=='count'
  $('hint').textContent=phase==='ready'?(touch?'Swipe or tap a direction to start.':'Click a direction or use WASD to start.'):phase==='count'?'Get ready…':phase==='hit'?run.reason:phase==='pause'?'Paused':phase==='end'?'Round over':run.mode.wrap?'Cross an edge to wrap around.':'Avoid the walls and your tail.'
  for(const b of buttons)b.classList.toggle('lit',(queued||run.dir)===moves[b.dataset.dir!]!)
}
function reset(level:number){
  run=newRun(level)
  phase='ready';elapsed=0;pointer=null
  templates.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===level)))
  draw()
}
function steer(d:number){
  if(infoPanel.open)return
  if(phase==='ready'){
    phase='moving';run.dir=d;last=performance.now();deadline=last+1000/speed(run)
  }else if(phase==='moving'||(phase==='count'&&!run.queue.length))turn(run,d)
  draw()
}
function openDialog(title:string,copy:string,primary:string,action:Action,secondary='',other:Action=null){
  $('modalTitle').textContent=title;$('message').innerHTML=copy
  $('primary').textContent=primary;$('secondary').hidden=!secondary;$('secondary').textContent=secondary
  closeAction=other||action
  function close(fn:Action){infoPanel.close();closeAction=null;fn?.()}
  $('primary').onclick=()=>close(action)
  $('secondary').onclick=()=>close(other)
  infoPanel.showModal()
}
infoPanel.addEventListener('cancel',e=>{e.preventDefault();const fn=closeAction;infoPanel.close();closeAction=null;fn?.()})
function resume(){
  phase='count';deadline=performance.now()+3000;run.queue=[];$('notice').textContent='3';draw()
}
function pause(){
  if(!['moving','count'].includes(phase))return
  phase='pause';run.queue=[];draw()
  openDialog('Paused',labels[run.level]+' · '+run.eaten+' eaten','Resume',resume,'Restart board',()=>reset(run.level))
  closeAction=resume
}
function finish(){
  phase='end';draw()
  const level=run.level
  openDialog('Game over',run.reason+'<br><strong>'+run.score+' points</strong> · '+timeString()+'<br>'+run.eaten+' eaten · Best combo ×'+run.best,'Try again',()=>reset(level),'Choose a mode',()=>{reset(level);templates[level]!.focus()})
}
function frame(now:number){
  if(phase==='count'){
    if(now>=deadline){phase='moving';last=now;deadline=now+1000/speed(run);draw()}
    else $('notice').textContent=String(Math.ceil((deadline-now)/1000))
  }else if(phase==='moving'){
    elapsed+=Math.max(0,now-last);last=now
    $('time').textContent=timeString()
    if(now>=deadline){
      step(run)
      deadline=now+1000/speed(run)
      if(run.reason){phase='hit';deadline=now+450}
      draw()
    }
  }else if(phase==='hit'&&now>=deadline)finish()
  requestAnimationFrame(frame)
}
function explain(phone:boolean){
  if(phase==='hit')return
  const playing=phase==='moving'||phase==='count'
  if(playing){phase='pause';run.queue=[];draw()}
  openDialog(phone?'Play on your phone':'How to play',phone?'Open this page on your phone using its network URL. For a local game, run npm run dev:phone on your computer and connect both devices to the same Wi-Fi.':'Swipe, tap the pad or use the arrow keys or WASD.<br><br>Eat one glowing icon at a time. Each one joins your tail. The set repeats in new locations until you crash.<br><br><strong>Free</strong> wraps across all four edges. In the other modes, walls end the run. Your tail is dangerous in every mode.',playing?'Resume':'Got it',playing?resume:null)
}
$('pause').onclick=pause
$('reset').onclick=()=>reset(run.level)
$('phone').onclick=()=>explain(true)
$('help').onclick=()=>explain(false)
templates.forEach((b,i)=>{
  b.querySelector('i')!.innerHTML=icons[[9,4,3,1][i]!]!
  b.onclick=()=>{if(i!==run.level)reset(i)}
})
buttons.forEach((b,i)=>{
  b.innerHTML='<svg style="transform:rotate('+[0,-90,90,180][i]+'deg)" viewBox="0 0 24 24"><path d="M5 15L12 8L19 15"/></svg>'
  b.onclick=()=>steer(moves[b.dataset.dir!]!)
})
document.addEventListener('keydown',e=>{
  if(infoPanel.open||e.ctrlKey||e.metaKey||e.altKey)return
  const d=new Map([['w',-12],['a',-1],['s',12],['d',1],['arrowup',-12],['arrowdown',12],['arrowleft',-1],['arrowright',1]]).get(e.key.toLowerCase())
  if(d){e.preventDefault();if(!e.repeat)steer(d)}
  else if((e.code==='Space'||e.key==='Escape')&&['moving','count'].includes(phase)){e.preventDefault();if(!e.repeat)pause()}
})
const grid=$('grid')
grid.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return
  pointer={id:e.pointerId,x:e.clientX,y:e.clientY};grid.setPointerCapture(e.pointerId)
})
grid.addEventListener('pointerup',e=>{
  if(pointer?.id!==e.pointerId)return
  const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;pointer=null
  if(Math.max(Math.abs(dx),Math.abs(dy))<12||Math.abs(dx)===Math.abs(dy))return
  steer(Math.abs(dx)>Math.abs(dy)?Math.sign(dx):Math.sign(dy)*12)
})
grid.addEventListener('pointercancel',()=>{pointer=null})
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
window.addEventListener('blur',pause)
reset(0);requestAnimationFrame(frame)
