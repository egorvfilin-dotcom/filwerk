document.querySelectorAll('#guide .modes').forEach(group=>{
 const link=group.parentElement.querySelector('.enlarge');
 const img=link.querySelector('img');
 const buttons=[...group.querySelectorAll('button')];
 function select(button){
   buttons.forEach(el=>el.setAttribute('aria-pressed',String(el===button)));
   const {file,label}=button.dataset;
   img.alt=label;
   img.src=file;
   link.href=file;
   link.setAttribute('aria-label','Увеличить. '+label);
 }
 buttons.forEach((button,index)=>{
   button.onclick=()=>select(button);
   button.onkeydown=e=>{
     if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
     e.preventDefault();
     const next=buttons[(index+buttons.length+(e.key==='ArrowRight'?1:-1))%buttons.length];
     next.focus();select(next);
   };
 });
});
