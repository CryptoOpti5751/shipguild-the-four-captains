import { cue } from '../sound'
import { Trial,lanes,pick } from './Trial'

export class Drift extends Trial{
 constructor(){super('D')}
 setup(){
  this.lane=1
  this.x=300
  this.cargo=0
  this.banks=0
  this.cycle=-1
  this.wave()
 }
 wave(){
  this.cycle++
  this.rows=[]
  this.reversed=false
  this.fall=2.5-this.cycle*.28
  // Fixed separation, no more than one row at the hull, always a safe lane.
  for(let i=0;i<7+this.cycle;i++){
    const gold=pick(3)
    const rocks=[(gold+1+pick(2))%3]
    if(this.cycle>0&&i%3===0)rocks.push(3-gold-rocks[0])
    this.rows.push({gold,rocks,at:this.cycle*18+2.65+i*11/(6+this.cycle)})
  }
  this.tip='Collect crates · Dodge mines and debris'
 }
 get multiplier(){return Math.min(4,1+Math.floor(this.run.chain/2))}
 choose(i){
  if(i===1){
    if(!this.cargo)return this.note('Hold empty. Find gold.')
    this.points(this.cargo)
    this.banks++
    cue("cargo-banked")
    this.note('Banked +'+this.cargo)
    this.cargo=0
    this.run.chain=0
  }else this.lane=Math.max(0,Math.min(2,this.lane+i-1))
 }
 tap(x){this.lane=Math.min(2,Math.floor(x/200))}
 tick(dt){
  const age=this.elapsed-18*this.cycle
  const d=lanes[this.lane]-this.x
  this.x+=Math.sign(d)*Math.min(Math.abs(d),dt*1080)
  for(const row of this.rows){
    if(row.resolved||this.elapsed<row.at)continue
    row.resolved=true
    const close=i=>Math.abs(this.x-lanes[i])<79
    if(close(row.gold)){
      const value=50*this.multiplier
      this.cargo+=value
      const previous=this.multiplier
      this.hit()
      cue('salvage-pickup')
      if(this.multiplier>previous)cue('boost',.64,.28)
      this.note(this.cfg.good+' +'+value)
    }else if(row.rocks.some(close)){
      cue("collision")
      this.cargo=Math.floor(this.cargo/2)
      this.miss()
      this.note(this.cfg.bad,true)
    }else{
      this.run.chain=0
      this.note('Crate missed. Chain reset.',true)
    }
  }
  if(age>=16&&!this.reversed){
    this.reversed=true
    if(this.cargo){cue('signal-error');this.note('Reversal! Lost '+this.cargo,true);this.miss()}
    else this.note('Clear of the surge!')
    this.cargo=0
    this.run.chain=0
  }
  if(age>=18&&this.cycle<3)this.wave()
 }
 draw(){
  const age=this.elapsed-this.cycle*18
  const warn=age>=11.5&&!this.reversed
  const c=this.c
  for(let j=0;j<70;j++){
    const x=(j*83)%595
    const y=100+(j*47+this.elapsed*(this.reversed?-310:180)+30000)%370
    this.line(x,y,x+2,y+14,this.reversed?'#ff744c':'#4fa3c377',2)
  }
  for(const x of [206,394])this.line(x,102,x,480,'#ffb06a66',3)
  this.line(10,393,590,393,'#ffd99388',2)
  c.save();c.beginPath();c.rect(0,100,600,380);c.clip()
  for(const row of this.rows){
    const y=393+(this.elapsed-row.at)*302/this.fall
    if(y<66||y>519||row.resolved)continue
    const x=lanes[row.gold]
    this.ring(x,y,45,'#ffcb59',2,'#ff990024')
    this.icon('salvage-cargo',x,y,88)
    for(const lane of row.rocks){
      const u=lanes[lane]
      this.icon((lane+this.cycle)%2?'hazard-mine':'debris',u,y,94)
      this.ring(u+34,y+25,15,'#ff816b',2,'#791814')
      this.label('×',u+34,y+24,26)
      for(let j=0;j<6;j++)this.ring(u+28*Math.sin(j*7),y-18-(this.elapsed*60+j*9)%33,2,'#ff7c35')
    }
  }
  this.ship(this.x,393)
  c.restore()
  this.icon('bank',45,28,52)
  this.icon('momentum-boost',266,28,49)
  this.icon('volcano',409,28,52)
  this.label('CARGO  '+this.cargo,146,29,24,this.color)
  this.label('×'+this.multiplier,318,29,27)
  this.label('WAVE '+(this.cycle+1)+' / 4',505,29,22)
  const msg=this.reversed?'REVERSAL':warn?'BANK NOW   /   REVERSAL IN '+(16-age).toFixed(1):'Surge in '+Math.ceil(16-age)+' s'
  if(warn||this.reversed){c.fillStyle='#942c19';c.fillRect(0,52,600,47)}
  if(warn||this.reversed)this.icon('reversal-warning',62,75,54)
  this.label(msg,300,76,24)
 }
}
