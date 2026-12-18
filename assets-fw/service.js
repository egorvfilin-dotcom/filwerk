if(type==='d'){
 $('.compare').before($('#service-template').content.cloneNode(true))
 const section=$('#pochemu'), scene=section.querySelector('.service-scene')
 // Keep the photo edge and the first card in the same position while stacking.
 const banner=document.createElement('div')
 banner.className='service-banner'
 scene.before(banner)
 banner.append(scene)
 const first=section.querySelector('.service-list article')
 const sizes=new ResizeObserver(()=>{
  section.style.setProperty('--scene-height',scene.offsetHeight+'px')
  section.style.setProperty('--card-height',first.offsetHeight+'px')
 })
 sizes.observe(scene)
 sizes.observe(first)
 let current
 function syncService(){
  section.inert=document.body.classList.contains('modal-open')||$('header').classList.contains('opened')
  const src='/filwerk/assets-fw/'+(on?levels[slider.value][0]:'d')+'1.jpg'
  if(current===src)return
  current=src
  const frame=new Image()
  frame.alt=''
  frame.onload=()=>{
   if(current!==src)return
   scene.prepend(frame)
   const previous=frame.nextElementSibling
   if(previous.matches('img')){
    previous.classList.add('out')
    setTimeout(()=>previous.remove(),750)
   }
  }
  frame.src=src
 }
 const observer=new MutationObserver(syncService)
 for(const target of [document.body,$('header')])observer.observe(target,{attributes:true,attributeFilter:['class']})
 slider.addEventListener('input',syncService)
 syncService()
}
