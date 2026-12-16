// The preview consumes the original build, including the Ozon selection and metrics.
async function loadHomeEnd(){
 const source=document.querySelector('#original-end').content
 const end=document.createElement('div')
 end.id='home-end'
 for(const selector of ['#o-kompanii','#otzyvy','#faq','#zayavka','#kontakty','footer.ftr']){
  const block=source.querySelector(selector)
  if(block)end.append(block)
 }
 for(const node of end.querySelectorAll('[src],[href]')){
  const attr=node.hasAttribute('src')?'src':'href'
  const path=node.getAttribute(attr)
  if(path.startsWith('./#'))node.setAttribute(attr,path.slice(2))
  else if(path==='./podbor')node.setAttribute(attr,'/filwerk/podbor/')
  else if(path.startsWith('./'))node.setAttribute(attr,'/filwerk/'+path.slice(2))
 }
 const contacts=end.querySelector('#kontakty .wrap')
 const intro=document.createElement('div')
 intro.className='contact-intro'
 const lead=contacts.querySelector('.sec__lead')
 contacts.querySelector('h2').textContent='Обсудим ваш проект?'
 lead.textContent='Подберём освещение по вашему плану и ответим на вопросы о заказе.'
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
  if(card.hostname==='www.ozon.ru'){
   head.textContent='Ozon'
   value.textContent='Магазин и отзывы'
  }
  const path=symbols[card.hostname]||symbols[head.textContent]||'M2 5h20v14H2ZM2 6l10 8L22 6'
  card.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'"/></svg>')
 }
 const foot=end.querySelector('footer')
 foot.id='podval'
 foot.insertAdjacentHTML('beforeend','<div class="last-scene"><strong>FILWERK</strong></div>')
 const reviews=end.querySelector('#otzyvy')
 if(reviews){
  reviews.querySelector('.revs-track').classList.add('stories')
  const ctrl=reviews.querySelector('.revs-ctrl')
  ctrl.classList.add('story-nav')
  ctrl.firstElementChild.after(document.createElement('output'))
  reviews.querySelector('.revs-foot').before(ctrl)
 }
 for(const btn of end.querySelectorAll('[data-call]'))btn.onclick=()=>$('[data-call]').click()
 const form=end.querySelector('form')
 form.addEventListener('submit',event=>event.preventDefault())
 form.querySelector('button').insertAdjacentHTML('afterend','<p class="demo-note">Демо-форма. Для отправки проекта используйте Telegram.</p>')
 $('footer').remove()
 $('.compare').before(end)
 const target=location.hash.slice(1)
 if(target&&end.contains(document.getElementById(target)))document.getElementById(target).scrollIntoView()
 await import('/filwerk/main.js')
}
