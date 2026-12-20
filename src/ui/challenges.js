import { places } from '../world/places'
import { trials,progress,local,medal,title } from '../trials/progress'

export function enterChallenge(place,world,close){
  world.ui.notify('')
  close()
  world.ship.vx=world.ship.vy=0
  world.scene.sleep()
  world.scene.launch(place.id,{replay:false})
}

export function collection(show,close){
  const {entries,rank,completed,mastery}=progress()
  show('Captain Trials',rank+' · '+completed+'/4 complete · '+mastery+'/4 mastered',
    'Score above zero to complete. Earn each emblem at its target.'+(local?'':' Session storage only.'),[['Return to sea',close]])
  const list=document.createElement('div')
  list.id='medals'
  for(const p of places.slice(1)){
    const s=entries[p.id],t=trials[p.id]
    const row=document.createElement('section')
    const icon=medal(p.id,s.mastered)
    const details=document.createElement('span')
    details.innerHTML='<b>'+t.emblem+'</b> · '+(s.mastered?'Mastered':s.completed?'Complete':'Locked')+
      '<br>'+p.captain+' · Best '+s.best+' / '+t.target+' · Runs '+s.plays
    row.append(icon,details)
    list.append(row)
  }
  const final=document.createElement('section')
  const summary=document.createElement('span')
  summary.innerHTML='<b>'+title('G')+'</b><br>'+(mastery===4?'Earned · All four mastered':mastery+' of 4 masteries · Locked')
  final.append(medal('G',mastery===4),summary)
  list.append(final)
  document.querySelector('dialog p').append(list)
}
