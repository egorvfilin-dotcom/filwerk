if(type==="d")loadHomeEnd().then(setupEnd).catch(console.error)
function setupEnd(){
 const end=$('#home-end'), railEnd=$('.stories'), cards=all('.rev-card')
 function stories(){
  if(!cards.length)return
  if(cards.length===1){$(".story-nav").hidden=true;return}
  const stride=cards[1].offsetLeft-cards[0].offsetLeft
  const pos=Math.round(railEnd.scrollLeft/stride)
  const visible=Math.round(railEnd.clientWidth/stride)
  $('.story-nav output').textContent=(pos+1)+(visible>1?'–'+Math.min(cards.length,pos+visible):'')+' / '+cards.length
 }
 railEnd?.addEventListener('scroll',stories)
 if(railEnd)new ResizeObserver(stories).observe(railEnd)
 const file=$("#zayavka .file input")
 file.onchange=()=>file.nextElementSibling.textContent=file.files[0]?.name||"Прикрепить план, фото или дизайн-проект"
 const scene=$('.last-scene')
 const photo=new Image()
 photo.alt=''
 photo.loading='lazy'
 scene.prepend(photo)
 function sync(){
  const prefix=on?levels[slider.value][0]:'d'
  const src='/filwerk/assets-fw/'+prefix+'2.jpg'
  if(photo.getAttribute('src')!==src)photo.src=src
  end.style.setProperty('--plan','url("/filwerk/assets-fw/'+prefix+'0.jpg")')
  end.style.setProperty('--beam',['#ffbd68','#ffefcc','#b6d9ff'][slider.value])
  end.inert=document.body.classList.contains('modal-open')||$('header').classList.contains('opened')
 }
 const observer=new MutationObserver(sync)
 for(const target of [document.body,$('header')])observer.observe(target,{attributes:true,attributeFilter:['class']})
 slider.addEventListener('input',sync)
 const reveal=new IntersectionObserver(([entry])=>{
  if(entry.isIntersecting){
   entry.target.classList.add('lit')
   reveal.disconnect()
  }
 })
 reveal.observe($('#kontakty'))
 sync()
}
