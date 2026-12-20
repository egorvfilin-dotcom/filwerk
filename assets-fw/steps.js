if(type==='d'){
 $('.compare').before($('#order-template').content.cloneNode(true))
 const root=$('#kak-oformit'),list=root.querySelector('ol'),stage=root.querySelector('.order-stage')
 const art=[
  '<path d="M24 33 252 8l22 10L45 46 24 33v10l21 13 229-28V18M45 46v10M58 49l204-24M77 55v14m26-17v13M174 41v15m24-18v15"/><g transform="translate(90 70) rotate(25)"><rect x="-20" width="40" height="51" rx="8"/><ellipse cy="48" rx="20" ry="7"/><ellipse cy="48" rx="14" ry="4" stroke="var(--accent)"/></g><g transform="translate(185 55) rotate(-23)"><rect x="-20" width="40" height="51" rx="8"/><ellipse cy="48" rx="20" ry="7"/><ellipse cy="48" rx="14" ry="4" stroke="var(--accent)"/></g><path stroke-dasharray="3 5" d="M52 115 24 153m63-22-6 24m104-45 3 43m34-60 55 58"/>',
  '<rect x="68" y="12" width="128" height="136" rx="6"/><path d="M80 24h104v63H80zM80 64h38V24m0 40h21m18 0h27M97 103h61m-61 13h49m-49 13h39M86 103h2m-2 13h2m-2 13h2"/><path stroke-dasharray="3 3" d="M91 36v15h15m24-15h40v15"/><circle cx="206" cy="104" r="37" fill="var(--tile)"/><circle cx="206" cy="104" r="30"/><path stroke="var(--accent)" stroke-width="3" d="m190 104 11 11 21-23"/>',
  '<g transform="rotate(-12 150 80)"><rect x="54" y="18" width="160" height="100" rx="10"/><path d="M54 38h160M54 51h160M68 97h36"/></g><rect x="92" y="48" width="163" height="98" rx="10" fill="var(--tile)"/><rect x="110" y="70" width="31" height="23" rx="4"/><path d="M120 70v23m11-23v23m-21-12h10m11 0h10M110 112h25m9 0h25m9 0h25m9 0h25M110 129h49"/><path stroke="var(--accent)" d="M220 70q7 8 0 16m6-20q10 12 0 24m6-28q14 16 0 32"/>',
  '<path d="M48 42 204 9l57 30v78l-153 34-60-34zM48 42l60 33 153-36M108 75v76M124 26l59 32v28l-18 4V62l-58-32M66 70v33m9-28v33m9-28v33M18 72h21M4 86h35m-15 14h15"/><path stroke="var(--accent)" d="m207 95 35-8m-27 21V75l-6 10m6-10 6 7m13 22V71l-6 10m6-10 6 7"/><path stroke-dasharray="3 4" d="M119 137 253 107"/>',
  '<path d="m66 74 83-24 84 24v54l-84 27-83-27zM66 74l83 26 84-26M149 100v55M66 74 38 94l83 28 28-22 26 22 86-28-28-20M66 74l-18-20 65-19m120 39 18-20-64-19"/><circle cx="149" cy="36" r="29" fill="var(--tile)"/><path stroke="var(--accent)" stroke-width="3" d="m135 36 10 10 19-21"/><path d="M89 74l35-10m49 0 37 10-61 18-60-18" stroke-dasharray="3 4"/>'
 ]
 Array.from(list.children).forEach((card,i)=>card.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 300 160" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+art[i]+'</svg>'))
 let distance=0
 function move(){
  const offset=Math.min(distance,Math.max(0,-root.getBoundingClientRect().top))
  list.style.setProperty('--offset',-offset+'px')
 }
 function measure(){
  const end=list.lastElementChild.getBoundingClientRect().right-list.getBoundingClientRect().left
  distance=getComputedStyle(stage).position==='sticky' ? Math.max(0,end+parseFloat(getComputedStyle(list).paddingRight)-list.clientWidth):0
  root.style.setProperty('--travel',distance+'px')
  move()
 }
 const observer=new ResizeObserver(measure)
 observer.observe(stage)
 observer.observe(list)
 window.addEventListener('scroll',move,{passive:true})
 window.addEventListener('resize',measure)
 measure()
}
