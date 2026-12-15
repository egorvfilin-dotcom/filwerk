if(type==='d' && $('.q__body')) mountCalc()
function mountCalc(){
 const root=$('#podbor'),quiz=$('.q-host'),title=$('.q__title'),body=$('.q__body')
 const reduce=matchMedia('(prefers-reduced-motion:reduce)')
 const svg=(view,paths)=>'<svg aria-hidden="true" viewBox="'+view+'">'+paths+'</svg>'
 const rail=$('.rail')
 rail.innerHTML=svg('0 0 480 230',`
 <defs>
  <linearGradient id="housing"><stop stop-color="#111"/><stop offset=".28" stop-color="#474746"/><stop offset=".84" stop-color="#171716"/><stop offset="1" stop-color="#080808"/></linearGradient>
  <linearGradient id="beam" x2="0" y2="1"><stop stop-color="var(--glow)" stop-opacity=".64"/><stop offset="1" stop-color="var(--glow)" stop-opacity="0"/></linearGradient>
  <filter id="soft" x="-80%" y="-50%" width="260%" height="200%"><feGaussianBlur stdDeviation="7"/></filter>
  <g id="cylinder">
   <path d="M-4 0h8v16h-8z" fill="#141414"/>
   <rect x="-14" y="12" width="28" height="48" rx="4" fill="url(#housing)"/>
   <ellipse cy="59" rx="14" ry="4" fill="#131313"/>
   <ellipse cy="59" rx="11" ry="3" fill="var(--lamp)"/>
   <path d="M-10 60H10L60 188H-60Z" fill="url(#beam)" filter="url(#soft)"/>
  </g>
 </defs>
 <path d="M16 74L450 9l13 6L28 82Z" fill="#555554"/>
 <path d="M28 82L463 15v11L28 94Z" fill="#101010"/>
 <path d="M16 74l12 8v12l-12-9Z" fill="#282828"/>
 <path d="M172 69l141-22v5L172 74Z" fill="var(--lamp)"/>
 <path d="M172 69l141-22 8 45-156 25Z" fill="url(#beam)" filter="url(#soft)"/>
 <use href="#cylinder" transform="translate(97 81) rotate(19)"/>
 <use href="#cylinder" transform="translate(352 42) rotate(-13) scale(.91)"/>
 <use href="#cylinder" transform="translate(411 33) rotate(-4) scale(.88)"/>
 `)
 title.tabIndex=-1
 $('.q__step').setAttribute('aria-live','polite')
 let prev='',pending=false
 function illuminate(value){
  if(value)rail.dataset.light=value
  else delete rail.dataset.light
 }
 function decorate(){
  const key=$('.q__step').textContent+title.textContent
  let choice=''
  try{choice=JSON.parse(localStorage.getItem('filwerk-calc-v2'))?.room?.light}catch{}
  illuminate(choice)
  const warning=body.querySelector('.q__res-notes:not(.q__res-notes--group) li+li')
  if(warning && !warning.classList.contains('deficit')){
   warning.classList.add('deficit')
   body.querySelector('.q__res-group')?.before(warning.parentElement)
  }
  const opts=all('.q__opts button')
  for(const btn of opts){
   if(btn.querySelector('.swatch'))continue
   const v=btn.dataset.opt
   if(['warm','neutral','smart'].includes(v)){
    btn.onmouseenter=btn.onfocus=()=>illuminate(v)
    btn.onmouseleave=btn.onblur=()=>illuminate(choice)
   }
   const lines=Array.from({length:Number(v)||0},(_,i)=>{
    const y=30+(i-(Number(v)-1)/2)*12
    return '<path d="M9 '+y+'h92" stroke-width="4"/><path d="M26 '+y+'h20m24 0h15" stroke-width="2" stroke="var(--lamp)"/>'
   })
   btn.insertAdjacentHTML('afterbegin','<span aria-hidden="true" class="swatch">'+(lines.length?svg('0 0 110 60',lines.join('')):'')+'</span>')
  }
  for(const el of all('.q__opt,.qbuild__chip'))el.setAttribute('aria-pressed',el.classList.contains('is-active'))
  const area=$('[data-q-area]')
  if(area)area.setAttribute('aria-label','Площадь помещения в квадратных метрах')
  if(key!==prev){
   if(prev){
    const y=quiz.getBoundingClientRect().top
    if(y<70||y>innerHeight*.32)quiz.scrollIntoView({block:'start'})
    if(!area)title.focus({preventScroll:true})
   }
   if(!reduce.matches)body.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:280,easing:'ease-out'})
   prev=key
  }
  pending=false
 }
 new MutationObserver(decorate).observe(body,{childList:true})
 quiz.addEventListener('click',e=>{
  if(pending){e.stopImmediatePropagation();return}
  if(e.target.closest('[data-opt]'))pending=true
 },true)
 decorate()
 const modal=$('[data-call-modal]')
 modal.querySelector('[data-cm-input]').addEventListener('input',e=>e.target.classList.remove('is-error'))
 modal.addEventListener('change',e=>{
  if(e.target.name!=='contactMethod')return
  const telegram=e.target.value==='telegram'
  const input=modal.querySelector('[data-cm-input]')
  input.type=telegram?'text':'tel'
  input.placeholder=telegram?'@username или номер телефона':'+7 (___) ___-__-__'
  modal.querySelector('[data-cm-label]').textContent=telegram?'Telegram':'Номер телефона'
 })
 new MutationObserver(()=>{
  const opened=modal.classList.contains('is-open')
  for(const el of all('header,main,footer,.compare,#podbor'))el.inert=opened
  if(!opened)$('[data-call]').focus({preventScroll:true})
 }).observe(modal,{attributes:true,attributeFilter:['class']})
}
