const light=document.querySelector('#lamp')
function syncLight(){
 const on=sessionStorage.filLight!=='off'
 document.body.classList.toggle('on',on)
 light.setAttribute('aria-checked',on)
 light.setAttribute('aria-label',light.firstElementChild.textContent=on?'Выключить свет':'Включить свет')
}
light.onclick=()=>{sessionStorage.filLight=document.body.matches('.on')?'off':'on';syncLight()}
syncLight()
const strip=document.querySelector('.a .buy__thumbs')
if(strip){
 const photos=[...strip.querySelectorAll('.thumb')]
 function move(step){
  const current=photos.findIndex(photo=>photo.classList.contains('is-active'))
  photos[(current+step+photos.length)%photos.length].click()
 }
 strip.querySelectorAll('.photo-arrow').forEach(button=>{
  button.onclick=()=>move(Number(button.dataset.step))
 })
 strip.addEventListener('keydown',event=>{
  if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
   event.preventDefault()
   move(event.key==='ArrowLeft'?-1:1)
  }
 })
}
