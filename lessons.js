'use strict'
let lab20=null,raf20=0
function titles20(m){
 return m?L(['新月','眉月','上弦月','盈凸月','滿月','虧凸月','下弦月','殘月'],['New','Waxing crescent','First quarter','Waxing gibbous','Full','Waning gibbous','Last quarter','Waning crescent']):L(['春分','夏至','秋分','冬至'],['Mar equinox','Jun solstice','Sep equinox','Dec solstice'])
}
function labLinks20(){
 return '<div class="learnLinks">'+btn('lab20:0',L('二分二至','Seasons'),'sun')+btn('lab20:1',L('月相變化','Moon phases'),'moon')+'</div>'
}
function span20(ms,moon){
 const timed=typeof catalog22==='function'?catalog22:(key,ms)=>ms
 if(!moon){
  let y=clamp(parts(ms,o[5])[0],1,3000),s=A.Seasons(y)
  let times=[s.mar_equinox,s.jun_solstice,s.sep_equinox,s.dec_solstice].map((x,i)=>timed("Season"+i*90,+x.date))
  return {start:midnight20([y,1,1]),end:midnight20([y+1,1,1])-1000,times,y}
 }
 let start=timed('Moon0',+A.SearchMoonPhase(0,new Date(ms+3600000),-35).date)
 if(start>ms+1000)start=timed('Moon0',+A.SearchMoonPhase(0,new Date(start-86400000),-35).date)
 let times=[start]
 for(let j=1;j<=8;j++){let k=j*45%360;times.push(timed('Moon'+k,+A.SearchMoonPhase(k,new Date(start+D),34).date))}
 return {start,end:times.pop(),times}
}
function midnight20(arr){
 let d=toMS([...arr,0,0,0]),u=d
 for(let i=0;i<3;i++)u+=d-toMS(parts(u,o[5]))
 return u
}
function daylight20(ms,summary=false){
 let a=parts(ms,o[5]).slice(0,3),start=midnight20(a),end=midnight20(parts(start+36*3600000,o[5]).slice(0,3)),obs=observer(o)
 let find=d=>{let r=A.SearchRiseSet('Sun',obs,d,new Date(start),1.14);return r&&+r.date<end?+r.date:null}
 let rise=find(1),set=find(-1),dur=0,up=angle(map.Sun,start,o).altitude>-.266
 let prev=start
 for(let k of [rise,set].filter(x=>x!==null).sort((x,y)=>x-y).concat(end)){
  if(up)dur+=k-prev
  prev=k;up=!up
 }
 if(summary)return {rise,set,dur,start,end}
 let noon=A.SearchHourAngle('Sun',obs,0,new Date(start))
 let samples=Array.from({length:97},(_,i)=>angle(map.Sun,start+(end-start)*i/96,o).altitude)
 return {rise,set,dur,noon:+noon.time.date,high:noon.hor.altitude,samples,start,end}
}
function setup20(m,ms){
 if(!lab20){
  lab20={was:playing,from:document.activeElement,initial:t}
  playing=0;cruise=false;cancelFlight()
  $('#ui').inert=true
  $('#lesson20').hidden=false
 }
 let lab=lab20
 lab.exp=false;lab.simple??=true;lab.guide=false
 cancelAnimationFrame(raf20)
 Object.assign(lab,span20(ms,m),{m,run:false,ms,cache:null,metrics:null,local:false,answer:false})
 lab.ms=clamp(lab.ms,lab.start,lab.end)
 let names=titles20(m)
 let icons20=['03','06','09','12']
 lab.mins=m?[]:lab.times.map(x=>Math.round(daylight20(x,true).dur/60000))
 let durations=lab.mins.map(minutes=>{
  return L('白晝 ','Daylight ')+Math.floor(minutes/60)+L('時','h ')+pad(minutes%60)+L('分','m')
 })

 let html='<div class="labWrap"><div class="labTop"><div class="labBrand"><span class="logo"></span><strong>'+L('天文教室','Sky classroom')+'</strong></div>'+tabs('unit20',[L('二分二至','Seasons'),L('月相變化','Moon phases')],+m)+flex(B('lang20',en?'繁中':'EN'),ic('exit20','x',L('離開教室','Close lesson')))+'</div>'
 html+='<div class="labHead"><div><span>'+esc(place(o))+'　·　'+Math.abs(o[2]).toFixed(2)+'°'+(o[2]>=0?' N':' S')+'</span><h2 id="focus20"></h2></div><div class="methods21">'+B('enter26',L('互動實驗','Experiment'))+B('guide20',L('分步演示','Guided tour'),'','start21')+B('mode20',lab.simple?L('軌道與數據','Orbit & data'):L('簡明圖解','Simple view'))+'</div><div class="labStamp"><b id="date20"></b><span>'+esc(o[5])+'</span></div></div>'
 html+='<div class="labStage"><div class="model20"><div class="over20">'+icons('orbit')+(lab.simple?(m?L('① 陽光照亮哪一面？','① Which side is lit?'):L('① 陽光直射哪裡？','① Where is the Sun overhead?')):L('太空視角','From space'))+'<small>'+L('比例示意','Not to scale')+'</small></div><canvas id="space20"></canvas></div><div class="earthView20"><div class="over20">'+icons(m?'moon':'sun')+(lab.simple?(m?L('② 地球看見的月相','② From Earth'):L('② 當地白晝有多長？','② Local day length')):L(m?'地球所見':'當地太陽高度',m?'From Earth':'Local solar altitude'))+(m?B('orient20',L('切換至當地朝向','Show local tilt')):'<small>'+ (lab.simple?L('全長 24 小時','24 h'):L('當地時間','Local time'))+'</small>')+'</div><canvas id="view20"></canvas><div id="metrics20"></div></div></div>'
 html+='<div class="labFoot"><div class="labLine">'+ic('shift20:-1','skip-back',m?L('上個朔望月','Previous cycle'):L('上一年','Previous year'))+ic('run20','play',L('播放教學','Play lesson'),'primary')+ic('shift20:1','skip-forward',m?L('下個朔望月','Next cycle'):L('下一年','Next year'))+'<input id="time20" aria-label="'+L('拖曳時間','Scrub time')+'" type="range" min="0" max="12000" value="0">'+B('today20',L('現在','Now'),'clock')+'</div>'
 html+='<div class="stages20 '+(m?'luna20':'')+'">'+names.map((v,i)=>B('point20:'+i,(m?'<canvas width="44" height="44"></canvas>':'<em>'+icons20[i]+'</em>')+'<span>'+v+(m?'':'<small>'+durations[i]+'</small>')+'</span>','','',''+v)).join('')+'</div><div class="explain20"><div><strong id="why20"></strong><p id="desc20"></p></div><div>'+btn('riddle20',L('想一想','Quick quiz'),'star')+prim('apply20',L('到天空觀察','View sky'),'telescope')+'</div></div><div id="quiz20" hidden></div></div></div>'
 let el=$('#lesson20');el.innerHTML=html
 if(m)phaseIcons20()
 el.scrollTop=0;el.querySelector('[data-a="exit20"]').focus({preventScroll:true})
 $('#time20').oninput=e=>{stop20();lab.ms=lab.start+(lab.end-lab.start)*+e.target.value/12000;drawLab20()}
 drawLab20()
}
function phaseIcons20(){
 $('#lesson20').querySelectorAll('.stages20 canvas').forEach((cv,i)=>face20(cv.getContext('2d'),22,22,20,(1-Math.cos(i*Math.PI/4))/2,i>4?Math.PI:0,null,80,true))
}
function stop20(){
 cancelAnimationFrame(raf20)
 if(lab20){lab20.guide=false;let g=$('[data-a="guide20"]');if(g)g.textContent=g.ariaLabel=g.title=L('分步演示','Guided tour');lab20.run=false;let b=$('[data-a="run20"]')||$('[data-a="play26"]');if(!b)return;b.innerHTML=icons('play');b.title=b.ariaLabel=L('播放教學','Play lesson')}
}
function leave20(use){
 let lab=lab20;if(!lab)return
 stop20();$('#lesson20').hidden=true;$('#lesson20').innerHTML='';$('#ui').inert=false;lab20=null
 if(use){
  keep();reset();sky=true;active=null;scale=0;focusMode=true;target=lab.m?map.Moon:map.Sun;track=true;aim15=true
  t=clamp(lab.ms,min,max);utc=false;hiddenHint=true;playing=0;fov=78;openPanel('')
  if(angle(target).altitude<0)toast(L('此刻在地平線下，可調整觀測時間','Below the horizon at this time. Change time to view.'))
 }else{playing=lab.was;render();lab.from?.focus?.({preventScroll:true})}
}
function action20(a,v){
 if(a==='lab20'||a==='event20')return setup20(!!+v,a==='event20'?ev.t:t)
 let l=lab20;if(!l)return
 let m=l.m
 if(a==='exit20'||a==='apply20')return leave20(a==='apply20')
 if(a==='mode20'){l.simple=!l.simple;return setup20(m,l.ms)}
 if(a==='guide20'){if(!l.simple){l.simple=true;setup20(m,l.ms)}return guide21()}
 if(a==='lang20'){en=!en;save('en',en);if(panel){$('aside h2').textContent=panels()[panel];$('#form').innerHTML=form();if($('#q'))findList()}return setup20(m,l.ms)}
 if(a==='unit20')return setup20(!!+v,l.ms)
 if(a==='today20')return setup20(m,Date.now())
 if(a==='shift20'){
  let next=+v>0?l.end+D:l.start-D
  if(next<min||next>max)return
  let fraction=(l.ms-l.start)/(l.end-l.start),index=l.times.indexOf(l.ms)
  let bounds=span20(next,m)
  return setup20(m,index>=0?bounds.times[index]:bounds.start+fraction*(bounds.end-bounds.start))
 }
 if(a==='orient20'){stop20();l.local=!l.local;let b=$('[data-a="orient20"]');b.title=b.ariaLabel=b.textContent=l.local?L('切換至北朝上','North up'):L('切換至當地朝向','Show local tilt');return drawLab20()}
 if(a==='point20'){stop20();l.ms=l.times[+v];return drawLab20()}
 if(a==='run20'){
  if(l.run)return stop20()
  if(l.guide)stop20()
  if(l.ms>=l.end-1000)l.ms=l.start
  l.run=true;let b=$('[data-a="run20"]');b.innerHTML=icons('pause');b.title=b.ariaLabel=L('暫停教學','Pause lesson')
  let last=performance.now()
  function next(now){
   if(!lab20||!l.run)return
   if(now-last>=50){
    if(!document.hidden)l.ms=Math.min(l.end,l.ms+(l.end-l.start)*Math.min(170,now-last)/(m?23500:35000))
    last=now;drawLab20()
   }
   if(l.ms>=l.end)return stop20()
   raf20=requestAnimationFrame(next)
  }
  raf20=requestAnimationFrame(next);return
 }
 if(a==='riddle20'||a==='reply20'){
  stop20();let el=$('#quiz20')
  if(a==='riddle20'&&!el.hidden){el.hidden=true;return}
  el.hidden=false
  let q=m?L('上弦月為什麼看起來只有半圓？','Why does the first-quarter Moon look half lit?'):L('北半球夏至時，南半球的白晝如何？','What happens to southern daylight at the June solstice?')
  let ans=m?L(['地球擋住一半陽光','從地球只看到一半亮面'],['Earth blocks sunlight','We see half the illuminated side']):L(['白晝接近最短','白晝也接近最長'],['Near its shortest','Near its longest'])
  let exp=m?L('月球始終約有半個球面受光。上弦時，從地球看到的月面有一半被照亮。只有月食時月球才會進入地影。','Sunlight illuminates about half the lunar sphere. At quarter we see half of that lit side. Earth’s shadow causes lunar eclipses.'):L('地軸傾斜使北半球朝向太陽時，南半球背向太陽，所以兩半球季節相反。','The tilted axis points the northern half toward the Sun and the southern half away. The seasons are opposite.')
  el.innerHTML='<b>'+q+'</b>'+flex(...ans.map((s,i)=>btn('reply20:'+i,s,'',a==='reply20'&&+v===i?'on':'')))+(a==='reply20'?'<p>'+(+v===+m?L('答對了！','Correct! '):L('再看看上方模型。','Look at the model again. '))+exp+'</p>':'')
  el.scrollIntoView({block:'nearest'})
 }
}
function scene20(id){
 let el=$('#'+id),w=el.clientWidth,h=el.clientHeight,scale=Math.min(2,devicePixelRatio||1)
 if(el.width!==Math.round(w*scale)||el.height!==Math.round(h*scale)){el.width=Math.round(w*scale);el.height=Math.round(h*scale)}
 let c=el.getContext('2d');c.setTransform(scale,0,0,scale,0,0);c.clearRect(0,0,w,h)
 let text=(x,y,z,col='#c5d8ed',size=12,align='center')=>{c.save();c.textAlign=align;c.font='500 '+size+'px system-ui';c.fillStyle=col;c.fillText(z,x,y);c.restore()}
 let line=(x,y,u,v,col,width=1)=>{c.lineWidth=width;c.strokeStyle=col;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
 return {c,w,h,text,line}
}
function labStars20(c,w,h){
 for(let i=0;i<520;i++){let x=hazeTable[723+i]*w,y=hazeTable[1492+i]*h
 c.fillStyle='rgba(201,226,255,'+(.08+.54*hazeTable[2392+i])+')';let r=.42+1.2*hazeTable[i+4096]**6;c.fillRect(x,y,r,r)}
}
function orbit20(lab,angle){
 let {c,w,h,text,line}=scene20('space20'),cx=w*.5,cy=h*.51,a=angle*R,m=lab.m
 labStars20(c,w,h)
 let rx=Math.min(w*.342,(h-72)*(m?.52:.68)),ry=Math.min(rx*(m?.84:.57),h*.323),r=clamp(rx*.143,10,35)
 if(m){
  cx=w*.439
  for(let j=-2;j<=2;j++){let y=cy+j*ry*.34
   line(w*.98,y,w*.68,y,'#ffc35b4a');line(w*.68,y,w*.68+6,y-3,'#ffc35b88');line(w*.68,y,w*.68+6,y+3,'#ffc35b88')}
  bloom20(c,w*1.05,cy,w*.4,'255,175,61',.39)
  text(w*.894,cy-ry*.86,L('陽光','Sunlight'),'#ffd190')
 }
 c.save();c.setLineDash([4,5]);c.strokeStyle='#86abce86';c.lineWidth=1;c.beginPath();c.ellipse(cx,cy,rx,ry,0,0,tau);c.stroke();c.restore()
 let pt=b=>m?[cx+rx*Math.cos(b),cy-ry*Math.sin(b)]:[cx-rx*Math.sin(b),cy-ry*Math.cos(b)]
 let [x,y]=pt(a)
 line(cx,cy,x,y,'#e8c785aa')
 if(m){
  globe(c,cx,cy,r*1.26,3,false,new Date(lab.ms),{pa:0,ya:0,light:[1,0,0],tilt:.24,shadows:[]})
  text(cx,cy+1.26*r+14,L('地球','Earth'),'#c5d8ed',11)
  for(let j=0;j<8;j++){let [x1,y1]=pt(j*Math.PI/4);disc20(c,x1,y1,3,'#83b5dbaa')}
  face20(c,x,y,r*.8,.5,0,null,75,true)
  c.strokeStyle='#ffdb8d';c.beginPath();c.arc(x,y,r*.8+4,0,tau);c.stroke()
  let left=x<cx,side=Math.abs(y-cy)>ry*.54
  text(side?x+(left?-1:1)*(r+10):x,side?y+4:y-r-9,L('月球','Moon'),'#ffe0a3',12,side?(left?'right':'left'):'center')
  text(cx,h-9,L('從黃道北側俯視 · 月球右側受光','North ecliptic view · light from right'),'#9eb7d1',11)
 }else{
  bloom20(c,cx,cy,r*3.6,'255,160,51',.78)
  let sun=c.createRadialGradient(cx-r*.22,cy-r*.23,0,cx,cy,r*.96)
  sun.addColorStop(0,'#ffffeb');sun.addColorStop(.83,'#ffd166');sun.addColorStop(1,'#fd872b');disc20(c,cx,cy,r*.96,sun)
  let cp=ry/rx,sp=Math.sqrt(1-cp*cp),eps=23.44*R,pa=Math.asin(Math.cos(eps)*cp),tilt=-Math.atan2(Math.sin(eps),Math.cos(eps)*sp)
  function earth(x,y,b,d){
   let u=Math.sin(b),v=-Math.cos(b)*cp,z=Math.cos(b)*sp
   let p=Math.cos(tilt)*u+Math.sin(tilt)*v,q=-Math.sin(tilt)*u+Math.cos(tilt)*v
   let light=[p,Math.cos(pa)*q+Math.sin(pa)*z,-Math.sin(pa)*q+Math.cos(pa)*z]
   let dx=-Math.sin(tilt)*d*1.5,dy=-Math.cos(tilt)*d*1.5
   line(x-dx,y-dy,x+dx,y+dy,'#c7edffba',1.3)
   globe(c,x,y,d,3,false,new Date(lab.ms),{pa,ya:0,tilt,light,shadows:[]})
  }
  for(let j=0;j<4;j++){
   let b=j*Math.PI/2,[u,v]=pt(b)
   if(Math.hypot(u-x,v-y)>2*r)earth(u,v,b,r*.65)
   text(u,clamp(v+(j===0?-1.35*r-4:1.35*r+17),14,h-7),titles20(false)[j],Math.cos(a-b)>.96?'#ffdb91':'#bdcfe7',w<500?11:13)
  }
  earth(x,y,a,r);c.strokeStyle='#ffe6a6';c.beginPath();c.arc(x,y,r+4,0,tau);c.stroke()
  text(cx,cy+r+16,L('太陽','Sun'),'#ffdf9f')
  text(5,h-9,L('地軸傾角 23.4°','Tilt 23.4°'),'#9eb7d1',11,'left')
 }
}
function solarPlot20(lab){
 let {c,w,h,text,line}=scene20('view20'),ms=lab.ms,d=lab.cache
 if(!d?.samples||ms<d.start||ms>=d.end)d=lab.cache=daylight20(ms)
 let l=32,b=h-34,y0=b-(h-70)*.13,H=(h-70)*.87
 let xp=q=>l+(w-2*l)*q,yp=a=>y0-a/90*H
 let sky=c.createLinearGradient(0,14,0,y0)
 sky.addColorStop(0,'#0a1d33');sky.addColorStop(.68,'#20446b');sky.addColorStop(1,'#ce84544d')
 c.fillStyle=sky;c.fillRect(l,12,w-2*l,y0-12)
 for(let a of [0,30,60,90]){let y=yp(a);line(l,y,w-l,y,a?'#abd5ff29':'#f3d39e80');text(l-5,y+4,a+'°','#b4c9de',10,'right')}
 for(let j=0;j<=4;j++)text(xp(j/4),b+20,pad(j*6)+':00','#acc1da',10)
 c.save();c.beginPath();c.rect(l,9,w-2*l,b-7);c.clip()
 c.beginPath();d.samples.forEach((v,i)=>c.lineTo(xp(i/96),yp(v)))
 c.strokeStyle='#ffcf7a';c.lineWidth=2.3;c.stroke()
 let x=xp((ms-d.start)/(d.end-d.start)),alt=angle(map.Sun,ms,o).altitude
 line(x,12,x,b,'#d4f0ff80')
 if(alt>=-10)disc20(c,x,yp(alt),4,'#d8f6ff')
 c.restore()
 let noonX=xp((d.noon-d.start)/(d.end-d.start)),noonY=yp(d.high)
 if(d.high>0){
 bloom20(c,noonX,noonY,25,'255,197,102',.83);disc20(c,noonX,noonY,6,'#ffdf8d')
 text(noonX,Math.max(12,noonY-14),L('正午 ','Noon ')+d.high.toFixed(1)+'°','#ffe4a2')
 }
 let hm=k=>k==null?'—':clock(parts(k,o[5])).slice(0,5)
 for(let stamp of [d.rise,d.set])if(stamp!=null)disc20(c,xp((stamp-d.start)/(d.end-d.start)),y0,3.4,'#ffdfa4')
 let minutes=Math.round(d.dur/60000)
 return [[L('日出','Sunrise'),hm(d.rise)],[L('白晝','Daylight'),Math.floor(minutes/60)+L(' 時 ',' h ')+pad(minutes%60)+L(' 分',' m')],[L('日落','Sunset'),hm(d.set)]]
}
function moonStats21(lab,phase,f){
 return [[L('月齡','Age'),((lab.ms-lab.start)/D).toFixed(1)+L(' 天',' d')],[L('照明比例','Illuminated'),(f*100).toFixed(1)+'%'],[L('日月黃經差','Elong. in λ'),(Math.round(phase*10)%3600/10).toFixed(1)+'°']]
}
function lunarPlot20(lab,phase){
 let {c,w,h,text}=scene20('view20'),date=new Date(lab.ms),m=angle(map.Moon,lab.ms),s=angle(map.Sun,lab.ms)
 let f=A.Illumination('Moon',date).phase_fraction,q=orientation20(m,s),angleLight=phase<=180?0:Math.PI
 labStars20(c,w,h)
 let r=Math.max(15,Math.min(h*.384,w*.34)),x=w/2,y=h*.476
 bloom20(c,x,y,r*1.55,'151,196,242',.07+.24*f)
 face20(c,x,y,r,f,lab.local?q.light:angleLight,null,lab.local?Math.max(m.altitude,5):75,true,lab.local?q.rot:0)
 text(w/2,h-8,lab.local?L('當地方向','Local tilt')+' · '+(m.altitude<0?L('地平線下','Below horizon'):L('高度 ','Alt ')+m.altitude.toFixed(1)+'°'):L('北朝上 · 明暗交界示意','North up · schematic terminator'),'#b2cbe6',11)
 return moonStats21(lab,phase,f)
}
function drawLab20(){
 if(lab20?.exp)return draw26()
 let l=lab20;if(!l||!$('#time20'))return
 let date=new Date(l.ms),m=l.m,q=m?A.MoonPhase(date):A.SunPosition(date).elon
 let k=m?Math.round(q/45)%8:Math.floor(wrap(q+.00005)/90)
 let dec=Math.asin(Math.sin(23.44*R)*Math.sin(q*R))/R
 let exact=l.times.findIndex(v=>Math.abs(v-l.ms)<30000)
 if(exact!==-1)k=exact
 let nm=titles20(m)[k],phase=m?(k%2===0&&Math.abs((q-k*45+540)%360-180)>1?L('接近'+nm,'Near '+nm):nm):exact<0?L(nm+'後', 'After '+nm):nm
 $('#focus20').textContent=phase
 $('#date20').textContent=dateStr(l.ms,o[5])
 $('#time20').value=(l.ms-l.start)/(l.end-l.start)*12000
 document.querySelectorAll('.stages20 button').forEach((b,i)=>{b.classList.toggle('current',k===i);b.setAttribute('aria-pressed',k===i?'true':'false')})
 if(l.simple)model21(l,q,dec);else orbit20(l,q)
 let data=l.simple?(m?moon21(l,q):days21(l)):(m?lunarPlot20(l,q):solarPlot20(l))
 let markup=data.map(([a,b])=>'<div><small>'+a+'</small><strong>'+b+'</strong></div>').join('')
 if(l.metrics!==markup){$('#metrics20').innerHTML=markup;l.metrics=markup}
 let why=m?L(['月球位於太陽方向，亮面背向地球。','日落後，西方常能看到細細的眉月。','月球走過四分之一個週期，地球上看到半個亮圓。','可見的亮面逐日增加，月球在黃昏前就可能升起。','月球位於太陽的相反方向，亮面幾乎全部朝向地球。','亮面逐日縮小，月球升起的時間通常也越來越晚。','下弦月在後半夜常見，亮面方向與上弦月相反。','黎明前向東看，有機會找到一彎殘月。'],['Near the Sun in the sky, the illuminated half faces away.','Look west just after sunset for a young crescent.','A quarter orbit brings half of the bright face into view.','The bright area increases. The Moon can rise before sunset.','Opposite the Sun, almost the entire bright side faces Earth.','The lit area shrinks and moonrise usually gets later.','Often seen after midnight, lit on the opposite side from first quarter.','Look east before sunrise for a waning crescent.'])[k]:
 Math.abs(dec)<.45?L('陽光直射赤道附近，南北半球晝夜接近等長。','Sunlight is nearly overhead at the equator. Days and nights are of similar length.'):
 L('太陽直射'+(dec>0?'北緯':'南緯')+Math.abs(dec).toFixed(1)+'°，'+(dec>0?'北':'南')+'半球的白晝較長。','The Sun is overhead at '+Math.abs(dec).toFixed(1)+'° '+(dec>0?'N':'S')+'. Days are longer in the '+(dec>0?'Northern':'Southern')+' Hemisphere.')
 $('#why20').textContent=why
 if(l.simple){
  $('#desc20').textContent=m?L('沿藍箭頭從地球看向月球。藍弧內的黃色越多，月亮看起來就越圓。月相來自觀察角度的改變。','Look along the blue arrow. More gold on the side facing Earth gives us a fuller Moon. The viewing angle changes as the Moon orbits.'):L('地軸傾斜約 23.4°。地球繞太陽一圈，直射點就在南北回歸線之間往返。金色越長，白天越久。','Earth’s axis tilts about 23.4°. As Earth orbits, the overhead Sun shifts between the tropics. Longer gold bars mean more daylight.')
  return
 }
 $('#desc20').textContent=m?L('陽光照亮約半個月球。月球繞地球公轉，讓我們看見的亮面比例改變。本次朔望月約 '+((l.end-l.start)/D).toFixed(2)+' 天。','The Sun lights half the Moon. Its orbit changes how much of that half we see. This cycle lasts '+((l.end-l.start)/D).toFixed(2)+' days.'):
 L('地軸在一年中大致指向同一方向。向太陽傾斜的半球，正午陽光更集中，日照也更久。比較夏至和冬至的金色曲線。','The axis keeps its direction. The hemisphere tilted toward the Sun receives more direct light for longer. Compare the June and December curves.')
}
window.addEventListener('resize',()=>{if(lab20)drawLab20()})
