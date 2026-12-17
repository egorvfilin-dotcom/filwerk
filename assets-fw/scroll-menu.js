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
