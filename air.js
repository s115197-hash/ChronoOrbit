'use strict'
let haze15,moonlight15,aim15=true
function initAir15(){haze15=Math.round(clamp(+load('haze15',0)||0,0,3));moonlight15=load('moonlight15',true)}
function light15(){return L(['暗空','鄉郊','近郊','市區'],['Dark','Rural','Suburb','City'])}
function sky15(){
 let sun=angle(map.Sun),moon=angle(map.Moon),phase=A.MoonPhase(new Date(t)),lit=A.Illumination('Moon',new Date(t)).phase_fraction
 let a=sun.altitude,day=smooth((a+8)/21),night=1-smooth((a+17)/16),blue=smooth((a+18)/13)*(1-day),warm=Math.exp(-(((a+1)/6.5)**2)),poll=[0,.17,.52,1][haze15]*night
 let shine=moonlight15?night*lit**2*smooth((moon.altitude+1)/24):0
 return {sun,moon,lit,phase,day,night,blue,warm,poll,shine}
}
function skyName15(a){return a>6?L('白晝','Daylight'):a>0?L('金色時刻','Golden hour'):a>-6?L('民用曙暮光','Civil twilight'):a>-12?L('航海曙暮光','Nautical twilight'):a>-18?L('天文曙暮光','Astronomical twilight'):L('夜晚','Night')}
function rise15(n){let d=A.SearchRiseSet('Sun',observer(o),n,new Date(t),1.5)?.date;return d&&+d<=max?+d:null}
function environment15(){
 let {sun,moon,lit}=sky15(),r=rise15(1),s=rise15(-1)
 let event=(n,m)=>{let k=n==1?L('日出','Sunrise'):L('日落','Sunset');return m?entry('sun15:'+n,k+'　'+dateStr(m,utc?'UTC':o[5]).slice(7),'clock'):item(k,L('36 小時內無','None in 36 h'))}
 return '<h3>'+skyName15(sun.altitude)+' · '+esc(place(o))+'</h3>'+item(L('太陽高度','Sun altitude'),sun.altitude.toFixed(1)+'°')+item(L('月球高度 / 照明比例','Moon altitude / lit'),moon.altitude.toFixed(1)+'° · '+Math.round(lit*100)+'%')+'<h3>'+L('下一次日出與日落','Next sunrise and sunset')+' · '+zoneText()+'</h3>'+event(1,r)+event(-1,s)+'<p>'+L('日出提前 10 分鐘、日落提前 30 分鐘播放。日出日落以理想地平線推算。','Start 10 min before sunrise or 30 min before sunset. Times use a level horizon.')+'</p><h3>'+L('光害模擬','Light pollution')+'</h3>'+tabs('haze15',light15(),haze15)+entry('moon15',L('月光散射','Moonlight scattering'),moonlight15?'check':'minus')+entry('aim15',L('目標定位標籤','Target locator'),aim15?'check':'minus')+entry('ground',L('山稜與森林','Ridges and forest'),ground?'check':'minus')+'<p>'+L('地景與光害為示意。定位標籤顯示天體方向，白晝和地形會影響實際能見度。','Illustrative terrain and skyglow. Markers show directions even when daylight or terrain hides the object.')+'</p>'
}
function goSun15(n){
 let m=rise15(n);if(!m)return
 keep();cancelFlight();active=null;reset();sky=true;target=map.Sun;focusMode=true;scale=0;t=Math.max(min,m-(n==1?600000:1800000));az=angle(map.Sun,m).azimuth;alt=12;fov=60;rate=60;playing=1;hiddenHint=true;openPanel('')
}
const airSheet15=[document.createElement('canvas'),document.createElement('canvas')]
function atmosphere15(c,w,h,deg,X,hy,center,z,tiny){
 let {sun,moon,day,blue,warm,night,poll,shine}=z
 let quick=typeof moving!=='undefined'&&moving,W=tiny?90:quick?180:Math.min(370,Math.ceil(w/4)),H=tiny?55:quick?110:Math.min(230,Math.ceil(h/4))
 let cv=airSheet15[+!!tiny]
 let key=[W,H,w,h,deg,X,hy,center,Math.round(t/(tiny?30000:2000)),o[2],o[3],haze15,moonlight15,Math.round(day*500),Math.round(shine*500)].join()
 if(key===cv.airKey){c.drawImage(cv,0,0,w,h);return}
 cv.airKey=null
 if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
 let ctx=cv.getContext('2d')
 if(cv.image23?.width!==W||cv.image23?.height!==H)cv.image23=ctx.createImageData(W,H)
 let im=cv.image23,d=im.data
 let ds=[],dm=[]
 for(let i=0;i<W;i++){
 let az=center+((i+.5)*w/W-X)/deg
 ds.push(Math.cos((az-sun.azimuth)*R));dm.push(Math.cos((az-moon.azimuth)*R))
 }
 let sa=Math.sin(sun.altitude*R),ca=Math.cos(sun.altitude*R),sm=Math.sin(moon.altitude*R),cm=Math.cos(moon.altitude*R)
 for(let j=0,k=0;j<H;j++){
 let a=clamp((hy-(j+.5)*h/H)/deg,0,90),s=Math.sin(a*R),u=Math.cos(a*R)
 let low=Math.exp(-a/15),air=Math.exp(-a/36),edge=Math.exp(-a/5),glow=poll*(.36+.83*low),tw=blue*(.25+air*.75)
 for(let i=0;i<W;i++){
 let cs=clamp(s*sa+u*ca*ds[i],-1,1),f=(1+cs)*.5
 let ray=day*(.86+.14*cs*cs),mie=(day+.55*warm)*.033/(1.036-cs)
 let gold=warm*(.17+.83*f*f*f)*(air*.48+low*.52),cream=warm*edge*f*f
 let lunar=shine*(.25+.28*air+.045/(1.018-s*sm-u*cm*dm[i]))
 let r=3+low*18+ray*(10+149*air)+tw*39+gold*204+cream*49+mie*102+glow*91+lunar*38
 let g=7+low*23+ray*(61+119*air)+tw*68+gold*72+cream*87+mie*86+glow*65+lunar*55
 let b=19+low*33+ray*(120+70*air)+tw*102+gold*15+cream*19+mie*55+glow*48+lunar*78
 let amber=warm*f*f*air
 d[k++]=Math.min(248,r+25*amber);d[k++]=Math.min(238-50*amber,g-17*amber);d[k++]=Math.min(245-128*amber,b-42*amber);d[k++]=255
 }}
 ctx.putImageData(im,0,0);cv.airKey=key;c.drawImage(cv,0,0,w,h)
}
function noise15(a){let n=Math.sin(a*42.317+17)*47335.37;return n-Math.floor(n)}
// The noise field only depends on mountain layer and octave, never on the clock.
const terrainField23=Array.from({length:4},(_,i)=>Array.from({length:8},(_,k)=>{
 let n=7*2**k,base=811*i+100*k
 return {freq:n/360,amp:4*.56**k,values:Float64Array.from({length:n+1},(_,j)=>noise15(base+j%n))}
}))
function ridge15(a,i){
 let v=0,u=wrap(a),field=terrainField23[i]
 for(let k=0;k<8;k++){
 let row=field[k],p=u*row.freq,j=Math.floor(p),f=p-j
 v+=((1-f)*row.values[j]+f*row.values[j+1]-.5)*row.amp
 }
 return .8-i*1.75+v+1.4*Math.cos((a*4+i*41)*R)+.8*Math.sin(a*9*R)
}
function hills15(c,w,h,X,hy,deg,center,z,tiny){
 if(hy>h+deg*7)return
 let {day,blue,warm,poll,shine}=z
 let sky=day+.56*blue+.23*warm+.25*shine
 c.save()
 for(let j=0;j<4;j++){
 let f=[1,.64,.31,.08][j],col=[3+f*(11+67*sky+warm*51+poll*33),7+f*(16+85*sky+warm*20+poll*24),13+f*(25+97*sky+warm*18+poll*19)]
 let rgb=v=>'rgb('+col.map(x=>Math.round(x*v))+')'
 let g=c.createLinearGradient(0,hy-deg*3,0,hy+deg*13);g.addColorStop(0,rgb(1));g.addColorStop(1,rgb(.48));c.fillStyle=g
 c.fill(terrain29(w,h,X,hy,deg,center,tiny,j))
 if(tiny)continue
 if(j==2&&poll>.01){
 for(let i=Math.floor((center-X/deg)*4);i<(center+(w-X)/deg)*4;i++){
 let x=X+(i/4-center)*deg,y=hy-deg*(ridge15(i/4,j)-noise15(i)*2)
 if(noise15(i+20)>.35)continue
 c.fillStyle='rgba(255,198,115,'+(poll*(.5+.5*noise15(i+120)))+')';c.fillRect(x,y,1.8,1.3)
 }}
 if(j==3){
 c.fillStyle=rgb(.78);c.fill(terrain29(w,h,X,hy,deg,center,tiny,4))
 }
 }
 c.restore()
}
function marker15(c,x,y,a,name,X,Y,W,H,tiny,hidden=false){
 if(!aim15||!a)return
 let dx=x-X,dy=y-Y,hw=Math.max(24,W*.5-(tiny?9:22)),hh=Math.max(22,H*.5-(tiny?12:62))
 if(!tiny&&mobile()&&dy>0)hh=Math.max(32,hh-70)
 let q=Math.max(1,Math.abs(dx)/hw,Math.abs(dy)/hh),out=q>1
 let xp=X+dx/q,yp=Y+dy/q
 if(!tiny&&!safe19(xp-18,yp-18,36,36)){
  for(let step=1;step<25;step++){
   let u=1-step/25,tx=X+(xp-X)*u,ty=Y+(yp-Y)*u
   if(safe19(tx-18,ty-18,36,36)){xp=tx;yp=ty;out=true;break}
  }
 }
 let below=a.altitude<0,color=below||hidden?'#ffc17a':'#9ceaff'
 c.save();c.translate(xp,yp);c.lineWidth=tiny?1.3:1.8;c.strokeStyle=color;c.fillStyle=color;c.shadowBlur=5;c.shadowColor='#06111c'
 if(out){
 c.save();c.rotate(Math.atan2(dy,dx));let r=tiny?6:11;c.beginPath();c.moveTo(r,0);c.lineTo(-r,-r*.78);c.lineTo(-r*.5,0);c.lineTo(-r,r*.78);c.fill();c.restore()
 }else{
 let r=tiny?7:18
 for(let i=0;i<4;i++){c.beginPath();c.arc(0,0,r,i*Math.PI/2-.45,i*Math.PI/2+.45);c.stroke()}
 if(below||hidden){c.beginPath();c.arc(0,0,2,0,7);c.fill()}
 }
 c.restore()
 if(tiny)return
 let dir=L(['北','東北','東','東南','南','西南','西','西北'],['N','NE','E','SE','S','SW','W','NW'])[Math.round(wrap(a.azimuth)/45)%8]
 let state=below?L('地平線下','Below horizon'):hidden?L('山景遮擋','Behind ridge'):out?L('畫面外','Off screen'):''
 let label=name+(state?' · '+state:''),read=dir+' '+wrap(a.azimuth).toFixed(1)+'°   '+L('高度 ','Alt ')+(a.altitude>0?'+':'')+a.altitude.toFixed(1)+'°'
 c.save();c.font='600 14px system-ui';let w=Math.min(Math.max(144,c.measureText(label).width+28,c.measureText(read).width+22),Math.max(148,W-12))
 let original=clamp(xp-w/2,X-W/2+5,X+W/2-w-5),preferred=yp-82<Y-H*.5+42?yp+24:yp-82
 let box=label19(original,preferred,w,53,c.canvas.clientWidth,c.canvas.clientHeight)
 if(!box){c.restore();return}
 let [bx,by]=box
 if(Math.abs(bx-original)+Math.abs(by-preferred)>18){
 c.beginPath();c.strokeStyle=color+'88';c.moveTo(xp,yp);c.lineTo(clamp(xp,bx+6,bx+w-6),clamp(yp,by,by+53));c.stroke()
 }
 c.fillStyle='#061426e8';c.strokeStyle=color+'87';c.beginPath();c.roundRect(bx,by,w,53,11);c.fill();c.stroke()
 c.fillStyle=color;c.textAlign='center';c.fillText(label,bx+w/2,by+20,w-12);c.font='13px system-ui';c.fillStyle='#ebf4ff';c.fillText(read,bx+w/2,by+40,w-12);c.restore()
}
function paintSky15({c,w,h,X,Y,W,H,tiny,top,bottom,date,dot,ball,txt,hit}){
 let z=sky15(),{night,day,sun,moon,poll,shine,lit}=z
 let deg=Math.max(w/355,Math.min(W/1.25,H)/(tiny?88:fov)),hy=Y+alt*deg
 let pos=(a,b)=>[X+(wrap(a-az+180)-180)*deg,Y+(alt-b)*deg]
 atmosphere15(c,w,h,deg,X,hy,az,z,tiny)
 let rot=A.Rotation_EQJ_HOR(date,observer(o)).rot,ma=Math.sin(moon.altitude*R),mc=Math.cos(moon.altitude*R)
 if(!tiny)paint16(c,w,h,deg,v=>{let [a,b]=angles16(mul16(rot,v));return pos(-a,b+A.Refraction('normal',b))},night*(1-.84*poll)*(1-.63*shine),ground?hy:h)
 if(night>.01)for(let i=11;i<5081;i++){
 let p=objects[i],vec=p.unit23??=starVector23(p),u=vec[0],v=vec[1],q=vec[2],r=rot,xx=r[0][0]*u+r[1][0]*v+r[2][0]*q,yy=r[0][1]*u+r[1][1]*v+r[2][1]*q,zz=r[0][2]*u+r[1][2]*v+r[2][2]*q
 if(ground&&zz<0)continue
 let azm=-Math.atan2(yy,xx)/R,x=X+(wrap(azm-az+180)-180)*deg
 if(x<0||x>w)continue
 let el=Math.asin(clamp(zz,-1,1))/R;el+=A.Refraction("normal",el)
 let y=Y+(alt-el)*deg
 if(y<0||y>h)continue
 let dist=1-zz*ma-Math.cos(el*R)*mc*Math.cos((azm-moon.azimuth)*R)
 let limit=6.9-poll*3.9-(1-night)*6-shine*(1.9+.15/(.046+dist))-1.65*Math.exp(-Math.abs(el)/11)
 let vis=smooth((limit-p.m+.38)/1.36)*night
 if(vis<.025)continue
 dot(x,y,Math.max(.5,(6.95-p.m)*(tiny?.25:.42)),'rgba(216,234,255,'+vis*clamp((7-p.m)/4,.34,1)+')')
 if(p.m<2.8)halo(c,x,y,(tiny?.44:1)*(3.9-p.m)*1.5,p.tint,vis*.7)
 if(p.m<1.4&&!tiny&&names&&vis>.55&&p!==target)name27(c,txt,x,y+18,p,14,'#c0d7ef',false)
 if(!tiny&&(!ground||el>5))hints16.push([x,y,p]);if(p.m<3)hit(x,y,8,p)
 }
 for(let id of planets){
 if(id=='Earth')continue
 let p=map[id],a=id=='Sun'?sun:id=='Moon'?moon:angle(p),[x,y]=pos(a.azimuth,a.altitude)
 if(x<-80||x>w+80||y<-80||y>h+80||ground&&a.altitude<-.4)continue
 let r=Math.max(tiny?3:9,.265*deg)
 if(id=='Sun'){
 c.save();c.shadowColor='#ff9439';c.shadowBlur=2*r;dot(x,y,r,'#ffca71');c.shadowBlur=0;dot(x,y,r*.91,'#ffffe5');c.restore()
 }else if(id=='Moon'){
 let q20=orientation20(moon,sun)
 c.save()
 try {
  c.globalAlpha=.96-.63*day;c.globalCompositeOperation='screen'
  face20(c,x,y,r,lit,q20.light,null,moon.altitude,false,q20.rot)
 } finally {c.restore()}
 }else{
 c.save();c.globalAlpha=night*(1-.38*poll);if(night>.12){halo(c,x,y,6,1,night);ball(x,y,tiny?1.6:3,p.i)}c.restore()
 if(night<.2)continue
 }
 if((p!==target||!aim15)&&names&&!tiny)name27(c,txt,x,y-r-9,p,14,'#edfbff')
 hit(x,y,15,p)
 }
 if(ground)hills15(c,w,h,X,hy,deg,az,z,tiny)
 if(grid||!ground){c.fillStyle='#8bcfff88';c.fillRect(0,hy,w,1)}
 if(!tiny)for(let j=0;j<360;j+=grid?15:45){
 let [px]=pos(j,0)
 if(grid){c.fillStyle='#82d6ff2b';c.fillRect(px,0,1,h)}
 if(hy>top&&hy<bottom+30&&px>0&&px<w&&safe19(px-22,hy-27,44,22))txt(px,hy-11,j%45?j+'°':L(['北','東北','東','東南','南','西南','西','西北'],['N','NE','E','SE','S','SW','W','NW'])[j/45],j%45?'#c4d8ec':'#ffe6ba',13)
 }
 if(target.belt){if(!tiny)txt(X,Y,L('天體帶是區域，請選擇帶內天體','Choose a belt member'),'#c3dae8',13)}else if(target.id!='Earth'){
 let a=angle(target),[x,y]=pos(a.azimuth,a.altitude)
 let hidden=ground&&[0,1,2,3].some(i=>ridge15(a.azimuth,i)>a.altitude)
 if(!target.code&&target.s&&target.m==null&&!hidden&&night>.4)halo(c,x,y,6,1,.54)
 if(!hidden)hit(x,y,16,target)
 marker15(c,x,y,a,title(target),X,Y,W,H,tiny,hidden)
 }
 if(!tiny&&!mobile()&&!panel)$('#status19').textContent=skyName15(sun.altitude)+'   ·   '+light15()[haze15]+'   ·   Az '+wrap(az).toFixed(1)+'°   Alt '+alt.toFixed(1)+'°'
}

function starVector23(p){
 let d=p.dec*R,a=p.ra*R
 return [Math.cos(d)*Math.cos(a),Math.cos(d)*Math.sin(a),Math.sin(d)]
}
