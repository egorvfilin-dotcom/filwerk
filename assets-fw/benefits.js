if(type==='d') initBenefits()
function initBenefits(){
 $('.compare').before($('#beam-template').content.cloneNode(true))
 const block=$('#preimushchestva'),stage=$('.beam-stage'),options=all('.beam-option'),caption=$('.beam-caption')
 const canvas=stage.querySelector('canvas'),ctx=canvas.getContext('2d')
 const small=matchMedia('(max-width:820px)'),reduce=matchMedia('(prefers-reduced-motion:reduce)')
 const palettes=[[255,199,127],[255,238,206],[186,220,255]]
 const pi=Math.PI
 let active=-1,w,h,axis,angle=0,lit=0,frame=0,color
 const ink=(c,a)=>'rgba('+c.join(',')+','+a+')'
 function fill(gradient,colors){
  for(const [stop,c] of colors)gradient.addColorStop(stop,c)
  return gradient
 }
 function oval(x,y,rx,ry,paint){
  ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,pi*2);ctx.fillStyle=paint;ctx.fill()
 }
 // Soft cone with a finite aperture. Cache the intensity map while the head pivots.
 const texture=document.createElement('canvas'),tc=texture.getContext('2d')
 texture.width=360;texture.height=400
 let textureKey=''
 function beamTexture(ratio){
  const key=color.join('/')+'/'+Math.round(ratio*50)
  if(textureKey===key)return texture
  textureKey=key
  const pixels=tc.createImageData(texture.width,texture.height)
  let k=0
  for(let y=0;y<texture.height;y++){
   const t=y/texture.height, width=ratio*.69+t*.28
   const fade=.76*(1-t)**1.55
   for(let x=0;x<texture.width;x++){
    const u=(x/texture.width-.5)*1.28/width
    pixels.data[k++]=color[0]
    pixels.data[k++]=color[1]
    pixels.data[k++]=color[2]
    pixels.data[k++]=255*fade*Math.exp(-(Math.abs(u)**2.6))
   }
  }
  tc.putImageData(pixels,0,0)
  return texture
 }
 function paint(){
  ctx.clearRect(0,0,w,h)
  const x=w/2,compact=small.matches
  const size=compact?Math.min(w*.24,96):Math.min(w*.11,h*.31)
  const length=size*(1+.1*Math.cos(angle)),r=size*.32
  const end=length+size*.09, reach=Math.max(size*1.65,axis-end+size*.65)
  const shade=(a)=>ink(color,a*lit)
  const railW=compact?w*.83:w*.34, railH=size*.14
  const railY=size*.13,pivot=railY+size*.51
  ctx.save()
  ctx.translate(x,pivot)
  ctx.shadowColor='#0004';ctx.shadowBlur=railH;ctx.shadowOffsetY=railH*.36
  ctx.fillStyle=fill(ctx.createLinearGradient(0,-pivot+railY,0,-pivot+railY+railH),[[0,'#61615e'],[.065,'#343431'],[.7,'#171716'],[.72,'#060605'],[.93,'#0e0e0d'],[1,'#494945']])
  ctx.fillRect(-railW/2,railY-pivot,railW,railH)
  ctx.shadowColor='transparent'
  ctx.fillStyle='#080808';ctx.fillRect(-size*.34,-size*.395,size*.68,size*.07)
  ctx.fillStyle=fill(ctx.createLinearGradient(-r*.21,0,r*.21,0),[[0,'#0b0b0b'],[.35,'#535451'],[.6,'#262724'],[1,'#090909']])
  ctx.fillRect(-r*.21,-size*.35,r*.42,size*.49)
  ctx.rotate(-angle)
  if(lit>0){
   const distance=reach*1.35
   const spread=distance*.64
   const beam=beamTexture(r/distance)
   ctx.save()
   ctx.globalAlpha=lit
   ctx.drawImage(beam,-spread,end-r*.12,spread*2,distance)
   ctx.restore()
  }
  const bevel=r*(.43+.16*Math.cos(angle))
  const cylinder=fill(ctx.createLinearGradient(-r,0,r,0),[[0,'#090909'],[.035,'#282826'],[.18,'#484846'],[.4,'#30302f'],[.72,'#161615'],[.94,'#0b0b0b'],[1,'#242423']])
  ctx.fillStyle=cylinder;ctx.beginPath();ctx.ellipse(0,bevel,r,bevel,0,pi,2*pi)
  ctx.lineTo(r,end);ctx.ellipse(0,end,r,bevel,0,0,pi);ctx.closePath();ctx.fill()
  oval(0,end,r,bevel,'#555451');oval(0,end,r*.98,bevel*.97,'#0b0a09')
  ctx.save()
  ctx.beginPath();ctx.ellipse(0,end,r*.9,bevel*.88,0,0,2*pi);ctx.clip()
  oval(0,end-bevel*.18,r*.87,bevel*.99,fill(ctx.createLinearGradient(0,end-bevel,0,end+bevel),[[0,'#565552'],[.6,'#282725'],[1,'#111']]))
  const y=end-bevel*.31
  for(let i=0;i<96;i++){
   const t=i*pi/48
   ctx.beginPath();ctx.moveTo(Math.cos(t)*r*.44,y+bevel*.46*Math.sin(t))
   ctx.lineTo(Math.cos(t)*r*.86,y+bevel*.88*Math.sin(t))
   ctx.strokeStyle=i%2?'#ffffff4d':'#11111170';ctx.lineWidth=r*.023;ctx.stroke()
  }
  oval(0,y,r*.79,bevel*.8,shade(.74))
  oval(0,y,r*.59,bevel*.59,'#96938e')
  oval(0,y,r*.59,bevel*.59,'rgba(255,255,248,'+lit+')')
  ctx.restore()
  if(lit){
   ctx.fillStyle=fill(ctx.createRadialGradient(0,y,0,0,y,r*1.9),[[0,shade(.65)],[.28,shade(.32)],[1,shade(0)]])
   ctx.fillRect(-2*r,y-2*r,4*r,4*r)
   oval(0,y,r*.53,bevel*.52,'rgba(255,255,252,'+lit+')')
  }
  ctx.restore()
 }
 // The rail stays fixed. Interpolate between measured targets rather than
 // restarting a timed turn on each mouse-wheel event.
 let targets=[],position=0,goal=0,velocity=0,lastTime=0
 const clamp=t=>Math.max(0,Math.min(1,t))
 const smooth=t=>clamp(t)**2*(3-2*clamp(t))
 function measure(){
  const box=canvas.getBoundingClientRect()
  const pivot=(small.matches?Math.min(w*.24,96):Math.min(w*.11,h*.31))*.64
  targets=options.map(b=>{
   const rect=b.getBoundingClientRect()
   const dx=rect.left-box.left+rect.width/2-w/2
   const dy=rect.top-box.top+rect.height/2-pivot
   return {angle:Math.atan2(dx,dy),length:Math.hypot(dx,dy)}
  })
 }
 function tick(time){
  frame=0
  const dt=Math.max(.001,Math.min(.05,(time-lastTime)/1000))
  lastTime=time
  // Critically damped response for a wheel, trackpad or a flick on touch.
  const omega=manual?10:12, k=Math.exp(-omega*dt)
  const diff=position-goal, v=velocity+omega*diff
  velocity=(velocity-omega*v*dt)*k
  position=Math.min(3,Math.max(0,goal+(diff+v*dt)*k))
  const settled=Math.abs(goal-position)<.001&&Math.abs(velocity)<.01
  if(settled||reduce.matches){velocity=0;position=goal}
  const i=Math.min(2,Math.floor(position)),t=smooth((position-i-.06)/.88)
  const a=targets[i],b=targets[i+1]
  angle=a.angle+(b.angle-a.angle)*t
  axis=a.length+(b.length-a.length)*t
  const mix=reduce.matches?1:1-Math.exp(-dt*10)
  lit+=(Number(on)-lit)*mix
  const rgb=palettes[slider.value]
  color=color.map((c,j)=>c+(rgb[j]-c)*mix)
  if(Math.abs(lit-Number(on))<.002)lit=Number(on)
  if(color.every((v,j)=>Math.abs(v-rgb[j])<.5))color=rgb
  if(travel){
   const progress=i+t
   options.forEach((button,n)=>{
    const opacity=n===0?1:smooth((progress-n+.78)/.7)
    button.style.setProperty('--visible',opacity.toFixed(3))
    button.style.setProperty('--emphasis',clamp(1-Math.abs(n-progress)).toFixed(3))
   })
   const index=Math.round(progress)
   if(!manual&&index!==active)select(index,true)
  }
  paint()
  if(!reduce.matches&&(!settled||lit!==Number(on)||color!==rgb))frame=requestAnimationFrame(tick)
 }
 function update(immediate=false){
  if(!w||!targets.length)return
  if(immediate||reduce.matches){
   cancelAnimationFrame(frame)
   position=goal;velocity=0;lit=Number(on);color=palettes[slider.value]
   tick(performance.now())
  }else if(!frame){
   lastTime=performance.now()
   frame=requestAnimationFrame(tick)
  }
 }
 function select(index,scrolling=false){
  if(!scrolling){manual=true;goal=index;update()}
  options.forEach((b,i)=>{
   if(scrolling||i<=index)b.classList.toggle('upcoming',i>index)
  })
  if(active===index)return
  const first=active<0
  active=index
  options.forEach((b,i)=>b.setAttribute('aria-pressed',i===active))
  caption.replaceChildren(...Array.from(options[index].children).slice(1).map(s=>s.cloneNode(true)))
  if(!reduce.matches&&!first)caption.animate([{opacity:.25,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:440})

 }
 let manual=false,lastPointer,scrollStep=-1
 options.forEach((b,i)=>{
  b.onclick=()=>select(i)
  b.onpointermove=e=>{
   if(e.pointerType!=='mouse'||small.matches||lastPointer===i)return
   lastPointer=i
   select(i)
  }
  b.onpointerleave=()=>{lastPointer=null}
  b.onfocus=()=>select(i)
  b.onkeydown=e=>{
   const offset={ArrowLeft:small.matches?-1:-2,ArrowRight:small.matches?1:2,ArrowUp:-1,ArrowDown:1}[e.key]
   if(!offset)return
   e.preventDefault();options[(i+offset+4)%4].focus({preventScroll:true})
  }
 })
 let swipe
 stage.addEventListener('touchstart',e=>{
  swipe=e.touches.length===1?e.touches[0]:null
 },{passive:true})
 stage.addEventListener('touchend',e=>{
  if(!small.matches||!swipe)return
  const dx=e.changedTouches[0].clientX-swipe.clientX,dy=e.changedTouches[0].clientY-swipe.clientY
  if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.6)select((active+4-Math.sign(dx))%4)
  swipe=null
 },{passive:true})
 // Keep the text and the light together. The document itself handles scrolling.
 const pin=document.createElement('div')
 pin.className='beam-pin'
 block.append(pin)
 pin.append(block.querySelector('.beam-intro'),stage)
 let offset=0,travel=0,queued=0
 function followScroll(){
  queued=0
  if(!travel)return
  const progress=(offset-block.getBoundingClientRect().top)/travel
  // Allow extra travel for the diagonal 02 → 03.
  const path=clamp(small.matches?progress/.95:(progress-.055)/.89)*3.36
  const next=path<1?path:path<2.36?1+(path-1)/1.36:path-.36
  if(Math.abs(next-scrollStep)<.0001)return
  scrollStep=next
  manual=false
  goal=next
  update()
 }
 function layout(){
  const view=document.documentElement.clientHeight
  const available=view-76
  // Use the fixed lamp and controls as the anchor, independent of caption length.
  const scene=caption.getBoundingClientRect().top-stage.getBoundingClientRect().top
  const enabled=!reduce.matches&&(small.matches?view>=500&&scene+200<view:stage.offsetHeight<=available)
  const top=Math.max(0,parseFloat(getComputedStyle(block).paddingTop))
  const fit=view-pin.offsetHeight-12
  const pinTop=small.matches
   ? Math.min(32,view-(stage.offsetTop+scene+232))
   : fit>=76?Math.min(64+top,fit):76-(pin.offsetHeight-stage.offsetHeight)
  offset=pinTop-top
  travel=enabled?Math.round(Math.min(view*.6,560)*3.36):0
  block.style.setProperty('--beam-top',pinTop+'px')
  block.style.setProperty('--beam-travel',travel+'px')
  block.classList.toggle('story',enabled)
  if(w)measure()
  if(!enabled){
   scrollStep=-1;goal=active;update(true)
   options.forEach(b=>b.classList.remove('upcoming'))
  }else if(!manual)followScroll()
 }
 select(0,true)
 layout()
 new ResizeObserver(layout).observe(pin)
 window.addEventListener('resize',layout)
 reduce.addEventListener('change',layout)
 window.addEventListener('scroll',()=>{
  if(travel&&!queued)queued=requestAnimationFrame(followScroll)
 },{passive:true})
 new ResizeObserver(()=>{
  const box=canvas.getBoundingClientRect(),scale=Math.min(devicePixelRatio,2)
  w=box.width;h=box.height
  canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale)
  ctx.setTransform(scale,0,0,scale,0,0);measure();update(true)
 }).observe(canvas)
 $('#lamp').addEventListener('click',()=>update())
 slider.addEventListener('input',()=>update())
 const sync=()=>block.inert=$('header').classList.contains('opened')||document.body.classList.contains('modal-open')
 const obs=new MutationObserver(sync)
 for(const target of [$('header'),document.body])obs.observe(target,{attributes:true,attributeFilter:['class']})
}
