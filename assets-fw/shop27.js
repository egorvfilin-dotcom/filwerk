(()=>{
 const filters=document.querySelector('main .cat-filters')
 if(filters){
  const grid=document.querySelector('.cat-results .prods')
  const cards=[...grid.querySelectorAll('.prod')]
  const bar=document.createElement('div')
  bar.className='shop-bar'
  const root=location.pathname.split('/katalog')[0]+'/katalog/'
  const sections={'':'Все','magnitnye-treki':'Магнитные треки',svetilniki:'Светильники','bloki-pitaniya':'Блоки питания',komplektuyushchie:'Комплектующие',vstraivaemye:'Встраиваемые','umnyy-dom':'Умный дом'}
  bar.innerHTML='<nav aria-label="Категории товаров"></nav><div><button aria-expanded="false" aria-controls="cards">Фильтры</button><select aria-label="Сортировка"><option value="0">Сортировка</option><option value="1">Сначала дешевле</option><option value="-1">Сначала дороже</option></select><output></output></div>'
  const nav=bar.querySelector('nav')
  for(const [key,title] of Object.entries(sections)){
   const a=document.createElement('a')
   a.href=root+(key?key+'/':'')
   a.textContent=title
   if(location.pathname.replace(/index.html$/,'')===a.pathname)a.setAttribute('aria-current','page')
   nav.append(a)
  }
  filters.before(bar)
  const current=nav.querySelector('[aria-current]')
  if(current)nav.scrollLeft=current.offsetLeft-nav.offsetLeft-30
  const toggle=bar.querySelector('button')
  toggle.hidden=!filters.querySelector('button')
  function expand(show){
   filters.hidden=!show
   toggle.setAttribute('aria-expanded',show)
  }
  expand(location.hash==='#cards')
  toggle.onclick=()=>expand(filters.hidden)
  const count=()=>bar.querySelector('output').textContent='Товаров: '+cards.filter(c=>!c.hidden).length
  count()
  filters.addEventListener('click',()=>queueMicrotask(count))
  const price=c=>Number(c.querySelector('.prod__price').textContent.replace(/\D/g,''))
  bar.querySelector('select').onchange=e=>grid.append(...cards.slice().sort((a,b)=>+e.target.value*(price(a)-price(b))))
  const info=document.createElement('details')
  info.className='shop-info'
  info.innerHTML='<summary>О разделе</summary>'
  for(const intro of document.querySelectorAll('main [data-intro]')){
   for(const p of intro.querySelectorAll('p'))if(p.textContent.includes('раздел слева'))p.textContent=p.textContent.replace('раздел слева','раздел')
   info.append(intro)
  }
  document.querySelector('.hero').after(info)
 }
 const photo=document.querySelector('#mainPhoto')
 const thumbs=[...document.querySelectorAll('.buy__thumbs .thumb')]
 if(photo&&thumbs.length>1){
  const frame=document.createElement('div')
  frame.className='shop-frame'
  const peek=document.createElement('button')
  peek.setAttribute('aria-label','Показать следующее фото')
  const img=new Image()
  img.alt=''
  peek.append(img)
  photo.before(frame)
  frame.append(photo,peek)
  const active=()=>Math.max(0,thumbs.findIndex(t=>t.classList.contains('is-active')))
  const move=step=>thumbs[(active()+step+thumbs.length)%thumbs.length].click()
  function update(){
   img.src=thumbs[(active()+1)%thumbs.length].dataset.src
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)frame.animate([{opacity:.55},{opacity:1}],{duration:260})
  }
  thumbs.forEach(t=>t.addEventListener('click',()=>queueMicrotask(update)))
  update()
  peek.onclick=()=>move(1)
  let start
  frame.addEventListener('touchstart',e=>start=e.touches.length===1?e.touches[0]:null,{passive:true})
  frame.addEventListener('touchend',e=>{
   if(!start)return
   const dx=e.changedTouches[0].clientX-start.clientX
   if(Math.abs(dx)>Math.max(45,Math.abs(e.changedTouches[0].clientY-start.clientY)))move(dx<0?1:-1)
   start=null
  })
 }
})()
