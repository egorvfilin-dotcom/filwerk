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
;(()=>{
const canvas=document.querySelector('.studio canvas'),ctx=canvas.getContext('2d');
const buttons=[...document.querySelectorAll('.groups button')],presets=[...document.querySelectorAll('.presets button')];
const photo=new Image();
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let selected=104,weights=buttons.map((_,i)=>selected>>i&1),frame;
const w=canvas.width,h=canvas.height;
const clamp=x=>Math.min(1,Math.max(0,x));
const fall=(x,y)=>Math.exp(-x*x-y*y);
// Camera-space approximation of the walls, ceiling and floor of the photographed room.
function fields(x,y){
 const u=(x-180)/260,v=(y-93)/260;
 const z=Math.min(6,Math.abs(2.98/u),v>0?1.52/v:-.97/v);
 const X=u*z,Y=v*z;
 const point=(a,b,c)=>1/(1+(X-a)**2+(Y-b)**2+(z-c)**2);
 const under=86.4+.134*x;
 const kitchen=fall((x-18)/42,(y-103)/26)*clamp((50-x)/13)*clamp((y-under+2)/4);
 const pendant=fall((x-126)/(19+Math.max(0,y-84)*.7),(y-119)/30)*clamp((y-84)/7);
 const art=fall((x-245)/39,(y-84)/42);
 const stone=fall((x-350)/31,(y-75)/62)*clamp((x-310)/15);
 const lamp=fall((x-326)/39,(y-96)/45)+.45*fall((x-311)/47,(y-138)/22);
 const edge=49.95-Math.max(0,(48.7-x)*.52,(x-320.6)*.485);
 const strip=fall(0,(y-edge)/10);
 return [1.32+2*point(-.6,-.9,4),7*kitchen+.35*point(-2,0,5),6*pendant+.6*point(-1,.35,4),5*art,5*stone,3*lamp+.5*point(2,.2,4),2*strip+.11];
}
// Source apertures in the reference photo's native 1774 × 887 coordinates.
function sources(){
 ctx.save();
 ctx.scale(w/1774,h/887);
 function path(d,color,alpha,blur=0){
  ctx.globalAlpha=alpha;
  ctx.fillStyle=color;
  ctx.shadowBlur=blur*w/1774;
  ctx.shadowColor='#ffda98';
  ctx.fill(new Path2D(d));
 }
 const [main,kitchen,table,art,stone,lamp,cove]=weights;
 const track='M389 45.4H927L926 48.5H392Z';
 path(track,'#353432',1-main);
 path(track,'#fffdf2',main,10);
 path('M0 424L205 451.5L205 453.5L0 427Z','#fff8e4',kitchen,9);
 path('M548 414Q622 408 699 414Q622 427 548 414','#fff1c8',table,16);
 for(const [x,power,angle] of [[1322,art,.1],[1497,stone,-.1]]){
  ctx.globalAlpha=power;
  ctx.fillStyle='#fff9e6';
  ctx.shadowBlur=9*w/1774;
  ctx.beginPath();
  ctx.ellipse(x,81,7.8,3.2,angle,0,Math.PI*2);
  ctx.fill();
 }
 const shade='M1552 420Q1607 413 1660 417L1660 475Q1608 474 1552 477Z';
 const linen=ctx.createRadialGradient(1606,448,1,1606,448,64);
 linen.addColorStop(0,'#fff4d4');linen.addColorStop(1,'#e4ad62');
 path(shade,linen,lamp*.87,21);
 path('M0 121L240 246H1580L1774 152V155L1581 249H239L0 124Z','#ffe4b2',cove*.7,15);
 ctx.restore();
}
const colors=[[1,1,1],[1,1,1],[1,.72,.44],[1,.88,.67],[1,.77,.48],[1,.68,.39],[1,.74,.46]];
let base,output,field;
const step=2,cols=w/step;
function prepare(){
 ctx.drawImage(photo,0,0,w,h);
 base=ctx.getImageData(0,0,w,h).data;
 output=ctx.createImageData(w,h);
 field=new Float32Array(w*h*7/step/step);
 for(let y=0;y<h;y+=step)for(let x=0;x<w;x+=step){
  const a=fields((x+1)*360/w,(y+1)*180/h),k=(y/step*cols+x/step)*7;
  field.set(a,k);
 }
 draw();
}
function draw(){
 if(!base)return;
 const data=output.data;
 for(let y=0;y<h;y+=step)for(let x=0;x<w;x+=step){
  const k=(y/step*cols+x/step)*7;
  for(let c=0;c<3;c++){
   let a=.115;
   for(let i=0;i<7;i++){
    const power=weights[i]*colors[i][c];
    a+=field[k+i]*power;
   }
   for(let j=0;j<step;j++)for(let m=0;m<step;m++){
    const p=((y+j)*w+x+m)*4;
    const value=(base[p+c]/255)**2*a;
    data[p+c]=255*Math.sqrt(value/(1+value));data[p+3]=255;
   }
  }
 }
 ctx.putImageData(output,0,0);
 sources();
}
function update(value){
 selected=value;
 const initial=weights.slice(),target=buttons.map((el,i)=>{
  const on=!!(value&(1<<i));el.setAttribute('aria-pressed',String(on));return +on;
 });
 presets.forEach(el=>{if(+el.dataset.set)el.setAttribute('aria-pressed',String(+el.dataset.set===value))});
 cancelAnimationFrame(frame);
 const start=performance.now();
 function tick(now){
  const t=reduce.matches?1:clamp((now-start)/380);
  weights=target.map((v,i)=>initial[i]+(v-initial[i])*t*t*(3-2*t));
  draw();if(t<1)frame=requestAnimationFrame(tick);
 }
 frame=requestAnimationFrame(tick);
}
buttons.forEach((b,i)=>b.onclick=()=>update(selected^(1<<i)));
presets.forEach(b=>b.onclick=()=>update(+b.dataset.set));
photo.onload=prepare;photo.src='scene5.webp';update(selected);
})();
