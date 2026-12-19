(()=>{
 if(!document.body.classList.contains('d'))return
 const runs=[]
 const motion=matchMedia('screen and (prefers-reduced-motion:no-preference)')
 let frame=0
 function paint(){
  frame=0
  if(!motion.matches)return
  const active=runs.filter(({run})=>run.classList.contains("layer-run"))
  const values=active.map(({run,face})=>{
   const shift=face.getBoundingClientRect().top-run.getBoundingClientRect().top
   return [Math.max(0,shift), Math.min(innerHeight-64,face.offsetHeight)]
  })
  active.forEach(({face,next},i)=>{
   const [offset,height]=values[i]
   if(next.id==='podbor'){
    const lift=Math.min(1,offset/88).toFixed(3)
    if(next.style.getPropertyValue('--lift')!==lift)next.style.setProperty('--lift',lift)
   }
   const shift=Math.round(offset)+'px'
   if(face.style.getPropertyValue('--overlap')!==shift)face.style.setProperty('--overlap',shift)
   const shade=(Math.min(1,offset/Math.max(1,height))*.23).toFixed(3)
   if(face.style.getPropertyValue('--shade')!==shade)face.style.setProperty('--shade',shade)
  })
 }
 function queue(){if(!frame&&motion.matches)frame=requestAnimationFrame(paint)}
 // Only these transitions have a visual reason to overlap.
 function matchPairs(){
  const heights=runs.map(({face,next})=>[face.offsetHeight,next.offsetHeight])
  runs.forEach(({run,face,next},i)=>{
   const [a,b]=heights[i]
   const enabled=motion.matches && Math.min(a,b)>0 && b>120
   run.style.setProperty('--next-height',b+'px')
   run.style.setProperty('--extent',a+'px')
   run.classList.toggle('layer-run',enabled)
   face.classList.toggle('layer-face',enabled)
   next.classList.toggle('layer-arrival',enabled)
   if(!enabled){
    next.style.removeProperty('--lift')
    face.style.removeProperty('--shade')
    face.style.removeProperty('--overlap')
   }
  })
  queue()
 }
 const sizes=new ResizeObserver(matchPairs)
 function pair(first,second){
  const face=document.querySelector(first),next=document.querySelector(second)
  if(!face||!next)return
  const run=document.createElement('div')
  face.before(run)
  run.append(face)
  runs.push({run,face,next})
  sizes.observe(face)
  sizes.observe(next)
 }
 pair('main','#podbor')
 pair('#kategorii','#pochemu')
 function finish(){
  if(!document.querySelector('#home-end #kontakty'))return false
  pair('#faq','#zayavka')
  matchPairs()
  queue()
  return true
 }
 if(!finish()){
  const observer=new MutationObserver(()=>{if(finish())observer.disconnect()})
  observer.observe(document.body,{childList:true})
 }
 addEventListener('scroll',queue,{passive:true})
 addEventListener('resize',queue)
 motion.addEventListener('change',matchPairs)
 queue()
})()
