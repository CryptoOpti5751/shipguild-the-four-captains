// Audio is optional. All sources share one gesture-unlocked context and master bus.
const storage='shipguild.audio.v1'
export const mix={master:1,ambience:.25,effects:.5,vessel:.15,mute:false}
try{
 const stored=JSON.parse(localStorage.getItem(storage))
 for(const k in mix){
   const x=stored?.[k]
   if(k==='mute'?typeof x==='boolean':Number.isFinite(x)&&x>=0&&x<=1)mix[k]=x
 }
}catch{}

const regions={H:'harbour',B:'bosun-bay',K:'keel-ship',S:'sounders-deep',D:'driftwood-beach'}
const buffers=new Map(),loops=new Map(),voices=new Map(),pending=new Set()
let ctx,master,region='H',mode='title',speed=0,generation=0
const glide=(node,value,tau=.055)=>{
 const p=node.gain
 p.cancelScheduledValues(ctx.currentTime)
 p.setTargetAtTime(value,ctx.currentTime,tau)
}
function bus(to,volume){
 const node=ctx.createGain()
 node.gain.value=volume
 node.connect(to)
 return node
}

// Overlap the final decoded tail with the start once, then loop the joined PCM.
// No JavaScript timer is needed at the seam.
export function seamless(input,engine){
 const n=Math.floor(input.sampleRate*(input.duration>8?.8:.25))
 if(input.length<=n*2)return input
 const length=input.length-n
 const out=engine.createBuffer(input.numberOfChannels,length,input.sampleRate)
 for(let ch=0;ch<input.numberOfChannels;ch++){
   const src=input.getChannelData(ch),dst=out.getChannelData(ch)
   dst.set(src.subarray(0,length))
   for(let j=0;j<n;j++){
     const a=j/(n-1)*Math.PI/2
     dst[j]=src[length+j]*Math.cos(a)+src[j]*Math.sin(a)
   }
 }
 return out
}
function load(folder,name){
 if(!buffers.has(name)){
   const url=new URL(import.meta.env.BASE_URL+'audio/'+folder+'/'+name+'.mp3',document.baseURI)
   const promise=fetch(url).then(r=>{
     if(!r.ok)throw Error(name)
     return r.arrayBuffer()
   }).then(bytes=>ctx.decodeAudioData(bytes))
     .then(b=>folder==='sfx'?b:seamless(b,ctx))
     .catch(()=>null)
   buffers.set(name,promise)
 }
 return buffers.get(name)
}
function level(name){
 if(name==='engine-hum')return mode==='sea'?speed*mix.vessel*.48:0
 if(name==='water-wake')return mode==='sea'?speed*speed*mix.vessel:0
 if(name!==regions[region])return 0
 return mix.ambience*({sea:1,title:.76,trial:.52,pause:.32,result:.38}[mode]??1)
}
function adjust(name){
 if(!ctx)return
 const vessel=name==='engine-hum'||name==='water-wake'
 const entry=loops.get(name)
 if(entry){
   const value=level(name)
   glide(entry.gain,value,vessel?.09:.38)
   if(value&&entry.stop){clearTimeout(entry.stop);entry.stop=null}
   if(!value&&!entry.stop){
     entry.stop=setTimeout(()=>{
       entry.source.stop()
       entry.gain.disconnect()
       loops.delete(name)
     },vessel?600:2300)
   }
 }else if(level(name)>0&&!pending.has(name)&&!mix.mute){
   pending.add(name)
   load(vessel?'loops':'ambience',name).then(buffer=>{
     pending.delete(name)
     if(!buffer||!level(name)||mix.mute)return
     const source=ctx.createBufferSource(),gain=bus(master,0)
     source.buffer=buffer;source.loop=true
     source.connect(gain);source.start()
     loops.set(name,{source,gain})
     adjust(name)
   })
 }
}
function refresh(){
 if(!ctx)return
 glide(master,mix.mute||document.hidden?0:mix.master,.02)
 for(const name of Object.values(regions))adjust(name)
 adjust('engine-hum');adjust('water-wake')
}
export function unlock(){
 if(mix.mute)return
 try{
   if(!ctx){
     const Engine=window.AudioContext||window.webkitAudioContext
     if(!Engine)return
     ctx=new Engine()
     master=bus(ctx.destination,0)
     refresh()
   }
   if(ctx.state!=='running')ctx.resume().catch(()=>{})
 }catch{ctx=null}
}
export function settings(key,value){
 mix[key]=value
 try{localStorage.setItem(storage,JSON.stringify(mix))}catch{}
 unlock()
 if(key==='mute'&&value)clearEffects()
 if(key==='effects')for(const {gain,amount} of voices.values())if(gain)glide(gain,amount*value)
 refresh()
}
export function travel(next,velocity){
 if(next&&next!==region){region=next;refresh()}
 const v=Math.min(1,Math.round(velocity/10)/34)
 if(speed!==v){
   speed=v
   adjust('engine-hum');adjust('water-wake')
 }
}
function clearEffects(){
 generation++
 for(const {source,gain} of voices.values()){
   if(!source)continue
   glide(gain,0,.012)
   source.stop(ctx.currentTime+.07)
 }
 voices.clear()
}
export function soundScene(next,id){
 clearEffects()
 mode=next
 if(id)region=id
 if(next!=='sea')speed=0
 refresh()
}
export async function cue(name,amount=.74,delay=0){
 if(!ctx||mix.mute||document.hidden||!mix.effects||voices.has(name))return
 const epoch=generation
 const voice={amount}
 voices.set(name,voice)
 const buffer=await load('sfx',name)
 if(generation!==epoch)return
 if(!buffer||mix.mute||document.hidden){voices.delete(name);return}
 const gain=bus(master,mix.effects*amount)
 const source=ctx.createBufferSource()
 Object.assign(voice,{gain,source})
 source.buffer=buffer
 source.connect(gain)
 source.onended=()=>{
   gain.disconnect()
   if(voices.get(name)===voice)voices.delete(name)
 }
 source.start(ctx.currentTime+delay)
}
export function reward(fresh,score){
 soundScene('result')
 if(!fresh.length)return cue(score?'trial-complete':'trial-failed')
 cue('achievement')
 if(fresh.includes('G'))cue('guild-legend',.8,1.62)
}
window.addEventListener('pointerdown',unlock,true)
window.addEventListener('keydown',e=>{
 if(e.repeat)return
 if(e.code==='KeyM'&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
   settings('mute',!mix.mute)
   const mute=document.querySelector('#mute')
   if(mute)mute.checked=mix.mute
 }else unlock()
},true)
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)clearEffects()
 refresh()
})
window.addEventListener('pagehide',()=>{if(ctx)ctx.suspend().catch(()=>{})})

