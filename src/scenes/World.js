import { ready,inTitle,savePosition } from '../menu'
import { cue,travel } from '../sound'
import Phaser from 'phaser'
import { places, bounds, progress } from '../world/places'
import { preload,generate } from '../world/assets'
import { installControls,sail,follow } from '../world/pilot'
import { interfaceFor } from '../ui/hud'
import { effects } from '../world/effects'

export class World extends Phaser.Scene {
  constructor(){super({key:'World'})}
  preload(){preload(this)}
  create(){
    generate(this)
    // Small repeated textures avoid a giant full-world render target.
    for(let i=-4;i<4;i++)for(let j=-4;j<4;j++)
      this.add.image(i*1024,j*1024,'ocean').setDepth(-5000).setOrigin(0).setDisplaySize(1025,1025)
    const border=this.add.graphics().setDepth(-4500)
    border.lineStyle(5,0x7cddeb,.6).strokeRect(-bounds.x-24,-bounds.y-24,bounds.x*2+48,bounds.y*2+48)
    for(const p of places){
      this.add.image(p.x,p.y-150,'light'+p.id).setDepth(-4200).setAlpha(.12).setDisplaySize(1360,980)
      this.add.image(p.x,p.y-200,p.id).setOrigin(.5).setScale(.5).setDepth(p.y-200)
    }
    this.ship=this.add.image(0,0,'boat').setName('The Guildrunner').setOrigin(.5).setScale(.5)
    this.controls=installControls(this)
    this.ui=interfaceFor(this,progress())
    this.fx=effects(this)
    this.returnHome()
    this.savedAt=0
    // Observe the actual stage even while a menu or trial has put this scene to sleep.
    const stage = document.getElementById('stage')
    const observer = new ResizeObserver(() => {
      const {clientWidth:w,clientHeight:h} = stage
      if(w && h && (w !== this.scale.width || h !== this.scale.height)) this.scale.resize(w,h)
    })
    observer.observe(stage)
    this.events.once('shutdown',()=>observer.disconnect())
    ready(this)
  }
  returnHome(){
    this.controls.reset()
    Object.assign(this.ship,{x:0,y:0,vx:0,vy:0,rotation:0})
    this.fx.reset()
    this.cameras.main.centerOn(0,-175)
    this.stepWorld(1)
    this.ui.notify('')
  }
  update(time,ms){
    if(inTitle()||this.ui.paused())return
    this.stepWorld(Math.min(ms/1000,.065))
    if(time-this.savedAt>1800){
      this.savedAt=time
      savePosition()
    }
  }
  stepWorld(dt){
    const s=this.ship
    const {x,y}=s
    sail(s,this.controls.read(s),dt)
    const speed=dt>0?Math.hypot(s.x-x,s.y-y)/dt:0
    s.setDepth(s.y)
    let near
    for(const p of places){
      const distance=Math.hypot(s.x-p.x,s.y-p.y)
      if(!near||distance<near.distance)near={...p,distance}
    }
    follow(this.cameras.main,s,near,dt)
    if(near.distance<545)this.region=near.id
    if(!inTitle()){
      travel(this.region,speed)
      const blocked=speed<35&&Math.hypot(s.vx,s.vy)>150
      if(blocked&&!this.blocked)cue('collision',.44)
      this.blocked=blocked
    }
    this.ui.update(s,near)
    this.fx.draw(dt,s,speed,near)
  }
}

