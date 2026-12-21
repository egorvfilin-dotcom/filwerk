const light=document.querySelector('#lamp')
function syncLight(){
 const on=sessionStorage.filLight==='on'
 document.body.classList.toggle('on',on)
 light.setAttribute('aria-checked',on)
 light.setAttribute('aria-label',light.firstElementChild.textContent=on?'Выключить свет':'Включить свет')
}
light.onclick=()=>{sessionStorage.filLight=document.body.matches('.on')?'off':'on';syncLight()}
syncLight()

function setupProductGallery(gallery){
 const main=gallery.querySelector('.buy__main')
 const thumbs=[...gallery.querySelectorAll('.thumb')]
 if(!main||thumbs.length<2)return
 const track=document.createElement('div')
 track.className='product-reel'
 track.tabIndex=0
 track.setAttribute('role','region')
 track.setAttribute('aria-label','Фотографии товара')
 main.before(track)
 const slides=thumbs.map((thumb,i)=>{
  const photo=i?new Image():main
  if(i)photo.src=thumb.dataset.src
  photo.alt=main.alt+(i?' — фото '+(i+1):'')
  photo.draggable=false
  track.append(photo)
  return photo
 })
 gallery.querySelector('.photo-list').hidden=true
 const count=document.createElement('output')
 count.className='photo-position'
 count.setAttribute('aria-live','polite')
 gallery.querySelector('.photo-controls').append(count)
 let index=0
 const offset=i=>Math.min(track.scrollWidth-track.clientWidth,slides[i].offsetLeft)
 function show(i){
  if(i===index&&count.value)return
  index=i
  count.value=(i+1)+' / '+slides.length
 }
 function move(step){
  show((index+step+slides.length)%slides.length)
  track.scrollTo({left:offset(index),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 }
 function sync(){
  show(slides.reduce((best,_,i)=>Math.abs(offset(i)-track.scrollLeft)<Math.abs(offset(best)-track.scrollLeft)?i:best,0))
 }
 let timer
 track.addEventListener('scroll',()=>{clearTimeout(timer);timer=setTimeout(sync,130)},{passive:true})
 gallery.querySelectorAll('.photo-arrow').forEach(button=>{
  button.setAttribute('aria-controls','product-reel')
  button.onclick=()=>move(Number(button.dataset.step))
 })
 track.id='product-reel'
 gallery.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault()
   move(e.key==='ArrowLeft'?-1:1)
  }
 })
 track.addEventListener('click',e=>{
  const target=slides.indexOf(e.target)
  if(target>=0&&target!==index)move(target-index)
 })
 show(0)
}
const productGallery=document.querySelector('.a .buy__gallery')
if(productGallery)setupProductGallery(productGallery)

// Product use and purchasing details, independent of price and stock updates.
function productUse(slug,name,specs){
 const watts=specs['Мощность']||''
 const angle=specs['Угол рассеивания']
 const tone=name.includes('Zigbee')?'Меняйте оттенок света от тёплого до холодного через умный дом.':
  name.includes('3000')?'Тёплый свет подойдёт для вечернего отдыха.':'Нейтральный белый свет подойдёт для повседневных дел.'
 const match='Пришлите фото или название модели трека. Проверим совместимость до оплаты.'
 const lamp='Для магнитных треков 48 В. '+match+(name.includes('Zigbee')?' Для управления через умный дом нужен совместимый Zigbee-хаб.':'')
 const joint='Перед заказом сверим тип и профиль вашего шинопровода. '+match
 const parts={
  'hab-zigbee':['Свет по сценарию','Объедините совместимые светильники в одну группу. Например, чтобы вечером менять освещение всей гостиной одной командой.','hub','Для устройств с поддержкой Zigbee. Пришлите названия моделей и укажите, какой системой умного дома пользуетесь. Проверим совместимость.'],
  'konnektor-gibkiy':['Поворот световой линии','Гибкий кабель соединяет два участка трека под углом. Так линию освещения можно продолжить вдоль соседней стены.','connector',joint],
  'konnektor-pryamoy':['Длинная линия из двух треков','Соединяет соседние участки шинопровода по прямой. Пригодится, если одного трека не хватает на всю длину коридора.',null,joint],
  'konnektor-vvod':['Питание для трека','Передаёт питание от выносного блока на шинопровод. Сам блок можно разместить отдельно от световой линии.',null,'Для трековой системы с выносным блоком питания. '+match],
  'komplekt-soediniteley-pryamyh':['Стыковка по прямой','Помогает состыковать два профиля в одну ровную линию над длинным столом или вдоль стены.',null,joint],
  'komplekt-soediniteley-uglovyh':['Аккуратный стык на повороте','Соединители помогают свести профили на углу. Пригодятся для Г-образного трека или прямоугольного контура.',null,joint],
  'ugol-90':['Поворот на 90°','Помогает провести трек вдоль двух смежных стен, например над угловой кухонной столешницей.',null,'Для передачи питания на повороте используется гибкий токовый коннектор. '+match]
 }
 if(parts[slug])return parts[slug]
 if(slug.startsWith('blok-pitaniya-')){
  const built=name.includes('встраиваемый')
  return [built?'Блок внутри трека':'Питание за пределами трека',built?'Блок устанавливается вровень с треком. Так на потолке не будет отдельного корпуса для блока питания.':'Блок размещается отдельно от трека. Вся длина шинопровода остаётся свободной для светильников.',built?'power':null,'Для системы 48 В. '+(watts?'Мощность блока — '+watts+'. ':'')+(built?'Проверим, подходит ли блок к вашему треку.':'Для подключения к треку нужен ввод питания.')+' Пришлите список светильников, чтобы мы проверили нагрузку.']
 }
 if(slug.startsWith('trek-')){
  const stretch=name.includes('натяжного')
  const board=name.includes('ГКЛ')
  return [stretch?'Свет в натяжном потолке':board?'Трек в плоскости потолка':'Свет без ниши в потолке',stretch?'Профиль объединяет крепление полотна и трек. Расставьте светильники вдоль линии и меняйте их положение вместе с расстановкой мебели.':board?'Встройте профиль в гипсокартон, чтобы на потолке осталась тонкая линия. Вдоль неё можно сочетать общий свет и точечные акценты.':'Закрепите трек на поверхности потолка или опустите его на подвесах ближе к столу. Светильники можно перемещать вдоль профиля.',stretch||board?'interior-lit0':'rail','Для магнитных светильников 48 В. Подберём соединители под ваш профиль и проверим мощность блока питания.']
 }
 if(!name.includes('Светильник'))return null
 const beam=angle?'Луч '+angle:'Узкий луч'
 if(name.includes('подвесной'))return ['Свет над столом','Подвес выделяет обеденный стол или барную стойку. '+beam+' направляет свет на столешницу. '+tone,'interior-lit0',lamp]
 if(name.includes('угловой'))return ['Свет на повороте','Угловой модуль продолжает световую линию на стыке двух треков. Подойдёт для подсветки угловой кухни. '+tone,null,lamp]
 if(name.includes('линзами'))return name.includes('поворотный')?
 ['Акцент на стене','Разверните модуль к картине или витрине. Если поменяете экспозицию, направление света можно изменить прямо на треке. '+tone,null,lamp]:
 ['Направленный свет сверху','Ряд линз направляет свет вниз на столешницу или остров. '+beam+' помогает выделить рабочую поверхность. '+tone,null,lamp]
 if(name.includes('поворотный'))return ['Свет для деталей','Направьте свет на картину, книжную полку или фактурную стену. '+beam+' выделит детали, а поворотный корпус позволит сместить акцент, не переставляя светильник.',name.includes('белый')?null:'zigbee',lamp]
 if(name.includes('777')||name.includes('780'))return ['Мягкий свет для комнаты','Широкий угол рассеивания помогает осветить зону отдыха целиком, от дивана до журнального столика. '+tone,null,lamp]
 return ['Ровный свет вдоль трека','Матовый рассеиватель даёт сплошную полосу света. Расположите модуль над рабочей поверхностью или вдоль прохода. '+tone,'static',lamp]
}

function setupDetails(section){
 const name=document.querySelector('.buy__h1')?.textContent.replace(/\s+/g,' ')
 const slug=location.pathname.split('/').filter(s=>s&&s!=='index.html').pop()
 const specs=Object.fromEntries([...section.querySelectorAll('.spec')].map(row=>[row.querySelector('dt').textContent.trim(),row.querySelector('dd').textContent.trim()]))
 const content=name&&productUse(slug,name,specs)
 if(!content)return
 const [title,text,image,compat]=content
 const feature=document.createElement('div')
 feature.className='product-use'
 feature.innerHTML='<div><h2></h2><p></p></div><img loading="lazy" alt="">'
 feature.querySelector('h2').textContent=title
 feature.querySelector('p').textContent=text
 const photo=feature.querySelector('img')
 if(image)photo.src='/filwerk/assets-fw/'+image+(image.startsWith('interior-')?'':'-lit')+'.webp'
 else{
  photo.src=document.querySelector('#mainPhoto').src
  const surface=document.createElement('div')
  surface.className='product-use__surface'
  photo.replaceWith(surface)
  surface.append(photo)
  photo.className='product-use__item'
 }
 const notes=document.createElement('div')
 notes.className='product-info'
 function fold(label,paragraphs){
  const item=document.createElement('details')
  const summary=document.createElement('summary')
  summary.textContent=label
  item.append(summary)
  paragraphs.forEach(copy=>{
   const line=document.createElement('p')
   line.textContent=copy
   item.append(line)
  })
  notes.append(item)
  return item
 }
 fold('Совместимость',[compat])
 // One entry per verified document: {title, file, products: [product slugs]}.
 const certificates=[]
 const documents=certificates.filter(doc=>doc.products.includes(slug))
 if(!documents.length){
  fold('Сертификаты',['Сертификаты появятся здесь позже.'])
 }else{
  const panel=fold('Сертификаты',[])
  for(const doc of documents){
   const anchor=document.createElement('a')
   anchor.href='/filwerk/certificates/'+encodeURIComponent(doc.file)
   anchor.textContent=doc.title
   anchor.target='_blank'
   anchor.rel='noopener'
   const row=document.createElement('div')
   row.append(anchor)
   panel.append(row)
  }
 }
 const delivery=fold('Доставка и оплата',[
  'Доставляем по России и СНГ через СДЭК в пункт выдачи или курьером до двери. От 60 000 ₽ доставка бесплатная.',
  'Оплата онлайн после согласования комплекта и стоимости. ИП и юридические лица могут оплатить заказ по счёту.'
 ])
 const link=document.createElement('a')
 link.href='/filwerk/dostavka-i-oplata/'
 link.textContent='Подробнее о доставке и оплате'
 delivery.append(link)
 const guarantee=section.textContent.match(/Гарантия\s+\d+\s+\S+?\./)
 if(guarantee)delivery.querySelector('p:last-of-type').append(' '+guarantee[0])
 section.replaceChildren(feature,...section.querySelectorAll(':scope > .buy__specs'),notes)
 section.classList.add('product-details')
}
const productDetails=document.querySelector('body.product #details')
if(productDetails)setupDetails(productDetails)
