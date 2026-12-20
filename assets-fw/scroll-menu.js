const bar=document.querySelector('body > header')
if(bar){
 const position=()=>Math.min(Math.max(0,scrollY),Math.max(0,document.documentElement.scrollHeight-innerHeight))
 let arrival
 function onFirstScreen(y){
  // The calculator is inserted from a template after navigation loads.
  if(!arrival && document.body.classList.contains('d'))arrival=document.querySelector('#podbor')
  return arrival ? arrival.getBoundingClientRect().top>bar.offsetHeight : y<innerHeight-bar.offsetHeight
 }
 let last=position(),travel=0
 function reveal(){
  bar.classList.remove('slid-away')
  travel=0
 }
 function update(){
  const y=position(),delta=y-last
  last=y
  if(y===0||bar.matches('.opened,:has([aria-expanded="true"],:focus-visible)')){
   reveal()
   return
  }
  if(!delta)return
  if(document.body.classList.contains('d')){
   if(delta>0){travel=0;bar.classList.add('slid-away')}
   else{
    travel=Math.min(0,travel+delta)
    if(travel<=-100)reveal()
   }
   return
  }
  if(Math.sign(travel)!==Math.sign(delta))travel=0
  travel+=delta
  if(travel<=-100)reveal()
  else if(delta>0 && onFirstScreen(y))travel=0
  else if(travel>=12 || (delta>0 && arrival))bar.classList.add('slid-away')
 }
 bar.classList.add('scroll-menu')
 bar.addEventListener('focusin',reveal)
 window.addEventListener('scroll',update,{passive:true})
 window.addEventListener('pageshow',()=>{last=position();reveal()})
}

const cart=bar?.querySelector('a[aria-label^="Корзина"]')
if(cart){
 cart.classList.add('bag')
 const badge=cart.querySelector('[data-cart-count]')||cart.appendChild(document.createElement('span'))
 function count(){
  let n=0
  try{n=Object.values(JSON.parse(localStorage.getItem('filwerk_cart')||'{}')).reduce((a,v)=>a+Number(v||0),0)}catch{}
  badge.hidden=!n
  badge.classList.toggle('is-empty',!n)
  badge.textContent=n
  cart.setAttribute('aria-label',n?'Корзина, товаров '+n:'Корзина')
 }
 count()
 for(const event of ['pageshow','storage'])window.addEventListener(event,count)
 document.addEventListener('cart:change',count)
}
