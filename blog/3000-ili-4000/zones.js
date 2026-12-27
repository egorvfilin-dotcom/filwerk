(() => {
const lights = document.querySelectorAll('#guide .light-fields img');
const mask = document.createElement('canvas');
mask.width = 512;
mask.height = 256;
const ctx = mask.getContext('2d');
const fields = Array.from(lights, () => ctx.createImageData(mask.width, mask.height));
function fade(x, center, radius) {
  const t = Math.max(0, Math.min(1, (x-center)/radius * .5 + .5));
  return t*t*(3-2*t);
}
// Light spreads across the floor and ceiling, with tighter falloff at the cabinetry.
for (let y=0; y<mask.height; y++) {
  const h = y/mask.height;
  const spill = .18*fade(h,.79,.24) + .13*(1-fade(h,.23,.22));
  for (let x=0; x<mask.width; x++) {
    const u = x/mask.width;
    const k = Math.round(255*(1-fade(u,.36,.065+spill)));
    const r = Math.round(255*fade(u,.66,.15+spill));
    const a = 4*(y*mask.width+x)+3;
    // Complementary alpha keeps the fully lit photograph intact.
    fields[0].data[a]=k;
    fields[1].data[a]=255-k-r;
    fields[2].data[a]=r;
  }
}
lights.forEach((img,i)=>{
  ctx.putImageData(fields[i],0,0);
  img.style.maskImage='url('+mask.toDataURL()+')';
});
document.querySelectorAll('#guide .switches button').forEach((button,index)=>{
 button.addEventListener('click',()=>{
  const on=button.getAttribute('aria-pressed')!=='true';
  button.setAttribute('aria-pressed',String(on));
  lights[index].style.opacity=on?'1':'0';
 });
});

})();
