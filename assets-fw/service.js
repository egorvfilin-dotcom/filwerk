if(type==='d'){
 $('.compare').before($('#service-template').content.cloneNode(true))
 const section=$('#pochemu')
 function syncService(){
  section.inert=document.body.classList.contains('modal-open')||$('header').classList.contains('opened')
 }
 const observer=new MutationObserver(syncService)
 for(const target of [document.body,$('header')])observer.observe(target,{attributes:true,attributeFilter:['class']})
 syncService()
}
