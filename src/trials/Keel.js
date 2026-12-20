import { Rounds } from './Rounds'
import { lanes,pick } from './Trial'

export class Keel extends Rounds{
 constructor(){super('K')}
 prepare(){
  this.safe=pick(3)
  this.opens=this.duration-(1.95-this.index*.058)
  this.tip='Wait for CONFIRMED · Choose the open channel'
 }
 choose(i){
  if(this.locked)return
  this.committed=this.age
  this.resolve(i,this.age>=this.opens&&i===this.safe)
  if(this.age<this.opens)this.note('Too early. Hull damage  −50',true)
  else if(i!==this.safe)this.note('Grounded on rocks  −50',true)
 }
 draw(){
  const open=this.age>=this.opens
  const forming=this.age>=this.opens*.46
  const color=open?this.color:forming?'#ffd87a':'#ff8c76'
  this.bar()
  this.icon('precision-streak',370,28,47)
  this.icon(this.locked&&!this.correct?'repair':'shield',75,100,60)
  this.icon('navigation-beacon',525,98,66)
  this.label(open?'III   CONFIRMED':forming?'II   FORMING':'I   UNCONFIRMED',300,100,29,color)
  for(const [i,x] of lanes.entries()){
    const safe=i===this.safe
    for(const side of [-1,1]){
      const u=x+side*81
      this.line(u,143,u,446,this.color+'55',2)
      for(let j=0;j<9;j++){
        const y=145+(j*35+this.elapsed*36)%288
        this.line(u-side*7,y,u-side*7,y+10,this.color+'99',3)
      }
      this.ring(x+side*64,233,11,color,3,'#143244')
    }
    this.label((i+1)+'',x,164,24)
    if(!safe){
      this.icon('reef',x,229,126)
      this.label('ROCKS',x,303,22,'#ffac92')
    }else{
      this.icon(open?'gate-confirmed':forming?'gate-forming':'gate-unconfirmed',x,229,125)
      this.label(open?'GO':'WAIT',x,303,23,color)
    }
  }
  const f=this.locked&&this.chosen>=0?Math.min(1,(this.age-this.committed)*2.5):0
  const x=300+((lanes[this.chosen]??300)-300)*Math.min(1,f*2)
  this.ship(x,398-f*(this.correct?204:72))
  if(this.locked&&!this.correct)this.ring(x,398-f*72,51,'#ff795a',4)
 }
}
