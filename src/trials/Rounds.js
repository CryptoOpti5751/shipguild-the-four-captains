import { cue } from '../sound'
import { Trial } from './Trial'

// One commitment per window. The last window closes at exactly 72 seconds.
export class Rounds extends Trial{
 setup(){
  this.index=0
  this.roundStart=0
  this.rival=0
  this.count=this.id==='S'?15:18
  this.next()
 }
 next(){
  this.age=0
  this.duration=72/this.count+.1*((this.count-1)/2-this.index)
  this.locked=false
  this.prepare()
 }
 tick(){
  this.age=this.elapsed-this.roundStart
  if(this.age>=this.duration-1e-7||this.elapsed>=72){
    if(!this.locked)this.resolve(-1,false)
    if(this.id==='B')this.rival+=this.rivalGain
    this.roundStart+=this.duration
    if(++this.index<this.count){
      this.next()
      this.age=this.elapsed-this.roundStart
    }
  }
 }
 resolve(i,correct,base=100,extra=''){
  if(this.locked)return
  this.locked=true
  this.chosen=i
  this.correct=correct
  let award=-50
  if(correct){
    this.hit()
    award=base+Math.min(5,this.run.chain-1)*10
  }else this.miss()
  if(correct)cue(({B:'signal-correct',S:'flow-found',K:'ui-confirm'})[this.id])
  else cue(this.id==='K'&&i>=0?'collision':'signal-error')
  this.points(award)
  const reason=i<0?'Missed':correct?this.cfg.good:this.cfg.bad
  this.note(reason+' '+(correct?'+':'')+award+' '+extra,!correct)
 }
 bar(){
  const fraction=Math.max(0,1-this.age/this.duration)
  this.line(28,55,572,55,'#244353',6)
  this.line(28,55,28+544*fraction,55,this.color,6)
  this.label(Math.min(this.index+1,this.count)+' / '+this.count,70,29)
  this.label('STREAK  '+this.run.chain,483,29,21,this.color)
  this.label((this.duration*fraction).toFixed(1)+' s',300,29)
 }
}
