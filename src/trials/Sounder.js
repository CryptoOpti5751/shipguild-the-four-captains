import { Rounds } from './Rounds'
import { pick } from './Trial'

export class Sounder extends Rounds{
 constructor(){super('S')}
 prepare(){
  this.answer=pick(4)
  this.tip='Select the sector with three parallel trails'
  this.fields=Array.from({length:4},(_,i)=>{
    const a=Math.random()*Math.PI*2
    // All contacts in the real sector share velocity. Decoys diverge by at least 40°.
    const spread=i===this.answer?0:1.26-this.index*.04
    return [-1,0,1].map(j=>({a:a+spread*j,x:-Math.sin(a)*j*28,y:Math.cos(a)*j*28}))
  })
 }
 tap(x,y){this.choose((x>=300?1:0)+(y>=259?2:0))}
 choose(i){
  const bonus=Math.round(60*Math.max(0,1-this.age/this.duration))
  this.resolve(i,i===this.answer,100+bonus)
 }
 draw(){
  this.bar()
  this.icon('flow-streak',370,28,48)
  if(!this.locked){
    this.icon('sonar-sweep',300,107,56)
    this.icon('current-flow',300,255,50)
    this.icon('vent-signal',300,423,60)
  }
  this.fields.forEach((contacts,i)=>{
    const x=i%2?443:157,y=i<2?161:361
    const c=this.c
    this.radar(x,y,94)
    this.ring(x,y,94,this.locked&&i===this.answer?'#92ffbb':this.color,2)
    this.label(i+1,x-114,y,28)
    // Reveal the classification only after the player commits.
    if(this.locked&&i===this.chosen)this.icon('select-target',x-113,y+43,43)
    if(this.locked&&(i===this.answer||i===this.chosen)){
      const match=i===this.answer
      this.icon(match?'genuine-flow':'noise-decoy',x+108,y,48)
      this.label(match?'✓':'×',x+108,y+35,23,match?'#92ffbb':'#ffbba4')
    }
    for(let j=0;j<7+this.index;j++){
      this.ring(x+Math.sin(j*17+i+this.elapsed)*63,y+Math.cos(j*25+this.elapsed*1.5)*56,2,'#be9eef99')
    }
    const travel=-16+56*this.age/this.duration
    for(const dot of contacts){
      c.save();c.translate(x+dot.x,y+dot.y);c.rotate(dot.a)
      for(let k=1;k<=8;k++){
        c.globalAlpha=1-k*.076
        this.line(travel-k*5,0,travel-k*5+5,0,'#ff92fc',5)
      }
      c.globalAlpha=1
      this.ring(travel,0,11,'#ffcaff',1.5,'#310f44')
      c.translate(travel,0)
      c.rotate(-dot.a)
      this.icon('deep-life',0,0,23)
      c.restore()
    }
  })
 }
}
