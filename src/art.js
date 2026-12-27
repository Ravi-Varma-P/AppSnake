// Each sprite has its own small integer grid. The scene and the frame stay static.
const $ = id => document.getElementById(id)
function sheet(w,h=w) {
  const c=document.createElement('canvas')
  c.width=w; c.height=h
  return c
}
function brush(canvas) {
  const c=canvas.getContext('2d')
  c.imageSmoothingEnabled=false
  const rect=(x,y,w,h,color)=>{
    c.fillStyle=color
    c.fillRect(x,y,w,h)
  }
  const map=(x,y,rows,palette,scale=1)=>{
    rows.forEach((row,j)=>[...row].forEach((v,i)=>{
      if(palette[v]) rect(x+i*scale,y+j*scale,scale,scale,palette[v])
    }))
  }
  // Bevelled pixel corners
  const box=(x,y,w,h,r,color)=>{
    rect(x+r,y,w-r*2,h,color)
    rect(x,y+r,w,h-r*2,color)
    if(r>1)rect(x+1,y+1,w-2,h-2,color)
    if(r>2){
      c.clearRect(x+1,y+1,1,1);c.clearRect(x+w-2,y+1,1,1)
      c.clearRect(x+1,y+h-2,1,1);c.clearRect(x+w-2,y+h-2,1,1)
    }
  }
  return {c,rect,map,box}
}
const palette={w:'#fff6cc',k:'#2b1930',d:'#513145',g:'#97d94b',y:'#ffd341',o:'#f5882d',p:'#ef4972',r:'#c53349',b:'#69cdec',s:'#ca9760',m:'#bc76ea',v:'#8246c5'}
const designs={
 cup:['...wwwwwwww...','...yyyyyyyy...','oyyywyyyyyyooy','y..ywyyyyyo..y','y..ywyyyyyo..y','.y.yyyyyyyo.y.','..ooyyyyyooo..','....oyyyoo....','.....oooo.....','......yy......','.....oyyo.....','....wwyyyy....','...oyyyyyyo...','...oooooooo...'],
 apple:['........ggg..','......dggg...','......dd.....','..pppr.rppp..','.pwwpppppoop.','pwwpppppppppr','pwppppppppppr','ppppppppppprr','ppppppppppprr','.ppppppppprr.','.rppppppprrr.','..rrr...rrr..'],
 bolt:['......wwwyy.','.....wwyyy..','....wyyyy...','...yyyyy....','..yyyyy.....','.yyyyyyyyyyy','yyyyyyyyyyyo','oooooyyyyyo.','....yyyyyo..','...yyyyyo...','...yyyyo....','..yyyo......','..yo........','.o..........'],
 arrow:['.....kk.....','....kkkk....','...kkkkkk...','..kkkkkkkk..','.kkkkkkkkkk.','kkkkkkkkkkkk','....kkkk....','....kkkk....','....kkkk....','....kkkk....','....kkkk....'],
 prev:['......yy','.....yyy','....yyyy','...yyyy.','..yyyy..','.yyyy...','yyyy....','yyyy....','.yyyy...','..yyyy..','...yyyy.','....yyyy','.....yyy','......yy'],
 play:['kk........','kkkk......','kkkkkk....','kkkkkkkk..','kkkkkkkkkk','kkkkkkkkkk','kkkkkkkk..','kkkkkk....','kkkk......','kk........'],
 pause:['wwww..wwww','wwww..wwww','wwww..wwww','wwww..wwww','wwww..wwww','wwww..wwww','wwww..wwww','wwww..wwww','wwww..wwww','wwww..wwww','wwww..wwww'],
 restart:['....wwww....','w..wwwwww...','w.ww....ww..','www......ww.','wwwww.....ww','wwwww.....ww','..........ww','..........ww','ww.......ww.','.ww.....www.','..wwwwwwww..','...wwwwww...'],
 phone:['.wwwwwwww.','wwwwwwwwww','ww......ww','ww......ww','ww......ww','ww......ww','ww......ww','ww......ww','ww......ww','ww......ww','ww......ww','wwwwwwwwww','wwww..wwww','.wwwwwwww.'],
 sound:['......w....w..','.....ww.....w.','....www..w...w','...wwww...w..w','wwwwwww...w..w','wwwwwww...w..w','wwwwwww...w..w','wwwwwww...w..w','...wwww...w..w','....www..w...w','.....ww.....w.','......w....w..'],
 mute:['......w.......','.....ww.......','....www.......','...wwww.w...w.','wwwwwww.ww.ww.','wwwwwww..www..','wwwwwww..www..','wwwwwww.ww.ww.','...wwww.w...w.','....www.......','.....ww.......','......w.......'],
 help:['..wwwwww..','.wwwwwwww.','www....www','www....www','......www.','.....www..','...wwww...','...www....','..........','...www....','...www....'],
 timer:['....wwww....','.....ww.....','...wwwwww..w','..w......ww.','.w...w....w.','w....w.....w','w....w.....w','w....www...w','w..........w','.w........w.','..w......w..','...wwwwww...'],
 speed:['yy...yy.....','.yy...yy....','..yy...yy...','...yy...yy..','....yy...yy.','....yy...yy.','...yy...yy..','..yy...yy...','.yy...yy....','yy...yy.....']
}
designs.next=designs.prev.map(t=>[...t].reverse().join(''))
function art(holder,name){
  const rows=designs[name],w=rows[0].length,h=rows.length,n=Math.max(w,h)
  const img=sheet(n)
  brush(img).map((n-w)>>1,(n-h)>>1,rows,palette)
  holder.replaceChildren(img)
}
document.querySelectorAll('i[data-art]').forEach(i=>art(i,i.dataset.art))
const iconData=[
  ['#ff916d','#ff4b5a','#bf294c',['..ww..ww..','.wwwwwwww.','wwwwwwwwww','wwwwwwwwww','.wwwwwwww.','..wwwwww..','...wwww...','....ww....']],
  ['#d4a4ff','#9656ee','#5833b2',['.....wwwww','..wwwwwwww','..ww....ww','..ww....ww','..ww....ww','..ww....ww','..ww..wwww','wwww..wwww','wwww..www.','www.......']],
  ['#78edff','#1aadef','#2451b8',['...wwww...','..wwwwww..','.www..www.','www....www','www....www','.www..www.','..wwwwww..','...wwww...','....ww....']],
  ['#ffe46b','#ffa824','#d65e18',['....www..','...www...','..www....','.www.....','wwwwwwwww','wwwwwwww.','....www..','...www...','..www....','.www.....']],
  ['#8fe99b','#1bbc84','#107864',['.wwwwwwww.','wwwwwwwwww','wwwwwwwwww','w..w..w..w','wwwwwwwwww','wwwwwwwwww','.wwwwwwww.','..www.....','..ww......']],
  ['#ff95b1','#f34187','#b51b62',['...wwww...','wwwwwwwwww','wwww..wwww','www....www','ww......ww','ww......ww','www....www','wwww..wwww','wwwwwwwwww']],
  ['#9bafff','#5161f5','#3941af',['.ww.....','..www...','..wwwww.','..wwwwww','..wwwwww','..wwwww.','..www...','.ww.....']],
  ['#ffe284','#f36b31','#b3312a',['....ww....','....ww....','...wwww...','wwwwwwwwww','.wwwwwwww.','..wwwwww..','..wwwwww..','.www..www.','.ww....ww.']],
  ['#94f7ff','#10bacc','#126b94',['..ww...ww','..ww...ww','..ww...ww','..ww...ww','..ww...ww','..ww...ww','wwwwwwwww','wwwwwwwww','.wwwwwww.','...www...','....w....']],
  ['#b2e4ff','#3684ed','#2e46b2',['.......www','.....wwwww','..wwwwwwww','wwwwwwwww.','..wwwwwww.','....wwww..','....wwww..','.....ww...','.....ww...']],
  ['#fb9aff','#d45af6','#9033be',['....ww....','....ww....','..wwwwww..','..wwwwww..','wwwwwwwwww','wwwwwwwwww','..wwwwww..','..wwwwww..','....ww....','....ww....']],
  ['#ff9b74','#fd5939','#c52f28',['..ww..ww..','wwwwwwwwww','wwwwwwwwww','..........','wwwwwwwwww','ww......ww','ww.wwww.ww','ww......ww','wwwwwwwwww']]
]
const icons=iconData.map(([light,base,shade,rows])=>{
  const img=sheet(18),{box,rect,map}=brush(img)
  box(0,0,18,18,3,shade)
  box(0,0,18,16,3,base)
  rect(3,0,12,1,light);rect(1,2,1,3,light);rect(2,1,4,1,light)
  map((18-rows[0].length)>>1,(17-rows.length)>>1,rows,{w:'#fffcea'})
  return img
})
// An expressive side-facing head, drawn once for each expression.
function makeHead(blink=false,dead=false){
  const img=sheet(24,22),{box,rect,map}=brush(img)
  const shade='#329543',lime='#9ce137',light='#d2fa5e',cream='#ffec9a',ink='#22192e'
  box(0,5,24,16,3,shade)
  box(0,4,24,15,3,lime)
  rect(3,4,16,2,light);rect(1,6,2,3,light)
  box(6,14,17,6,2,cream)
  rect(5,14,3,2,lime);rect(7,14,2,2,ink);rect(9,16,12,2,ink);rect(21,15,3,2,ink)
  rect(3,12,4,2,'#ff9652')
  for(const x of [4,14]){
    box(x-1,0,10,12,2,lime)
    rect(x+1,0,6,1,light)
    if(blink){rect(x,7,8,2,ink);continue}
    box(x,2,8,10,2,'#ffffed')
    if(dead){map(x+1,4,['xx..xx','.xxxx.','..xx..','.xxxx.','xx..xx'],{x:ink});continue}
    box(x+3,4,5,7,1,ink)
    rect(x+3,4,2,2,'#fff')
  }
  rect(18,13,1,1,shade);rect(21,13,1,1,shade)
  return img
}
const heads=[makeHead(),makeHead(true),makeHead(false,true)]
$('favicon').href=heads[0].toDataURL()
function logo(){
  const {rect,c}=brush($('logo'))
  const letters={
    A:['00111100','01111110','11100111','11100111','11111111','11111111','11100111','11100111','11100111'],
    P:['11111110','11111111','11100111','11100111','11111111','11111110','11100000','11100000','11100000'],
    S:['01111111','11111111','11100000','11111110','01111111','00000111','00000111','11111111','11111110'],
    N:['11100111','11110111','11110111','11111111','11111111','11101111','11101111','11100111','11100111'],
    K:['11100111','11100111','11101110','11111100','11111000','11111100','11101110','11100111','11100111'],
    E:['11111111','11111111','11100000','11111110','11111110','11100000','11100000','11111111','11111111']
  }
  // Layered letter faces with a one-pixel bevel, dark keyline and a deep base.
  const ink='#23152b'
  function word(str,x,y,colors,sx,sy){
    const pix=[]
    ;[...str].forEach((letter,i)=>letters[letter].forEach((line,j)=>[...line].forEach((v,k)=>{
      if(+v)pix.push([x+Math.round((i*9+k)*sx),y+j*sy,Math.round((i*9+k+1)*sx)-Math.round((i*9+k)*sx),j,!Number(letters[letter][j-1]?.[k])])
    })))
    for(const [a,b,w] of pix)rect(a-2,b-2,w+4,sy+8,ink)
    for(const [a,b,w] of pix)rect(a,b+3,w,sy,colors[3])
    for(const [a,b,w,j,shine] of pix){
      rect(a,b,w,sy,colors[j<4?1:2])
      if(shine)rect(a,b,w,1,colors[0])
    }
  }
  word('APP',7,5,['#fff9bb','#ffe56d','#ffb537','#bf5924'],2.65,3)
  function star(x,y){rect(x-1,y-4,2,9,'#ffeda2');rect(x-4,y,8,1,'#ffeda2');rect(x-2,y-1,4,3,'#ffffda')}
  star(3,10);star(124,25);star(79,6)
  const head=heads[0]
  const mask=sheet(24,22),m=mask.getContext('2d')
  m.drawImage(head,0,0);m.globalCompositeOperation='source-in';m.fillStyle=ink;m.fillRect(0,0,24,22)
  c.save();c.translate(97,22);c.rotate(-.13)
  for(const [x,y] of [[-2,0],[0,-2],[2,0],[0,2]])c.drawImage(mask,x-19,y-17,39,36)
  c.drawImage(head,-19,-17,39,36)
  rect(11,10,10,3,'#f34a69');rect(20,9,5,2,'#f34a69');rect(20,12,5,2,'#f34a69')
  c.restore()
  word('SNAKE',5,36,['#f1ffa1','#c4f551','#84d438','#258753'],2.66,3)
}
logo()
// Hand-tiled timber and forest plants around the playable area.
function terrain(){
  let seed=149
  const rand=n=>{seed=(seed*16807)%2147483647;return Math.floor(seed/2147483647*n)}
  const {c,rect,map,box}=brush($('rim'))
  const ink='#201528',wood='#a35431'
  box(14,14,212,342,3,ink)
  box(16,16,208,336,2,wood)
  rect(17,16,206,2,'#ffc067')
  rect(16,18,2,332,'#e89147');rect(222,18,2,332,'#75332c')
  rect(18,349,204,3,'#6b2c28')
  rect(21,21,198,326,'#ffaf54')
  rect(22,22,196,324,'#582931')
  rect(23,23,194,322,ink)
  for(let i=0;i<245;i++){
    const col=['#df803e','#81402f','#bb6632','#cb7435'][rand(4)]
    rect((i%2?18:218)+rand(4),21+rand(313),1,rand(7)+1,col)
    rect(23+rand(182),(i%2?18:346)+rand(3),rand(8)+1,1,col)
  }
  for(const x of [16,217])for(const y of [80,161,242,319]){
    rect(x,y,7,2,'#542331');rect(x,y+2,7,1,'#ffb860')
    rect(x+3,y-4,2,2,'#512237')
  }
  for(const x of [15,214])for(const y of [15,342]){
    box(x-1,y-1,13,13,2,ink)
    box(x,y,11,11,2,'#bd6427')
    box(x,y,11,9,1,'#ffb641')
    rect(x+1,y,9,2,'#ffeb94')
    rect(x+4,y+4,3,3,'#873c27')
    rect(x+4,y+4,3,1,'#401f26')
  }
  const plants={a:'#11333b',b:'#127052',c:'#2d9b49',d:'#75c83a',e:'#c5eb54',f:'#fff491',o:'#ff9031',w:'#fff3ce',r:'#fd5329',s:'#9e2640',t:'#cf7046',k:ink}
  const leaf=['.....eeed','....dedda','..ddcddca','.ddcdccba','.dcccbba.','ccdcbaa..','bcbaaa...','aa.......']
  const sprig=(x,y,flip=false)=>{
    map(x,y,flip?leaf.map(s=>[...s].reverse().join('')):leaf,plants)
  }
  const petals=(x,y)=>map(x,y,['.oo.oo.','.ww.ww.','owfffwo','.offfo.','.ww.ww.','.oo.oo.'],plants)
  function vines(x,y,len){
    for(let j=0;j<len;j++){
      rect(x+Math.round(Math.sin(j/6)),y+j,2,1,j%3?'#186047':'#449535')
      if(j%7===0)sprig(x-(j%2?7:0),y+j-3,j%2)
    }
  }
  for(const [x,y,len] of [[13,16,46],[19,16,20],[221,15,22],[226,14,47],[218,19,12],[9,275,22],[223,224,19]])vines(x,y,len)
  for(const x of [4,12,20,28,36,47,56,64,86,144,167,175,185,197,206,214,224]){
    sprig(x,7+rand(5),x%3===0);sprig(x+2,11+rand(4),true)
  }
  for(const x of [6,21,39,193,216])petals(x,8+rand(6))
  for(const x of [2,8,17,25,32,41,50,65,154,167,182,188,198,206,217,227]){
    sprig(x,342+rand(8),true);sprig(x+1,349+rand(5))
  }
  const mushroom=['....kkkkkk....','...krrrrrrk...','..krwwrrrork..','.krwwwrrrrrrk.','.krrrrrrrwwrk.','krrrowwrrwwrrk','kssrrrrrrrrssk','kwwsssssssswwk','.kkkwwwwwwkkk.','....ktttwk....','....ktwwwk....','...ktwwwwwk...','...ktwwwwwk...','....kkkkkk....']
  map(2,318,mushroom,plants,2);map(25,336,mushroom,plants)
  map(207,328,mushroom,plants);map(218,332,mushroom,plants)
  for(const x of [1,7,11,18,202,213,219,226])sprig(x,339+rand(6),x%2===0)
  petals(44,346);petals(198,341);petals(228,343)
  c.clearRect(24,24,192,320)
  const floor=sheet(384,640),g=brush(floor)
  for(let j=0;j<20;j++)for(let i=0;i<12;i++){
    const col=(i+j)%2
    g.rect(i*32,j*32,32,32,col?'#214441':'#1b3d3c')
    if(rand(8)===0)g.map(i*32+rand(18)+3,j*32+rand(18)+4,['...a....','a..a..a.','.a.bb.a.','.b.bb.b.'],{a:'#47815984',b:'#27554b'})
    if(rand(3)===0)g.rect(i*32+rand(26)+1,j*32+rand(24)+3,2+rand(3),2,'#57806847')
  }
  const grad=g.c.createRadialGradient(192,300,85,192,314,380)
  grad.addColorStop(0,'#07172700');grad.addColorStop(1,'#040f204f')
  g.c.fillStyle=grad;g.c.fillRect(0,0,384,640)
  g.c.strokeStyle='#06142255';g.c.lineWidth=7;g.c.strokeRect(0,0,384,640)
  return floor
}
const floor=terrain()
for(let i=0;i<28;i++){
  const dot=document.createElement('i')
  dot.style.cssText='left:'+Math.random()*100+'%;top:'+Math.random()*100+'%;width:'+(2+i%3)+'px;aspect-ratio:1;animation-delay:-'+Math.random()*8+'s;animation-duration:'+(5+Math.random()*6)+'s'
  $('lights').append(dot)
}

export { $, sheet, designs, art, heads, icons, floor }
