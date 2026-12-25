const mimi=$('mimi'),reduce=matchMedia('(prefers-reduced-motion: reduce)')
let talkUntil=0,bubbleTimer,poseTimer,smileTimer
function blink(){
 if(mimi.querySelector('.blinkFrame').naturalWidth&&!reduce.matches&&!document.hidden&&!$('home').hidden&&Date.now()>talkUntil&&!mimi.classList.contains('wink')){
 mimi.classList.add('closed')
 setTimeout(()=>mimi.classList.remove('closed'),145)
 }
 setTimeout(blink,2100+Math.random()*2500)
}
setTimeout(blink,1600)
function floatMarks(el,marks,count){
 if(reduce.matches)return
 for(let j=0;j<count;j++){
 const b=document.createElement('b')
 b.setAttribute('aria-hidden','true');b.textContent=marks[j%marks.length]
 b.style.cssText='left:'+(j%2?75+rand(9):6+rand(9))+'%;top:'+(22+rand(19))+'%;animation-delay:'+j*.128+'s;--drift:'+(j%2?1:-1)*(20+rand(65))+'%;color:'+(['✦','★','⚡'].includes(b.textContent)?'#ffe630':marks.includes('☂')?'#347dfb':'#ff268b')
 el.append(b);setTimeout(()=>b.remove(),1100+j*128)
 }
}
function greet(style,line){
 if($('home').hidden)return
 clearTimeout(bubbleTimer);clearTimeout(poseTimer);clearTimeout(smileTimer)
 talkUntil=Date.now()+1200
 $('bubble').innerHTML=line
 animateIn($('bubble'),0,18,.65)
 mimi.className=['wink','closed',''][style]
 if(!reduce.matches){
 mimi.getAnimations().forEach(a=>a.cancel())
 const angle=[-4,4,-2][style]
 mimi.animate([{transform:'none'},{transform:'translateY(-4%) rotate('+angle+'deg)'},{transform:'translateY(1%) rotate('+(-angle/2)+'deg)'},{transform:'translateY(-2%)'},{transform:'none'}],{duration:780,easing:'ease-in-out'})
 floatMarks(mimi,[['♥','✦'],['★','✦'],['⚡','★']][style],5)
 smileTimer=setTimeout(()=>{mimi.classList.add('smile');smileTimer=setTimeout(()=>mimi.classList.remove('smile'),175)},225)
 }
 poseTimer=setTimeout(()=>{mimi.className='smile'},760)
 bubbleTimer=setTimeout(()=>{mimi.className='';$('bubble').innerHTML='全<strong>10</strong>問！<br>いくよっ！'},2100)
}
levels.forEach((el,i)=>el.addEventListener('click',()=>greet(i,['ゆっくり<br>いこう♡','いいね！<br>ノリノリ♪','本気で<br>いくよっ！'][i])))
let taps=0
mimi.onclick=()=>{let n=taps++%3;greet(n,['やっほー！<br>ミミだよ♡','えへへっ<br>ありがと♪','めざせ！<br>全問正解'][n])}
setInterval(()=>{
 if(!$('home').hidden&&!document.hidden&&!reduce.matches&&Date.now()>talkUntil+2000){
 mimi.className='wink'
 setTimeout(()=>{if(Date.now()>talkUntil)mimi.className='smile'},540)
 setTimeout(()=>{if(Date.now()>talkUntil)mimi.className=''},1490)
 }
},6650)
function emotive(el){
 el.querySelectorAll('b').forEach(b=>b.remove())
 const n=Number(el.dataset.pose)
 const marks=n===15?['Z','z']:n>=10&&n<=16?['☂','…']:n===17?['⚡']:n===3||n===8?['♥','♡']:['✦','★']
 floatMarks(el,marks,el===$('award')?6:4)
}
new MutationObserver(()=>{if(root.dataset.mood)emotive($('face'))}).observe(root,{attributes:true,attributeFilter:['data-mood']})
setInterval(()=>{if(!$('results').hidden&&!document.hidden&&correct>0)emotive($('award'))},2300)
