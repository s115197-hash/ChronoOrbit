'use strict'
// Keep panel geometry separate from the observing session and the saved view.
const ui27={fold:false,pos:null,pip:null,sheet:0,drag:null,mode:'',tour:-1,help:null,timer:0,guideTimer:0,fs:false,prevFocus:null}
function init27(){
 ui27.compact=load('compact27',false)===true
 ui27.tips=load('tips27',true)!==false
 ui27.glass=load('glass27',true)!==false
 $('#app').insertAdjacentHTML('beforeend','<div id="tip27" role="tooltip" hidden></div><section id="guide27" role="region" aria-live="polite" hidden></section><div id="focus27" hidden></div><div id="cinema27" hidden></div>')
 const a=$('aside')
 a.addEventListener('pointerdown',e=>{if(e.target.closest('.rail27'))beginDrag27(e,a)})
 pt.onpointerdown=e=>beginDrag27(e,pi)
 for(let el of [a,pi]){
  el.addEventListener('pointermove',move27)
  for(let name of ['lostpointercapture','pointerup','pointercancel'])el.addEventListener(name,endDrag27)
 }
 document.addEventListener('fullscreenchange',()=>{
  if(document.fullscreenElement)ui27.fs=ui27.mode==='full'
  else if(ui27.fs){ui27.fs=false;restore27(false)}
 })
 document.addEventListener('pointerover',e=>{if(e.pointerType!=='touch')showTip27(e.target,false)})
 document.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))showTip27(e.target,true)})
 document.addEventListener('pointerout',e=>{if(ui27.help&&!ui27.help.contains(e.relatedTarget))hideTip27()})
 document.addEventListener('focusout',hideTip27)
 document.addEventListener('scroll',hideTip27,true)
 document.addEventListener('pointerdown',e=>{
  hideTip27()
  if(ui27.mode)wake27()
  if(ui27.tour>=0&&e.target===cv)finish27()
 },true)
 document.addEventListener('pointermove',e=>{if(ui27.mode&&e.pointerType!=='touch')wake27()})
 $('#restore').onclick=()=>restore27(true)
 window.addEventListener('resize',()=>{
  ui27.drag=null;ui27.sheet=0;hideTip27()
  position27();if(ui27.tour>=0)guide27(ui27.tour)
 })
}
function settings27(){
 const option=(id,z,e,on)=>B(id,L(z,e),on?'check':'minus','entry'+(on?' on':''))
 return '<section class="look27">'+row('<h3>'+L('介面與操作','Interface')+'</h3>',B('tour27',L('操作導覽','Take tour'),'circle-help','guideBtn27'))+
 option('compact27','精簡資訊','Compact labels',ui27.compact)+option('tips27','操作提示','Control tips',ui27.tips)+option('glass27','半透明面板','Translucent panels',ui27.glass)+
 B('reset27',L('面板位置復原','Reset panel positions'),'rotate-ccw','entry')+
 (mobile()?'':'<small>'+L('按 ? 重看導覽，H 隱藏介面，F 沉浸全螢幕，Esc 返回。','? Tour · H Hide controls · F Immersive view · Esc Return')+'</small>')+'</section>'
}
function rail27(k){
 return '<div class="row rail27"><span class="handle27">'+icons('grip-vertical')+'<h2>'+panels()[k]+'</h2></span><div class="railBtns27">'+
 ic('dock27','rotate-ccw',L('還原面板位置','Reset panel position'))+ic('fold27','minus',L('收合面板','Collapse panel'))+ic('close','x',L('關閉','Close'))+'</div></div>'
}
function sync27(){
 const a=$('aside')
 if(panel&&a.querySelector('.rail27')){for(let [act,z,e] of [['close','關閉','Close'],['dock27','還原面板位置','Reset panel position']]){let btn=a.querySelector('[data-a='+act+']');if(btn)btn.title=btn.ariaLabel=L(z,e)}}
 document.body.classList.toggle('glass27',ui27.glass)
 document.body.classList.toggle('compact27',ui27.compact)
 if(!panel)ui27.fold=false
 a.classList.toggle('fold27',ui27.fold)
 let b=$('[data-a="fold27"]')
 if(b){
  let f=ui27.fold
  b.innerHTML=icons(f?'plus':'minus')
  b.ariaLabel=b.title=f?L('展開面板','Expand panel'):L('收合面板','Collapse panel')
  b.setAttribute('aria-expanded',String(!f));b.setAttribute('aria-controls','form')
 }
 if(!panel&&!active?.seq&&!$('.reduce27')){
  let wrap=$('#hero h1')
  if(wrap)wrap.insertAdjacentHTML('afterend',ic('compact27',ui27.compact?'plus':'minus',ui27.compact?L('展開資訊','Expand information'):L('精簡資訊','Compact information'),'reduce27'))
 }
 position27()
 if(ui27.mode)cinema27()
 if(ui27.tour>=0)locateGuide27()
}
function region27(){
 if(ui27.mode)return {top:0,bottom:innerHeight}
 let top=$('header').getBoundingClientRect().bottom+9,bottom=$('footer').getBoundingClientRect().top-9
 return {top,bottom:Math.max(top+76,bottom)}
}
function position27(){
 const a=$('aside'),small=mobile(),{top,bottom}=region27()
 if(!panel||small||!ui27.pos){a.style.left=a.style.top=''}
 if(small&&ui27.sheet&&!ui27.fold)a.style.maxHeight=clamp(ui27.sheet,112,Math.max(112,bottom-top-24))+'px'
 else a.style.maxHeight=''
 if(!small&&panel&&ui27.pos){
  let x=clamp(ui27.pos.x,$('nav').getBoundingClientRect().right+8,innerWidth-a.offsetWidth-9)
  let y=clamp(ui27.pos.y,top,Math.max(top,bottom-a.offsetHeight))
  a.style.left=x+'px';a.style.top=y+'px'
 }
 if(ui27.pip&&pip){
  let low=top
  let x=clamp(ui27.pip.x,small?5:$('nav').getBoundingClientRect().right+8,innerWidth-pi.offsetWidth-6)
  let y=clamp(ui27.pip.y,low,Math.max(low,bottom-pi.offsetHeight))
  pi.style.left=x+'px';pi.style.top=y+'px'
 }else pi.style.left=pi.style.top=''
 let b=$('[data-a="dock27"]')
 if(b)b.hidden=!(small?ui27.sheet:ui27.pos)
}
function fold27(){
 if(!panel)return
 const a=$('aside')
 if(!ui27.fold)ui27.scroll=a.scrollTop
 ui27.fold=!ui27.fold;sync27()
 a.scrollTop=ui27.fold?0:ui27.scroll||0
 position27();draw()
}
function beginDrag27(e,el){
 if(e.button!==0||!e.isPrimary||e.target.closest('button')||ui27.drag)return
 let b=el.getBoundingClientRect()
 ui27.drag={el,id:e.pointerId,x:e.clientX,y:e.clientY,b}
 el.setPointerCapture(e.pointerId)
}
function move27(e){
 let d=ui27.drag;if(!d||e.pointerId!==d.id||d.el!==e.currentTarget)return
 let dx=e.clientX-d.x,dy=e.clientY-d.y
 if(!d.moved&&Math.hypot(dx,dy)<5)return
 d.moved=true
 let p={x:d.b.left+dx,y:d.b.top+dy}
 if(d.el===pi)ui27.pip=p
 else if(mobile()){
  if(ui27.fold&&dy<-12)fold27()
  ui27.sheet=d.b.height-dy
 }else ui27.pos=p
 position27()
 if(!ui27.raf)ui27.raf=requestAnimationFrame(()=>{ui27.raf=0;draw()})
}
function endDrag27(e){
 let d=ui27.drag
 if(!d||e.pointerId!==d.id||d.el!==e.currentTarget)return
 ui27.drag=null
 if(d.moved&&mobile()&&d.el!==pi&&!ui27.fold&&ui27.sheet<104){ui27.sheet=0;fold27()}
 if(d.moved)draw()
}
function frame27(w,h){
 const small=mobile(),clean=!!ui27.mode,box=panel&&!ui27.fold&&!clean?$('aside').getBoundingClientRect():null
 if(clean)return {X:w/2,Y:h/2,W:w,H:h,top:0,bottom:h}
 let left=small?0:105,right=w,top=small?106:74,bottom=h-(small?164:90)
 if(small&&innerWidth>=540&&innerHeight<=605){top=54;bottom=h-98}
 if(!small){
  if(pip){
   let b=pi.getBoundingClientRect()
   if(b.left>w*.51)right=b.left-12
   else if(b.right<w*.49)left=b.right+12
  }
  if(box){
   let r=box.right+14,l=box.left-14
   if(r<(w+left)*.55&&right-r>=240)left=r
   else if(l>left+235&&l-left>right-r)right=Math.min(l,right)
   else if(right-r>210)left=r
  }
 }
 let W=Math.max(1,right-left),H=Math.max(1,bottom-top)
 return {X:small&&box?w*.40:(left+right)/2,Y:small?(box?Math.max(134,box.top*.59):top+H*.48):(top+bottom)/2,W,H,top,bottom}
}
function hideTip27(){
 clearTimeout(ui27.timer)
 let b=ui27.help
 if(b){
  if(b.dataset.title27)b.title=b.dataset.title27
  b.removeAttribute('aria-describedby');delete b.dataset.title27
 }
 ui27.help=null;$('#tip27').hidden=true
}
function showTip27(el,key){
 let b=el.closest('button[data-a]')
 if(!b||!ui27.tips||ui27.drag||ui27.mode||ui27.tour>=0||b===ui27.help||b.closest('#intro,#photo21,.presets26,.stageRow'))return
 hideTip27()
 let a=b.dataset.a.split(':')[0],labels={
  search:['搜尋名稱、HIP 或梅西耶編號','Search by name, HIP or Messier ID'],
  catalog:['依宇宙尺度瀏覽天體','Browse objects by scale'],events:['查找天象與播放全程','Find and replay sky events'],
  land:['調整地景、月光和光害','Adjust terrain, moonlight and light pollution'],
  layers:['切換星座、軌道與近景','Toggle constellations, orbits and close-ups'],
  time:['設定年月日、當地時間或 UTC','Set a date in local time or UTC'],city:['搜尋地點或輸入座標','Search places or enter coordinates'],
  lab20:['探索四季與月相實驗','Explore seasons and lunar phases'],full:['沉浸全螢幕 · F','Immersive full screen · F'],
  pure:['隱藏操作介面 · H','Hide controls · H'],shot:['將觀測畫面存成 PNG','Save the scene as a PNG'],
  swap:['交換主畫面與小視窗','Swap main and inset views'],setup:['設定、操作導覽與資料來源','Settings, guided tour and sources'],
  plus:['放大','Zoom in'],minus:['縮小','Zoom out'],pip:[pip?'隱藏小視窗':'顯示小視窗',pip?'Hide inset':'Show inset']
 }
 let msg=labels[a]?L(...labels[a]):!b.textContent.trim()||ui27.compact&&b.closest('#hero')?b.ariaLabel:''
 if(!msg||msg.length>85)return
 b.dataset.title27=b.title;b.removeAttribute('title');ui27.help=b
 ui27.timer=setTimeout(()=>{
  if(!b.isConnected||!b.getClientRects().length||ui27.help!==b)return hideTip27()
  let tip=$('#tip27'),r=b.getBoundingClientRect()
  tip.textContent=msg;tip.hidden=false;b.setAttribute('aria-describedby',tip.id)
  let x=(r.left+r.right-tip.offsetWidth)/2,y=r.top-tip.offsetHeight-9
  if(b.closest('nav')&&!mobile()){x=r.right+12;y=(r.bottom+r.top-tip.offsetHeight)/2}
  else if(y<6)y=r.bottom+8
  tip.style.left=clamp(x,6,innerWidth-tip.offsetWidth-6)+'px';tip.style.top=clamp(y,6,innerHeight-tip.offsetHeight-6)+'px'
 },key?80:420)
}
function cinema27(){
 let el=$('#cinema27'),b=$('#restore')
 el.innerHTML=ic('play',playing?'pause':'play',playing?L('暫停','Pause'):L('播放','Play'))+
 ic('swap','arrow-right-left',L('交換視角','Swap views'))+ic('shot','camera',L('擷取場景','Capture scene'))
 b.innerHTML=icons(ui27.mode==='full'?'minimize':'chevron-left')+L('返回操作','Show controls');el.append(b)
}
function wake27(){
 let el=$('#cinema27')
 el.classList.remove('idle27')
 clearTimeout(ui27.sleep)
 ui27.sleep=setTimeout(()=>{if(ui27.mode&&!el.matches(':focus-within,:hover'))el.classList.add('idle27')},2300)
}
function immerse27(full){
 if(ui27.mode)return restore27(true)
 finish27();hideTip27()
 ui27.mode=full?'full':'pure'
 if(panel==='setup')openPanel('')
 $('#ui').hidden=true
 $('#restore').hidden=false;$('#restore').textContent=L('返回操作','Show controls')
 $('#cinema27').hidden=false;cinema27();wake27();draw()
 if(full){
  const fail=()=>{if(ui27.mode==='full')toast(L('已進入沉浸模式。此處不支援瀏覽器全螢幕。','Immersive mode is on. Browser full screen is unavailable.'))}
  try{
   if(!document.fullscreenElement&&document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(fail)
   else if(!document.fullscreenElement)fail()
  }catch{fail()}
 }
}
function restore27(exit){
 let owned=ui27.fs
 ui27.mode='';ui27.fs=false
 clearTimeout(ui27.sleep)
 $('#ui').hidden=false;$('#restore').hidden=true;$('#app').append($('#restore'));$('#cinema27').hidden=true;$('#cinema27').replaceChildren()
 if(exit&&owned&&document.fullscreenElement)document.exitFullscreen().catch(()=>{})
 render()
}
function steps27(){
 return [
  ['header .stamp','設定時間','Choose a time','點選上方日期，逐位設定年份，也能在當地時間與 UTC 之間切換。','Open the date to change year digits or switch between local time and UTC.','time'],
  ['header .station','選擇觀測站','Pick a location','搜尋城市，或用經緯度指定地點。觀測站會影響星空和天象的可見時段。','Find a city or enter coordinates. Your observing site affects what is visible and when.','city'],
  ['nav [data-a="search"]','尋找天體','Find an object','搜尋「M31」或「天狼星」，選擇聚焦或地面追蹤。','Try M31 or Sirius, then choose a close-up or track it from Earth.','search'],
  ['nav [data-a="events"]','回放天文事件','Replay an event','從精選回放選擇日食或流星雨，再按「播放全程」看看完整過程。','Pick a featured eclipse or meteor shower, then select Play sequence.','events'],
  ['footer .play','控制時間','Control time','用播放鍵啟動或暫停時間。兩側箭頭切換方向，右邊選單調整倍速。','Play or pause the clock. Change direction with the arrows and choose a speed from the menu.','play'],
  ['nav [data-a="lab20:0"]','動手做實驗','Try an experiment','進入教室後選「互動實驗」。拖曳地球或月球，觀察日照與月相變化。','Open Experiment in the classroom. Drag Earth or the Moon to see what changes.','lab20']
 ]
}
function finish27(){
 if(ui27.tour<0)return
 let el=$('#guide27'),focused=el.contains(document.activeElement)
 el.hidden=true;el.replaceChildren();$('#focus27').hidden=true
 ui27.tour=-1;save('tour27',true);invalidate22()
 if(focused)$('header [data-a="setup"]')?.focus({preventScroll:true})
}
function guide27(i,focus=false){
 if(i<0||i>=steps27().length)return finish27()
 hideTip27()
 let el=$('#guide27'),step=steps27()[i],end=i===steps27().length-1
 ui27.tour=i;el.hidden=false;el.ariaLabel=L('操作導覽','Guided tour')
 el.innerHTML='<div class="row"><span>'+L('操作導覽','QUICK TOUR')+'　'+(i+1)+' / '+steps27().length+'</span>'+ic('stop27','x',L('略過導覽','Skip tour'))+'</div><strong>'+esc(L(step[1],step[2]))+'</strong><p>'+esc(L(step[3],step[4]))+'</p><div class="row">'+(i?B('tourBack27',L('上一步','Back'),'chevron-left'):B('stop27',L('略過','Skip')))+B('try27',L('試試看','Try it'))+B('tourNext27',end?L('完成','Done'):L('下一步','Next'),end?'check':'chevron-right','primary')+'</div>'
 locateGuide27()
 if(!flying)draw()
 if(focus)el.querySelector('[data-a="tourNext27"]').focus({preventScroll:true})
}
function locateGuide27(){
 if(ui27.tour<0)return
 let target=$(steps27()[ui27.tour][0]),spot=$('#focus27'),card=$('#guide27')
 if(!target||!target.offsetWidth){spot.hidden=true;return}
 let r=target.getBoundingClientRect(),n=mobile(),w=card.offsetWidth,h=card.offsetHeight
 spot.hidden=false
 Object.assign(spot.style,{left:r.left-3+'px',top:r.top-3+'px',width:r.width+6+'px',height:r.height+6+'px'})
 let side=!n&&target.closest('nav')
 let x=side?r.right+18:r.left+(r.width-w)/2,y=side?r.top+(r.height-h)/2:r.top<innerHeight/2?r.bottom+16:r.top-h-15
 card.style.left=clamp(x,9,innerWidth-w-9)+'px';card.style.top=clamp(y,9,innerHeight-h-9)+'px'
}
function action27(a){
 if(a==='fold27')return fold27()
 if(a==='dock27'||a==='reset27'){
  ui27.sheet=0;ui27.pos=null
  if(a==='reset27'){ui27.pip=null;pi.style.width=pi.style.height='';ui27.fold=false}
  sync27();return draw()
 }
 if(a==='exit27')return restore27(true)
 if(['compact27','tips27','glass27'].includes(a)){
  let key=a.slice(0,-2);ui27[key]=!ui27[key];save(a,ui27[key])
  if(panel==='setup'){
   let y=$('aside').scrollTop;$('.look27').outerHTML=settings27();$('aside').scrollTop=y
  }
  return render()
 }
 if(a==='tour27'){if(panel)openPanel('');return guide27(0,true)}
 if(a==='startTour27'){endIntro21('start');return guide27(0,true)}
 if(a==='stop27')return finish27()
 if(a==='tourNext27')return guide27(ui27.tour+1,true)
 if(a==='tourBack27')return guide27(ui27.tour-1,true)
 if(a==='try27'&&ui27.tour>=0){
  let key=steps27()[ui27.tour][5];finish27()
  return click(key,key==='lab20'?'0':'')
 }
}
function shortcut27(e){
 if(e.isComposing||e.altKey||e.ctrlKey||e.metaKey||e.repeat||e.target.matches?.('textarea,select,input,[contenteditable=true]')&&e.key!=='Escape')return false
 if(ui27.tour>=0&&['ArrowLeft','ArrowRight','Escape'].includes(e.key)){
  if(e.key==='Escape')finish27();else guide27(Math.max(0,ui27.tour+(e.key==='ArrowLeft'?-1:1)),true)
 }else if(e.key==='Escape'&&ui27.mode)restore27(true)
 else if(['h','f'].includes(e.key.toLowerCase()))immerse27(e.key.toLowerCase()==='f')
 else if(e.key==='?'&&!ui27.mode)action27('tour27')
 else return false
 e.preventDefault();return true
}
// Labels share a grid with the actual control rectangles. Preserve hit areas
// at their final position. Never offset the underlying astronomical coordinates.
let labels27=[]
function slot27(x,y,w,h,mx,my,maxY=innerHeight){
 let candidates=[[0,0],[0,-21],[0,21],[-18,-17],[18,-17],[0,-43],[0,43]]
 for(let [dx,dy] of candidates){
  if(Math.abs(dx)>mx||Math.abs(dy)>my)continue
  let l=x+dx,t=y+dy
  if(l<3||t<3||l+w>innerWidth-3||t+h>maxY-2||!safe19(l,t,w,h))continue
  if(labels27.some(q=>q[0]<l+w+3&&l<q[0]+q[2]+3&&q[1]<t+h+2&&t<q[1]+q[3]+2))continue
  labels27.push([l,t,w,h]);return [dx,dy]
 }
 return null
}
function name27(c,txt,x,y,p,sz=14,color='#c0d7ef',lift=true){
 let s=title(p)
 c.save();c.font='500 '+sz+'px system-ui,sans-serif'
 let width=Math.ceil(c.measureText(s).width)+6;c.restore()
 let offset=slot27(x-width/2,y-sz-2,width,sz+6,0,lift?43:0)
 if(!offset)return
 let yy=y+offset[1]
 txt(x,yy,s,color,sz)
 hits.push({bounds:[x-width/2,yy-sz-2,width,sz+6],p})
}
