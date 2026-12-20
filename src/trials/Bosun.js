import { Rounds } from './Rounds'
import { lanes,pick } from './Trial'

export class Bosun extends Rounds{
 constructor(){super('B')}
 prepare(){
  // Rotate a balanced set of situations, shuffle the three instruments.
  if(this.index%6===0){
    this.deck=[0,0,1,1,2,2]
    this.tripleAt=pick(4)
  }
  this.answer=this.deck.splice(pick(this.deck.length),1)[0]
  const d=1-this.answer
  this.strong=d!==0&&this.tripleAt--===0
  const values=d===0?[-1,0,1]:[d,d,this.strong?d:pick(2)?0:-d]
  this.signals=Array.from({length:3},()=>values.splice(pick(values.length),1)[0])
  this.rivalGain=pick(5)?135:60
  this.behind=this.run.score<this.rival
  this.tip='Pair up or down · No pair? Hold'
 }
 choose(i){
  if(this.locked)return
  const push=this.behind&&this.age<this.duration/2
  const bonus=this.strong?(push?100:50):0
  this.resolve(i,i===this.answer,100+bonus,bonus&&i===this.answer?(push?'Catch-up':'Unanimous'):'')
 }
 draw(){
  this.radar(300,225,182)
  this.bar()
  this.icon('rival-tracker',57,99,55)
  this.label('RIVAL  '+this.rival,163,99,24)
  this.label(this.behind?(this.age<this.duration/2?'PUSH  /  Triple +100':'BEHIND  /  Triple +50'):'ON PACE  /  Triple +50',390,99,20,this.color)
  this.signals.forEach((d,i)=>{
    const x=lanes[i],y=228
    const col=d===1?this.color:d===-1?'#ff896c':'#cae5fa'
    this.ring(x,y,71,col+'77',2,'#051721f5')
    const dy=d*(this.quiet?0:5*Math.sin(this.elapsed*5))
    this.icon(['retreat','hold','advance'][d+1],x,y-dy,124)
    this.icon(['momentum','flow','liquidity'][i],x,324,53)
    this.label(['Momentum','Flow','Liquidity'][i],x,367,23)
    this.label(d===0?'FLAT':d>0?'UP':'DOWN',x,143,22,col)
  })
  this.icon('radar-console',100,428,62)
  this.label(this.locked?'Correct call  /  '+this.cfg.actions[this.answer]:'Awaiting command',335,432,23,this.locked&&!this.correct?'#ff896c':this.color)
 }
}
