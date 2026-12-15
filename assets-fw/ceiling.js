(()=>{
 const room=document.querySelector('.interior')
 if(room)for(const prefix of ['d',['','n','c'][sessionStorage.filLevel||0]]){
  const photo=new Image()
  photo.alt=''
  photo.src='/filwerk/assets-fw/'+prefix+'1.jpg'
  room.append(photo)
 }
 const buttons=[...document.querySelectorAll('.switches button')]
 function choose(current){
  buttons.forEach(button=>{
   button.setAttribute('aria-pressed',button===current)
   document.getElementById(button.getAttribute('aria-controls')).hidden=button!==current
  })
 }
 if(buttons.length)choose(buttons[0])
 buttons.forEach(button=>button.onclick=()=>choose(button))
})()
