if(type==='d'){
 const cards=[
  ['Статичные светильники','4000 и 3000 К · от 1 100 ₽','svetilniki/?kind=staticheskie','hero-1'],
  ['Магнитные треки','От 2 750 ₽/м','magnitnye-treki/','products/trek-gkl'],
  ['Управляемые Zigbee','3000–6000 К · от 1 400 ₽','svetilniki/?kind=upravlyaemye','p/spot-povorotnyy-3000-6000k-3'],
  ['Точечные GU10','От 350 ₽','svetilniki/?kind=staticheskie&form=form-gu10','hero-2'],
  ['Блоки питания','Встраиваемые и выносные','bloki-pitaniya/','p/blok-pitaniya-vstraivaemyy-1'],
  ['Комплектующие','Коннекторы и умный дом','komplektuyushchie/','products/konnektor']
 ]
 const arrow='<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14" stroke="currentColor" stroke-width="1.5"/></svg>'
 const block=document.createElement('section')
 block.id='kategorii'
 block.innerHTML=`<div class="range-head"><h2>Всё необходимое для магнитного трекового освещения</h2>
 <p>От шинопровода под ваш потолок до светильников, блоков питания и монтажных комплектующих.</p></div>
 <div class="range-grid">${cards.map(([name,detail,url,img])=>`<a href="/filwerk/katalog/${url}"><img loading="lazy" src="/filwerk/img/${img}.jpg" alt=""><b>${arrow}</b><span>${name}<small>${detail}</small></span></a>`).join('')}</div>
 <a class="range-more" href="/filwerk/katalog/">Перейти в каталог ${arrow}</a>`
 $('.compare').before(block)
 const lock=()=>block.inert=document.body.classList.contains('modal-open')||$('header').classList.contains('opened')
 const observer=new MutationObserver(lock)
 for(const target of [document.body,$('header')])observer.observe(target,{attributes:true,attributeFilter:['class']})
}
