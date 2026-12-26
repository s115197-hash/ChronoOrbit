'use strict'
// Sandbox variables never modify the site, ephemeris or simulation clock.
function geometry26(tilt,latitude,lambda){
 let dec=Math.asin(clamp(Math.sin(tilt*R)*Math.sin(lambda*R),-1,1))/R
 let a=Math.sin(latitude*R)*Math.sin(dec*R),b=Math.cos(latitude*R)*Math.cos(dec*R)
 let hours=Math.abs(b)<1e-10?Math.abs(a)<1e-10?null:a>0?24:0:24*Math.acos(clamp(-a/b,-1,1))/Math.PI
 return {dec,hours,noon:90-Math.abs(latitude-dec)}
}
function phase26(p,node){
 let beta=5.145*Math.sin((p-node)*R),lat=beta*R,theta=(p-180)*R
 let lit=(1-Math.cos(p*R)*Math.cos(lat))/2
 let offset=Math.acos(clamp(Math.cos(theta)*Math.cos(lat),-1,1))/R
 let shadow=offset<1.52?{x:theta/R/.265,y:-beta/.265,um:.70/.265,pen:1.23/.265}:null
 return {beta,lit,offset,shadow,part:offset<.435?3:offset<.965?2:offset<1.495?1:0}
}
function hours26(h){
 if(h==null)return L('貼近地平線','On horizon')
 if(h<=.0001)return L('極夜 · 0 時','Polar night · 0 h')
 if(h>=23.9999)return L('極晝 · 24 時','Polar day · 24 h')
 let m=Math.round(h*60)
 return Math.floor(m/60)+L(' 時 ',' h ')+pad(m%60)+L(' 分',' m')
}
const latitude26=n=>Math.abs(n).toFixed(1)+'°'+(n>0?' N':n<0?' S':'')
function setDate26(x,ms){
 x.ms=clamp(ms,x.start,x.end)
 x.lon=wrap(A.SunPosition(new Date(x.ms)).elon)
}
function setLongitude26(x,lon){
 let years=x.end-x.start+1000,ms=x.ms
 for(let n=0;n<4;n++){
  let err=wrap(lon-A.SunPosition(new Date(ms)).elon+180)-180
  ms=x.start+((ms+years*err/360-x.start)%years+years)%years
 }
 setDate26(x,ms)
}
function default26(l){
 let x={tilt:23.44,lat:Math.round(o[2]*10)/10,phase:90,node:90,compare:true,m:l.m,...span20(l.ms,false)}
 setDate26(x,l.ms)
 if(l.m)x.phase=wrap(A.MoonPhase(new Date(l.ms)))
 return x
}
function range26(key,label,min,max,step){
 return '<label class="slide26"><span>'+label+' <output id="'+key+'Out26"></output></span><input type="range" id="'+key+'26" min="'+min+'" max="'+max+'" step="'+step+'" aria-label="'+label+'"></label>'
}
function setup26(mode,reset=false){
 let l=lab20;if(!l)return
 stop20()
 l.exp=true
 let x=l.x26
 if(!x||reset)x=l.x26=default26(l)
 x.m=mode
 const m=x.m, tr=(a,b)=>L(a,b)
 let wrap=$('#lesson20')
 let tabs26=tabs('unit26',[tr('四季實驗','Seasons'),tr('月相實驗','Moon')],+m)
 let head='<div class="labTop"><div class="labBrand"><span class="logo"></span><strong>'+tr('天文教室','Sky classroom')+'</strong></div>'+tabs26+flex(B('lang26',en?'繁中':'EN'),ic('exit20','x',tr('離開教室','Close lesson')))+'</div>'
 head+='<div class="head26"><div><span>'+tr('互動實驗　／　假設模型','INTERACTIVE LAB　/　MODEL')+'</span><h2>'+ (m?tr('滿月為什麼不一定有月食？','Why isn’t every full Moon eclipsed?'):tr('如果地軸不傾斜，還有四季嗎？','What if Earth had no axial tilt?'))+'</h2></div>'+B('back26',tr('返回教學','Lesson'),'undo-2')+'</div>'
 const card=(id,title,hint)=>'<section><div class="label26"><b>'+title+'</b><span>'+hint+'</span></div><canvas id="'+id+'" aria-label="'+title+'"></canvas></section>'
 let stage='<div class="stage26">'+card('orbit26',tr('太空俯視','From space'),m?tr('拖曳月球','Drag the Moon'):tr('拖曳地球','Drag Earth'))+card('result26',m?tr('地球所見','From Earth'):tr('正午日照','Solar noon'),m?tr('北朝上','North up'):tr('幾何日長','Geometric daylight'))+'</div>'
 let controls='<div class="controls26"><div class="rail26">'+ic('play26','play',tr('播放實驗','Play model'),'primary')+(m?range26('phase',tr('月球公轉位置','Moon position'),0,360,.1):range26('day',tr('日期','Date'),0,Math.floor((x.end-x.start)/D),1))+B('reset26',tr('重設','Reset'),'rotate-ccw')+'</div>'
 let labels=m?titles20(true):titles20(false)
 controls+='<div class="presets26">'+labels.map((s,i)=>B('preset26:'+i,s)).join('')+'</div>'
 if(!m)controls+='<div class="adjust26">'+range26('tilt',tr('地軸傾角','Axial tilt'),0,90,.01)+range26('lat',tr('觀測緯度','Latitude'),-90,90,.1)+'<div class="buttons26">'+B('tilt26:0','0°')+B('tilt26:23.44','23.44°')+B('flip26',tr('換半球','Flip N/S'))+B('compare26',tr('比較 0°','Compare 0°'),'','on')+'</div></div>'
 else controls+='<div class="adjust26 moon26">'+range26('node',tr('交點方向','Node angle'),0,180,1)+'<div class="buttons26">'+B('align26:90',tr('一般滿月','Full Moon'))+B('align26:0',tr('模擬月食','Lunar eclipse'))+B('slow26',tr('慢放過程','Slow replay'),'play')+'</div></div>'
 let note=m?tr('紫線標示交點方向。月球軌道傾斜約 5°。調整軌道與黃道交線的方向，觀察滿月是否進入地影。月球距離與地影大小採平均近似。','Violet marks the line of nodes. The Moon’s orbit is tilted by about 5°. Rotate the line of nodes to test whether a full Moon enters Earth’s shadow. Mean distances and shadow sizes.'):tr('採用所選年份的太陽黃經。日長按太陽中心越過理想地平線計算，未計折射、地形與氣候。','Solar longitude follows the selected year. Daylight uses the Sun’s center and a flat horizon without refraction or climate effects.')
 controls+='</div><div class="read26"><strong id="headline26"></strong><p id="explain26"></p><small>'+note+' '+tr('比例示意，不會變更觀測時間與地點。','Not to scale. Your observing time and site stay unchanged.')+'</small></div>'
 wrap.innerHTML='<div class="wrap26">'+head+stage+controls+'</div>';wrap.scrollTop=0
 wrap.querySelector('[data-a="exit20"]').focus({preventScroll:true})
 wrap.querySelectorAll('input').forEach(el=>el.oninput=()=>{
  stop20()
  let n=el.valueAsNumber
  if(el.id==='day26')setDate26(x,x.start+(n+.5)*D)
  else x[el.id.slice(0,-2)]=n
  draw26()
 })
 let cv=$('#orbit26')
 function move(e){
  let box=cv.getBoundingClientRect(),p=x.proj,dx=(e.clientX-box.left-p.cx)/p.rx,dy=(e.clientY-box.top-p.cy)/p.ry
  if(Math.hypot(dx,dy)<.28)return
  let deg=wrap(Math.atan2(-dy,dx)/R)
  if(x.m)x.phase=deg;else setLongitude26(x,deg-90)
  draw26()
 }
 cv.onpointerdown=e=>{if(!e.isPrimary||e.button!==0)return;stop20();cv.setPointerCapture(e.pointerId);move(e)}
 cv.onpointermove=e=>{if(cv.hasPointerCapture(e.pointerId))move(e)}
 draw26()
}
function action26(a,v){
 let l=lab20;if(!l)return
 if(a==='enter26')return setup26(l.m)
 let x=l.x26
 if(!l.exp||!x)return
 if(a==='play26'&&l.run)return stop20()
 stop20()
 if(a==='unit26')return setup26(!!+v)
 if(a==='back26')return setup20(x.m,l.ms)
 if(a==='reset26')return setup26(x.m,true)
 if(a==='lang26'){
  en=!en;save('en',en)
  if(panel){$('aside h2').textContent=panels()[panel];$('#form').innerHTML=form();if($('#q'))findList()}
  return setup26(x.m)
 }
 if(a==='tilt26')x.tilt=+v
 if(a==='flip26')x.lat=-x.lat
 if(a==='compare26')x.compare=!x.compare
 if(a==='preset26'){if(x.m)x.phase=45*v;else setDate26(x,x.times[+v])}
 if(a==='align26'){x.phase=180;x.node=+v}
 if(a==='play26'||a==='slow26'){
  let slow=a==='slow26'
  if(slow){x.phase=178;x.node=0}
  l.run=true;let b=$('[data-a="play26"]');b.innerHTML=icons('pause');b.title=b.ariaLabel=L('暫停','Pause')
  let last=performance.now()
  function frame(now){
   if(l!==lab20||!l.exp||!l.run)return
   if(now-last>=32){
    let sec=Math.min(.12,(now-last)/1000);last=now
    if(!document.hidden){
     if(x.m)x.phase=wrap(x.phase+sec*(slow?.33:18))
     else setDate26(x,x.start+(x.ms-x.start+sec*D*17)%(x.end-x.start))
     if(slow&&x.phase>=182){x.phase=182;stop20();draw26();return}
     draw26()
    }
   }
   raf20=requestAnimationFrame(frame)
  }
  raf20=requestAnimationFrame(frame)
 }
 draw26()
}
function orbit26(x){
 let {c,w,h,text,line}=scene20('orbit26'),m=x.m
 labStars20(c,w,h)
 let cx=w*(m?.45:.5),cy=h*.5,rx=Math.min(w*.338,h*.59),ry=Math.min(h*.337,rx*.78),r=Math.min(24,ry*.225)
 x.proj={cx,cy,rx,ry}
 function pos(a){return [cx+rx*Math.cos(a*R),cy-ry*Math.sin(a*R)]}
 let a=m?x.phase:90+x.lon,[u,v]=pos(a)
 c.save();c.strokeStyle='#74acce90';c.setLineDash([4,5]);c.beginPath();c.ellipse(cx,cy,rx,ry,0,0,tau);c.stroke()
 if(m)line(...pos(x.node),...pos(x.node+180),'#c0aaffb0',1.2)
 c.restore()
 for(let j=0;j<(m?8:4);j++)disc20(c,...pos(j*(m?45:90)),3,'#8ac0eeaa')
 if(m){
  for(let j=-2;j<=2;j++){
   let y=cy+ry*j*.47,k=w*.965
   line(k,y,cx+rx*.10,y,'#ffce7940');line(k-35,y,k-27,y-4,'#ffc670aa');line(k-35,y,k-27,y+4,'#ffc670aa')
  }
  text(w-6,17,L('陽光 ←','Light ←'),'#ffda97',12,'right')
  let eclipse=phase26(x.phase,x.node)
  if(eclipse.part){
   let grad=c.createLinearGradient(u,cy,cx,cy);grad.addColorStop(0,'#d25d3955');grad.addColorStop(1,'#12233c')
   c.fillStyle=grad;c.beginPath();c.moveTo(cx,cy-r*1.45);c.lineTo(u-r*1.5,cy-r*.9);c.lineTo(u-r*1.5,cy+r*.9);c.lineTo(cx,cy+r*1.45);c.fill()
  }
  line(cx,cy,u,v,'#80d9ff96')
  globe(c,cx,cy,r*1.49,3,false,new Date(x.ms),{light:[1,0,0],pa:0,ya:0,tilt:.2,shadows:[]})
  text(cx,cy+r*1.55+15,L('地球','Earth'))
  disc20(c,u,v,r,'#202e43');face20(c,u,v,r,.5,0,eclipse.shadow,80,true)
  const arc=(a,r,col)=>{c.strokeStyle=col;c.lineWidth=3;c.beginPath();c.arc(u,v,r,a-Math.PI/2,a+Math.PI/2);c.stroke()}
  arc(0,r+3,'#ffd285');arc(Math.atan2(cy-v,cx-u),r+8,'#7ee6ff')
  text(8,h-8,L('金色　朝向太陽','Gold · Sun-facing'),'#ffda98',11,'left')
  text(w-8,h-8,L('藍色　地球可見','Blue · Earth-facing'),'#90e5ff',11,'right')
 }else{
  let a1=x.lon*R
  line(cx,cy,u,v,'#ffdb8588',1.4)
  bloom20(c,cx,cy,r*3.2,'255,164,76',.72);disc20(c,cx,cy,r*1.2,'#ffdc92')
  for(let [i,deg] of [90,180,270,0].entries()){
   let [xx,yy]=pos(deg)
   if(i%2)text(xx+(i===1?-1:1)*(r+9),yy+3,titles20(0)[i].split(' ')[0],'#aacbe7',11,i===1?'right':'left')
   else text(xx,i===0?13:h-6,titles20(0)[i],'#aacbe7',11)
  }
  let dy=ry/rx,phi=Math.asin(dy),s= Math.sin(x.tilt*R),n=Math.cos(x.tilt*R)
  // Transform the direction to the Sun into the texture frame used by globe().
  let tilt=-Math.atan2(s,n*Math.cos(phi)),pa=Math.asin(n*dy)
  let X=Math.sin(a1),Y=-Math.cos(a1)*dy,Z=Math.cos(a1)*Math.cos(phi)
  let U=Math.cos(tilt)*X+Math.sin(tilt)*Y,V=-Math.sin(tilt)*X+Math.cos(tilt)*Y
  let sun=[U,V*Math.cos(pa)+Z*Math.sin(pa),-V*Math.sin(pa)+Z*Math.cos(pa)]
  globe(c,u,v,r,3,false,new Date(x.ms),{light:sun,tilt,pa,ya:0,shadows:[]})
  line(u-s*r*1.55,v+n*r*1.55*Math.cos(phi),u+s*r*1.55,v-n*r*1.55*Math.cos(phi),'#cefbff',1.5)
  disc20(c,u+s*r*1.55,v-n*r*1.55*Math.cos(phi),3,'#8ee9ff')
  text(6,14,L('北端','North')+' ●','#88e2ff',11,'left')
  text(w-4,h-6,'λ '+x.lon.toFixed(1)+'°','#aacbe7',11,'right')
 }
}
function dayChart26(x,g){
 let {c,w,h,line,text}=scene20('result26')
 let cx=w*.48,cy=h*.312,r=Math.min(h*.207,w*.18),d=g.dec*R,la=x.lat*R
 let ax=[Math.sin(d),-Math.cos(d)],eq=[Math.cos(d),Math.sin(d)]
 for(let k=-1;k<=1;k++){
  let y=cy+k*r*.67
  line(cx+r*1.5,y,w-8,y,'#ffc56e6b')
  line(cx+r*1.5,y,cx+r*1.5+6,y-4,'#ffd17c');line(cx+r*1.5,y,cx+r*1.5+6,y+4,'#ffd17c')
 }
 disc20(c,cx,cy,r,'#183654')
 c.save();c.beginPath();c.arc(cx,cy,r,0,tau);c.clip()
 let tint=c.createLinearGradient(cx,cy,cx+r,cy)
 tint.addColorStop(0,'#459fc9');tint.addColorStop(1,'#87e7ef')
 c.fillStyle=tint;c.fillRect(cx,cy-r,r,r*2)
 for(let a of [-60,-30,0,30,60]){
  let y=r*Math.sin(a*R),dx=r*Math.cos(a*R)
  line(cx+y*ax[0]-dx*eq[0],cy+y*ax[1]-dx*eq[1],cx+y*ax[0]+dx*eq[0],cy+y*ax[1]+dx*eq[1],a?'#d7f0ff5c':'#f1ffff',a?1:1.4)
 }
 c.restore()
 line(cx-1.22*r*ax[0],cy-1.22*r*ax[1],cx+1.22*r*ax[0],cy+1.22*r*ax[1],'#cae8ff')
 text(cx+1.42*r*ax[0],cy+1.42*r*ax[1]+4,'N','#b3deff')
 let u=cx+r*Math.cos(la-d),v=cy-r*Math.sin(la-d)
 disc20(c,u,v,5,'#071426');disc20(c,u,v,3.4,'#ffcb73')
 text(5,16,L('正午高度','Noon altitude'),'#a5c4dc',11,'left')
 text(5,37,g.noon.toFixed(1)+'°','#ffd58e',17,'left')
 text(w-5,16,L('直射緯度','Subsolar'),'#a5c4dc',11,'right')
 text(w-5,37,latitude26(g.dec),'#9ee7ff',15,'right')
 let data=[[latitude26(x.lat),g.hours],[latitude26(-x.lat),geometry26(x.tilt,-x.lat,x.lon).hours]]
 if(x.compare)data.push([L('無傾角','No tilt'),geometry26(0,x.lat,x.lon).hours])
 data.forEach(([title,val],i)=>{
  let y=h*(.645+.132*i),left=w<370?60:83,right=w-(w<370?110:145)
  text(4,y+4,title,'#c5def6',12,'left')
  line(left,y,right,y,'#253c59',8)
  if(val>0)line(left,y,left+(right-left)*val/24,y,i===0?'#ffd086':i===1?'#91d9ff':'#a2abbc',8)
  text(w-4,y+4,hours26(val),i===0?'#ffdb98':'#c6e4ff',w<370?11:13,'right')
 })
}
function moonChart26(x,g){
 let {c,w,h,text,line}=scene20('result26'),r=Math.min(w*.19,h*.256),cx=w*.5,cy=h*.355
 labStars20(c,w,h)
 let dir=Math.atan2(-Math.sin(g.beta*R),Math.sin(x.phase*R)*Math.cos(g.beta*R))
 bloom20(c,cx,cy,1.5*r,'219,226,255',.18*g.lit)
 face20(c,cx,cy,r,g.lit,dir,g.shadow,75,true)
 text(7,16,L('亮面比例','Illumination'),'#b5cce4',11,'left')
 text(7,39,(100*g.lit).toFixed(1)+'%','#ffdc98',18,'left')
 text(w-6,16,L('黃緯','Latitude'),'#b5cce4',11,'right')
 text(w-6,39,g.beta.toFixed(2)+'°','#91dfff',16,'right')
 let y=h*.766,k=Math.min(w/12,h*.092)
 line(12,y,w-12,y,'#85b6d36e')
 disc20(c,cx,y,k*1.23,'#6585a980');disc20(c,cx,y,k*.7,'#973e32')
 let offset=clamp(g.offset,0,5.5)*k*(x.phase>=180?1:-1)
 if(g.offset<=5.5)disc20(c,cx+offset,y,Math.max(3,.265*k),'#ffe8b3')
 text(cx,h-9,g.offset>5.5?L('月球在地影之外','Moon outside Earth’s shadow'):L('地影中心角距 ','Shadow separation ')+g.offset.toFixed(2)+'°','#b5cde6',12)
}
function draw26(){
 let l=lab20,x=l?.x26;if(!l?.exp||!$('#orbit26'))return
 orbit26(x)
 let output=(key,val,s)=>{$('#'+key+'26').value=val;$('#'+key+'Out26').textContent=s}
 let title,desc,idx
 if(x.m){
  let g=phase26(x.phase,x.node)
  moonChart26(x,g)
  output('phase',x.phase,x.phase.toFixed(1)+'°');output('node',x.node,Math.round(x.node)+'°')
  idx=Math.round(x.phase/45)%8
  title=titles20(true)[idx]+'　·　'+L(['未進入地影','半影月食','月偏食','月全食'],['Outside shadow','Penumbral eclipse','Partial eclipse','Total eclipse'])[g.part]
  desc=g.part?L('此刻月球在地影中。上方數值為月相原本的亮面比例，地影另外遮住了陽光。下方圓點標示月球到地影中心的角距。','Earth blocks sunlight. Illumination is the phase before shadowing. The dot below tracks separation from the center of the shadow.'):L('金弧標出向陽的一半，藍弧標出朝向地球的一半。兩者重疊越多，看到的亮面越大。試著在「一般滿月」與「模擬月食」間切換。','Gold marks the sunlit half and blue the Earth-facing half. More overlap means a brighter phase. Compare Full Moon and Lunar eclipse.')
 }else{
  let g=geometry26(x.tilt,x.lat,x.lon),dt=parts(x.ms,o[5])
  dayChart26(x,g)
  output('day',Math.floor((x.ms-x.start)/D),dt.slice(0,3).map(pad).join(' / '))
  output('tilt',x.tilt,x.tilt.toFixed(2)+'°');output('lat',x.lat,latitude26(x.lat))
  $('[data-a="compare26"]').classList.toggle('on',x.compare)
  let n=Math.floor(x.lon/90)%4
  idx=x.times.findIndex(ms=>Math.abs(ms-x.ms)<1000)
  if(idx>=0)n=idx
  let seasons=L(['春','夏','秋','冬'],['Spring','Summer','Autumn','Winter'])
  title=x.tilt<.001?L('無傾角　·　直射點固定在赤道','No tilt · Sun overhead at the equator'):L('北半球','North')+' '+seasons[n]+'　/　'+L('南半球','South')+' '+seasons[(n+2)%4]
  desc=g.hours===null?L('太陽中心全天沿地平線移動，因此不列一般日長。','The solar center skims the horizon all day. Day length is undefined here.'):x.tilt<.001?L('除了兩極，各緯度全年晝夜等長。拖曳地球繞行一周，觀察同一地點的正午太陽高度。','Except at the poles, day and night are equal all year. Drag Earth around the Sun and watch noon altitude.'):L('金點是觀測者，右側為向陽面。比較兩個半球的日長，再把地軸調到 0°，觀察同一緯度的變化。','Gold marks the observer. The right half faces the Sun. Compare both hemispheres, then set the tilt to 0° at the same latitude.')
 }
 $('#headline26').textContent=title;$('#explain26').textContent=desc
 document.querySelectorAll('.presets26 button').forEach((b,i)=>b.classList.toggle('on',idx===i))
}
