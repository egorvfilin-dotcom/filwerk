export function prepareReviews(reviews){
 if(reviews?.querySelector(".revs-track")){
  reviews.querySelector('.revs-track').classList.add('stories')
  const ctrl=reviews.querySelector('.revs-ctrl')
  ctrl.classList.add('story-nav')
  ctrl.hidden=reviews.querySelectorAll('.rev-card').length<2
  const foot=reviews.querySelector('.revs-foot')
  foot.before(ctrl)
  reviews.querySelector('.revs-head > div').append(foot)
 }
}
