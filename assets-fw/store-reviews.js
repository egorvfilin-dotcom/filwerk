export function prepareReviews(reviews){
 if(reviews?.querySelector(".revs-track")){
  reviews.querySelector('.revs-track').classList.add('stories')
  const ctrl=reviews.querySelector('.revs-ctrl')
  ctrl.classList.add('story-nav')
  ctrl.hidden=reviews.querySelectorAll('.rev-card').length<2
  reviews.querySelector('.revs-foot').before(ctrl)

  // На мобилке ссылка «Смотреть отзывы на Ozon» живёт под стрелками,
  // на десктопе остаётся в шапке блока рядом с заголовком.
  const link=reviews.querySelector('.revs-ozon')
  const intro=reviews.querySelector('.revs-head > div')
  if(link && intro){
   const mq=window.matchMedia('(max-width: 760px)')
   const place=()=>{
    if(mq.matches){
     if(link.previousElementSibling!==ctrl) ctrl.after(link)
     link.classList.add('revs-ozon--after-nav')
    }else{
     link.classList.remove('revs-ozon--after-nav')
     if(link.parentElement!==intro) intro.appendChild(link)
    }
   }
   place()
   if(!reviews.dataset.revLinkBound){
    reviews.dataset.revLinkBound='1'
    if(mq.addEventListener) mq.addEventListener('change',place)
    else if(mq.addListener) mq.addListener(place)
   }
  }
 }
}
