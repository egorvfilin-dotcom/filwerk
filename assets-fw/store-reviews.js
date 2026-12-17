export function prepareReviews(reviews){
 if(reviews?.querySelector(".revs-track")){
  reviews.querySelector('.revs-track').classList.add('stories')
  const ctrl=reviews.querySelector('.revs-ctrl')
  ctrl.classList.add('story-nav')
  ctrl.hidden=reviews.querySelectorAll('.rev-card').length<2
  reviews.querySelector('.revs-foot').before(ctrl)
 }
}
