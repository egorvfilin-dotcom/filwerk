const light=document.querySelector('#lamp')
function syncLight(){
 const on=sessionStorage.filLight==='on'
 document.body.classList.toggle('on',on)
 light.setAttribute('aria-checked',on)
 light.setAttribute('aria-label',light.firstElementChild.textContent=on?'Выключить свет':'Включить свет')
}
light.onclick=()=>{sessionStorage.filLight=document.body.matches('.on')?'off':'on';syncLight()}
syncLight()

function setupProductGallery(gallery){
 const main=gallery.querySelector('.buy__main')
 const thumbs=[...gallery.querySelectorAll('.thumb')]
 if(!main||thumbs.length<2)return
 const track=document.createElement('div')
 track.className='product-reel'
 track.tabIndex=0
 track.setAttribute('role','region')
 track.setAttribute('aria-label','Фотографии товара')
 main.before(track)
 const slides=thumbs.map((thumb,i)=>{
  const photo=i?new Image():main
  if(i)photo.src=thumb.dataset.src
  photo.alt=main.alt+(i?' — фото '+(i+1):'')
  photo.draggable=false
  track.append(photo)
  return photo
 })
 gallery.querySelector('.photo-list').hidden=true
 const count=document.createElement('output')
 count.className='photo-position'
 count.setAttribute('aria-live','polite')
 gallery.querySelector('.photo-controls').append(count)
 let index=0
 const offset=i=>Math.min(track.scrollWidth-track.clientWidth,slides[i].offsetLeft)
 function show(i){
  if(i===index&&count.value)return
  index=i
  count.value=(i+1)+' / '+slides.length
 }
 function move(step){
  show((index+step+slides.length)%slides.length)
  track.scrollTo({left:offset(index),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 }
 function sync(){
  show(slides.reduce((best,_,i)=>Math.abs(offset(i)-track.scrollLeft)<Math.abs(offset(best)-track.scrollLeft)?i:best,0))
 }
 let timer
 track.addEventListener('scroll',()=>{clearTimeout(timer);timer=setTimeout(sync,130)},{passive:true})
 gallery.querySelectorAll('.photo-arrow').forEach(button=>{
  button.setAttribute('aria-controls','product-reel')
  button.onclick=()=>move(Number(button.dataset.step))
 })
 track.id='product-reel'
 gallery.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault()
   move(e.key==='ArrowLeft'?-1:1)
  }
 })
 track.addEventListener('click',e=>{
  const target=slides.indexOf(e.target)
  if(target>=0&&target!==index)move(target-index)
 })
 show(0)
}
const productGallery=document.querySelector('.a .buy__gallery')
if(productGallery)setupProductGallery(productGallery)
