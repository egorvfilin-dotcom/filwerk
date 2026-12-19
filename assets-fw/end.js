if(type==="d")loadHomeEnd().then(setupEnd).catch(console.error)
function setupEnd(){
 const end=$('#home-end')
 import('./footer-fit.js?v=153baa81f834')
 for(const slot of end.querySelectorAll('#o-kompanii .cert--empty')){
  slot.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 32 36"><path d="M22 31H5V3h15l7 7v9M20 3v8h7M10 15h11M10 20h6"/><circle cx="23" cy="24" r="5"/><path d="M20 28v6l3-2 3 2v-6"/></svg>')
 }
 document.fonts.ready.then(revealSections)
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

// Use the browser's actual line breaks. Restore the original text after the reveal.
function revealSections(){
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const emphasis=/^(Соберите систему освещения|Освещение, которое|Из чего складывается стоимость|Всё необходимое|Продуманный подход|От выбора освещения|Магнитное освещение|Что важно знать|Есть план пространства|Обсудим)/i
 function tone(el){
  const node=el.firstChild
  if(node?.nodeType!==3)return
  const prefix=node.data.match(emphasis)?.[0]
  if(!prefix)return
  const muted=document.createElement('span')
  muted.className='intro-tone'
  muted.append(node.splitText(prefix.length))
  el.append(muted)
 }
 if(reduce.matches||!window.IntersectionObserver||!Element.prototype.animate){
  document.querySelectorAll('h2').forEach(tone)
  return
 }
 function heading(el){
  const node=el.firstChild
  if(el.childNodes.length!==1||node.nodeType!==3)return
  const lines=[],range=new Range()
  for(const word of node.data.matchAll(/\S+/gu)){
   range.setStart(node,word.index)
   range.setEnd(node,word.index+word[0].length)
   const top=range.getBoundingClientRect().top
   if(!lines.length||Math.abs(lines.at(-1).top-top)>3)lines.push({top,start:word.index})
  }
  if(!lines.length)return
  const fragment=document.createDocumentFragment(),tasks=[]
  lines.forEach(({start},i)=>{
   const line=document.createElement('span')
   line.textContent=node.data.slice(i?start:0,lines[i+1]?.start)
   line.style.position='relative'
   fragment.append(line)
  })
  const spans=[...fragment.children]
  el.replaceChildren(fragment)
  spans.forEach((line,i)=>tasks.push(line.animate([
   {opacity:0,top:'.52em',filter:'blur(3px)'},{opacity:1,top:'0em',filter:'blur(0px)'}
  ],{duration:620,delay:95*i,easing:'cubic-bezier(.18,.75,.22,1)',fill:'backwards'}).finished))
  Promise.allSettled(tasks).then(()=>{el.replaceChildren(node);tone(el)})
 }
 function number(el){
  const text=el.textContent,match=text.match(/[0-9]+(?:[\u00a0\u202f ]\d{3})*(?:,\d+)?/)
  if(!match)return
  const target=Number(match[0].replace(/\s/g,'').replace(',','.'))
  const decimals=match[0].includes(',')?1:0
  const format=new Intl.NumberFormat('ru-RU',{minimumFractionDigits:decimals,maximumFractionDigits:decimals})
  const start=performance.now(),from=target===2021?2000:0
  el.setAttribute('aria-label',text)
  function tick(now){
   const t=Math.max(0,(now-start)/1050)
   if(t>=1||reduce.matches){el.textContent=text;el.removeAttribute('aria-label');return}
   el.textContent=text.replace(match[0],format.format(from+(target-from)*(1-(1-t)**3)))
   requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
 }
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(!entry.isIntersecting)continue
   const el=entry.target
   observer.unobserve(el)
   if(reduce.matches)continue
   if(el.tagName==='DT')number(el)
   else heading(el)
  }
 },{rootMargin:'0px 0px -6% 0px'})
 for(const el of document.querySelectorAll('#calc-head,#beam-heading,#estimate-title,#kategorii h2,#service-title,#order-title,#home-end h2,#o-kompanii dt'))observer.observe(el)
}
