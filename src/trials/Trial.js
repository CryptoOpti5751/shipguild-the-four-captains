import { arenaLink } from '../ui/arena'
import { cue,reward as playReward,soundScene } from '../sound'
import { openSettings } from '../menu'
import { loadKit,icon } from './sprites'
import Phaser from 'phaser'
import { trials,progress,finish,local,medal,title } from './progress'
import { portraits } from '../world/assets'
import { places } from '../world/places'
import './trial.css'

const $=selector=>document.querySelector(selector)
export const pick=n=>Math.floor(Math.random()*n)
export const TAU=2*Math.PI
export const lanes=[112,300,488]

export class Trial extends Phaser.Scene{
 constructor(id){super({key:id});this.id=id}
 preload(){loadKit(this)}
 icon(...args){icon.call(this,...args)}
 create(data){
  this.cfg=trials[this.id]
  this.place=places.find(p=>p.id===this.id)
  this.color=this.place.color
  this.phase='brief'
  soundScene('trial',this.id)
  cue('ui-click',.4)
  this.run={score:0,hits:0,errors:0,longest:0,chain:0}
  this.elapsed=0
  this.until=0
  this.quiet=this.scene.get('World').quiet
  this.root=$('#trial')
  this.root.hidden=false
  document.body.classList.add('playing')
  this.root.innerHTML=`
    <div class="trial-head"><img class="face" alt=""><div><small></small><strong></strong></div><button id="exit">Exit</button></div>
    <div class="meters"><span>Score <b id="points">0</b></span><time>1:12</time><span>Best <b id="record"></b></span></div>
    <div id="field"></div><div id="cue"></div><div id="pads"></div>
    <div id="curtain"><article><img class="face" alt=""><small></small><h2></h2><q></q><p></p>
      <div id="reward"></div><div id="choices"><button id="go"></button><button id="leave">Return to sea</button></div></article></div>`
  for(const img of this.root.querySelectorAll('img')){
    img.src=portraits[this.id];img.alt=this.place.captain
  }
  $('.trial-head small').textContent=this.place.captain+'  /  '+this.place.name
  $('.trial-head strong').textContent=this.cfg.title
  $('#record').textContent=progress().entries[this.id].best
  $('#exit').onclick=()=>this.pauseRun()
  $('#leave').onclick=()=>this.leave()
  this.cfg.actions.forEach((label,i)=>{
    const btn=document.createElement('button')
    btn.innerHTML='<kbd>'+this.cfg.keys[i]+'</kbd>'+label
    btn.onclick=()=>this.act(i)
    $('#pads').append(btn)
  })
  this.back=this.add.tileSprite(0,0,1,1,'ocean').setAlpha(.48)
  this.art=this.add.image(0,0,this.id).setAlpha(.42)
  this.light=this.add.image(0,0,'light'+this.id).setAlpha(.22)
  this.tex=this.textures.createCanvas('trial-plane',900,720)
  this.c=this.tex.context
  this.plane=this.add.image(0,0,'trial-plane')
  this.resize=()=>{
    const {width:w,height:h}=this.scale
    this.back.setPosition(w/2,h/2).setSize(w,h)
    this.art.setPosition(w*.18,h*.61).setScale(Math.min(w/1200,h/850))
    this.light.setPosition(w*.7,h*.5).setDisplaySize(w,h)
    const rect=$('#field').getBoundingClientRect()
    this.factor=Math.min(rect.width/600,rect.height/480)
    this.plane.setPosition(rect.x+rect.width/2,rect.y+rect.height/2).setScale(this.factor/1.5)
  }
  this.resize()
  this.scale.on('resize',this.resize)
  const key=e=>{
    if(e.repeat||$('#options').open)return
    if(e.key==='Escape'){e.preventDefault();this.pauseRun();return}
    if(this.phase!=='active')return
    const index=this.id==='D'?['ArrowLeft','Space','ArrowRight'].indexOf(e.code):Number(e.key)-1
    if(Number.isInteger(index)&&index>=0&&index<this.cfg.actions.length){
      e.preventDefault()
      this.act(index)
    }
  }
  window.addEventListener('keydown',key)
  this.input.on('pointerdown',p=>{
    if(this.phase!=='active')return
    const x=(p.x-this.plane.x)/this.factor+300,y=(p.y-this.plane.y)/this.factor+240
    if(x>=0&&x<=600&&y>=0&&y<=480)this.tap?.(x,y)
  })
  this.events.once('shutdown',()=>{
    window.removeEventListener('keydown',key)
    this.scale.off('resize',this.resize)
    this.root.replaceChildren()
    this.root.hidden=true
    this.c=null
    this.tex=null
    document.body.classList.remove('playing')
    this.textures.remove('trial-plane')
  })
  this.tip=''
  this.setup()
  this.paint()
  this.modal(this.cfg.title,this.place.line,this.cfg.brief,'Start trial',()=>this.start(),
    '72 seconds  ·  Mastery '+this.cfg.target+' pts')
  if(data?.replay)this.start()
 }
 modal(title,line,body,label,fn,reward){
  $('#curtain').hidden=false
  $('.trial-head').inert=true
  $('#pads').inert=true
  $('article small').textContent=this.place.captain+'  /  '+this.place.title
  $('article h2').textContent=title
  $('article q').textContent=line
  $('article p').textContent=body
  $('#reward').textContent=reward
  $('#go').textContent=label
  $('#go').onclick=fn
  $('#go').focus({preventScroll:true})
 }
 start(){
  const resume=this.phase==='pause'
  this.phase='active'
  soundScene('trial',this.id)
  cue(!resume&&this.id==='S'?'sonar-ping':'ui-confirm',.48)
  $('#trial-settings')?.remove()
  $('#curtain').hidden=true
  $('.trial-head').inert=false
  $('#pads').inert=false
  this.resize()
 }
 pauseRun(){
  if(this.phase==='pause')return this.start()
  if(this.phase!=='active')return this.leave()
  this.phase='pause'
  soundScene('pause')
  this.modal('Paused',this.place.line,this.cfg.brief,'Resume',()=>this.start(),'Leaving ends this run without saving it.')
  const audio=document.createElement('button')
  audio.textContent='Settings'
  audio.id='trial-settings'
  audio.onclick=()=>openSettings()
  $('#choices').append(audio)
 }
 leave(){
  this.phase='leaving'
  soundScene('sea',this.id)
  cue('ui-back',.38)
  const world=this.scene.get('World')
  world.controls.reset()
  this.scene.stop()
  this.scene.wake('World')
 }
 act(i){if(this.phase==='active')this.choose(i)}
 note(text,bad=false){
  this.until=this.elapsed+1.15
  $('#cue').textContent=text
  $('#cue').classList.toggle('bad',bad)
 }
 points(delta){
  this.run.score=Math.max(0,this.run.score+delta)
  $('#points').textContent=this.run.score
 }
 hit(){
  const r=this.run
  r.hits++
  r.longest=Math.max(r.longest,++r.chain)
 }
 miss(){
  this.run.errors++
  this.run.chain=0
 }
 result(){
  this.phase='result'
  $('#cue').textContent=''
  const state=finish(this.id,this.run),stats=state.entries[this.id]
  playReward(state.fresh,this.run.score)
  const r=this.run,master=r.score>=this.cfg.target
  const line=master?this.cfg.win:r.score?this.cfg.good:this.cfg.bad
  $('#record').textContent=stats.best
  this.modal(r.score+' points',line,
    'Best '+stats.best+'  ·  '+state.rank+'\n'+r.hits+' successes   /   '+r.errors+' misses   /   '+r.longest+' best chain'+
    (this.id==='B'?'\nRival '+this.rival+'  ·  '+(r.score>this.rival?'Race won':r.score===this.rival?'Tie':'Rival ahead'):'')+
    (local?'':'\nStorage unavailable. Session only.'),
    'Replay',()=>{this.phase='leaving';this.scene.restart({replay:true})},
    master?'✦  '+this.cfg.emblem+'  ·  Mastery':(r.score?'Complete':'Score above zero to complete')+'  ·  Mastery '+this.cfg.target)
  const reward=$('#reward')
  const badges=document.createElement('div')
  badges.className='trophies'
  for(const id of [this.id,'G']){
    if(id==='G'&&state.mastery<4)continue
    badges.append(medal(id,state.unlocks.includes(id),state.fresh.includes(id)&&!this.quiet))
  }
  reward.prepend(badges)
  if(state.fresh.length){
    const notice=document.createElement('div')
    notice.setAttribute('role','status')
    notice.className='unlock'
    notice.textContent='Unlocked · '+state.fresh.map(title).join(' + ')
    reward.append(notice)
    if(state.fresh.includes('G'))reward.append(arenaLink('Watch the Real Captains'))
  }
 }
 update(time,ms){
  if(this.phase!=='active')return
  const dt=Math.min(ms/1000,.15)
  this.elapsed=Math.min(72,this.elapsed+dt)
  const previous=this.index
  const oldAge=this.age
  const oldWaveTime=this.elapsed-dt-18*this.cycle
  this.tick(dt)
  if(this.id==='S'&&this.index!==previous&&this.index<this.count)cue('sonar-ping',.42)
  if(this.id==='K'&&!this.locked){
    if(oldAge<this.opens*.46&&this.age>=this.opens*.46)cue('gate-forming',.56)
    if(oldAge<this.opens&&this.age>=this.opens)cue('gate-confirmed')
  }
  if(this.id==='D'&&oldWaveTime<11.5&&this.elapsed-18*this.cycle>=11.5)cue('reversal-warning')
  const left=Math.ceil(72-this.elapsed)
  $('time').textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0')
  if(this.elapsed>=this.until){
    $('#cue').textContent=this.tip
    $('#cue').classList.remove('bad')
  }
  if(!this.quiet)this.back.tilePositionY-=dt*25
  this.paint()
  if(this.elapsed>=72)this.result()
 }
 // Draw in 600 × 480 coordinates. The stage and pointer mapping share one scale.
 paint(){
  const c=this.c
  c.save();c.scale(1.5,1.5)
  c.clearRect(0,0,600,480)
  c.beginPath();c.roundRect(2,2,596,476,30);c.clip()
  c.fillStyle='#02101ee6';c.fillRect(0,0,600,480)
  c.strokeStyle=this.color+'80';c.lineWidth=3;c.stroke()
  for(let i=0;i<600;i+=30){
    this.line(i,0,i,480,this.color+'10')
    this.line(0,i,600,i,this.color+'10')
  }
  this.draw()
  c.restore()
  this.tex.refresh()
 }
 label(text,x,y,size=22,color='#effaff'){
  const c=this.c
  c.fillStyle=color;c.textAlign='center';c.textBaseline='middle'
  c.font='bold '+size+'px system-ui';c.fillText(text,x,y)
 }
 line(x,y,u,v,color=this.color,width=1){
  const c=this.c;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=width;c.strokeStyle=color;c.stroke()
 }
 ring(x,y,r,color=this.color,width=2,fill){
  const c=this.c;c.beginPath();c.arc(x,y,r,0,TAU)
  if(fill){c.fillStyle=fill;c.fill()}
  c.lineWidth=width;c.strokeStyle=color;c.stroke()
 }
 radar(x,y,r){
  const t=this.quiet?0:this.elapsed
  for(let i=1;i<=4;i++)this.ring(x,y,r*i/4,this.color+'44')
  for(let j=0;j<24;j++){
    const a=t-j*.022
    this.line(x,y,x+r*Math.cos(a),y+r*Math.sin(a),this.color+(j?'12':'95'),3)
  }
 }
 ship(x,y){
  const c=this.c;c.save();c.translate(x,y);c.rotate(-Math.PI/2)
  c.drawImage(this.textures.get('boat').getSourceImage(),-70,-52.5,140,105);c.restore()
 }
}
