'use strict'
// Topocentric, apparent equatorial positions, with common horizon rotation.
// No differential atmospheric refraction is assumed within the solar disc.
function disk25(e,ms,site){
 const dt=new Date(ms),obs=observer(site),sun=A.Equator('Sun',dt,obs,true,true),planet=A.Equator(e.k,dt,obs,true,true)
 const [a,b]=[sun,planet].map(v=>A.Horizon(dt,obs,v.ra,v.dec))
 const q=relative14(a,b),radius=v=>Math.asin(v)/rad14,rs=radius(695700/(sun.dist*A.KM_PER_AU))
 const m=radius((e.k==='Venus'?6051.8:2439.7)/(planet.dist*A.KM_PER_AU))/rs
 return {x:q.x/rs,y:q.y/rs,m,d:q.sep/rs,diam:rs*m*7200}
}
const contactCache25=new Map()
function transit25(e,site){
 if(!site||e.k==='Venus'&&new Date(e.t).getUTCFullYear()===2854)return null
 const key=[e.id,site[2],site[3]].join('|')
 if(contactCache25.has(key))return contactCache25.get(key)
 let pos=ms=>disk25(e,ms,site),l=e.t-3*hour14,r=e.t+3*hour14
 for(let i=0;i<29;i++){
  let a=(2*l+r)/3,b=(l+2*r)/3
  if(pos(a).d<pos(b).d)r=b;else l=a
 }
 let anchor=Math.round((l+r)/2)
 function edge(side,inside){
  let lo=anchor,hi=lo+side*8*hour14
  const f=ms=>{let z=pos(ms);return z.d-1+(inside?z.m:-z.m)}
  if(f(lo)>0||f(hi)<0)return null
  for(let i=0;i<23;i++){let m=(lo+hi)*.5;if(f(m)>0)hi=m;else lo=m}
  return Math.round((hi+lo)*.5)
 }
 const marks=['in1','in2','closest','out2','out1'].map((k,i)=>({k,ms:i===2?anchor:edge(i<2?-1:1,i===1||i===3)})).filter(x=>x.ms!=null)
 if(marks.length<3)return null
 const result={anchor,start:marks[0].ms,end:marks.at(-1).ms,marks,rate:600}
 if(contactCache25.size>=18)contactCache25.delete(contactCache25.keys().next().value)
 contactCache25.set(key,result);return result
}
function transitDisc25(c,x,y,r,z,h,tiny,guide){
 glowSun20(c,x,y,r,{m:0,x:3,y:3},h,tiny)
 let u=x+r*z.x,v=y+r*z.y
 c.save();c.beginPath();c.arc(x,y,r,0,tau);c.clip()
 disc20(c,u,v,Math.max(.65,r*z.m),'#070d16');c.restore()
 if(!tiny&&guide){
  c.save();c.strokeStyle='#8fe6ff';c.lineWidth=1.4
  c.beginPath();c.arc(u,v,Math.max(9,r*z.m+5),0,tau);c.stroke()
  c.restore()
 }
}
function beads25(c,x,y,r,z,tiny){
 if(z.m<=1||tiny||r<14)return
 let d=Math.hypot(z.x,z.y),delta=d+1-z.m
 if(delta<-.004||delta>.015||d<.001)return
 let a=Math.atan2(-z.y,-z.x)
 c.save();c.translate(x,y);c.globalCompositeOperation='lighter'
 for(let i=-9;i<=9;i++){
  let q=.036*(i+.28*rand17(i+113)),k=delta-.5*d*q*q+.003*(rand17(i+80)-.5)
  let b=smooth((k+.0025)/.0038)*smooth((.014-k)/.011)
  if(b<=0)continue
  let u=r*Math.cos(a+q),v=r*Math.sin(a+q),s=b*(.3+.7*rand17(i+654))
  bloom20(c,u,v,r*.062+2,'255,176,104',s);disc20(c,u,v,s*r*.012+.42,'rgba(255,255,248,'+b+')')
 }
 c.restore()
}
function overlay25(c,x,y,r,z){
 c.save();c.lineWidth=1.3;c.setLineDash([6,5])
 for(let [radius,col] of [[z.pen,'#99deff'],[z.um,'#ffaf7c']]){
  c.strokeStyle=col;c.beginPath();c.arc(x-r*z.x,y-r*z.y,r*radius,0,tau);c.stroke()
 }
 c.restore()
}
function meter25(c,x,y,u,v,tiny){
 if(tiny||Math.hypot(x-u,y-v)<25)return
 c.save();c.lineWidth=1.3;c.strokeStyle='#abe3ffb3';c.setLineDash([3,4]);c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();c.restore()
}
function guides25(e,seq){
 let label=e.g===1?L('接觸慢放','Slow contact'):e.g===2?L('地影輪廓','Shadow rims'):e.g===6?L('標示行星','Marker'):e.pair?L('望遠鏡','Telescope'):e.g===8?L('彗尾解說','Tails'):L('火流星','Fireballs')
 let on=seq.guide25??(e.g===7||e.g===6)
 let full=e.g===1&&seq.marks.some(v=>v.k==='begin')
 return (e.g!==1||full?B('effect25',label,'','stageToggle '+(on?'on':'')):'')+B('best25',L('觀測時刻','Best view'),'','stageToggle')
}
function observe25(a){
 if(!active?.seq)return
 let {e,seq:s}=active
 sky=true
 if(a==='effect25'){
  if(e.g===1){
   let first=s.marks.find(m=>m.k==='begin'),last=s.marks.find(m=>m.k==='end')
   if(!first||!last)return
   let edge=s.edge25?last:first;s.edge25=!s.edge25
   t=Math.max(s.start,edge.ms-8000);rate=1;playing=1;s.land20=false
  }else{
   s.guide25=!(s.guide25??(e.g===7||e.g===6))
   if(e.pair||e.g===2||e.g===6||e.g===8){s.land20=false;fov=104}
  }
 }else{
  let found=window25(e,s,o)
  if(!found)return toast(L('回放時段內無合適觀測時刻','No suitable time during this replay'))
  playing=0;t=found.ms;s.fixed=null;s.land20=false;fov=104
 }
 openPanel('')
}
function window25(e,s,site){
 // Include the event maximum and contacts even if the uniform grid skips them.
 if(s.window25?.site===site)return s.window25.found
 let found=null,score=-Infinity
 for(let ms of [...s.marks.map(x=>x.ms),...Array.from({length:145},(_,j)=>s.start+(s.end-s.start)*j/144)]){
  let {a,b,h,sun}=coordinates(e,ms,site)
  if(h<=0||e.g!==1&&e.g!==6&&sun.altitude>(e.g===7?-12:-6))continue
  let central=Math.abs(ms-s.anchor)/(s.end-s.start)
  let rank=e.pair?-relative14(a,b).sep:h*(e.g===7?1:.04)-central*50
  if(rank>score){found={ms,h};score=rank}
 }
 s.window25={site,found};return found
}
function pair25(c,x,y,p,date,deg,v,txt,idx){
 const km={Mercury:2439.7,Venus:6051.8,Mars:3389.5,Jupiter:69911,Saturn:58232,Uranus:25362,Neptune:24622}
 const radius=(km[p.id]||0)/A.KM_PER_AU/A.Equator(p.id,date,observer(o),true,true).dist/rad14
 let z=2*A.Illumination(p.id,date).phase_fraction-1,f=Math.sqrt(Math.max(0,1-z*z))/(Math.hypot(v.x,v.y)||1)
 let r=Math.max(1,deg*radius)
 globe(c,x,y,r,p.i,false,date,{light:[v.x*f,-v.y*f,z],pa:.32,ya:0,tilt:.16,shadows:[]})
 if(names)txt(x,y+(idx?1:-1)*(Math.max(r*1.45,8)+20),title(p)+'  '+(7200*radius).toFixed(1)+'″','#e6f3ff',13)
}
function comet25(e,ms){
 let p=cometXYZ(e,ms),earth=globePosition('Earth',ms)
 let delta=Math.hypot(p.x-earth.x,p.y-earth.y,p.z-earth.z)
 return clamp(.58/Math.max(.04,p.r*p.r*delta),.17,1)
}
