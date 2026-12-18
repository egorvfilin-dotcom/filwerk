if(type==='d'){
 $('.compare').before($('#order-template').content.cloneNode(true))
 const root=$('#kak-oformit'),flow=root.querySelector('.order-flow')
 const steps=Array.from(flow.querySelectorAll('li')),clock=flow.querySelector('.order-clock')
 // Clip the rotating dial in a stationary frame. Place ticks at equal angles.
 const arc=document.createElement('div')
 arc.className='order-arc'
 clock.before(arc)
 arc.append(clock)
 const ticks=Array.from({length:180},(_,i)=>
  '<path transform="rotate('+i*2+' 500 500)" d="M500 5v'+(i%3?20:30)+'" vector-effect="non-scaling-stroke"/>'
 ).join('')
 clock.insertAdjacentHTML('afterbegin','<svg class="order-ticks" viewBox="0 0 1000 1000" aria-hidden="true">'+ticks+'</svg>')
 function scrollRange(){
  const style=getComputedStyle(root)
  const before=parseFloat(style.paddingTop),after=parseFloat(style.paddingBottom)
  return {start:root.getBoundingClientRect().top+scrollY+before-66,
   distance:root.offsetHeight-before-after-flow.parentElement.offsetHeight}
 }
 const compact=matchMedia('(prefers-reduced-motion: reduce),(max-height:490px)')
 // Preview only. Replace with client-confirmed durations before publishing.
 const buttons=steps.map((step,i)=>{
  const button=document.createElement('button')
  button.textContent=String(i+1).padStart(2,'0')
  button.setAttribute('aria-label',button.textContent+' '+step.querySelector('h3').textContent)
  button.onclick=()=>{
   const {start,distance}=scrollRange()
   scrollTo({top:start+distance*(i+.5)/steps.length,behavior:'smooth'})
  }
  clock.append(button)
  return button
 })
 let active=-1,frame=0
 function paint(){
  frame=0
  if(compact.matches){
   steps.forEach(s=>s.removeAttribute('aria-hidden'))
   active=-1
   return
  }
  const rect=root.getBoundingClientRect()
  if(rect.bottom<0||rect.top>innerHeight)return
  const {start,distance}=scrollRange()
  const p=Math.max(0,Math.min(1,(scrollY-start)/distance))
  const position=p*steps.length
  const index=Math.min(steps.length-1,Math.floor(position))
  const radius=clock.offsetWidth/2-6
  const spacing=innerWidth<=720?42:36
  const turn=Math.min(steps.length-1,Math.max(0,position-.5))
  clock.style.setProperty('--radius',radius+'px')
  clock.style.setProperty('--turn',-turn*spacing+'deg')
  buttons.forEach((b,i)=>{
   b.style.setProperty('--position',i*spacing+'deg')
   const angle=(i-turn)*spacing
   b.inert=Math.abs(angle)>90||Math.abs(Math.sin(angle*Math.PI/180)*radius)>innerWidth/2-22
   b.style.visibility=Math.abs(angle)>90?'hidden':''
  })
  if(index!==active){
   active=index
   steps.forEach((step,i)=>{
    step.setAttribute('aria-hidden',String(i!==index))
    for(const node of [step,buttons[i]]){
     if(i===index)node.setAttribute('aria-current','step')
     else node.removeAttribute('aria-current')
    }
   })
  }
 }
 compact.addEventListener('change',update)
 function update(){if(!frame)frame=requestAnimationFrame(paint)}
 function tint(){root.style.setProperty('--lamp-tone',['#ffcf90','#fff3dc','#c1deff'][slider.value])}
 slider.addEventListener('input',tint)
 addEventListener('scroll',update,{passive:true})
 addEventListener('resize',update)
 new ResizeObserver(update).observe(flow)
 tint()
 update()
}
