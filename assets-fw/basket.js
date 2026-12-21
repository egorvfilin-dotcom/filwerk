const light=document.querySelector('#lamp')
function syncLight(){
 const on=sessionStorage.filLight==='on'
 document.body.classList.toggle('on',on)
 light.setAttribute('aria-checked',on)
 light.setAttribute('aria-label',light.firstElementChild.textContent=on?'Выключить свет':'Включить свет')
}
light.onclick=()=>{sessionStorage.filLight=document.body.matches('.on')?'off':'on';syncLight()}
syncLight()
const list=document.querySelector('[data-cart-list]')
new MutationObserver(()=>{
 for(const row of list.children){
  const name=row.querySelector('.cart-row__name')
  name.href='/filwerk/tovar/'+row.dataset.product+'/'
  row.querySelector('.qty__input').setAttribute('aria-label','Количество — '+name.textContent)
  row.querySelector('[data-cart-remove]').setAttribute('aria-label','Удалить — '+name.textContent)
 }
}).observe(list,{childList:true})
const scene=new Image()
scene.alt=''
scene.loading='lazy'
document.querySelector('.last-scene').prepend(scene)
function setRoom(){
 const prefix=document.body.classList.contains('on')?['','n','c'][sessionStorage.filLevel||0]:'d'
 scene.src='/filwerk/assets-fw/interior-'+(document.body.classList.contains('on')?'lit':'day')+'1.webp'
 document.body.style.setProperty('--room','url("/filwerk/assets-fw/'+prefix+'1.jpg")')
}
light.addEventListener('click',setRoom)
setRoom()

import('./footer-fit.js?v=60220717e3a6')
