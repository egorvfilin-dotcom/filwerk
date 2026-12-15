(()=>{
 const room=document.querySelector('.room')
 const index=document.body.matches('.ship-c')?1:0
 for(const prefix of ['d',['','n','c'][sessionStorage.filLevel||0]]){
  const photo=new Image()
  photo.alt=''
  photo.src='/filwerk/assets-fw/'+prefix+index+'.jpg'
  room.append(photo)
 }
})()
