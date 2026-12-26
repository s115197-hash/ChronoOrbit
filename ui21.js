'use strict'
let clearPending21=false
function history21(){
 if(!hist.length&&!trail.length&&!back&&!resume22)return '<p>'+L('尚無觀測紀錄','No history yet')+'</p>'
 let head=clearPending21?'<div role="alert"><b>'+L('清除所有觀測歷史？','Clear all observation history?')+'</b><p>'+L('一併移除返回紀錄。收藏會保留。','Also clears back navigation. Saved objects are kept.')+'</p>'+flex(btn('cancelClear21',L('取消','Cancel')),btn('erase21',L('確認清除','Confirm clear'),'','danger21'))+'</div>':row('<span>'+(hist.length?L('共 '+hist.length+' 筆',hist.length+' entries'):L('仍有返回或續看紀錄','Back or resume data available'))+'</span>',btn('clear',L('全部清除','Clear all'),'','danger21'))
 return '<div class="historyTop21">'+head+'</div>'+hist.map((x,i)=>'<div class="record21">'+entry('restore:'+i,'<span>'+esc(place(x.o))+' · '+esc(title(map[x.id]))+'<br>'+sml(dateStr(x.t,x.o[5]))+'</span>','clock')+ic('remove21:'+i,'x',L('刪除第 '+(i+1)+' 筆','Delete entry '+(i+1)))+'</div>').join('')
}
function historyAction21(a,v){
 if(panel!=='history')return
 if(a==='erase21'&&!clearPending21)return
 clearPending21=a==='clear'
 if(a==='erase21'||a==='remove21'){
  if(a==='erase21'){hist=[];trail=[];back=null;forget22()}
  else{
   let old=hist.splice(+v,1)[0],match=x=>x&&old&&x.id===old.id&&x.t===old.t&&x.o[2]===old.o[2]&&x.o[3]===old.o[3]
   trail=trail.filter(x=>!match(x))
   if(match(back))back=null;if(match(resume22))forget22()
  }
  let ok=true
  try{if(hist.length)localStorage.setItem('co1hist',JSON.stringify(hist))
      else localStorage.removeItem('co1hist')
  }catch{ok=false}
  toast(ok?(a==='erase21'?L('歷史已全部清除','All history cleared'):L('已刪除紀錄','Entry deleted')):L('已從本頁移除，瀏覽器禁止更新儲存空間','Removed from this page. Browser storage blocked.'))
 }
 let y=$('aside').scrollTop
 openPanel('history')
 if(a==='remove21')$('aside').scrollTop=y
 if(a==='clear')$('[data-a="cancelClear21"]').focus()
}
function cleanHistory21(data){
 if(!Array.isArray(data))return []
 let kept=[]
 for(let x of data){let a=normalize23(x);if(a)kept.push(a);if(kept.length===40)break}
 return kept
}
window.addEventListener('storage',e=>{
 if(e.key==='co1marks'||e.key===null){
  marks=marks23(load('marks',[]))
  if(panel==='marks')openPanel(panel)
 }
 if(e.key==='co1last22'&&!e.newValue){resume22=null;visited22=false}
 if(e.key!=='co1hist'&&e.key!==null)return
 hist=cleanHistory21(load('hist',[]))
 if(!hist.length){back=null;trail=[];resume22=null;visited22=false}
 clearPending21=false
 if(panel==='history')openPanel(panel)
 else if(!lab20)render()
})
let photo21=null
function capture21(){
 if(photo21)return
 let src=$('#scene'),stamp=dateStr(t,utc?'UTC':o[5])+' '+zoneText(),id='ChronoOrbit_'+dateStr(t,'UTC').replace(/[^0-9]/g,'')+'Z.png'
 let data=photo21={playing,cruise,focus:document.activeElement}
 playing=0;cruise=false
 let box=$('#photo21')
 box.hidden=false;$('#ui').inert=true
 box.innerHTML='<div class="preview21">'+row('<strong>'+L('截圖預覽','Scene capture')+'</strong>',ic('closeShot21','x',L('關閉預覽','Close preview')))+'<div id="image21">'+L('準備圖片中…','Preparing image…')+'</div><div id="export21" aria-live="polite"></div></div>'
 box.querySelector('button').focus()
 let out=document.createElement('canvas')
 out.width=src.width;out.height=src.height
 let c=out.getContext('2d'),px=out.width/src.clientWidth
 function failed(){
  if(photo21===data)$('#image21').textContent=L('無法輸出圖片，請重新載入後再試。','Could not export. Reload and retry.')
 }
 try{
  if(!out.width||!out.height||!src.clientWidth||src.renderFault||!c)return failed()
  c.drawImage(src,0,0)
  c.scale(px,px)
  let w=src.clientWidth,h=src.clientHeight
  let g=c.createLinearGradient(0,h-74,0,h);g.addColorStop(0,'#03091700');g.addColorStop(1,'#030917f0')
  c.fillStyle=g;c.fillRect(0,h-74,w,74)
  c.fillStyle='#f1f7ff';c.font='bold 14px system-ui'
  let what=active?.e?eventName(active.e):focusMode?title(target):scales()[scale]
  c.fillText('ChronoOrbit   ·   '+what+'   /   '+(sky?L('地球視角','Sky'):L('宇宙視角','Space')),16,h-31,w-32)
  c.fillStyle='#b8d5e9';c.font='12px system-ui';c.fillText(stamp+'    ·    '+L('模擬影像','Simulation'),16,h-12,w-32)
  out.toBlob(blob=>{
   if(photo21!==data)return
   if(!blob)return failed()
   data.blob=blob;data.url=URL.createObjectURL(blob)
   let img=new Image();img.alt=L('觀測畫面','Observation')
   $('#image21').replaceChildren(img)
   $('#export21').innerHTML='<div class="save21"><a class="btn primary" download="'+id+'" href="'+data.url+'">'+L('下載 PNG','Download PNG')+'</a>'+(navigator.clipboard?.write&&window.ClipboardItem?btn('copyShot21',L('複製圖片','Copy image')):'')+'<span>'+out.width+' × '+out.height+'</span></div><p>'+L('若內嵌視窗限制下載，可右鍵或長按上方圖片儲存。','If downloads are blocked, right-click or long-press the image to save it.')+'</p>'
   img.onerror=()=>{if(photo21===data&&!data.fallback){data.fallback=true;img.src=out.toDataURL('image/png');$('#export21 a').href=img.src}else failed()}
   img.src=data.url
  },'image/png')
 }catch(err){console.error(err);failed()}
}
async function copyShot21(){
 let shot=photo21;if(!shot?.blob)return
 try{await navigator.clipboard.write([new ClipboardItem({'image/png':shot.blob})]);if(photo21===shot)$('#export21 p').textContent=L('圖片已複製','Image copied')}
 catch{if(photo21===shot)$('#export21 p').textContent=L('瀏覽器不允許複製，請下載或長按圖片。','Clipboard unavailable. Download or long-press the image.')}
}
function closeShot21(){
 let d=photo21;if(!d)return
 photo21=null;$('#photo21').hidden=true;$('#photo21').replaceChildren()
 if(d.url)setTimeout(()=>URL.revokeObjectURL(d.url),30000)
 $('#ui').inert=false;playing=d.playing;cruise=d.cruise;last=performance.now()
 if(cruise){orbitFrame=last;scheduleOrbit23()}
 d.focus?.focus?.({preventScroll:true});draw()
}
// Keep the computed direction available even when the nucleus cannot be seen.
function cometState21(a,sun){
 if(a.altitude<0)return L('地平線下','Below horizon')
 if(ground&&[0,1,2,3].some(j=>ridge15(a.azimuth,j)>a.altitude))return L('山稜遮擋','Behind terrain')
 if(sun.altitude>=-1)return L('日光過強 · 僅標位置','Daylight · position only')
 if(sun.altitude>-8)return L('曙暮光 · 可能難見','Twilight · low contrast')
 return ''
}
function cometLocator21(c,x,y,X,Y,W,H,tiny,status,name){
 let halfW=Math.max(15,W/2-(tiny?12:24)),halfH=Math.max(12,H/2-(tiny?10:25))
 let f=Math.max(1,Math.abs(x-X)/halfW,Math.abs(y-Y)/halfH)
 let u=X+(x-X)/f,v=Y+(y-Y)/f,r=tiny?5:12
 if(!status&&f===1&&!names)return
 c.save()
 let col=status?'#ffdf9e':'#bcecff'
 c.strokeStyle='#051122';c.lineWidth=3.5;c.beginPath();c.arc(u,v,r,0,tau);c.stroke()
 c.strokeStyle=col;c.lineWidth=1.6;c.setLineDash([4,3]);c.stroke();c.setLineDash([])
 if(f>1){
  c.save();c.translate(u,v);c.rotate(Math.atan2(y-v,x-u));c.fillStyle=col;c.beginPath()
  c.moveTo(r+6,0);c.lineTo(r-1,-4);c.lineTo(r-1,4);c.fill();c.restore()
 }
 if(!tiny){
  c.font='500 13px system-ui';c.textAlign='center'
  let label=status||name,w=Math.min(Math.max(48,W-8),c.measureText(label).width+20),bx=clamp(u,X-W/2+w/2,X+W/2-w/2)
  let by=v-40<Y-H/2?v+30:v-29
  c.beginPath();c.roundRect(bx-w/2,by-14,w,26,8);c.fillStyle='#081623e8';c.fill()
  c.fillStyle=col;c.fillText(label,bx,by+4,w-8)
 }
 c.restore()
}
function cometWindow21(){
 if(active?.e.g!==8||!active.seq)return
 let {seq,e}=active,choice=null
 for(let dir of [1,-1]){
  let end=dir>0?seq.end:seq.start
  for(let i=1;i<=8640;i++){
   let ms=t+i*dir*600000
   if((ms-end)*dir>0)break
   let sun=angle(map.Sun,ms,o)
   if(sun.altitude>=-10)continue
   let a=angle(cometPoint(e,ms),ms,o)
   if(a.altitude>7&&!cometState21(a,sun)){
    choice=ms;break
   }
  }
  if(choice!==null)break
 }
 if(choice===null)return toast(L('此地在回放期間沒有合適暗空，請更換地點。','No suitable dark interval at this site.'))
 let before=choice<t
 playing=0;t=choice;seq.fixed=null;seq.land20=false;fov=104;sky=true;render()
 toast((before?L('較早的暗空時段','Earlier dark interval'):L('下一個暗空時段','Next dark interval'))+' · '+dateStr(t,o[5]).slice(7,-3))
}
function ray21(ctx,x,y,u,v,col,width=1.5){
 let c=ctx.c,a=Math.atan2(v-y,u-x)
 ctx.line(x,y,u,v,col,width);c.save();c.translate(u,v);c.rotate(a)
 c.fillStyle=col;c.beginPath();c.moveTo(1,0);c.lineTo(-7,-3.6);c.lineTo(-7,3.6);c.fill();c.restore()
}
function model21(l,phase,dec){
 let ctx=scene20('space20'),{c,w,h,text,line}=ctx,z=Math.min(h,w*.76),cx=w*(l.m?.398:.63),cy=h*.47,small=w<430||h<235
 let gold='#ffd27d',blue='#84e3ff',ink='#c9dbee',font=small?11:14
 labStars20(c,w,h)
 if(l.m){
  let a=phase*R,r=z*.32,r0=r*.245,rm=r*.174,x=cx+Math.cos(a)*r,y=cy-Math.sin(a)*r
  bloom20(c,w*1.03,cy,w*.44,'247,178,60',.36)
  let raysX=Math.max(w*.735,cx+r+rm+8)
  for(let i=-2;i<=2;i++)ray21(ctx,w*.994,cy+r*.32*i,raysX,cy+r*.32*i,'#ffd189bc',1.6)
  text(w*.855,cy-r*.82,L('陽光','Sunlight'),gold,font)
  c.save();c.setLineDash([3,5]);c.strokeStyle='#83c6e086';c.beginPath();c.arc(cx,cy,r,0,tau);c.stroke();c.restore()
  for(let i=0;i<8;i++)disc20(c,cx+r*Math.cos(i*tau/8),cy+r*Math.sin(i*tau/8),2.8,'#8eb3cf')
  let dx=Math.cos(a),dy=-Math.sin(a)
  c.beginPath();c.moveTo(cx,cy);c.lineTo(x-dy*rm,y+dx*rm);c.lineTo(x+dy*rm,y-dx*rm);c.closePath();c.fillStyle='#69defd35';c.fill()
  ray21(ctx,cx+dx*r0,cy+dy*r0,x-dx*(rm+6),y-dy*(rm+6),blue,2)
  disc20(c,cx,cy,r0,'#244876')
  c.beginPath();c.arc(cx,cy,r0,-Math.PI/2,Math.PI/2);c.fillStyle='#5cbce3';c.fill()
  disc20(c,cx+dx*r0,cy+dy*r0,3.5,'#f7ffff')
  text(cx,cy+(dy>.36?-r0-7:r0+font+3),L('地球','Earth'),ink,font)
  disc20(c,x,y,rm,'#344463')
  c.beginPath();c.arc(x,y,rm,-Math.PI/2,Math.PI/2);c.fillStyle='#ffe5a3';c.fill()
  c.strokeStyle=blue;c.lineWidth=2.5;c.beginPath();c.arc(x,y,rm+3,Math.atan2(-dy,-dx)-Math.PI/2,Math.atan2(-dy,-dx)+Math.PI/2);c.stroke()
  let side=Math.abs(dy)>.67
  text(side?x+(dx<0?-1:1)*(rm+7):x,side?y+4:y-rm-9,L('月球','Moon'),gold,font,side?(dx<0?'right':'left'):'center')
  text(w*.5,h-6,L('藍弧是朝向地球的一面，黃色是受光面','Blue arc faces Earth  ·  gold receives sunlight'),blue,small?10.5:13)
 }else{
  // Meridian section, with the polar axis held vertical and sunlight at declination dec.
  let a=dec*R,dx=Math.cos(a),dy=Math.sin(a),r=Math.min(z*.315,w*.215)
  bloom20(c,0,cy,h*.76,'255,175,54',.19)
  disc20(c,-r*.77,cy,r,'#ffcb69')
  for(let j=-2;j<=2;j++){
   let shift=r*.39*j,reach=Math.sqrt(r*r-shift*shift)
   let u=cx-dy*shift,v=cy+dx*shift,beg=(u-w*.09)/dx
   ray21(ctx,w*.09,v-dy*beg,u-dx*(reach+4),v-dy*(reach+4),j?'#ffce7288':gold,j?1.4:3)
  }
  disc20(c,cx,cy,r,'#1b355a')
  c.beginPath();c.arc(cx,cy,r,a+Math.PI/2,a+Math.PI*1.5);c.fillStyle='#397fa1';c.fill()
  c.strokeStyle='#71bfe9';c.beginPath();c.arc(cx,cy,r,0,tau);c.stroke()
  line(cx,cy-r-7,cx,cy+r+5,'#d9f4ff77')
  for(let lat of [-23.44,0,23.44]){
   let y=cy-r*Math.sin(lat*R),d=r*Math.cos(lat*R)
   line(cx-d,y,cx+d,y,lat?'#c5eeff45':'#e8f9ffaf')
  }
  text(cx+r+5,cy+4,L('赤道','0°'),ink,font,'left')
  let x=cx-r*dx,y=cy-r*dy
  line(x,y,cx+r*dx,y,'#ffcc67',2)
  disc20(c,x,y,5,gold);bloom20(c,x,y,22,'255,190,70',.72)
  text(cx,cy-r-10,L('北極','North'),ink,font)
  text(cx,cy+r+font+4,L('南極','South'),ink,font)
  let sx=w*.15,sy=dy<0?h-23:21,sw=en?65:44
  c.fillStyle='#101f32';c.beginPath();c.roundRect(sx-sw/2,sy-12,sw,24,7);c.fill()
  text(sx,sy+4,L('陽光','Sunlight'),gold,font)
  text(w*.5,h-5,L('直射點  ','Direct rays  ')+(Math.abs(dec)<.05?L('赤道','Equator'):Math.abs(dec).toFixed(1)+'° '+(dec>0?'N':'S')),gold,font)
 }
}
function moon21(l,phase){
 if(l.local)return lunarPlot20(l,phase)
 let {c,w,h,text}=scene20('view20'),lit=A.Illumination('Moon',new Date(l.ms)).phase_fraction
 let r=Math.min(h*.35,w*.28),x=w/2,y=h*.426
 bloom20(c,x,y,r*1.46,'247,189,78',.28*lit)
 disc20(c,x,y,r,'#283957')
 c.save();c.translate(x,y);c.scale(phase>180?-1:1,1);c.beginPath()
 c.arc(0,0,r,-Math.PI/2,Math.PI/2)
 for(let i=0;i<=100;i++){
  let a=Math.PI/2-i*Math.PI/100
  c.lineTo(r*(1-2*lit)*Math.cos(a),r*Math.sin(a))
 }
 c.closePath();c.fillStyle='#ffe5a3';c.fill();c.restore()
 c.strokeStyle='#a2c2e19a';c.lineWidth=1;c.beginPath();c.arc(x,y,r,0,tau);c.stroke()
 text(x,h-10,L('看見亮面 ','Lit area ')+Math.round(100*lit)+'%', '#ffe5a3',h<180?14:18)
 return moonStats21(l,phase,lit)
}
function days21(l){
 if(!l.cache||l.ms<l.cache.start||l.ms>=l.cache.end)l.cache=daylight20(l.ms,true)
 let d=l.cache,minutes=Math.round(d.dur/60000),{c,w,h,line,text}=scene20('view20')
 let short=h<200||w<340,fs=short?11:14,left=6,right=w-6,width=right-left
 let gold='#ffd37a',ink='#b6ccdf'
 let label=(n)=>Math.floor(n/60)+L(' 時 ',' h ')+pad(n%60)+L(' 分',' m')
 text(left,16,L('金色是白晝，藍色是夜晚','Gold is day, blue is night'),ink,fs,'left')
 for(let [i,name,n] of [[0,L('當天','Selected day'),minutes],[1,L('夏至','June solstice'),l.mins[1]],[2,L('冬至','Dec solstice'),l.mins[3]]]){
  let top=26+(h-28)*i/3,bar=top+fs+5,thick=clamp((h-28)/3-fs-13,6,18),v=clamp(n/1440,0,1)
  text(left,top+fs,name,i?ink:'#fff',fs,'left');text(right,top+fs,label(n),i?ink:gold,fs,'right')
  c.fillStyle='#273e64';c.beginPath();c.roundRect(left,bar,width,thick,thick/2);c.fill()
  if(n){c.fillStyle=i?'#c69e63':gold;c.beginPath();c.roundRect(left,bar,width*v,thick,thick/2);c.fill()}
  line(w/2,bar-2,w/2,bar+thick+2,'#f3f7ffb8',1)
 }
 let hm=k=>k==null?'—':clock(parts(k,o[5])).slice(0,5)
 return [[L('日出','Sunrise'),hm(d.rise)],[L('白晝','Daylight'),label(minutes)],[L('日落','Sunset'),hm(d.set)]]
}
function guide21(){
 let l=lab20
 if(l.guide){stop20();return}
 stop20()
 let steps=l.times.slice(),m=l.m
 if(m)steps.push(l.end-1)
 let i=0,elapsed=0,last=performance.now(),hold=2200,move=1800
 l.ms=steps[0];l.guide=true;l.local=false
 let button=$('[data-a="guide20"]')
 button.textContent=button.ariaLabel=button.title=L('停止演示','Stop tour')
 let orient=$('[data-a="orient20"]')
 if(orient)orient.textContent=orient.ariaLabel=orient.title=L('切換至當地朝向','Show local tilt')
 drawLab20()
 function tick(now){
  if(!lab20||!l.guide)return
  if(!document.hidden)elapsed+=Math.min(130,now-last)
  last=now
  if(elapsed>hold){
   if(i===steps.length-1){stop20();return}
   let q=smooth((elapsed-hold)/move)
   l.ms=Math.round(steps[i]+(steps[i+1]-steps[i])*q)
   if(q>=1){i++;elapsed=0}
   drawLab20()
  }
  raf20=requestAnimationFrame(tick)
 }
 raf20=requestAnimationFrame(tick)
}
