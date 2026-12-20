import { places,bounds } from './places'

export function installControls(scene){
  const keys=scene.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT')
  const stick=document.querySelector('#stick')
  let axis={x:0,y:0}, target, pointer
  function reset(){
    axis={x:0,y:0}
    target=null
    pointer=null
    stick.firstChild.style.transform=''
    scene.input.keyboard.resetKeys()
  }
  function steer(e){
    if(e.pointerId!==pointer)return
    const r=stick.getBoundingClientRect()
    const x=e.clientX-r.x-r.width/2, y=e.clientY-r.y-r.height/2
    const scale=Math.max(30, Math.hypot(x,y))
    axis={x:x/scale,y:y/scale}
    stick.firstChild.style.transform='translate('+axis.x*30+'px,'+axis.y*30+'px)'
  }
  stick.onpointerdown=e=>{
    target=null
    pointer=e.pointerId
    stick.setPointerCapture(pointer)
    steer(e)
  }
  stick.onpointermove=steer
  stick.onlostpointercapture=reset
  window.addEventListener('blur',reset)
  scene.input.on('pointerdown',p=>{
    if(!document.querySelector('dialog').open) target=scene.cameras.main.getWorldPoint(p.x,p.y)
  })
  return {reset, read(ship){
    let x=Number(keys.D.isDown||keys.RIGHT.isDown)-Number(keys.A.isDown||keys.LEFT.isDown)
    let y=Number(keys.S.isDown||keys.DOWN.isDown)-Number(keys.W.isDown||keys.UP.isDown)
    if(x||y)target=null
    else if(target){
      x=target.x-ship.x
      y=target.y-ship.y
      const d=Math.hypot(x,y)
      if(d<6){ target=null; return {x:0,y:0} }
      x/=Math.max(d,100)
      y/=Math.max(d,100)
    }else return axis
    const d=Math.max(1,Math.hypot(x,y))
    return {x:x/d,y:y/d}
  }}
}

// Padded waterline envelopes, in world units relative to the full PNG centre.
// Half width, northern reach, southern reach and corner radius.
export const coasts={
  H:[314,174,104,90],
  B:[315,176,128,88],
  K:[318,169,109,82],
  S:[315,170,135,90],
  D:[315,174,148,83]
}
export function resolveCoast(ship,p){
  const [half,north,south,r]=coasts[p.id]
  const x=ship.x-p.x, y=ship.y-p.y+200
  if(Math.abs(x)>=half||y<=-north||y>=south)return
  const cx=Math.max(-half+r,Math.min(half-r,x))
  const cy=Math.max(-north+r,Math.min(south-r,y))
  const d=Math.hypot(x-cx,y-cy)
  if(d>=r)return
  if(!d){ship.y=p.y-200+south;return}
  ship.x=p.x+cx+(x-cx)*r/d
  ship.y=p.y-200+cy+(y-cy)*r/d
}

export function sail(ship,axis,dt){
  const f=1-Math.exp(-10*dt)
  ship.vx+=(axis.x*340-ship.vx)*f
  ship.vy+=(axis.y*340-ship.vy)*f
  const speed=Math.hypot(ship.vx,ship.vy)
  if(speed>10){
    const turn=Math.atan2(ship.vy,ship.vx)-ship.rotation
    ship.rotation+=Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,dt*12)
  }
  ship.x+=ship.vx*dt
  ship.y+=ship.vy*dt
  for(const p of places){
    resolveCoast(ship,p)
  }
  for(const k of ['x','y']) ship[k]=Math.max(-bounds[k],Math.min(bounds[k],ship[k]))
  return speed
}

export function follow(cam,ship,near,dt){
  const zoom=Math.min(1.35,cam.width/800,cam.height/765)
  cam.setZoom(zoom)
  const blend=1-Math.exp(-6*dt)
  const focus=near?Math.min(1,Math.max(0,(530-near.distance)/410)):0
  const x=ship.x+(near?near.x-ship.x:0)*focus*.55
  const y=ship.y+(near?near.y-ship.y-214:0)*focus
  cam.centerOn(cam.midPoint.x+(x-cam.midPoint.x)*blend,cam.midPoint.y+(y-cam.midPoint.y)*blend)
}
