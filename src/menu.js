import {cue,mix,settings,soundScene,unlock} from './sound'

const $=s=>document.querySelector(s)
const splash=$('#splash'), options=$('#options')
const key='shipguild.voyage.v1'
let world,waiting,position,returning=false
try{
 position=JSON.parse(localStorage.getItem(key))
 returning=!!position||!!JSON.parse(localStorage.getItem('shipguild.discoveries.v1'))?.length||
   !!localStorage.getItem('shipguild.trials.v1')
}catch{}
function updateContinue(){
 $('#continue').hidden=!returning
}
updateContinue()
export const inTitle=()=>document.body.classList.contains('title-mode')
export function savePosition(){
 if(!world||inTitle())return
 const {x,y,rotation}=world.ship
 position={x,y,rotation}
 try{localStorage.setItem(key,JSON.stringify(position))}catch{}
}
export function ready(scene){
 world=scene
 world.scene.sleep()
 if(waiting)requestAnimationFrame(()=>depart(waiting==='continue'))
}
export function titleScreen(){
 savePosition()
 world.ui.notify('')
 world.controls.reset()
 world.scene.sleep()
 soundScene('title','H')
 cue('ui-back')
 document.body.classList.add('title-mode')
 returning=true
 updateContinue()
 splash.hidden=false
 splash.classList.remove('out')
 $('#continue').focus()
}
function depart(resume){
 unlock()
 if(!world){
   waiting=resume?'continue':'begin'
   $('#loading').textContent='Preparing the harbour…'
   return
 }
 if(!inTitle())return
 waiting=null
 $('#loading').textContent=''
 world.controls.reset()
 world.scene.wake()
 document.body.classList.remove('title-mode')
 world.returnHome()
 if(resume&&position&&[position.x,position.y,position.rotation].every(Number.isFinite)){
   Object.assign(world.ship,{x:position.x,y:position.y,rotation:position.rotation})
   world.stepWorld(1)
 }
 returning=true
 savePosition()
 soundScene('sea',world.region||'H')
 cue('ui-confirm')
 splash.classList.add('out')
 setTimeout(()=>{if(!inTitle())splash.hidden=true},570)
}
$('#begin').onclick=()=>depart(false)
$('#continue').onclick=()=>depart(true)
window.addEventListener('pagehide',savePosition)
document.addEventListener('visibilitychange',()=>{if(document.hidden)savePosition()})

export function openSettings(guide=false){
 cue('ui-click',.4)
 $('#optionTitle').textContent=guide?'How to Play':'Sound settings'
 $('#guide').hidden=!guide
 $('#mixer').hidden=guide
 if(!guide){
   for(const k of Object.keys(mix)){
     const input=$('#'+k)
     if(k==='mute')input.checked=mix.mute
     else{
       input.value=Math.round(mix[k]*100)
       $('#'+k+'Value').textContent=input.value+'%'
     }
   }
 }
 options.showModal()
}
for(const [k,label] of Object.entries({master:'Master volume',ambience:'Music & ambience',effects:'Sound effects',vessel:'Vessel'})){
 const row=document.createElement('label')
 row.innerHTML=label+'<span id="'+k+'Value"></span><input type="range" min="0" max="100" id="'+k+'">'
 $('#mixer').append(row)
 const input=$('#'+k)
 input.oninput=()=>{
   settings(k,Number(input.value)/100)
   $('#'+k+'Value').textContent=input.value+'%'
 }
 input.onchange=()=>cue('ui-confirm',.5)
}
$('#mute').onchange=e=>settings('mute',e.target.checked)
$('#help').onclick=()=>openSettings(true)
$('#settings').onclick=()=>openSettings()
$('#done').onclick=()=>options.close()
options.onclose=()=>cue('ui-back',.45)

// Allow native range controls to handle arrows before the sailing keyboard listener.
options.addEventListener('keydown',event=>{
 if(event.key.startsWith('Arrow'))event.stopPropagation()
})
