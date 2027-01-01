export const cell=(x:number,y:number)=>y*12+x
export const xy=(p:number):[number,number]=>[p%12,Math.floor(p/12)]
const starter = [cell(6,9), cell(5,9), cell(4,9)]
export const moves:Record<string,number>={up:-12,down:12,left:-1,right:1}
export const modes=[
  {name:'Free',wrap:true,initial:4,size:12},
  {name:'Warm-up',wrap:false,initial:3,size:5},
  {name:'Classic',wrap:false,initial:4,size:12},
  {name:'Rush',wrap:false,initial:6,size:12}
]
export interface Run {
  level:number
  mode:typeof modes[number]
  body:number[]
  trail:number[]
  queue:number[]
  dir:number
  score:number
  combo:number
  budget:number
  left:number
  best:number
  reason:string
  eaten:number
  random:()=>number
  deck:number[]
  target:number
  icon:number
}
export function newRun(level:number,random=Math.random, count=modes[level]!.size){
  const s:Run={level,mode:modes[level]!,deck:[],icon:0,target:-1,body:starter.slice(),trail:[],queue:[],dir:0,score:0,combo:0,budget:0,left:0,best:0,reason:'',eaten:0,random}
  // Shuffle once per run. The same sequence loops, each time at fresh positions.
  s.deck=Array.from({length:count},(_,i)=>i)
  for(let i=s.deck.length-1;i>0;i--){
    const j=Math.floor(random()*(i+1))
    ;[s.deck[i],s.deck[j]]=[s.deck[j]!,s.deck[i]!]
  }
  spawn(s)
  return s
}
function openingSpot(p:number){
  const [x,y]=xy(p)
  return x>=2 && x<=10 && y>=4 && y<=7 && Math.abs(x-7)+Math.abs(y-9)>3
}
function spawn(s:Run){
  const used=new Set(s.body)
  const empty=[]
  for(let p=0;p<240;p++)if(!used.has(p) && (s.eaten || openingSpot(p)))empty.push(p)
  s.target=empty[Math.floor(s.random()*empty.length)]!
  s.icon=s.deck[s.eaten%s.deck.length]!
}
export function adjacent(s:Run,p:number,d:number){
  let [x,y]=xy(p)
  if(Math.abs(d)===1)x+=d
  else y+=d/12
  if(s.mode.wrap)return cell((x+12)%12,(y+20)%20)
  return x<0||x>=12||y<0||y>=20?-1:cell(x,y)
}
function nearest(s:Run){
  const q:[number,number][]=[[s.body[0]!,0]],seen=new Set(s.body)
  for(const [p,n] of q){
    for(const d of Object.values(moves)){
      const v=adjacent(s,p,d)
      if(v<0||seen.has(v))continue
      if(s.target===v)return n+1
      seen.add(v);q.push([v,n+1])
    }
  }
  const [x,y]=xy(s.body[0]!),[a,b]=xy(s.target)
  const dx=Math.abs(x-a),dy=Math.abs(y-b)
  return s.mode.wrap?Math.min(dx,12-dx)+Math.min(dy,20-dy):dx+dy
}
export function turn(s:Run,d:number){
  const prev=s.queue.at(-1)??s.dir
  if(!d||s.queue.length>=2||prev===d||prev===-d)return false
  s.queue.push(d)
  return true
}
export function speed(s:Run){return Math.min(8,s.mode.initial+Math.floor(s.eaten/5))}
export function step(s:Run){
  if(s.reason)return
  s.dir=s.queue.shift()??s.dir
  if(!s.dir)return
  const p=adjacent(s,s.body[0]!,s.dir)
  if(p===-1){s.reason='You hit the wall.';return}
  if(s.body.slice(0,-1).includes(p)){s.reason='You hit your tail.';return}
  s.body.unshift(p)
  if(p!==s.target){
    s.body.pop()
    if(s.left>0&&--s.left===0)s.combo=0
    return
  }
  s.eaten++
  s.trail.push(s.icon)
  // Keep one playable cell free even after 239 pickups.
  if(s.body.length===240){s.body.pop();s.trail.shift()}
  s.combo++;s.best=Math.max(s.best,s.combo)
  s.score+=10+(s.combo>1?5:0)+(s.combo%5===0?25:0)+(s.combo%10===0?50:0)
  spawn(s)
  s.left=s.budget=nearest(s)+3
}

// Signal imminent impact on the board border without drawing extra pieces.
export function danger(s:Run){
  const d=s.queue[0]??s.dir
  if(!d||s.reason)return false
  const next=adjacent(s,s.body[0]!,d)
  return next===-1||s.body.slice(0,-1).includes(next)
}
