(()=>{
 const root=document.querySelector('.interior')
 const room=document.body.classList.contains('layout-b')?1:0
 for(const prefix of ['d',['','n','c'][sessionStorage.filLevel||0]]){
  const photo=new Image()
  photo.alt=''
  photo.src='/filwerk/assets-fw/'+prefix+room+'.jpg'
  root.append(photo)
 }
 const slider=root.querySelector('.compare-light')
 if(!slider)return
 function display(){
  root.querySelector(".day").hidden=slider.value*root.clientWidth/100<100
  root.querySelector(".night").hidden=(100-slider.value)*root.clientWidth/100<100
  root.style.setProperty('--pos',slider.value+'%')
  slider.setAttribute('aria-valuetext','Дневной свет '+slider.value+'%, вечерний '+(100-slider.value)+'%')
 }
 slider.oninput=display
 new ResizeObserver(display).observe(root)
 light.addEventListener('click',()=>{
  slider.value=document.body.classList.contains('on')?0:100
  display()
 })
 display()
})()
