import { random } from './art'
import { places } from './places'

export function effects(scene){
  const water=scene.add.graphics().setDepth(-4000)
  const air=scene.add.graphics().setDepth(4000)
  const dive=scene.add.image(0,0,'dive').setDepth(3500)
  const r=random(61)
  const foam=Array.from({length:280},()=>[r()*2000,r()*1600,r()])
  // Nozzles at (28,77) and (28,91) relative to the original 192 × 144 canvas.
  const engines=[77,91].map(y=>({
    offset:(y-72)/2,
    glow:scene.add.image(0,0,'exhaust').setBlendMode('ADD')
  }))
  const wakes=[]
  let t=0
  for(const p of places){
    p.lamps=[-1,1].map(side=>scene.add.image(p.x+side*242,p.y-61,'light'+p.id).setDepth(3100))
  }
  return {reset(){wakes.length=0},draw(dt,s,speed,p){
    water.clear();air.clear();t+=dt
    const {sin,cos}=Math
    const cam=scene.cameras.main
    const x0=cam.midPoint.x-1000,y0=cam.midPoint.y-800
    for(const [u,v,z] of scene.quiet?[]:foam){
      const x=x0+((u-x0+t*15*z)%2000+2000)%2000
      const y=y0+((v-y0+t*9)%1600+1600)%1600
      const alpha=.12+.11*sin(t*2+v)
      water.lineStyle(1.6,0xa8efff,alpha).lineBetween(x,y,x+4+z*31,y-2)
    }
    for(const q of places){
      q.lamps.forEach((lamp,i)=>{
        const pulse=scene.quiet?0:sin(t*3)
        lamp.setDisplaySize(100+pulse*25,80).setAlpha(.64+.26*pulse)
        air.fillStyle(0x051324).fillEllipse(lamp.x,lamp.y+4,20,11)
        air.fillStyle(q.tint).fillTriangle(lamp.x-7,lamp.y+3,lamp.x,lamp.y-14,lamp.x+7,lamp.y+3)
        air.fillStyle(0xffffff).fillCircle(lamp.x,lamp.y-10,3)
      })
    }
    const thrust=Math.min(1,speed/340)
    const dx=cos(s.rotation),dy=sin(s.rotation)
    if(scene.quiet)wakes.length=0
    engines.forEach(({offset,glow},index)=>{
      const x=s.x-34*dx-offset*dy, y=s.y-34*dy+offset*dx
      glow.setPosition(x,y).setDepth(s.depth+.1)
        .setDisplaySize(14+thrust*16,14+thrust*16).setAlpha(.38+.5*thrust)
      if(!scene.quiet&&speed>35)wakes.push({x,y,dx,dy,index,t})
    })
    while(wakes.length&&wakes[0].t<t-.85)wakes.shift()
    const last=[]
    for(const w of wakes){
      const age=(t-w.t)/.85
      const spread=(w.index?1:-1)*age*32
      const x=w.x-spread*w.dy,y=w.y+spread*w.dx
      const prev=last[w.index]
      if(prev&&w.t-prev.t<.09){
        water.lineStyle(3+age*5,0xbfffff,.66*(1-age)).lineBetween(prev.x,prev.y,x,y)
        water.fillStyle(0xeaffff,.36*(1-age)).fillCircle(x,y,2+age*3)
      }
      last[w.index]={x,y,t:w.t}
    }
    const fade=Math.max(0,Math.min(1,(790-p.distance)/400))
    dive.setPosition(s.x,s.y).setDisplaySize(3400,3100).setAlpha(p.id==='S'?.23*fade:0)
    if(!fade||scene.quiet)return
    const x=p.x,y=p.y-200
    for(let i=0;i<68;i++){
      const z=(i*.637+t*.27)%1
      const u=x+sin(i*2.4)*340+sin(t+i)*24
      const v=y+105-z*340
      const color=p.id==='D'?0xff7730:p.tint
      air.fillStyle(color,fade*(1-z)*.88).fillCircle(u,v,1+i%3)
      if(p.id==='D')air.lineStyle(2,color,.65*(1-z)).lineBetween(u,v,u-6,v+12)
      if(p.id==='S')air.lineStyle(1.5,0xe4c3ff,.6*(1-z)).strokeCircle(u,v,3+i%7)
    }
    if(p.id==='B'||p.id==='S'){
      for(let i=0;i<4;i++){
        const f=(i*.25+t*.24)%1
        water.lineStyle(3,p.tint,fade*(1-f)).strokeEllipse(x,y,580+f*620,225+f*350)
      }
    }
    if(p.id==='B')water.lineStyle(3,p.tint,.55).lineBetween(x,y,x+360*cos(t),y+170*sin(t))
    if(p.id==='K'||p.id==='D'||p.id==='S'){
      for(let i=0;i<16;i++){
        const f=(t*(p.id==='D'?.54:.22)+i*.061)%1
        const u=x-560+f*1120,v=y+155+75*sin(f*7+i*.11)+i*6
        water.lineStyle(2,p.tint,.46*sin(f*Math.PI)).lineBetween(u,v,u+58,v+26*cos(f*7+i*.11))
      }
    }
  }}
}
