function animateIn(el,x=0,y=0,s=.55,d=0,time=430){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 el.animate([{transform:'translate('+x+'px,'+y+'px) scale('+s+')',opacity:0},{transform:'translate(0,0) scale(1)',opacity:1}],{duration:time,delay:d,fill:'backwards',easing:'cubic-bezier(.22,1.48,.36,1)'})
}
function enter(id){
 root.dataset.stage=id
 root.dataset.mood=''
 root.dataset.heat=id==='home'?0:Math.min(3,Math.floor(points/400))
 let selector={home:'header>* ,#sound,#bubble,#logo,.label,#levels button,#start',game:'.row>*,#timer,#screen,#choices button',results:'#results .box,#results .box>*'}[id]
 document.querySelectorAll(selector).forEach((el,i)=>animateIn(el,i%3===0?-90:i%3===1?90:0,i%2?32:-28,.65,i*46))
 if(id==='home')animateIn($('girl'),230,60,.86,0,620)
}
let bags={}
function draw(kind,items){
 if(!bags[kind]?.length)bags[kind]=shuffle([...items])
 return bags[kind].pop()
}
function sticker(el,n){
 el.dataset.pose=n
 el.style.backgroundPosition=(n%5)*25+'% '+Math.floor(n/5)*100/3+'%'
}
function reaction(ok,timeout){
 const heat=Math.min(3,Math.floor(points/400))
 root.dataset.heat=heat;root.dataset.mood=ok?'happy':'sad'
 const n=ok?draw('win',[0,1,2,3,4,5,6,7,8,9]):timeout?draw('late',[10,15,16]):draw('miss',[11,12,13,14])
 sticker($('face'),n)
 $('sfx').textContent=['グッ！','ピース！','キラッ！','きゅん♡','わはっ！','ピコン！','ビシッ！','わーい！','ちゅっ♡','パチパチ','ハッ！','ぐすん…','ぐるぐる','むぅ…','ガーン','すやぁ…','あちゃ〜'][n]
 cue(ok?'yay':'miss',ok?.95:.68)
 animateIn($('score'),0,ok?-12:12,1.45)
 animateIn($('hint'),-50,0);animateIn($('sub'),0,22)
}
