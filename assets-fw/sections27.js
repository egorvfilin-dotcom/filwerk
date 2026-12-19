(()=>{
 const root=document.querySelector('#home26 #kak-oformit');
 if(!root)return;
 const title=()=>{
   const h=document.querySelector('#o-kompanii h2');
   if(!h)return false;
   h.textContent='FILWERK';
   return true;
 };
 if(!title()){
   const watch=new MutationObserver(()=>{if(title())watch.disconnect()});
   watch.observe(document.body,{childList:true,subtree:true});
 }
 const stage=root.querySelector('.order-stage'), row=root.querySelector('ol');
 const drawings=[
 'M12 72V8H148V72H12ZM66 8V40H100M66 72V58M100 40V8M120 32H136M128 24V40',
 'M8 37L150 7L89 73L65 46L8 37ZM65 46L150 7L59 69L65 46',
 'M27 8H100V72H27ZM40 23H78M40 36H66M40 49H60M82 49L95 62L136 19',
 'M24 13H136V67H24ZM24 28H136M35 54H60M67 54H80M101 43H121V55H101Z',
 'M40 21L83 5L126 21V58L83 75L40 58ZM40 21L83 38L126 21M83 38V75M62 13L105 30V46'
 ];
 [...row.children].forEach((el,i)=>el.insertAdjacentHTML('beforeend',`<svg aria-hidden="true" viewBox="0 0 160 80" fill="none" stroke="currentColor"><path d="${drawings[i]}"/></svg>`));
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 let travel=0,top=0;
 function progress(){
   const x=travel?Math.max(0,Math.min(travel,top-root.getBoundingClientRect().top)):row.scrollLeft;
   if(travel)row.style.setProperty('--offset',-x+'px');
   root.style.setProperty('--distance',20+80*x/(travel||row.scrollWidth-row.clientWidth||1)+'%');
 }
 function layout(){
   top=parseFloat(getComputedStyle(document.body).getPropertyValue('--head'))||88;
   const height=stage.offsetHeight;
   travel=!motion.matches&&height+top<=innerHeight?Math.max(0,row.scrollWidth-row.clientWidth+parseFloat(getComputedStyle(row).paddingRight)):0;
   root.classList.toggle('travelling',!!travel);
   if(travel)row.scrollLeft=0;
   root.style.setProperty('--travel',travel+'px');
   root.style.setProperty('--stage',height+'px');
   progress();
 }
 new ResizeObserver(layout).observe(stage);
 addEventListener('resize',layout);
 motion.addEventListener('change',layout);
 addEventListener('scroll',progress,{passive:true});
 row.addEventListener('scroll',progress,{passive:true});
 layout();
})();
