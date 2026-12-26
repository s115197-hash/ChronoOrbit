'use strict'
// Orthographic projection of a near-side lunar map. The phase terminator is
// the intersection of the Sun-facing half sphere and the visible hemisphere.
const lunarBuffers20=new Map()
function disc20(c,x,y,r,color){
 c.fillStyle=color;c.beginPath();c.arc(x,y,Math.max(.05,r),0,tau);c.fill()
}
function bloom20(c,x,y,r,rgb,opacity){
 let g=c.createRadialGradient(x,y,0,x,y,r)
 for(let [d,a] of [[0,1],[.23,.63],[.52,.22],[1,0]])g.addColorStop(d,'rgba('+rgb+','+a*opacity+')')
 disc20(c,x,y,r,g)
}
function face20(c,X,Y,r,lit,dir,shadow=null,h=75,model=false,rot=0){
 let src=surface(10),n=Math.min(r>70?(playing?264:500):144,Math.max(24,8*Math.ceil(2*r*1.6/8)))
 let buf=lunarBuffers20.get(n)
 if(!buf||buf.src!==src){
  let cv=sheet(n),ctx=cv.getContext('2d'),im=ctx.createImageData(n,n),shape=new Float32Array(n*n*5),used=0
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   let x=2*(i+.5)/n-1,y=2*(j+.5)/n-1,z=1-x*x-y*y
   if(z<=0)continue
   z=Math.sqrt(z)
   let u=.5+Math.atan2(x,z)/tau,v=.5+Math.asin(y)/Math.PI
   let a=src.data[4*(Math.floor(v*src.h)*src.w+Math.floor(u*src.w))]
   shape[used++]=(i+j*n)*4;shape[used++]=x;shape[used++]=y;shape[used++]=z;shape[used++]=clamp(162+(a-123)*1.11,54,245)
  }
  lunarBuffers20.delete(n)
  let bytes=n*n*28
  for(let b of lunarBuffers20.values())bytes+=b.cv.width*b.cv.height*28
  while(lunarBuffers20.size&&(lunarBuffers20.size>=6||bytes>16*1024*1024)){
   let k=lunarBuffers20.keys().next().value
   bytes-=k*k*28;lunarBuffers20.delete(k)
  }
  lunarBuffers20.set(n,buf={src,cv,ctx,im,shape:shape.subarray(0,used)})
 }
 let {cv,ctx,im,shape}=buf,d=im.data,sz=clamp(2*lit-1,-1,1),u=Math.sqrt(1-sz*sz),sx=u*Math.cos(dir-rot),sy=u*Math.sin(dir-rot)
 let ext=Math.exp(-Math.max(0,h)/7.7),cs=Math.cos(rot),sn=Math.sin(rot)
 for(let j=0;j<shape.length;j+=5){
  let k=shape[j],x=shape[j+1],y=shape[j+2],z=shape[j+3],alb=shape[j+4]
  let mu=x*sx+y*sy+z*sz,ref=(model?.073:.034)*(1-lit)+.018
  let lum=mu>0?ref+1.27*Math.pow(mu,.27)*smooth(mu*40):ref
  let a=alb*lum,red=a,green=.985*a,blue=.94*a
  if(shadow){
   let dx=cs*x-sn*y+shadow.x,dy=sn*x+cs*y+shadow.y
   let dist=Math.sqrt(dx*dx+dy*dy),pen=smooth((shadow.pen-dist)/(shadow.pen-shadow.um)),umb=smooth((shadow.um+.12-dist)/.34)
   let f=1-pen*.79,inner=clamp((shadow.um-dist)/1.68,0,1)
   red=a*(f+umb*(.55-.55*inner));green=a*(f*(1-.78*umb)+umb*(.19-.16*inner));blue=a*(f*(1-.86*umb)+umb*.07)
  }
  d[k]=red*(1-.19*ext);d[k+1]=green*(1-.51*ext);d[k+2]=blue*(1-.78*ext);d[k+3]=255
 }
 ctx.putImageData(im,0,0);c.save();c.translate(X,Y);c.rotate(rot);c.drawImage(cv,-r,-r,r*2,r*2);c.restore()
}
function orientation20(a,sun){
 let q=relative14(a,sun),pole=relative14(a,{azimuth:0,altitude:o[2]})
 return {light:Math.atan2(q.y,q.x),rot:Math.atan2(pole.y,pole.x)+Math.PI/2}
}
function overlap20(d,a,b){
 if(d>=a+b)return 0
 if(d<=Math.abs(a-b))return Math.min(1,b*b/(a*a))
 let angle=(x,y)=>Math.acos(clamp((d*d+x*x-y*y)/(2*d*x),-1,1))
 return clamp((a*a*angle(a,b)+b*b*angle(b,a)-.5*Math.sqrt(Math.max(0,(-d+a+b)*(d+a-b)*(d-a+b)*(d+a+b))))/(Math.PI*a*a),0,1)
}
// Project the anti-solar axis at the lunar distance. Use the same observer
// rotation for the two vectors to preserve the local orientation of the shadow.
function umbra20(date,a,limb){
 let sun=A.GeoVector('Sun',date,true),moon=A.GeoMoon(date),obs=observer(o)
 let off=A.ObserverVector(date,obs,false),k=-moon.Length()/sun.Length()
 let p=new A.Vector(sun.x*k-off.x,sun.y*k-off.y,sun.z*k-off.z,new A.AstroTime(date))
 let v=A.HorizonFromVector(A.RotateVector(A.Rotation_EQJ_HOR(date,obs),p),'normal')
 let dir=relative14(a,{azimuth:v.lon,altitude:v.lat})
 let radius=1737.4/(A.KM_PER_AU*p.Length())/R
 return {...limb,x:-dir.x/radius,y:-dir.y/radius}
}
let sunmap20,corona20
function glowSun20(c,x,y,r,z,h,tiny){
 let d=Math.hypot(z.x,z.y),m=z.m,total=smooth((m-d-1)*280)
 let visible=1-overlap20(d,1,m)
 if(!sunmap20){
  let n=448;sunmap20=sheet(n);let q=sunmap20.getContext('2d'),image=q.createImageData(n,n)
  for(let i=0;i<n*n;i++){
   let u=((i%n)+.5)/n,v=((i/n|0)+.5)/n,k=1-4*((u-.5)**2+(v-.5)**2)
   if(k<=0)continue
   let f=.48+.52*Math.sqrt(k),s=(grain(u*221,v*224)-.5)*15+(grain(u*34,v*34)-.5)*9
   image.data.set([238+f*20+s,93+f*146+s,37+f*f*147+s,255],i*4)
  }
  q.putImageData(image,0,0)
 }
 if(!corona20){
  let n=868;corona20=sheet(n);let ctx=corona20.getContext('2d'),im=ctx.createImageData(n,n)
  for(let i=0;i<n*n;i++){
   let u=(i%n-n/2)*5/n,v=((i/n|0)-n/2)*5/n,r=Math.sqrt(u*u+v*v),a=Math.atan2(v,u)
   if(r<.96||r>2.48)continue
   let d=r-1,k=grain(a*49,d*.7),plume=.49+.47*Math.cos(2*a+.55+d*.18)+.15*Math.sin(a*8)
   let l=Math.exp(-5*d)*(.55+.5*k)+Math.exp(-2.55*d)*(.2+plume)*(.11+grain(a*147+.38*Math.sin(5*d),d*3))*.77
   im.data.set([207,230,255,255*clamp(l,0,1)*smooth((2.45-r)*3)],i*4)
  }
  ctx.putImageData(im,0,0)
 }
 c.save();c.translate(x,y)
 if(total>0){c.globalAlpha=total;c.drawImage(corona20,-2.5*r,-2.5*r,5*r,5*r);c.globalAlpha=1}
 bloom20(c,0,0,r*3.3,'255,211,130',.49*visible**.36)
 c.drawImage(sunmap20,-r,-r,2*r,2*r)
 if(h<12)disc20(c,0,0,r,'rgba(255,98,26,'+.64*smooth((12-h)/12)+')')
 if(total>.02){
  for(let i=0;i<10;i++){
   let a=tau*hazeTable[422+i],s=r*(.006+.025*hazeTable[24+i])
   c.save();c.rotate(a);c.strokeStyle='#ff6a72';c.lineWidth=Math.max(.65,s*.5);c.beginPath();c.arc(r*.997,0,s,0,tau);c.stroke();c.restore()
  }
 }
 c.beginPath();c.arc(0,0,total>.01?r*(1+total*.1):r+.1,0,tau);c.clip()
 disc20(c,z.x*r,z.y*r,r*m,total>.1?'#050a12':'#09121f')
 c.restore()
 beads25(c,x,y,r,z,tiny)
 let flash=m>1?1-smooth(Math.abs(d+1-m)/.012):0
 if(flash>.001&&d>1e-6){
  let px=x-r*z.x/d,py=y-r*z.y/d
  c.save();c.globalCompositeOperation='lighter'
  bloom20(c,px,py,r*.62,'255,223,195',flash)
  disc20(c,px,py,r*.04*flash,'white');c.restore()
 }
}
function eventStars20(c,w,h,X,Y,center,deg,ms,vis,tiny,limit){
 if(vis<.012)return
 let rot=A.Rotation_EQJ_HOR(ms,observer(o)).rot
 c.save()
 for(let i=11;i<5081;i++){
  let p=objects[i];if(p.m>limit)continue
  let q=mul16(rot,p.eq17??=vec16(p.ra,p.dec))
  if(q[2]<=0)continue
  let altitude=Math.asin(clamp(q[2],0,1))/R,azimuth=wrap(-Math.atan2(q[1],q[0])/R)
  let xx=X+((azimuth-center.azimuth+540)%360-180)*deg,yy=Y+(center.altitude-altitude-A.Refraction('normal',altitude))*deg
  if(xx<0||yy<0||xx>w||yy>h)continue
  let f=vis*smooth((limit-p.m+.25)/2)*(.36+.64*smooth(altitude/23))
  if(f<.025)continue
  c.globalAlpha=f;let rr=clamp((6.8-p.m)*(tiny?.22:.34),.47,2.6)
  disc20(c,xx,yy,rr,p.m<2?'#fff2d8':'#d2e1ff')
  if(p.m<2.9&&!tiny)bloom20(c,xx,yy,rr*5,'152,201,255',.45)
 }
 c.restore()
}
function eventSky20(opt){
 let {c,w,h,X,Y,W,H,tiny,txt}=opt,{seq,e}=active,date=new Date(t),g=e.g,solar=g===1,lunar=g===2,pair=e.pair,meteor=g===7,comet=g===8
 let {a,b,sun,h:lowest}=coordinates(e,t,o),env=sky15(),groundView=!!seq.land20
 let limb=solar||lunar?limb14(e):null
 if(lunar)limb=umbra20(date,a,limb)
 let overlap=limb?overlap20(Math.hypot(limb.x,limb.y),1,solar?limb.m:limb.um):0
 if(solar){
  let veil=(1-(1-overlap)**.31)*.97
  env.day*=1-veil;env.night=Math.max(env.night,smooth((overlap-.996)/.004)*.68)
  env.warm+=veil*.47;env.blue+=veil*.19
 }
 if(lunar)env.shine*=1-overlap*.92
 let small=mobile(),deck=$('#deck')
 if(!tiny&&!ui27.mode){
  let lo=small?Math.max(158,pip?222:145):142,hi=deck.hidden?h-110:deck.offsetTop-8
  H=Math.max(90,hi-lo);Y=lo+H*.5
  if(!small&&panel){H=Math.max(100,H-58);Y-=24}
 }
 let K=tiny?1:clamp(104/fov,.56,3.5),size=Math.min(W,H*1.3),span=size*K,mid={...a}
 if(pair){
  mid.azimuth=wrap(a.azimuth+((b.azimuth-a.azimuth+540)%360-180)*.5)
  mid.altitude=(a.altitude+b.altitude)/2
 }
 let sep=pair?relative14(a,b):null,scope=!!(pair&&seq.guide25&&!groundView&&!tiny)
 let wide=groundView||meteor||comet,range=groundView?Math.max(74,Math.min(154,2.04*Math.max(0,mid.altitude)+16)):meteor?103:comet?60:pair?Math.max(scope?.042:.48,sep.sep*(scope?1.85:2.25)):1.5
 let deg=span/range
 let center={...mid},view=null
 if(comet&&!groundView){
  view=cometView17(e,tiny,span,X,Y,a)
  let dx=wrap(view.center.azimuth-a.azimuth+180)-180
  center={azimuth:wrap(a.azimuth+clamp(dx,-.26*W/deg,.26*W/deg)),altitude:Math.max(0,a.altitude)+clamp(view.center.altitude-a.altitude,-.23*H/deg,.23*H/deg)}
 }
 if(groundView){
  deg=H*K/range
  if(comet&&a.altitude>0)deg=Math.min(deg,H*.71/a.altitude)
  center.altitude=H*.31/deg
 }
 if(meteor&&!groundView)center.altitude=clamp(a.altitude,8,35)
 let hy=Y+center.altitude*deg
 let project=z=>wide?[X+((z.azimuth-center.azimuth+540)%360-180)*deg,Y+(center.altitude-z.altitude)*deg]:[X+relative14(center,z).x*deg,Y+relative14(center,z).y*deg]
 if(scope){let axis=relative14(a,b);deg=Math.min(deg,.70*W/Math.max(.001,Math.abs(axis.x)),.65*H/Math.max(.001,Math.abs(axis.y)));project=z=>{let q=relative14(a,z);return [X+(q.x-axis.x*.5)*deg,Y+(q.y-axis.y*.5)*deg]}}
 let [xx,yy]=project(a),ex=clamp(.18+.82*(1-Math.exp(-Math.max(0,lowest)/9)),.13,1)
 let ambient=env.night*(1-.8*env.poll)*(1-.72*env.shine)
 let visible=clamp(.09+.91*ambient,0,1)*ex
 if(wide){atmosphere15(c,w,h,deg,X,hy,center.azimuth,env,tiny)
 eventStars20(c,w,h,X,Y,center,deg,date,ambient,tiny,solar?2.9:6.6-env.poll*3.4-env.shine*1.45)}
 else{
  let day=env.day,low=Math.exp(-Math.max(0,lowest)/10),tint=env.blue+.38*env.warm
  let bg=c.createLinearGradient(0,Y-H*.7,0,Y+H*.72)
  for(let f of [0,1]){
   let daylight=day*(solar?.46:1),glow=f*(.21+low)
   bg.addColorStop(f,'rgb('+[3+daylight*(15+65*glow)+tint*(13+54*glow),7+daylight*(66+70*glow)+tint*(29+45*glow),16+daylight*(128+64*glow)+tint*(48+39*glow)].join(',')+')')
  }
  c.fillStyle=bg;c.fillRect(0,0,w,h)
  if(!solar&&!lunar&&ambient>.08)eventStars20(c,w,h,X,Y,center,deg,date,ambient,tiny,6.8)
 }
 let caption='',r=groundView?Math.max(tiny?3:7,deg*.266):Math.min(span*.203,H*.39*K)
 let above=lowest>=-.27
 if(solar){
  if(above)glowSun20(c,xx,yy,r,limb,lowest,tiny)
  caption=L('太陽遮蔽 ','Sun covered ')+(overlap*100).toFixed(1)+'%'
 }else if(g===6){
  let z=disk25(e,t,o)
  if(above)transitDisc25(c,xx,yy,r,z,lowest,tiny,seq.guide25!==false)
  caption=title(map[e.k])+' '+z.diam.toFixed(1)+'″ · '+L('距日心 ','Offset ')+z.d.toFixed(3)+' R☉'
 }else if(lunar){
  if(above){
   bloom20(c,xx,yy,3.3*r,'190,211,241',.25*(1-overlap)*ex)
   face20(c,xx,yy,r,1,0,limb,lowest,false,orientation20(a,sun).rot)
   if(seq.guide25&&!tiny)overlay25(c,xx,yy,r,limb)
  }
  caption=L('半影內 ','In penumbra ')+(overlap20(Math.hypot(limb.x,limb.y),1,limb.pen)*100).toFixed(0)+'% · '+L('本影 ','Umbra ')+(overlap*100).toFixed(1)+'%'
 }else if(meteor){
  if(a.altitude>0&&env.night>.01){
   shower17(c,xx,yy,groundView?Math.min(w,H*1.6):span,tiny,seq.visual||0,ambient*ex)
   if(names&&!tiny){c.strokeStyle='#9ddfff99';c.beginPath();c.arc(xx,yy,9,0,tau);c.stroke();txt(xx,yy-17,L('輻射點','Radiant'),'#b3e1ff',13)}
  }
  caption=L('流星數量為示意','Illustrative meteor rate')
 }else if(comet){
  if(a.altitude>=0&&sun.altitude<-1&&!([0,1,2,3].some(i=>ground&&ridge15(a.azimuth,i)>a.altitude))){
   let q=relative14(a,angle(cometPoint(e,t,.12),t,o)),power=visible*smooth((-sun.altitude-1)/6)*comet25(e,t)
   if(view){view.x=xx;view.y=yy;view.pos=project;path17(c,e,view,tiny,span,txt)}
   let d=Math.atan2(q.y,q.x),len=Math.min(W*.54,deg*16/Math.max(.8,cometXYZ(e,t).r))
   let past=relative14(a,angle(cometPoint(e,t-.35*day14),t,o)),side=q.x*past.y-q.y*past.x>0?1:-1
   tail14(c,xx,yy,d,len,tiny,power,side)
   if(seq.guide25&&!tiny){
    for(let i of [0,1]){
     let u=d+(i?side*.29:-side*.095),l=len*(i?.57:.84)
     txt(clamp(xx+Math.cos(u)*l,68,w-68),yy+Math.sin(u)*l+(i?13:-12),i?L('塵埃尾','Dust tail'):L('離子尾','Ion tail'),i?'#ffe4ac':'#addfff',12)
    }
   }

  }
  caption=L('日心距離 ','From Sun ')+cometXYZ(e,t).r.toFixed(2)+' AU'
 }else if(pair){
  if(scope&&above)meter25(c,xx,yy,...project(b),tiny)
  for(let j=0;j<2;j++){
   let s=j?b:a,[x,y]=project(s),p=map[pair[j]]
   if(s.altitude<0)continue
   if(scope){pair25(c,x,y,p,date,deg,relative14(s,sun),txt,j);continue}
   let mag=A.Illumination(p.id,date).mag,rr=clamp((1.8-mag*.47)*(tiny?.7:1.2),1.25,6)
   c.save();c.globalAlpha=clamp(.1+visible,0,1)
   bloom20(c,x,y,rr*6,'232,206,161',.56)
   if(groundView||tiny)disc20(c,x,y,rr,'#fff5e1')
   else{
    let v=relative14(s,sun),z=2*A.Illumination(p.id,date).phase_fraction-1
    let d=Math.hypot(v.x,v.y)||1,f=Math.sqrt(Math.max(0,1-z*z))/d
    let size=clamp(Math.hypot(x-X,y-Y)*.22,3,Math.min(17,rr*3))
    globe(c,x,y,size,p.i,tiny,date,{light:[v.x*f,-v.y*f,z],pa:p.i===6?.34:.08,ya:0,tilt:.16,shadows:[]})
   }
   c.restore()
   if(!tiny&&names)txt(x,y+(j?34:-29),title(p),'#f1f4ff',14)
  }
  caption=L('角距 ','Separation ')+sep.sep.toFixed(3)+'°'+(scope?' · '+(sep.sep*60).toFixed(2)+'′':'')
 }
 if(wide&&ground&&hy<h+deg*6)hills15(c,w,h,X,hy,deg,center.azimuth,env,tiny)
 if(comet)cometLocator21(c,xx,yy,X,Y,W,H,tiny,cometState21(a,sun),eventName(e))
 if(!tiny){
  let warning=comet?cometState21(a,sun):lowest<0?L('地平線下','Below horizon'):g>2&&g!==6&&sun.altitude>-6?L('天空明亮','Bright sky'):lowest<3?L('接近地平線','Low altitude'):''
  let state=$('#read20 span')
  if(state)state.textContent=[(aim15||comet)?(small?'':L('方位 ','Az '))+a.azimuth.toFixed(1)+'°  '+L('高度 ','Alt ')+a.altitude.toFixed(1)+'°':'',comet&&small&&warning?'':caption,warning].filter(Boolean).join(' · ')
 }
}
