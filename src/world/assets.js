import { places } from './places'
import { paint, sea, ink } from './art'
import harbour from '../art/environments/harbour.png'
import bay from '../art/environments/bosun-bay.png'
import flagship from '../art/environments/keel-ship.png'
import deep from '../art/environments/sounder-deep.png'
import beach from '../art/environments/driftwood-beach.png'
import bosun from '../art/portraits/bosun.png'
import keel from '../art/portraits/keel.png'
import sounder from '../art/portraits/sounder.png'
import drift from '../art/portraits/drift.png'

export const portraits={B:bosun,K:keel,S:sounder,D:drift}
const scenery={H:harbour,B:bay,K:flagship,S:deep,D:beach}
import player from '../art/vessels/player.png'
export function preload(scene){
  scene.load.image('boat',player)
  for(const [id,url] of Object.entries(scenery))scene.load.image(id,url)
}
export function generate(scene){
  paint(scene,'ocean',1024,1024,sea)
  paint(scene,'exhaust',64,64,c=>ink(c).glow(0,0,32,32,'#c8ee10'))
  paint(scene,'dive',128,128,c=>ink(c).glow(0,0,64,64,'#5110a0'))
  for(const p of places){
    paint(scene,'light'+p.id,128,128,c=>ink(c).glow(0,0,64,64,p.color))
    p.tint=parseInt(p.color.slice(1),16)
  }
}
