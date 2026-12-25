const rand=n=>Math.floor(Math.random()*n),pick=a=>a[rand(a.length)]
function shuffle(a){for(let i=a.length-1;i;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function make(level){
 const seen=new Set(),max=[9,30,99][level],factor=[5,9,12][level]
 return shuffle([0,1,2,3,0,1,2,3,rand(4),rand(4)]).map((op,i)=>{
 for(;;){
 let a=2+rand(max-1),items=[],answer=a
 const length=1+level+(level===1&&i<3?-1:0)
 for(let k=0;k<length;k++){
 let o=k?rand(4):op,b=1+rand(max)
 if(o===0)answer+=b
 if(o===1){if(answer<3)break;b=1+rand(Math.min(max,answer-1));answer-=b}
 if(o===2){b=2+rand(factor-1);if(k===0)a=answer=2+rand(level===2?24:factor-1);answer*=b}
 if(o===3){if(!k){b=2+rand(factor-1);answer=2+rand(level===2?19:factor-1);a=answer*b}
 else{let ds=Array.from({length:factor-1},(_,n)=>n+2).filter(x=>answer%x===0&&x<answer);if(!ds.length)break;b=pick(ds);answer/=b}}
 items.push('＋−×÷'[o]+b)
 }
 const seq=[String(a),...items],key=seq.join(' ')
 if(items.length!==length||answer>499||seen.has(key))continue
 seen.add(key)
 const set=new Set([answer])
 while(set.size<4){let n=answer+pick([-1,1])*pick([1,2,3,4,5,answer>15?10:6]);if(n>0)set.add(n)}
 return {seq,answer,options:shuffle([...set])}
 }
 })
}
const $=id=>document.getElementById(id),levels=[...$('levels').children],keys=[...$('choices').children]
let level=0,points,combo,high,correct,qs,index,phase,delay,frame,end,limit
const best=()=>{try{return Number(localStorage.getItem('pop-best-'+level))||0}catch{return 0}}
function select(i){level=i;levels.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));$('best').textContent=best().toLocaleString()}
levels.forEach((b,i)=>b.onclick=()=>select(i));select(0)
$('help').onclick=()=>document.querySelector('dialog').showModal()
$('start').onclick=play
function show(id){enter(id);for(const s of document.querySelectorAll('section'))s.hidden=s.id!==id;document.querySelector('header').hidden=id!=='home'}
function home(){clearTimeout(delay);cancelAnimationFrame(frame);phase='home';music(false);select(level);show('home')}
function play(){music(true);bags={};qs=make(level);points=combo=correct=high=index=0;limit=[8000,6000,4000][level];show('game');next()}
function pop(t,word=false){const f=$('flash');f.textContent=t;f.className=word?'word':'';if(!matchMedia('(prefers-reduced-motion: reduce)').matches)f.animate([{scale:'.55',opacity:.2},{scale:'1.08',opacity:1,offset:.62},{scale:'1',opacity:1}],{duration:190})}
function score(){$('score').textContent=points.toLocaleString()+' pt'}
function next(){
 if(index===10)return finish()
 phase='watch';root.dataset.mood='';sticker($('face'),index===0?18:index===9?17:draw('watch',[5,6,17,18]));animateIn($('num'),-35);animateIn($('screen'),0,22,.94,0,300);score();$('num').textContent='Q '+(index+1)+' / 10'
 $('screen').className='box';$('screen').querySelector('img')?.remove()
 $('bar').style.cssText='';keys.forEach(b=>{b.disabled=true;b.textContent='?';b.className=''})
 $('hint').textContent=combo?combo+' COMBO！':'順番に計算しよう'
 $('sub').textContent='';pop(index===9?'ラスト！':'第'+(index+1)+'問',true)
 let pos=0
 function step(){
 let q=qs[index]
 if(pos<q.seq.length){
 $('sub').textContent=q.seq.map((_,i)=>i===pos?'●':'○').join(' ')
 cue('pop',.34);pop(q.seq[pos++]);delay=setTimeout(step,[990,800,640][level]);return
 }
 phase='answer';$('hint').textContent='答えをえらぼう！';pop('＝？')
 keys.forEach((b,i)=>{b.textContent=q.options[i];b.disabled=false;animateIn(b,i%2?38:-38,18,.78,0,230)})
 end=performance.now()+limit;tick()
 }
 delay=setTimeout(step,index?620:950)
}
function tick(){let left=end-performance.now();$('bar').style.transform='scaleX('+Math.max(0,left/limit)+')';$('sub').textContent='あと '+(Math.max(0,left)/1000).toFixed(1)+' 秒';if(left<=2000)$('bar').style.background='#ff2689';if(left<=0)answer(-1);else frame=requestAnimationFrame(tick)}
function answer(i){
 if(phase!=='answer')return
 phase='feedback';cancelAnimationFrame(frame)
 let q=qs[index],left=end-performance.now();if(left<=0)i=-1
 let ok=q.options[i]===q.answer
 keys.forEach((b,j)=>{b.disabled=true;b.className=q.options[j]===q.answer?'hit':j===i?'miss':''})
 $('screen').classList.add(ok?'win':'loss')
 if(ok){
 correct++;combo++;high=Math.max(combo,high)
 let gain=100+Math.ceil(left/limit*100)+(combo-1)*20;points+=gain;score()

 $('hint').textContent='正解！ '+combo+' COMBO';pop(pick(['天才！','キタ〜！','最高！','すごっ！']),true);$('sub').textContent='＋'+gain+' pt';burst()
 }else{
 let penalty=Math.min(50,points);points-=penalty;score();combo=0;$('hint').textContent=i<0?'時間切れ！':'おしいっ！';pop(penalty?'−'+penalty+' pt':'0 pt',true)
 $('sub').textContent=q.seq.join(' → ')+' ＝ '+q.answer
 }
 reaction(ok,i<0);index++;delay=setTimeout(next,ok?1250:2050)
}
keys.forEach((b,i)=>b.onclick=()=>answer(i))
document.addEventListener('keydown',e=>{if(!e.repeat&&/^[1-4]$/.test(e.key))answer(+e.key-1)})
function finish(){
 phase='result';sticker($('award'),correct===10?19:correct>=7?7:correct?0:17);cue(correct?'yay':'miss');show('results');let record=points>best()
 if(record)try{localStorage.setItem('pop-best-'+level,points)}catch{}
 $('rank').textContent=correct===10?'全問正解！神ワザ！':correct>=7?'すごすぎっ！':correct?'ナイスチャレンジ！':'次こそいける！'
 $('total').textContent=points.toLocaleString();$('summary').textContent=correct+' / 10 問正解　最大 '+high+' コンボ'
 if(record)$('summary').insertAdjacentHTML('beforeend','<br>★ ベスト更新！ ★')
 if(correct)burst()
}
function burst(){for(let i=0;i<18+Math.min(54,Math.floor(points/26));i++){let b=document.createElement('b');b.setAttribute('aria-hidden','true');b.className='particle';b.textContent=pick(points>700?['★','♥','✦','♡']:['★','●','✦','＋']);b.style.cssText='font-size:'+ (20+rand(28))+'px;color:'+pick(['#ffef37','#00e7ee','#fa2985','#fff','#9128ff'])+';--x:'+(rand(120)-60)+'vw;--y:'+(rand(115)-55)+'vh';document.body.append(b);setTimeout(()=>b.remove(),1050)}}
;[[1,22,'＋'],[12,11,'✦'],[1,53,'★'],[16,88,'×'],[46,8,'÷'],[56,37,'✦'],[89,12,'★'],[95,43,'＋'],[52,83,'★'],[4,79,'÷'],[70,4,'×'],[32,90,'✦'],[92,78,'★'],[25,4,'＋'],[56,62,'×'],[2,36,'✦']].forEach(([x,y,c],i)=>$('decor').insertAdjacentHTML('beforeend','<b class="'+(c==='★'?'star':'')+'" style="left:'+x+'%;top:'+y+'%;font-size:'+[6,4,5,7][i%4]+'vw;--a:'+(i%2?18:-19)+'deg;animation-delay:-'+i*.38+'s">'+c+'</b>'))

enter('home');levels.forEach(el=>el.addEventListener('click',()=>animateIn(el,0,-8,1.22)));$('help').addEventListener('click',()=>document.querySelectorAll('dialog,dialog>*').forEach((el,i)=>animateIn(el,0,26,.85,i*40)))
