import('./scroll-menu.js?v=af4e610da99f');
(()=>{
 const header=document.querySelector('header'),nav=header.querySelector('.inner-nav')
 const toggle=header.querySelector('.nav-toggle'),partners=nav.querySelector('.partners'),list=nav.querySelector('.partner-list')
 function submenu(show){
  list.hidden=!show
  partners.setAttribute('aria-expanded',String(show))
 }
 function open(show){
  submenu(false)
  nav.classList.toggle('expanded',show)
  toggle.setAttribute('aria-expanded',String(show))
 }
 toggle.onclick=()=>open(!nav.classList.contains('expanded'))
 partners.onclick=()=>submenu(list.hidden)
 document.addEventListener('click',e=>{if(!nav.contains(e.target)&&!toggle.contains(e.target))open(false)})
 document.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return
  if(!list.hidden){submenu(false);partners.focus()}
  else if(nav.classList.contains('expanded')){open(false);toggle.focus()}
 })
 header.addEventListener('focusout',e=>{if(e.relatedTarget&&!header.contains(e.relatedTarget))open(false)})
 matchMedia('(max-width:1050px)').addEventListener('change',()=>open(false))
})()
