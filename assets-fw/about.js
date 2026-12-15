(()=>{
 const room=document.querySelector('.room')
 const index=document.body.matches('.about-b')?1:0
 for(const prefix of ['d',['','n','c'][sessionStorage.filLevel||0]]){
  const photo=new Image()
  photo.alt=''
  photo.src='/filwerk/assets-fw/'+prefix+index+'.jpg'
  room.append(photo)
 }
})()
;(()=>{
 const paths=[
 'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16M8 14h2m4 0h2m-8 3h2',
 'M4 8h16l1 13H3zM8 10V6a4 4 0 0 1 8 0v4',
 'M21 11a9 8 0 0 1-9 8l-8 2 1.5-5A9 8 0 1 1 21 11ZM8 10h8m-8 4h5',
 'M12 2 3.5 5v6c0 6 5 9 8.5 11 3.5-2 8.5-5 8.5-11V5zM8 12l3 3 5-6'
 ]
 document.querySelectorAll('.about-d .ab-nums>div').forEach((el,i)=>el.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[i]+'"/></svg>'))
})()
