// Collapse the two link lists only on short viewports. Move the existing links,
// keeping their URLs, order and event handlers intact.
const groups=[...document.querySelectorAll('#podval .ftr__col:not(.ftr__col--req)')].filter(col=>col.querySelector('.ftr__head'))
const compact=matchMedia('(max-width:760px) and (max-height:720px), (max-height:540px)')
function fitLinks(){
 for(const col of groups){
  const details=col.querySelector('details')
  if(compact.matches&&!details){
   const fold=document.createElement('details'),label=document.createElement('summary')
   label.append(col.querySelector('.ftr__head'))
   fold.append(label,...col.childNodes)
   col.append(fold)
  }else if(!compact.matches&&details){
   details.querySelector('summary').replaceWith(details.querySelector('.ftr__head'))
   details.replaceWith(...details.childNodes)
  }
 }
}
compact.addEventListener('change',fitLinks)
fitLinks()
