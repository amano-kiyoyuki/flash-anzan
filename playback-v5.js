const root=document.querySelector('main'),sound=document.querySelector('#sound')
const player=document.createElement('audio')
player.loop=true
player.preload='auto'
player.setAttribute('playsinline','')
player.hidden=true
document.body.appendChild(player)
let enabled=true,track='title',ctx,fxGain,backup,revision=0,confirmed=false
const decoded={},pending={}
function audible(){
 return enabled&&!document.hidden&&(backup?ctx.state==='running':confirmed&&!player.paused&&!player.error)
}
function sync(){
 const active=audible()
 sound.setAttribute('aria-pressed',String(active))
 sound.setAttribute('aria-label',active?'音を消す':'音を出す')
 sound.lastElementChild.textContent=active?'ON':enabled?'再生':'OFF'
 document.querySelector('#waves').setAttribute('d',active?'M16 8Q20 12 16 16 M19 4Q27 12 19 20':enabled?'M16 7L23 12L16 17Z':'M16 9L22 15 M16 15L22 9')
}
function unlock(){
 const AC=window.AudioContext||window.webkitAudioContext
 if(!AC||!enabled)return
 try{
 if(!ctx){
 ctx=new AC()
 fxGain=ctx.createGain()
 fxGain.connect(ctx.destination)
 ctx.onstatechange=sync
 for(const n of ['pop','yay','miss'])decode(n)
 }
 if(ctx.state!=='running')ctx.resume().catch(sync)
 }catch(e){console.warn('AudioContext unavailable',e)}
}
function decode(name){
 if(!pending[name]){
 const bytes=Uint8Array.from(atob(tracks[name].split(',')[1]),x=>x.charCodeAt(0))
 pending[name]=ctx.decodeAudioData(bytes.buffer).then(data=>decoded[name]=data).catch(()=>{delete pending[name]})
 }
 return pending[name]
}
function cue(name,vol=1){
 if(!enabled||!ctx)return
 if(!decoded[name])return
 const src=ctx.createBufferSource(),g=ctx.createGain()
 src.buffer=decoded[name];g.gain.value=vol
 src.connect(g).connect(fxGain);src.start()
}
function silence(){
 revision++;confirmed=false
 player.pause()
 if(backup){backup.stop();backup=null}
 sync()
}
async function fallback(ticket){
 if(!ctx||ticket!==revision||document.hidden||!enabled||backup)return
 const buffer=await decode(track)
 if(!buffer||ticket!==revision||document.hidden||!enabled||backup||confirmed)return
 player.pause()
 backup=ctx.createBufferSource()
 backup.buffer=buffer;backup.loop=true
 const gain=ctx.createGain();gain.gain.value=.52
 backup.connect(gain).connect(ctx.destination);backup.start()
 sync()
}
function music(game){
 const name=game?'bgm':'title'
 if(name!==track||!player.src){
 silence()
 track=name
 player.src=tracks[track]
 player.volume=game?.56:.48
 }
 if(!enabled||document.hidden||audible())return
 if(backup){unlock();return}
 const ticket=++revision
 player.play().catch(()=>{if(ticket===revision){sync();fallback(ticket)}})
 setTimeout(()=>{if(ticket===revision&&!audible())fallback(ticket)},2400)
}
player.addEventListener('playing',()=>{
 if(!enabled||document.hidden||backup){player.pause();return}
 confirmed=true;sync()
})
for(const event of ['pause','waiting','error','emptied'])player.addEventListener(event,()=>{
 if(player.paused||player.error||player.readyState<3)confirmed=false
 sync()
})
document.addEventListener('click',e=>{
 const btn=e.target.closest('button')
 if(btn===sound){
 if(audible()){
 enabled=false;silence()
 if(fxGain)fxGain.gain.value=0
 return
 }
 enabled=true
 if(fxGain)fxGain.gain.value=1
 }
 if(!enabled)return
 unlock()
 if(btn?.id!=='start')music(track==='bgm')
 if(btn&&btn.parentElement?.id!=='choices'&&ctx){
 if(decoded.pop)cue('pop',.6)
 else decode('pop').then(()=>cue('pop',.6))
 }
},true)
function restore(){
 if(enabled&&!document.hidden){
 if(ctx)unlock()
 music(track==='bgm')
 }
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){silence();ctx?.suspend().catch(()=>{})}
 else restore()
})
window.addEventListener('pagehide',silence)
window.addEventListener('pageshow',restore)
sync()
music(false)
