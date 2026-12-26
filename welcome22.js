'use strict'
// The poster supplies only the illuminated Earth arc. All controls, sky and sunrise are live.
const emblem22='<svg viewBox="-2 -10 324 246" fill="none" aria-hidden="true"><path fill="#f7fbff" d="M226 32A110 110 0 0 0 65 182l26-4A98 98 0 0 1 226 32M82 198A110 110 0 0 0 248 162Q191 246 108 194Z"/><path fill="white" d="M37 131C-109 251 401 145 276 52C417 131-117 284 37 131"/><path d="M160 25v17M160 188v17M79 115h20" stroke="white" stroke-width="3"/><path d="M112 85l48 25 102-67-101 77zM266 12l5 19 17 4-17 4-5 20-4-20-18-4 18-4z" fill="#ffc55d"/><circle cx="160" cy="115" r="6" fill="#071221" stroke="white" stroke-width="4"/></svg>'
const reduced22=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
let introFrame21=0,prior21=null,seen22=false,resume22=null,visited22=false
const earthRise22=new Image()
earthRise22.src='logo.png'
document.documentElement.style.setProperty('--earthLogo29','url("'+earthRise22.src+'")')
function snapshot22(){
 if(!visited22||!$('#intro').hidden||active||flying||o[0]==='GPS'||o[6]==='自訂座標')return
 let value={...state(),track}
 save('last22',value);resume22=value
}
function welcome22(){
 seen22=!!load('seen22',false)
 resume22=cleanHistory21([load('last22',null)])[0]||null
 runIntro21(false)
}
function forget22(){
 resume22=null;visited22=false
 try{localStorage.removeItem('co1last22')}catch{}
}
window.addEventListener('pagehide',snapshot22)
document.addEventListener('visibilitychange',()=>{if(document.hidden)snapshot22()})
function runIntro21(replay=true){
 let el=$('#intro');if(!el.hidden)return
 let quick=reduced22()||(!replay&&seen22),low=(navigator.hardwareConcurrency||8)<4,wait=quick?0:8000
 prior21={playing,cruise,focus:document.activeElement,replay}
 playing=0;cruise=false;cancelFlight()
 el.innerHTML='<canvas aria-hidden="true"></canvas><div class="welcome22"><div class="mark22">'+emblem22+'</div><h1>ChronoOrbit</h1><p>星軌時空</p><div class="choices22"></div></div><div class="bar22"></div><div class="elapsed22"></div>'
 el.hidden=false;$('#ui').inert=true
 let cv=el.querySelector('canvas'),c=cv.getContext('2d'),box=el.querySelector('.welcome22'),actions=el.querySelector('.choices22'),bar=el.querySelector('.bar22'),line=el.querySelector('.elapsed22')
 const offerTour=!replay&&!resume22&&!load('tour27',false)
 let ready=false,start=performance.now(),last=-1e4
 function words(){
  document.documentElement.lang=en?'en':'zh-Hant'
  bar.innerHTML=B('lang22',en?'繁中':'English','languages')+(!ready?B('skip22',L('跳過開場','Skip intro'),'skip-forward'):replay?B('enter',L('返回觀測','Back to view'),'x'):'')
  actions.innerHTML=ready?(offerTour?B('startTour27',L('新手導覽','Take a tour'),'compass','tourEntry27'):'')+(resume22&&!replay?B('resume22',L('繼續上次探索','Continue exploring'),'play','continue22'):'')+B('start22',L('開始探索','Start exploring'),'','explore22')+(replay||reduced22()?'':B('again22',L('重播開場','Replay intro'),'rotate-ccw','again22')):''
  el.classList.toggle('ready22',ready)
 }
 words();bar.lastElementChild.focus({preventScroll:true})
 let stars=Array.from({length:900},(_,i)=>[rand17(i*7+1),rand17(i*7+2),rand17(i*7+3),rand17(i*7+4)])
 function scene(now){
  if(el.hidden)return
  let w=el.clientWidth,h=el.clientHeight,k=Math.min(devicePixelRatio||1,low?1:1.5,Math.sqrt(4200000/(w*h)),8192/w,8192/h),s=ready||quick?8:Math.max(0,Math.min(8,(now-start)*.001))
  if(!w||!h)return
  if(cv.width!==Math.round(w*k)||cv.height!==Math.round(h*k)){cv.width=Math.round(w*k);cv.height=Math.round(h*k)}
  c.setTransform(k,0,0,k,0,0);c.fillStyle='#010309';c.fillRect(0,0,w,h)
  let night=smooth(s/2),earth=smooth((s-2)/2),dawn=smooth((s-4)/2),brand=smooth((s-6)/1.55)
  c.save();c.globalAlpha=night
  for(let [x,y,m,p] of stars){
   let px=x*w,py=y*h
   c.fillStyle='rgba(206,227,255,'+(.12+.8*m*m*(.85+.15*Math.cos(p*75+s*1.2)))+')'
   c.fillRect(px,py,.45+m,.45+m)
   if(m>.981)bloom20(c,px,py,5,'113,177,255',.38)
  }
  c.restore()
  let scale=Math.max(w/1672,h/870),ox=(w-scale*1672)*.61,oy=h*.705-scale*644+(1-earth)*h*.12
  c.save();c.translate(ox,oy);c.scale(scale,scale)
  if(earth){
   c.globalAlpha=earth
   function limb(){c.beginPath();c.moveTo(0,817);c.bezierCurveTo(430,695,985,640,1672,606)}
   limb();c.strokeStyle='#318af0';c.shadowColor='#228fff';c.shadowBlur=28*scale;c.lineWidth=5;c.stroke();c.shadowBlur=0
   c.save();limb();c.lineTo(1672,1300);c.lineTo(0,1300);c.closePath();c.clip()
   c.fillStyle='#021122';c.fillRect(0,580,1672,720)
   if(earthRise22.naturalWidth){
    c.globalAlpha=earth*(.4+.6*dawn)
    c.drawImage(earthRise22,0,602,1672,339,0,602,1672,339)
    if(dawn<1){
     let shade=c.createRadialGradient(1100,650,20,1100,650,320)
     shade.addColorStop(0,'#031222');shade.addColorStop(1,'#03122200')
     c.globalAlpha=earth*(1-dawn);c.fillStyle=shade;c.fillRect(730,570,760,435)
    }
   }
   c.restore()
   limb();c.strokeStyle='#98dcff';c.lineWidth=2;c.stroke()
   if(dawn){
    let x=1103,y=677-43*dawn
    c.save();c.globalCompositeOperation='lighter';c.globalAlpha=dawn
    bloom20(c,x,y,192,'254,152,58',.45*dawn);bloom20(c,x,y,63,'255,190,104',.65*dawn)
    c.translate(x,y);c.scale(1,.08);bloom20(c,0,0,222,'255,208,144',.66*dawn);c.restore()
    c.save();limb();c.lineTo(1672,0);c.lineTo(0,0);c.closePath();c.clip();disc20(c,x,y,13,'#fffae1');c.restore()
   }
  }
  c.restore()
  box.style.opacity=brand;box.style.transform='translate(-50%,'+(-50+6*(1-brand))+'%)'
  line.style.transform='scaleX('+s/8+')'
  if(s===8&&!ready){ready=true;seen22=true;save('seen22',true);words();actions.firstElementChild?.focus({preventScroll:true})}
 }
 function animate(now){
  if(el.hidden)return
  if(now-last>(low?75:32)||now-start>=wait){scene(now);last=now}
  if(!ready)introFrame21=requestAnimationFrame(animate)
 }
 el.language=()=>{en=!en;save('en',en);words();bar.firstElementChild.focus();render()}
 el.skip=()=>{start=performance.now()-8100;scene(performance.now())}
 el.again=()=>{quick=false;ready=false;start=performance.now();words();bar.lastElementChild.focus();introFrame21=requestAnimationFrame(animate)}
 el.refresh=()=>scene(performance.now())
 earthRise22.onload=el.refresh
 animate(start)
}
window.addEventListener('resize',()=>$('#intro').refresh?.())
function endIntro21(action='close'){
 let el=$('#intro');if(el.hidden)return
 if(action!=='close')save('tour27',true)
 let prior=prior21,cvEl22=el.querySelector("canvas")
 cancelAnimationFrame(introFrame21);el.hidden=true;el.replaceChildren()
 el.refresh=el.again=el.skip=el.language=earthRise22.onload=null
 $('#ui').inert=false;prior21=null;seen22=true;save('seen22',true)
 if(action==='start'&&!reduced22()&&cvEl22&&cvEl22.animate){
  let cover=$('#oldFrame');veilAnim?.cancel()
  cover.width=cvEl22.width;cover.height=cvEl22.height;cover.getContext('2d').drawImage(cvEl22,0,0);cover.hidden=false
  let a=veilAnim=cover.animate([{opacity:1},{opacity:0}],{duration:540,easing:'ease-out',fill:'both'})
  a.onfinish=()=>{if(a===veilAnim){cover.hidden=true;cover.width=cover.height=1;a.cancel();veilAnim=null}}
 }
 if(action==='resume'&&resume22){
  restore(resume22);track=!!resume22.track;back=null;visited22=true;openPanel('')
 }else if(action==='start'){
  reset();active=null;back=null;playing=0;target=map.Earth;homeBody='Earth';sky=false;focusMode=true;scale=0
  visited22=true;openPanel('');route(1,true,true)
 }else if(prior){
  playing=prior.playing;cruise=prior.cruise;if(cruise){orbitFrame=performance.now();scheduleOrbit23()}
  prior.focus?.focus?.({preventScroll:true});draw()
 }
}
