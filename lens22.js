'use strict'
// Every star in the panorama uses the same field of view as its local glow.
// Across scale transitions smoothly compress the huge physical change of distance.
function optics22(tiny){
 if(tiny)return {q:layer(),power:1}
 let q=active||chart||scale&&focusMode?layer():flying?travel:layer()-Math.log(zoom)/Math.log(6)
 let power=active||chart||scale&&focusMode?Math.pow(zoom,.39):Math.exp(-q*.295)
 return {q,power:clamp(power,.24,3)}
}
// Reuse just one background per viewport during playback with a stationary camera.
const backdrops23=[{},{}]
function background22(c,w,h,tiny,X,Y){
 if(chart&&!active)return
 let cache=backdrops23[+tiny],cw=c.canvas.width,ch=c.canvas.height
 if(flying||moving||cruise||cw*ch>3200000)return starscape23(c,w,h,tiny,X,Y)
 let {q,power}=optics22(tiny)
 let key=[cw,ch,w,h,X,Y,q,power,...pan,yaw,pitch,!!active,scale,!!active?.seq?.model,starMap17.naturalWidth,effects.halo,effects.structure,target.id,focusMode].join()
 if(key!==cache.key){
  let pic=cache.pic??=document.createElement('canvas')
  pic.width=cw;pic.height=ch
  let ctx=pic.getContext('2d')
  if(!ctx)return starscape23(c,w,h,tiny,X,Y)
  ctx.setTransform(cw/w,0,0,ch/h,0,0)
  starscape23(ctx,w,h,tiny,X,Y)
  cache.key=key
 }
 c.drawImage(cache.pic,0,0,w,h)
}
function starscape23(c,w,h,tiny,X,Y){
 if(chart&&!active)return
 let {q,power}=optics22(tiny),a=tiny?0:pan[0],b=tiny?0:pan[1]
 let size=Math.max(w*1.65,h*3.1)*(.48+.52*power)
 size=Math.max(size,2.02*h);let x=X-size*(.706+yaw/tau)+a*.26,y=clamp(Y-size*(.316-pitch*.118)+b*.26,h-size/2,0)
 let alpha=active?.seq?.model?.21:.82-.62*smooth(q-1)
 if(!active)alpha*=1-.39*(1-smooth(q+0.1))
 if(scale&&focusMode&&effects.structure&&kind24(target))alpha*=.55
 if(starMap17.naturalWidth){
  c.save();c.globalAlpha=alpha
  let sw=starMap17.naturalWidth,sh=starMap17.naturalHeight
  for(let i=x-Math.ceil(x/size)*size;i<w;i+=size){
   let l=Math.max(0,i),r=Math.min(w,i+size)
   if(r-l<.01)continue
   c.drawImage(starMap17,sw*(l-i)/size,-y*2*sh/size,(r-l)*sw/size,2*h*sh/size,l,0,r-l+.45,h)
  }
  c.restore()
 }
 let base=Math.max(w,h)*1.35,depthScale=[.77,.98,1.19].map(e=>clamp(power**e,.44,2.3))
 c.save()
 for(let j=0;j<(tiny?82:dust.length);j++){
  let [u,v,m]=dust[j];if((moving||flying)&&m<.44)continue;let depth=j%3,dist=depthScale[depth]
  let tile=base*dist,px=X+a*(.22+.11*depth)+(u-.5-yaw/tau)*tile,py=Y+b*(.22+.11*depth)+(v-.5+pitch*.24)*tile
  let rr=(.32+1.13*m*m)*(tiny?.68:1)*Math.sqrt(dist)
  c.fillStyle=spots[j%5];c.globalAlpha=(.14+.77*m*m)*(.52+alpha*.49)
  for(let i=px-Math.floor((px+4)/tile)*tile;i<w+4;i+=tile)
   for(let k=py-Math.floor((py+4)/tile)*tile;k<h+4;k+=tile){
    c.fillRect(i-rr*.5,k-rr*.5,rr,rr)
    if(m>.976&&!tiny&&effects.halo)halo(c,i,k,rr*2.45,j%5,.59)
   }
 }
 c.restore()
}
// Limit pointer work to the refresh cycle. A new gesture owns any pending motion.
let redraw22=0,wheel22=0,amount22=0,glide22=0,hover22=0,mouse22=null,dragVelocity22=[0,0],lastMove22=0
function invalidate22(){
 if(redraw22||document.hidden)return
 redraw22=requestAnimationFrame(()=>{redraw22=0;if(!flying&&!document.hidden)draw(true)})
}
function cancelMotion22(){
 cancelAnimationFrame(glide22);cancelAnimationFrame(wheel22);cancelAnimationFrame(redraw22)
 glide22=wheel22=redraw22=amount22=0
 dragVelocity22=[0,0]
}
function queueZoom22(log){
 if(!Number.isFinite(log)||log===0)return
 cancelAnimationFrame(glide22);glide22=0
 if(reduced22())return zoomBy(Math.exp(log))
 amount22=clamp(amount22+log,-2.4,2.4)
 if(wheel22)return
 let last=performance.now()
 function step(now){
  let dt=clamp(now-last,8,64);last=now
  let cross=!sky&&!active&&!chart&&!panel&&!(scale&&focusMode)
  let delta=cross||Math.abs(amount22)<.004?amount22:amount22*(1-Math.exp(-dt/48))
  amount22-=delta
  zoomBy(Math.exp(delta))
  wheel22=amount22?requestAnimationFrame(step):0
 }
 wheel22=requestAnimationFrame(step)
}
function dragScene22(mode,dx,dy){
 if(mode==='orbit'){
  yaw-=dx*.0065;pitch=clamp(pitch+dy*.0065,-1.55,1.55)
 }else if(mode==='sky'){
  if(track){track=false;let b=$('#hero [data-a="track"]');if(b)b.outerHTML=btn('center15',L('置中追蹤','Recenter'),'crosshair')}
  let unit=fov/Math.min(innerWidth,innerHeight)
  az=wrap(az-dx*unit);alt=clamp(alt+dy*unit,-90,90)
 }else{pan[0]+=dx;pan[1]+=dy}
 cameraMotion();invalidate22()
}
function release22(mode){
 if(!mode||reduced22()||performance.now()-lastMove22>95)return
 let [vx,vy]=dragVelocity22,last=performance.now(),age=0
 function tick(now){
  let dt=clamp(now-last,1,40);last=now;age+=dt
  let factor=Math.exp(-dt/78);vx*=factor;vy*=factor
  if(age>290||Math.hypot(vx,vy)<.024||document.hidden||pointers.size){glide22=0;return}
  dragScene22(mode,vx*dt,vy*dt);glide22=requestAnimationFrame(tick)
 }
 glide22=requestAnimationFrame(tick)
}
function installPointer22(){
 cv.onwheel=e=>{
  e.preventDefault()
  if(cruise){cruise=false;render()}
  queueZoom22(-clamp(e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?320:1),-350,350)*(e.ctrlKey?.009:.00275))
 }
 cv.onpointerdown=e=>{
  cancelMotion22();hover16()
  if(cruise){cruise=false;render()}
  cv.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e)
  drag=[e.clientX,e.clientY,pointers.size>1?50:0,null];gap=0;lastMove22=performance.now()
 }
 cv.onpointerleave=()=>{cancelAnimationFrame(hover22);hover22=0;hover16()}
 cv.onpointermove=e=>{
  if(!drag||!pointers.has(e.pointerId)){
   mouse22=e
   if(!hover22)hover22=requestAnimationFrame(()=>{hover22=0;if(!drag)hover16(mouse22)})
   return
  }
  pointers.set(e.pointerId,e)
  if(pointers.size>1){
   let [a,b]=[...pointers.values()],n=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)
   if(gap>3&&n>3)queueZoom22(Math.log(n/gap))
   gap=n;drag[2]=50;drag[3]=null;return
  }
  let dx=e.clientX-drag[0],dy=e.clientY-drag[1]
  if(!drag[3]&&drag[2]<6&&Math.abs(dx)+Math.abs(dy)<4)return
  let mode=sky?'sky':!chart&&!active&&!e.shiftKey&&e.buttons!==2?'orbit':'pan'
  drag=[e.clientX,e.clientY,Math.max(6,drag[2]+Math.abs(dx)+Math.abs(dy)),mode]
  let now=performance.now(),dt=clamp(now-lastMove22,8,90)
  dragVelocity22=[dx,dy].map((v,i)=>.45*dragVelocity22[i]+.55*clamp(v/dt,-1.7,1.7))
  lastMove22=now;dragScene22(mode,dx,dy)
 }
 cv.onpointercancel=()=>{drag=null;pointers.clear();gap=0;cancelMotion22();invalidate22()}
 cv.onlostpointercapture=e=>{if(pointers.has(e.pointerId))cv.onpointercancel()}
}
