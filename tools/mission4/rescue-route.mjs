// Keyboard route for the optional interactions in Mission 4. Combat stays with the calling pilot.
export function rescueRoute(G) {
  const p=G.p;
  if (p.dead) return null;
  const sub=p.ride?.type==='minisub';
  const net=G.props.find(o=>o.k==='kelpnet' && !o.dead);
  if (net && p.x>=net.x-72 && p.x<net.x+38) {
    if (sub) return p.y<155 ? ['down','right','fire'] : ['right','fire'];
    return p.y>110 ? ['up','fire'] : ['right','fire'];
  }
  const wreck=G.props.find(o=>o.k==='wreckwinch');
  if (!wreck || p.x<3670 || p.x>3925) return null;
  if (wreck.open) return p.y>185 ? ['right','fire'] : null;
  // Approach over the stern. Dive through the opening, then shoot forward inside.
  if(p.y >= 228 && p.x>3716 && p.x<3885) return ['right','fire'];
  if(Math.abs(p.x-3808)>3) {
    if(p.y>177) return ['up','fire'];
    return [p.x<3808?'right':'left','fire'];
  }
  return ['down','fire'];
}
