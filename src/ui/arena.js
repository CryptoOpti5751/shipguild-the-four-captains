const profiles = {
  B: 'Bosun weighs momentum, flow and liquidity together. In Signal Command, wait for two arrows to agree and keep an eye on your rival.',
  K: 'Keel waits for confirmation before acting. In Steady Hand, even a clear channel is unsafe until the gate confirms it.',
  S: 'Sounder looks for coordinated activity before a price move. In Follow the Flow, three parallel trails reveal the real current.',
  D: 'Drift acts fast on momentum and exits when it reverses. In Drift Rush, chain pickups while the current holds and bank before it turns.'
}

export function arenaLink(label, challenge = false) {
  const link = document.createElement('a')
  link.className = 'arena-link'
  link.href = 'https://www.theshipguild.com/arena' + (challenge ? '/challenge' : '')
  link.target = '_blank'
  link.rel = 'noopener noreferrer'
  link.textContent = label + ' ↗ (new tab)'
  return link
}

export function agentNote(place) {
  const details = document.createElement('details')
  details.className = 'agent-note'
  const heading = document.createElement('summary')
  heading.textContent = 'Meet the Real Agent'
  details.append(heading, 'The ' + place.captain + ' agent in ShipGuild’s Agent Arena inspired this trial. ' + profiles[place.id])
  return details
}
