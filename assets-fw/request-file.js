(()=>{
 const input=document.querySelector('main .file input[type=file]')
 const label=input.nextElementSibling
 const initial=label.textContent
 const display=()=>{label.textContent=input.files[0]?.name||initial}
 input.addEventListener('change',display)
 input.form.addEventListener('reset',()=>requestAnimationFrame(display))
})()
