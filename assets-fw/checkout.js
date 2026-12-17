const light=document.querySelector('#lamp')
function syncLight(){
 const on=sessionStorage.filLight==='on'
 document.body.classList.toggle('on',on)
 light.setAttribute('aria-checked',on)
 light.setAttribute('aria-label',light.firstElementChild.textContent=on?'Выключить свет':'Включить свет')
}
light.onclick=()=>{sessionStorage.filLight=document.body.matches('.on')?'off':'on';syncLight()}
syncLight()
const scene=new Image()
scene.alt=''
scene.loading='lazy'
document.querySelector('.last-scene').prepend(scene)
function setRoom(){
 const prefix=document.body.classList.contains('on')?['','n','c'][sessionStorage.filLevel||0]:'d'
 scene.src='/filwerk/assets-fw/'+prefix+'2.jpg'
 document.body.style.setProperty('--room','url("/filwerk/assets-fw/'+prefix+'1.jpg")')
}
light.addEventListener('click',setRoom)
setRoom()

import('./footer-fit.js?v=7ed8ce488a2e')

const orderStrip=document.querySelector('[data-cart-strip]')
new MutationObserver(()=>{
 const link=orderStrip.querySelector('a[href="/katalog"]')
 if(link)link.href="readable-catalog.html"
}).observe(orderStrip,{childList:true})
