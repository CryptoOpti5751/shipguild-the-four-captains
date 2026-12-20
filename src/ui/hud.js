import { agentNote, arenaLink } from './arena'
import { inTitle,openSettings,titleScreen } from '../menu'
import { cue,soundScene } from '../sound'
import { places, bounds } from '../world/places'
import { portraits } from '../world/assets'
import { enterChallenge, collection } from './challenges'

const el=s=>document.querySelector(s)
export function interfaceFor(scene,book){
  const panel=el('dialog'), hail=el('#hail'), chart=el('#chart').getContext('2d')
  let current,contact,timer
  function close(){
    panel.classList.remove('navigation')
    panel.close()
    soundScene('sea')
    scene.controls.reset()
  }
  function show(title,sub,text,actions,image,symbol=''){
    scene.controls.reset()
    soundScene('pause')
    cue('ui-click',.42)
    const badge=el('#badge')
    badge.textContent=symbol
    if(image){
      const img=new Image()
      img.alt=symbol?title:'ShipGuild'
      if(symbol)img.className='portrait'
      img.src=image
      badge.replaceChildren(img)
    }
    el('dialog h1').textContent=title
    el('dialog small').textContent=sub
    panel.querySelector('.agent-note')?.remove()
    el('dialog p').textContent=text
    el('#actions').replaceChildren(...actions.map(([name,fn])=>{
      const btn=document.createElement('button')
      btn.textContent=name
      btn.onclick=fn
      return btn
    }))
    if(!panel.open)panel.showModal()
    el('#actions button').focus()
  }
  const directions='North · B   Bosun Bay\nWest · K   Keel’s Ship\nEast · S   Sounder’s Deep\nSouth · D   Driftwood Beach'
  const controls='Steer with WASD, arrows or the stick. Tap open water to sail. Approach the south side of each landmark and press E or tap the prompt.'
  function observatory(){
    show('Agent Arena Observatory','ShipGuild Harbour',
      'The four captains are inspired by Bosun, Keel, Sounder and Drift, the autonomous agents competing in ShipGuild’s Agent Arena. Each trial turns its agent’s decision-making style into a nautical challenge.\n\n'+
      'ShipGuild: The Four Captains is a fictional, fan-made game. It has no live trading features or official affiliation with ShipGuild. No endorsement is implied.',
      [['Back to chart',harbourChart],['Set sail',close]])
    el('dialog p').append(arenaLink('Visit ShipGuild Agent Arena'),arenaLink('Free historical battle challenge',true))
  }
  function harbourChart(){
    show('Harbour chart','ShipGuild Harbour',directions+'\n\nSteer around structures, then approach from the south.',
      [['Set sail',close],['Agent Arena Observatory',observatory]])
  }
  function encounter(){
    const p=contact
    if(!p||panel.open)return
    if(!p.captain)return harbourChart()
    show(p.captain,p.title,'“'+p.line+'”\n\n'+p.hint,[
      [p.challenge,()=>enterChallenge(p,scene,close)],
      ['Cast off',close]
    ],portraits[p.id],p.id)
    panel.append(agentNote(p))
  }
  function home(){close();scene.returnHome()}
  function pause(){
    panel.classList.add('navigation')
    show('Navigation','Paused',controls+'\n\nE · Interact     H · Harbour     Esc · Resume.\n\n'+directions.split('\n').join('.\n'),[['Resume',close],['Return to harbour',home],['Settings',()=>openSettings()],['Title screen',()=>{close();titleScreen()}],[scene.quiet?'Restore effects':'Reduce effects',()=>{scene.quiet=!scene.quiet;document.body.classList.toggle('reduced',scene.quiet);pause()}]])
  }
  el('#collection').onclick=()=>collection(show,close)
  el('#home').onclick=home
  el('#pause').onclick=pause
  hail.onclick=encounter
  panel.oncancel=e=>{e.preventDefault();close()}
  window.addEventListener('keydown',e=>{
    if(e.repeat||inTitle()||el("#options").open||!scene.sys.isActive())return
    if(e.code==='KeyH')home()
    else if(!panel.open){
      if(e.code==='Escape'){e.preventDefault();pause()}
      if(e.code==='KeyE')encounter()
    }
  })
  function notify(message){
    el('output').textContent=message
    clearTimeout(timer)
    if(!message)return
    timer=setTimeout(()=>el('output').textContent='',2400)
  }
  function update(ship,near){
    const p=near.distance<545?near:null
    if(current!==p?.id){
      current=p?.id
      document.body.style.setProperty('--accent',p?.color||'#abeaff')
      el('#location').textContent=p?.name||'Open water'
      if(p&&book.discover(p.id)){notify('Discovered · '+p.name);cue('discovery')}
      el('#log').textContent=book.seen.size+' / 4 stations found'
    }
    contact=near.distance<185?near:null
    hail.hidden=!contact
    if(contact)hail.textContent='E · '+(contact.captain?'Hail '+contact.captain:'Harbour chart')
    chart.clearRect(0,0,300,300)
    chart.save()
    chart.translate(150,150)
    chart.fillStyle='#021423df'
    chart.strokeStyle='#97d7e4aa'
    chart.lineWidth=2
    chart.beginPath(); chart.roundRect(-148,-148,296,296,40);chart.fill();chart.stroke()
    chart.scale(.057,.057)
    chart.strokeStyle='#82bcce66'
    chart.lineWidth=17
    chart.strokeRect(-bounds.x,-bounds.y,2*bounds.x,2*bounds.y)
    chart.font='bold 520px system-ui'
    chart.textAlign='center'
    for(const q of places){
      chart.fillStyle=q.color
      chart.fillText(q.id,q.x,q.y-360)
      chart.beginPath()
      chart.ellipse(q.x,q.y-200,310,146,0,0,Math.PI*2)
      chart.fillStyle=book.seen.has(q.id)||q.id==='H'?q.color:'#405772'
      chart.fill()
    }
    chart.translate(ship.x,ship.y)
    chart.rotate(ship.rotation)
    chart.fillStyle='white';chart.strokeStyle='#040d21';chart.lineWidth=30
    chart.beginPath();chart.moveTo(209,0);chart.lineTo(-140,126);chart.lineTo(-65,0);chart.lineTo(-140,-126);chart.closePath();chart.fill();chart.stroke()
    chart.restore()
  }
  return {update,notify,paused:()=>panel.open}
}



