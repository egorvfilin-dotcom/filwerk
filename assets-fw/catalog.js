const heroTitle=document.querySelector('h1')
const tree=document.querySelector('.tree'), all=tree?.querySelector('button')
function arrange(){
 const active=tree.querySelector('.is-active')
 const tags=active.dataset.tags.split(' ')
 const key=tags.find(t=>['umnyy-dom'].includes(t))||tags[0]||'all'
 for(const section of document.querySelectorAll('[data-intro]')){
  section.hidden=section.dataset.intro!==key
  if(!section.hidden)heroTitle.textContent=section.dataset.title
 }
 const group=active.matches('.tnode--group')?active:active.closest('ul').previousElementSibling
 const path=[all]
 for(let n=group;n;n=n.closest('ul').previousElementSibling)path.splice(1,0,n)
 const visible=[...path,...(group?group.nextElementSibling:tree).querySelectorAll(':scope > li > button')]
 const before=new Map([...tree.querySelectorAll('button:not([hidden])')].map(b=>[b,b.getBoundingClientRect()]))
 for(const b of tree.querySelectorAll('button')){
  b.hidden=!visible.includes(b)
  b.classList.toggle('parent',path.includes(b)&&b!==group&&!!group)
  b.classList.toggle('current',b===group)
  b.setAttribute('aria-pressed',b===active)
  if(b.matches('.tnode--group'))b.setAttribute('aria-expanded',path.includes(b))
 }
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 for(const b of new Set(visible)){
  const r=before.get(b),p=b.getBoundingClientRect()
  b.animate([{transform:r?'translate('+(r.left-p.left)+'px,'+(r.top-p.top)+'px)':'translateX(42px)',opacity:r?1:0},{transform:'none',opacity:1}],{duration:420,delay:r?0:85,fill:'backwards',easing:'cubic-bezier(.2,.8,.2,1)'})
 }
}
tree?.addEventListener('click',e=>{if(e.target.closest('button'))arrange()})
if(tree)arrange()
const lamp=document.querySelector('#lamp'),slider=document.querySelector('.hero input'),hero=document.querySelector('.hero')
const categorySlug=location.pathname.split('/').filter(Boolean).pop()
const coverKey={'magnitnye-treki':'rail','umnyy-dom':'hub','komplektuyushchie':'connector','bloki-pitaniya':'power','svetilniki':'static'}[categorySlug]
const desktopCover=matchMedia('(min-width:821px)')
function syncCover(){
 const key=coverKey==='static' && document.querySelector('.fchip.is-active[data-g="upravlyaemye"]')?'zigbee':coverKey
 const panoramic=desktopCover.matches && ['zigbee','connector','power','hub'].includes(key)
 if(hero.dataset.cover===key && hero.classList.contains('panoramic')===panoramic)return
 hero.classList.toggle('panoramic',panoramic)
 hero.dataset.cover=key
 hero.querySelectorAll('img,.banner-scene').forEach(el=>el.remove())
 if(panoramic){
  const scene=document.createElement('div')
  scene.className='banner-scene'
  scene.style.backgroundImage='url(/filwerk/assets-fw/banner-'+key+'.webp)'
  hero.append(scene)
  return
 }
 for(const state of ['day','lit']){
  const img=new Image()
  img.alt=''
  img.className='cover-'+state
  img.src='/filwerk/assets-fw/'+key+'-'+state+'.webp'
  hero.append(img)
 }
}
if(coverKey){
 desktopCover.addEventListener('change',syncCover)
 syncCover()
 if(coverKey==='static'){
  const watchKind=new MutationObserver(syncCover)
  document.querySelectorAll('.fchip[data-group="kind"]').forEach(el=>watchKind.observe(el,{attributes:true,attributeFilter:['class']}))
 }
}else for(const key of ['d','','n','c']){
 const img=new Image()
 img.src='/filwerk/assets-fw/'+key+'0.jpg'
 img.alt=''
 hero.prepend(img)
}
slider.value=sessionStorage.filLevel||0
const end=document.querySelector('#home-end')
function setupContacts(){
 const contacts=end.querySelector('#kontakty .wrap')
 const intro=document.createElement('div')
 intro.className='contact-intro'
 const lead=contacts.querySelector('.sec__lead')
 const callback=contacts.querySelector('.contacts__btn')
 const holder=callback.closest('.contacts__card')
 const actions=document.createElement('div')
 actions.className='contact-actions'
 const email=document.createElement('div')
 email.className='contacts__card'
 email.innerHTML='<span class="contacts__head">Электронная почта</span>'
 actions.append(contacts.querySelector('.contacts__card'),email,callback)
 intro.append(contacts.querySelector('h2'),lead,actions)
 contacts.prepend(intro)
 holder.remove()
 const symbols={
  'Телефон':'M5 3h4l2 5-3 3q2 4 6 6l3-3 5 2v4q0 2-3 2C10 21 3 14 2 6Q2 3 5 3Z',
  'WhatsApp':'M4 17a10 10 0 1 1 4 4l-6 1ZM8 7l2 2-1 2 4 4 2-1 2 2q-2 3-7-1T8 7Z',
  'MAX':'M4 21C0 10 4 2 12 2a10 10 0 1 1-4 19l-4 1ZM8 13c1 6 9 4 9-1 0-7-10-6-9 1Z',
  't.me':'M3 11 21 4l-3 16-7-5 5-6-8 5z',
  'vk.me':'M2 5c.6 9 5 14 12 14v-5c3 .2 5 2 6 5h3c-1-4-3-6-6-7 2-1 4-4 5-7h-3c-1 3-3 5-5 6V5h-3v10C8 14 6 10 5 5Z',
  'www.ozon.ru':'M4 8h16l1 13H3ZM8 10V7a4 4 0 0 1 8 0v3'
 }
 for(const card of contacts.querySelectorAll('.contacts__card')){
  const head=card.querySelector('.contacts__head')
  const value=card.querySelector('.contacts__val')
  if(!value||/___|уточняется/.test(value.textContent)){
   card.title=value?'Номер уточняется':'Адрес уточняется'
   card.setAttribute('aria-disabled','true')
   if(value)value.textContent=card.title
  }
  const path=symbols[card.hostname]||symbols[head.textContent]||'M2 5h20v14H2ZM2 6l10 8L22 6'
  card.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'"/></svg>')
 }
 const foot=end.querySelector('footer')
 foot.id='podval'
 import('./footer-fit.js?v=60220717e3a6')
 foot.insertAdjacentHTML('beforeend','<div class="last-scene"><strong>FILWERK</strong></div>')
}
setupContacts()
const roomPhoto=new Image()
roomPhoto.alt=''
roomPhoto.loading='lazy'
end.querySelector('.last-scene').prepend(roomPhoto)
const reveal=new IntersectionObserver(([entry])=>{
 if(entry.isIntersecting){entry.target.classList.add('lit');reveal.disconnect()}
})
reveal.observe(end.querySelector('#kontakty'))
function render(){
 const on=sessionStorage.filLight==='on'
 document.body.classList.toggle('on',on)
 const prefix=on?['','n','c'][slider.value]:'d'
 roomPhoto.src='/filwerk/assets-fw/'+prefix+'2.jpg'
 document.body.style.setProperty('--beam',['#ffbd68','#ffefcc','#b6d9ff'][slider.value])
 document.body.style.setProperty('--plan','url("/filwerk/assets-fw/'+prefix+'0.jpg")')
 lamp.setAttribute('aria-checked',on)
 lamp.setAttribute('aria-label',lamp.firstElementChild.textContent=on?'Выключить свет':'Включить свет')
 slider.parentElement.hidden=!!coverKey||!on
 slider.nextElementSibling.value=[3000,4000,6000][slider.value]+' К'
 slider.setAttribute('aria-valuetext',slider.nextElementSibling.value)
 if(!coverKey)hero.querySelectorAll('img').forEach((img,i)=>img.style.opacity=i===(on?2-slider.value:3)?1:0)
}
lamp.onclick=()=>{sessionStorage.filLight=document.body.matches('.on')?'off':'on';render()}
slider.oninput=()=>{sessionStorage.filLevel=slider.value;render()}
render()
// Show the filter selected by Harness from a deep link even when its row is folded.
for(const row of document.querySelectorAll('.ffilter')){
 const chip=row.querySelector('.fchip.is-active[data-g]:not([data-g=""])')
 if(chip)row.querySelector('.ffilter__value').textContent=chip.textContent.trim()
}
