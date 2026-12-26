(()=>{
 const root=document.querySelector('#guide');
 const links=[...root.querySelectorAll('.chapters a[href^="#"]')];
 const sections=links.map(a=>document.querySelector(a.hash));
 function highlight(){
   const index=sections.findLastIndex(h=>h.getBoundingClientRect().top<=Math.max(120,innerHeight*.28));
   links.forEach((a,i)=>i===index?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
 }
 addEventListener('scroll',highlight,{passive:true});highlight();
 const box=root.querySelector('dialog'),pan=box.querySelector('.pan'),image=pan.querySelector('img');
 const [minus,plus,close]=box.querySelectorAll('button');
 let zoom=1;
 function resize(value){
   zoom=Math.min(5,Math.max(1,value));
   image.style.width=zoom*100+'%';
   minus.disabled=zoom===1;plus.disabled=zoom===5;
 }
 minus.onclick=()=>resize(zoom-1);
 plus.onclick=()=>resize(zoom+1);
 close.onclick=()=>box.close();
 box.addEventListener('click',e=>{if(e.target===box)box.close()});
 root.querySelectorAll('.enlarge').forEach(a=>a.addEventListener('click',e=>{
   if(!box.showModal||e.ctrlKey||e.metaKey)return;
   e.preventDefault();image.src=a.href;image.alt=a.querySelector('img').alt;
   box.showModal();resize(innerWidth<660?2:1);pan.scrollTo(0,0);
 }));
})();
