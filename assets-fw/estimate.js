if(type==='d') estimate()
function estimate(){
 const parts=[
  ['trek-magnitnyy-natyazhnoy','Магнитный трек, 3 м',3,2750],
  ['spot-povorotnyy-4000k-10w','Поворотные споты, 4 шт.',4,1450],
  ['blok-pitaniya-vstraivaemyy','Встраиваемый блок питания',1,1700],
  ['konnektor-vvod','Ввод питания',1,390]
 ]
 const total=parts.reduce((sum,[,,qty,price])=>sum+qty*price,0)
 const money=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ')+' ₽'
 const el=document.createElement('section')
 el.id='primer'
 el.setAttribute('aria-labelledby','estimate-title')
 el.innerHTML=`
 <div class="estimate-head"><h2 id="estimate-title">Из чего складывается стоимость магнитного освещения?</h2>
 <p>Стоимость системы зависит от длины трека, количества светильников и конфигурации оборудования.</p></div>
 <div class="estimate-grid">
 <div class="showroom">
 <div class="products05">${parts.map(([slug,title])=>'<img src="/filwerk/img/p/'+slug+'-1.jpg" alt="'+title+'" loading="lazy">').join('')}</div>
 <div class="gallery-info"><span id="part-id"></span><span id="part-name" aria-live="polite"></span>
 <button aria-label="Предыдущая позиция"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12H3m8-8-8 8 8 8"/></svg></button><button aria-label="Следующая позиция"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h18m-8-8 8 8-8 8"/></svg></button></div>
 </div>
 <div class="quote"><h3>Пример комплектации для пространства 18 м²</h3>
 <div class="breakdown">${parts.map(([,title,qty,price],i)=>'<button><span>0'+(i+1)+'</span>'+title+'<strong>'+money(price*qty)+'</strong></button>').join('')}</div>
 <div class="quote-total"><span>Предварительная стоимость оборудования</span><strong>${money(total)}</strong></div>
 <p>Пример комплектации. Итоговый состав оборудования и стоимость согласовываются индивидуально.</p>
 <a href="#podbor">Калькулятор комплекта <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20 20 4M5 4h15v15"/></svg></a>
 </div></div>`
 $('.compare').before(el)
 const buttons=all('.breakdown button'),images=all('.products05 img')
 let selected=-1
 function show(i){
  if(i===selected)return
  selected=i
  buttons.forEach((b,j)=>{
   b.setAttribute('aria-pressed',j===i)
   images[j].classList.toggle('shown',j===i)
   images[j].setAttribute('aria-hidden',j!==i)
  })
  $('#part-id').textContent='0'+(i+1)+' / 04'
  $('#part-name').textContent=parts[i][1]
 }
 show(0)
 buttons.forEach((b,i)=>{
  b.onclick=b.onfocus=()=>show(i)
  b.onpointermove=e=>{if(e.pointerType==='mouse')show(i)}
 })
 const shift=step=>show((selected+step+4)%4)
 all('.gallery-info button').forEach((b,i)=>b.onclick=()=>shift(i?1:-1))
 let x,y
 const photo=$('.showroom')
 photo.ontouchstart=e=>{x=e.touches[0].clientX;y=e.touches[0].clientY}
 photo.ontouchend=e=>{
  const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y
  if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5)shift(dx<0?1:-1)
 }
 function lock(){el.inert=document.body.classList.contains('modal-open')||$('header').classList.contains('opened')}
 const observer=new MutationObserver(lock)
 for(const target of [document.body,$('header')])observer.observe(target,{attributes:true,attributeFilter:['class']})
}
