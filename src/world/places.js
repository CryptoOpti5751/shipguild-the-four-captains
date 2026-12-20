// Coordinates mark open-water approach points. The main structure sits to the north.
export const places = [
  ['H','ShipGuild Harbour',0,0,'#c8ee10'],
  ['B','Bosun Bay',0,-1350,'#c8ee10','Bosun','The Adaptive Captain','Two signals agree, we move.','Read the towers. Compare momentum, flow and liquidity, then check our rivals before choosing a channel.','Signal Command'],
  ['K',"Keel's Ship",-1550,0,'#55b9ff','Keel','The Steady Hand','No confirmation, no trade.','Wait for a second steady reading. Cross only when the safe channel is confirmed.','Steady Hand'],
  ['S',"Sounder’s Deep",1550,0,'#c77dff','Sounder','The Flow Reader','Follow the wallets, not the noise.','Trace the swaps and liquidity through the ruins. Real flow leaves a trail before the price beacon lights.','Follow the Flow'],
  ['D','Driftwood Beach',0,1350,'#ffaa42','Drift','The First Mover','First in. First out.','Catch the surge. Collect fast and bank your haul before the tide turns.','Drift Rush']
].map(([id,name,x,y,color,captain,title,line,hint,challenge])=>({id,name,x,y,color,captain,title,line,hint,challenge}))

export const bounds = {x:2170,y:2010}
export function progress(){
  const key='shipguild.discoveries.v1'
  let seen=new Set()
  try {
    const saved=JSON.parse(localStorage.getItem(key))
    if(Array.isArray(saved)) seen=new Set(places.filter(p=>p.captain && saved.includes(p.id)).map(p=>p.id))
  } catch {}
  return {seen, discover(id){
    if(id==='H'||seen.has(id)) return false
    seen.add(id)
    try{localStorage.setItem(key,JSON.stringify([...seen]))}catch{}
    return true
  }}
}
