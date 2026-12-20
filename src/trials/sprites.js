// Vite emits URLs only. Phaser loads each captain's PNGs on first entry.
const files=import.meta.glob('../art/sprites/*/*.png',{eager:true,query:'?url',import:'default'})
const roundMask=new Set(['rival-tracker','precision-streak','flow-streak','sonar-sweep'])
export function loadKit(scene){
  const folder={B:'bosun',K:'keel',S:'sounder',D:'drift'}[scene.id]
  scene.kit={}
  for(const [file,url] of Object.entries(files)){
    if(!file.startsWith('../art/sprites/'+folder+'/'))continue
    const name=file.split('/').pop().slice(0,-4)
    const key=folder+'/'+name
    scene.kit[name]=key
    if(!scene.textures.exists(key))scene.load.image(key,url)
  }
}

export function icon(name,x,y,size,opacity=1){
  const key=this.kit[name]
  if(!this.textures.exists(key))return
  const c=this.c
  c.save()
  c.globalAlpha*=opacity
  if(roundMask.has(name)){
    c.beginPath()
    c.arc(x,y,size*.46,0,Math.PI*2)
    c.clip()
  }
  c.drawImage(this.textures.get(key).getSourceImage(),x-size/2,y-size/2,size,size)
  c.restore()
}
