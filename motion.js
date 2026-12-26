'use strict'
const starMap17=new Image(),cloudMap17=new Image()
let clouds17=null
function texture17(){
 starMap17.onload=resource29;starMap17.src='gaia.jpg'
 cloudMap17.onload=()=>{
 let a=document.createElement('canvas');a.width=1024;a.height=512
 let b=a.getContext('2d');b.drawImage(cloudMap17,0,0);clouds17=b.getImageData(0,0,1024,512).data;resource29()
 };cloudMap17.src='clouds.png'
}
function rand17(i){let n=Math.sin(i*15.517+76.3)*98765.329;return n-Math.floor(n)}
function shower17(c,X,Y,S,tiny,clock,opacity){
 let head=Math.floor(clock*5),base=active.e.t/3600000
 c.save();c.globalCompositeOperation='lighter';c.lineCap='round'
 for(let n=head-14;n<=head;n++){
 let key=n*13+base,r=i=>rand17(key+i),life=.55+.49*r(2),age=clock-(n+r(1)*.84)/5
 let fire=active.seq.guide25!==false&&r(8)>.962
 if(age<0||age>life+(fire?1.37:.24)||r(11)>.86)continue
 let theta=tau*r(3),u=Math.cos(theta),v=Math.sin(theta),start=.04+.29*r(4)
 let speed=.29,dist=start+Math.min(age,life)*speed,len=Math.min(dist-start,.042+.074*r(5))
 let px=X+u*S*dist,py=Y+v*S*dist,x=px-u*len*S,y=py-v*len*S
 let k=age/life,fade=smooth(k*6)*(1-smooth((k-.53)/.47)),amp=.47+.53*r(7)
 if(fire)amp=1.45+Math.exp(-((k-.69)**2)*235)
 if(k>.48){
  let tail=opacity*smooth((k-.48)*5)*Math.exp(-Math.max(0,age-life)*(fire?3:14))
  c.globalAlpha=tail*(fire?.48:.13);c.strokeStyle=fire?'#ffc995':'#88dfff';c.lineWidth=tiny?.8:1.35
  c.beginPath();c.moveTo(X+u*S*start,Y+v*S*start);c.lineTo(px,py);c.stroke()
 }
 if(k>1)continue
 let g=c.createLinearGradient(x,y,px,py);g.addColorStop(0,'#779fff00');g.addColorStop(.6,'#9fd4ff88');g.addColorStop(.94,fire?'#ffbc75':'#d5faff');g.addColorStop(1,'#fffdf3')
 c.strokeStyle=g;c.beginPath();c.moveTo(x,y);c.lineTo(px,py)
 for(let j of [4,1]){c.lineWidth=(tiny?.53:1)*(.65+amp)*j;c.globalAlpha=opacity*fade*amp*(j===1?1:.15);c.stroke()}
 if(fire)bloom20(c,px,py,(tiny?6:15)*amp,'255,175,85',fade*.74)
 shine(c,px,py,(tiny?3:7)*amp,5,fade*opacity*.55)
 c.fillStyle='#fff';c.beginPath();c.arc(px,py,tiny?.8:1.3*amp,0,7);c.fill()
 }
 c.restore()
}
function motionClock17(s,dt){
 s.visual=(s.visual||0)+playing*dt*.001
}
function cometView17(e,tiny,S,X,Y,actual){
 let s=active.seq,preview=s.preview!==false,slow=rate<=600
 if(!s.fixed||Math.abs(s.fixed.time-t)>5*hour14||!slow){
 s.fixed={time:t,azimuth:actual.azimuth,altitude:actual.altitude}
 }
 let center=actual
 if(slow){
 let shift=hour14*.65*Math.tanh((t-s.fixed.time)/(.65*hour14)),at=clamp(t-shift,s.start,s.end)
 center=angle(cometPoint(e,at),at,o)
 }
 let pos=z=>{let q=relative14(center,z);return [X+q.x*S/54,Y+q.y*S/54]}
 let [x,y]=pos(actual)
 return {center,x,y,preview,slow,pos}
}
function path17(c,e,view,tiny,S,txt){
 let s=active.seq,X17=view.x
 if(!view.preview)return
 let left=Math.max(s.start,t-hour14),right=Math.min(s.end,t+hour14),pts=[]
 if(!s.guide||Math.abs(s.guide.time-t)>30000||s.guide.o!==o){
 for(let j=0;j<=24;j++){
 let time=left+(right-left)*j/24
 pts.push([time,angle(cometPoint(e,time),time,o)])
 }
 s.guide={time:t,pts,o}
 }
 pts=s.guide.pts
 c.save();c.setLineDash([3,5]);c.strokeStyle='#9ddfffaa';c.lineWidth=tiny?.8:1.3;c.beginPath()
 let prevX
 for(let [,a] of pts){
  let [u,v]=view.pos(a)
  if(prevX==null||Math.abs(prevX-u)>S*.55)c.moveTo(u,v);else c.lineTo(u,v)
  prevX=u
 }
 c.stroke();c.setLineDash([])
 if(!tiny){
 for(let j of [0,24]){
 let [time,a]=pts[j],[x,y]=view.pos(a)
 txt(x,y+20,clock(parts(time)).slice(0,5),'#caedff',12)
 }
 }
 if(view.slow){
 let v=((s.visual||0)/12%1+1)%1,q=v*24,i=Math.floor(q),a=pts[i],b=pts[i+1]
 let [x0,y0]=view.pos(a[1]),[x1,y1]=view.pos(b[1]),x=x0+(q-i)*(x1-x0),y=y0+(q-i)*(y1-y0)
 let time=a[0]+(q-i)*(b[0]-a[0])
 let tip=angle(cometPoint(e,time,.12),time,o),axis=relative14(a[1],tip)
 c.globalAlpha=.52*smooth(v*10)*smooth((1-v)*10)
 let al=c.globalAlpha;tail14(c,x,y,Math.atan2(axis.y,axis.x),S*.16,tiny,al);c.globalAlpha=.95
 c.strokeStyle='#ffe29e';c.beginPath();c.arc(x,y,tiny?3:7,0,tau);c.stroke()
 if(!tiny){c.globalAlpha=.96;txt(x+(x>X17?68:-68),y+6,L('縮時 ','Preview ')+clock(parts(time)).slice(0,5),'#ffe1a0',13)}
 }
 c.restore()
}
