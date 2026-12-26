if(document.querySelector('header .inner-nav')||document.body.classList.contains('d')){
 import('./scroll-menu.js?v=60220717e3a6')
 setupNavigation()
}
function setupNavigation(){
 const {categories,nav}=window.filMenu
 const lamps=categories[1]
 lamps.links=lamps.links.filter(x=>window.menuPhotos[x.url])
 const header=document.querySelector('body > header')
 const inner=!!header.querySelector('.inner-nav')
 const panel=inner?document.createElement('aside'):header.querySelector('aside')
 const menu=header.querySelector('#menu')
 const $=s=>panel.querySelector(s)
 const all=s=>[...document.querySelectorAll(s)]
 header.classList.add('catalog-host')
 panel.hidden=true
 menu.setAttribute('aria-expanded','false')
 const mobile=matchMedia('(max-width: 1050px)')
 const link=({url,title})=>'<a href="'+url+'">'+title+'</a>'
 const partner=nav.find(x=>x.links.length)
 const arrow='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>'
 const names=categories.map((c,i)=>i===1?'Светильники':c.title)
 const calculator='<a class="calculate" href="/filwerk/podbor/">Рассчитать комплект '+arrow+'</a>'
 const viewAll='<a class="view-all" href="/filwerk/katalog/">Весь каталог '+arrow+'</a>'
 const navHTML=nav.map(x=>x.url?link(x):'<button class="partners" aria-expanded="false">'+x.title+'<svg viewBox="0 0 20 20"><path d="M4 7l6 6 6-6"/></svg></button>').join('')
 if(!inner)header.querySelector('nav').innerHTML=navHTML
 if(!inner)header.insertAdjacentHTML('beforeend','<button id="burger" aria-label="Меню сайта" aria-expanded="false"><svg viewBox="0 0 24 24"><path d="M3 8h18M3 16h18"/></svg></button>')
 header.append(panel)
 panel.addEventListener("click",e=>{if(e.target.closest(".calculate"))close()})
 header.insertAdjacentHTML('afterend','<div class="veil" hidden></div>')
 const burger=header.querySelector('#burger,.nav-toggle'),partners=header.querySelector('nav .partners'),veil=header.nextElementSibling
 burger.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8h18"/><path d="M3 16h18"/></svg>'
 panel.id='navigation-panel'
 menu.setAttribute('aria-controls',panel.id)
 if(!inner)burger.setAttribute('aria-controls',panel.id)
 if(!inner)partners.setAttribute('aria-controls',panel.id)

 const compact=()=>header.classList.toggle('compact',scrollY>45)
 addEventListener('scroll',compact,{passive:true});compact()
 let current=null,category=1
 function close(restore=false){
  if(!current)return
  const last=current
  current=null
  last.setAttribute('aria-expanded','false')
  panel.hidden=veil.hidden=true
  header.classList.remove('opened')
  for(const el of all('main,footer,.compare,#podbor'))el.inert=false
  if(restore)last.focus({preventScroll:true})
 }
 function choose(index){
  category=index
  const item=categories[index]
  const groups=[...new Set(item.links.map(x=>x.group))]
  const container=$('.detail')
  const go='<a class="collection" href="'+item.url+'">'+names[index]+arrow+'</a>'
  const back='<button class="back">'+arrow+' Каталог</button>'
  const tabs=groups.map((g,i)=>'<button data-group="'+i+'" aria-pressed="'+(i===0)+'">'+g.replace('Статичные ','').replace('Управляемые ','')+'</button>').join('')
  container.innerHTML=back+go+'<div class="groups">'+tabs+'</div><div class="sublist"></div>'
  $('.photo').innerHTML='<a href="'+item.url+'"><img alt="'+item.title+'" src="'+item.image+'"></a>'
  function setGroup(i){
   all('.groups button').forEach((el,j)=>el.setAttribute('aria-pressed',j===i))
   const entries=item.links.filter(x=>x.group===groups[i])
   $('.sublist').innerHTML=entries.map(link).join('')
   function preview(entry){
    const photo=$('.photo a')
    photo.href=entry.url
    photo.firstChild.src=window.menuPhotos[entry.url]
    photo.firstChild.alt=entry.title
   }
   preview(entries.find(x=>x.title==='Поворотные')||entries[0])
   all('.sublist a').forEach((el,j)=>{
    el.onmouseenter=el.onfocus=()=>preview(entries[j])
   })
  }
  all('.groups button').forEach((el,i)=>el.onclick=()=>setGroup(i))
  setGroup(0)
  all('.families button').forEach((el,i)=>el.setAttribute('aria-pressed',i===index))
  $('.back').onclick=backToList
 }
 function backToList(){
  panel.classList.remove('drill')
  panel.scrollTop=0
  all('.families button')[category].focus({preventScroll:true})
 }
 function open(trigger){
  if(current===trigger)return close(true)
  close()
  current=trigger
  trigger.setAttribute('aria-expanded','true')
  header.classList.add('opened')
  panel.hidden=veil.hidden=false
  panel.scrollTop=0
  for(const el of all('main,footer,.compare,#podbor'))el.inert=true
  const catalog=trigger===menu
  panel.className=catalog?'catalog-panel':'links-panel'
  panel.setAttribute('aria-label',catalog?'Каталог':trigger===burger?'Меню сайта':partner.title)
  if(catalog){
   panel.innerHTML='<div class="families">'+names.map((n,i)=>'<button><img alt="" src="'+categories[i].image+'">'+n+arrow+'</button>').join('')+viewAll+'</div><div class="detail"></div><div class="photo"></div><div class="menu-base">'+calculator+'<button class="dismiss">Закрыть ×</button></div>'
   choose(category)
   all('.families button').forEach((el,i)=>el.onclick=()=>{
    choose(i)
    if(mobile.matches){panel.classList.add('drill');panel.scrollTop=0;$('.back').focus({preventScroll:true})}
   })
  }else if(trigger===partners){
   panel.style.setProperty('--start',partners.offsetLeft+'px')
   panel.innerHTML=partner.links.map(link).join('')
  }else{
   panel.innerHTML=navHTML
   const sub=$('.partners')
   sub.insertAdjacentHTML('afterend','<div class="collab" hidden>'+partner.links.map(link).join('')+'</div>')
   sub.onclick=()=>{const el=$('.collab');el.hidden=!el.hidden;sub.setAttribute('aria-expanded',!el.hidden)}
  }
  if($('.dismiss'))$('.dismiss').onclick=()=>close(true)
  if(trigger.matches(':focus-visible'))panel.querySelector('button,a').focus({preventScroll:true})
 }
 menu.onclick=event=>{
  if(event.ctrlKey||event.metaKey||event.shiftKey)return
  event.preventDefault()
  open(menu)
 }
 for(const el of [burger,partners]){
  if(inner)el.addEventListener('click',()=>close())
  else el.onclick=()=>open(el)
 }
 veil.onclick=()=>close(true)
 document.addEventListener('keydown',e=>{
  if(!current)return
  if(e.key==='Escape'){
   if(panel.classList.contains('drill'))backToList()
   else close(true)
  }
  if(e.key==='Tab'){
   const els=all('header button,header a').filter(el=>el.offsetWidth)
   if(e.shiftKey&&document.activeElement===els[0]){e.preventDefault();els.at(-1).focus()}
   else if(!e.shiftKey&&document.activeElement===els.at(-1)){e.preventDefault();els[0].focus()}
  }
 })
 mobile.addEventListener('change',()=>close())
 window.addEventListener('pagehide',()=>close())
}

// Smooth discrete mouse-wheel steps. Leave touchpads, overlays and nested scrollers native.
;(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let target, frame, last
  function stop() {
    cancelAnimationFrame(frame)
    frame = 0
  }
  function tick(now) {
    const delta = target - scrollY
    if (reduced.matches || Math.abs(delta) < 1 || Math.abs(scrollY-last)>1) return stop()
    const before = scrollY
    window.scrollTo({top: Math.abs(delta)<5 ? target : before + .23*delta, behavior:'instant'})
    last = scrollY
    if (last === before) return stop()
    frame = requestAnimationFrame(tick)
  }
  window.addEventListener('wheel', e => {
    if (reduced.matches || e.defaultPrevented || !e.cancelable || e.ctrlKey || e.metaKey || e.shiftKey || e.deltaX || !e.deltaY ||
        (e.deltaMode===0 && (Math.abs(e.deltaY)<80 || !Number.isInteger(e.deltaY))) ||
        e.deltaMode===2 || document.querySelector('dialog[open]')) return stop()
    for (let el=e.target; el && el!==document.documentElement; el=el.parentElement) {
      const flow=getComputedStyle(el).overflowY
      if ((flow==='auto'||flow==='scroll') && el.scrollHeight>el.clientHeight || el===document.body && flow==='hidden') return stop()
    }
    const dy=e.deltaY*(e.deltaMode===1?32:1)
    if (!frame || (target-scrollY)*dy<0) target=scrollY
    target=Math.max(0,Math.min(document.scrollingElement.scrollHeight-innerHeight,target+dy))
    e.preventDefault()
    last=scrollY
    if (!frame) frame=requestAnimationFrame(tick)
  },{passive:false})
  for (const type of ['pointerdown','touchstart','keydown','hashchange']) window.addEventListener(type,stop,{passive:true})
})()
