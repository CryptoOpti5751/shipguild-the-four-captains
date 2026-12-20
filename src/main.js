import Phaser from 'phaser'
import { World } from './scenes/World'
import './menu'
import { Bosun } from './trials/Bosun'
import { Keel } from './trials/Keel'
import { Sounder } from './trials/Sounder'
import { Drift } from './trials/Drift'

new Phaser.Game({
  type: Phaser.CANVAS,
  parent: 'stage',
  audio:{noAudio:true},
  backgroundColor: '#031325',
  scale: {mode:Phaser.Scale.RESIZE},
  scene:[World,Bosun,Keel,Sounder,Drift]
})
