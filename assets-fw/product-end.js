const end=document.querySelector('#home-end')
function setupContacts(contacts){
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
}
function setupFooter(){
 const foot=end.querySelector('footer')
 foot.id='podval'
 import('./footer-fit.js?v=60220717e3a6')
 foot.insertAdjacentHTML('beforeend','<div class="last-scene"><strong>FILWERK</strong></div>')
}
const contactsBlock=end.querySelector('#kontakty')
if(contactsBlock)setupContacts(contactsBlock.querySelector('.wrap'))
setupFooter()
const roomPhoto=new Image()
roomPhoto.alt=''
roomPhoto.loading='lazy'
end.querySelector('.last-scene').prepend(roomPhoto)
const reveal=new IntersectionObserver(([entry])=>{
 if(entry.isIntersecting){entry.target.classList.add('lit');reveal.disconnect()}
})
if(contactsBlock)reveal.observe(contactsBlock)

function syncScene(){
 const level=sessionStorage.filLevel||0
 const prefix=document.body.classList.contains('on')?['','n','c'][level]:'d'
 roomPhoto.src='/filwerk/assets-fw/interior-'+(document.body.classList.contains('on')?'lit':'day')+'1.webp'
 document.body.style.setProperty('--beam',['#ffbd68','#ffefcc','#b6d9ff'][level])
 document.body.style.setProperty('--plan','url("/filwerk/assets-fw/'+prefix+'0.jpg")')
}
light.addEventListener('click',syncScene)
syncScene()

const storeReviews=document.querySelector('#reviews [data-revs-track]')
if(storeReviews)import('./store-reviews.js?v=60220717e3a6').then(({prepareReviews})=>prepareReviews(storeReviews.closest('#reviews')))
