export const trials={
 B:{
  title:'Signal Command', emblem:'Signal Master', target:1600,
  brief:'Two or three matching arrows decide the move. Hold when neither direction has a pair. Three matching arrows pay extra. If behind, call a triple in the first half for a catch-up bonus.',
  actions:['Advance','Hold','Retreat'], keys:['1','2','3'],
  good:'Evidence aligned.',bad:'Read all three.',win:'You read the race and adapted. Signal Master earned.'
 },
 K:{
  title:'Steady Hand',emblem:'Steady Hand',target:1450,
  brief:'Choose the numbered channel between the rocks. Wait for CONFIRMED, then cross once. Early crossings cost points. There is no speed bonus.',
  actions:['Left','Centre','Right'],keys:['1','2','3'],
  good:'Safe passage.',bad:'Check the gate first.',win:'No haste. Precise passages. You earned Steady Hand.'
 },
 S:{
  title:'Follow the Flow', emblem:'Flow Reader',target:1350,
  brief:'Scan the numbered sectors. Find three bright contacts with parallel trails moving together. Ignore scattered echoes. Select early for a bonus.',
  actions:['Sector 1','Sector 2','Sector 3','Sector 4'],keys:['1','2','3','4'],
  good:'Three tracks, one current.',bad:'Those trails diverge.',win:'You followed the evidence through the noise. Flow Reader earned.'
 },
 D:{
  title:'Drift Rush',emblem:'First Mover',target:2400,
  brief:'Steer into gold crates. Dodge burning wrecks or lose half your load. Chain pickups for up to ×4. Bank before each reversal or lose all loose cargo.',
  actions:['Left','Bank','Right'],keys:['←','Space','→'],
  good:'Grabbed it!',bad:'Wreck! Half cargo lost.',win:'Fast in. Safe out. First Mover is yours!'
 }
}
import signal from '../art/achievements/signal-master.png'
import steady from '../art/achievements/steady-hand.png'
import flow from '../art/achievements/flow-reader.png'
import first from '../art/achievements/first-mover.png'
import legend from '../art/achievements/guild-legend.png'

export const emblems={B:signal,K:steady,S:flow,D:first,G:legend}
export const title=id=>id==='G'?'Guild Legend':trials[id].emblem
export function medal(id,earned,newlyEarned=false){
 const img=new Image(64,64)
 img.className='emblem '+(earned?'earned':'locked')+(newlyEarned?' celebrate':'')
 img.src=emblems[id]
 img.alt=title(id)+(earned?' earned':' locked')
 return img
}
const key='shipguild.trials.v1'
const count=n=>Number.isSafeInteger(n)&&n>=0?n:0
let memory={}
export let local=true
try{memory=JSON.parse(localStorage.getItem(key))?.entries||{}}catch{local=false}
const entries={}
for(const [id,trial] of Object.entries(trials)){
 const item=memory[id]
 const best=count(item?.best)
 entries[id]={best,completed:best>0,mastered:best>=trial.target,
  plays:count(item?.plays),hits:count(item?.hits),errors:count(item?.errors),streak:count(item?.streak)}
}
export function progress(){
 const list=Object.values(entries)
 const completed=list.filter(e=>e.completed).length
 const mastery=list.filter(e=>e.mastered).length
 const rank=mastery===4?'Guild Legend':['Deckhand','Sailor','Navigator','Navigator','Captain'][completed]
 const unlocks=Object.keys(entries).filter(id=>entries[id].mastered)
 if(mastery===4)unlocks.push('G')
 return {rank,completed,mastery,entries,unlocks}
}
export function finish(id,run){
 const before=progress().unlocks
 const item=entries[id]
 item.plays++
 item.hits+=run.hits
 item.errors+=run.errors
 item.streak=Math.max(item.streak,run.longest)
 item.best=Math.max(item.best,run.score)
 item.completed=item.best>0
 item.mastered=item.best>=trials[id].target
 const state=progress()
 try{localStorage.setItem(key,JSON.stringify(state));local=true}catch{local=false}
 return {...state,fresh:state.unlocks.filter(id=>!before.includes(id))}
}
