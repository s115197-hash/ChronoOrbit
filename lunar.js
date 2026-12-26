'use strict'
// Samples from Horizons, simultaneous geometric vectors in ICRF, km. TT as an
// approximation to TDB. 12-point local polynomial with barycentric weights.
const samples19={},weights19=[1,-11,55,-165,330,-462,462,-330,165,-55,11,-1]
const radii19=[696340,2440,6052,6378,3396,71492,60268,25559,24764,1188.3,1737.4,11.1,6.2,1821.5,1560.8,2631.2,2410.3,198.2,252.1,531,561.4,763.5,2574.7,734.3,578.9,584.7,788.9,761.4,235.8,1353.4,606]
const period19=p=>({Moon:27.32166,Io:1.769138,Europa:3.551181,Ganymede:7.154553,Callisto:16.689018,Phobos:.31891,Deimos:1.26244,Mimas:.94242,Triton:5.876854}[p.id]||p.els[6])
function exact19(ms){return ms>=Date.UTC(2023,0,1)&&ms<Date.UTC(2031,0,1)}
function sample19(i,d){
 let s=ephemeris19[i];if(!s)return null
 let a=samples19[i]
 if(!a){
  let bin=atob(s[2]),u=new Uint8Array(bin.length)
  for(let j=0;j<u.length;j++)u[j]=bin.charCodeAt(j)
  a=samples19[i]=new Float32Array(u.buffer)
 }
 let x=(d-s[0])*1440/s[1],k=Math.floor(x)-5
 if(k<0||k+12>a.length/3)return null
 let v=[0,0,0],sum=0
 for(let j=0;j<12;j++){
  let b=3*(k+j),f=x-k-j
  if(Math.abs(f)<1e-10)return [a[b],a[b+1],a[b+2]]
  let u=weights19[j]/f;sum+=u
  for(let h=0;h<3;h++)v[h]+=u*a[b+h]
 }
 return v.map(c=>c/sum)
}
const scal19=(v,q)=>v.map(x=>x*q),dot19=(u,v)=>u[0]*v[0]+u[1]*v[1]+u[2]*v[2],unit19=v=>scal19(v,1/(Math.hypot(...v)||1)),cross19=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x],arr19=v=>[v.x,v.y,v.z]
function rel19(p,ms){
 let date=new Date(ms),t0=new A.AstroTime(date),v=sample19(p.i,t0.tt)
 if(v)return v
 return scal19(arr19(p.id==='Moon'?A.GeoMoon(date):world18(p,date,true)),A.KM_PER_AU)
}
const families19={},tracks19=new Map()
let mode19='surface',selected19='Moon',compact19=true
function init19(){
 for(let m of [map.Moon,...extra18.filter(p=>p.parent)]){
  let k=m.parent||'Earth';(families19[k]??=[]).push(m)
 }
}
function parent19(p){return p.id==='Moon'?map.Earth:p.parent?map[p.parent]:families19[p.id]?p:null}
function active19(){return !scale&&focusMode&&!sky&&!active&&parent19(target)}
function frame19(p,date){
 let axis=unit19(arr19(A.RotationAxis(p.id,date).north)),X=unit19(cross19([0,0,1],axis))
 if(Math.hypot(...X)<.1)X=[1,0,0]
 let Z=cross19(X,axis),local=v=>[dot19(v,X),dot19(v,axis),dot19(v,Z)]
 let sun=local(scal19(arr19(A.HelioVector(p.id,date)),-A.KM_PER_AU))
 return {local,light:unit19(sun),solar:radii19[0]/Math.hypot(...sun)}
}
function shadow19(sats,frame,r){
 let L=frame.light,U=unit19(cross19(Math.abs(L[1])<.96?[0,1,0]:[1,0,0],L)),V=cross19(L,U),sh=[]
 for(let s of sats){
  let a=dot19(s.v,U)/r,b=dot19(s.v,V)/r,z=dot19(s.v,L)/r,d=Math.hypot(a,b),rad=radii19[s.p.i]/r
  let pen=Math.max(0,Math.abs(z)-Math.sqrt(Math.max(0,1-d*d)))*frame.solar
  if(z>0&&d<1+rad+pen)sh.push([a,b,U,V,rad,pen,s.p])
  if(z<0)s.eclipse=1-smooth((d-(1-pen-rad))/(2*(rad+pen)))
 }
 return sh
}
function track19(p,ms){
 let period=period19(p)*D,key=p.id,path=tracks19.get(key)
 if(!path||Math.abs(ms-path.t)>period*.125){
  let v=[]
  for(let i=0;i<=112;i++)v.push(rel19(p,ms+period*(i/112-.5)))
  path={t:ms,v};tracks19.set(key,path)
 }
 return path.v
}
function system19(c,parent,X,Y,r,date,tiny,txt,hit){
 let frame=frame19(parent,date),R0=radii19[parent.i],moons=families19[parent.id],ms=+date
 let sats=moons.map(p=>({p,v:frame.local(rel19(p,ms)),eclipse:0}))
 let sh=shadow19(sats,frame,R0),eye=sats.find(s=>s.p===target),near=mode19==='near'&&eye
 let sys=mode19==='system',pa=near?Math.asin(eye.v[1]/Math.hypot(...eye.v)):pitch,ya=near?Math.atan2(eye.v[0],eye.v[2]):yaw
 // Offsets in a moon-relative view move the observer around the sub-satellite point.
 if(near){pa=clamp(pa+pitch,-1.565,1.565);ya+=yaw}
 let sp=Math.sin(pa),cp=Math.cos(pa),sy=Math.sin(ya),cy=Math.cos(ya),tilt=parent.i===6?.22:.11,si=Math.sin(tilt),co=Math.cos(tilt)
 let span=r*(parent.i===6?2.25:1),maxA=Math.max(...moons.map(m=>m.els?.[0]||384400))/R0
 if(sys&&c.canvas.clientWidth<500)span*=.91
 let radius=sys?(compact19?span*(parent.i===6?.209:.29):span*1.12/maxA):r
 if(near){radius=r*(parent.i===6?.76:.72);Y-=r*.055}
 let origin=near?eye.v:null
 const project=v=>{
  let dist=Math.hypot(...v)/R0,k=radius/R0
  if(sys&&compact19)k*=((parent.i===6?2.38:1.09)+((1.17*span/radius)-(parent.i===6?2.38:1.09))*Math.log1p(dist)/Math.log1p(maxA))/dist
  let [x,y,z]=v,u=x*cy-z*sy,b=y*cp-(x*sy+z*cy)*sp,depth=x*cp*sy+y*sp+z*cp*cy
  if(near){let d=Math.hypot(...origin);if(depth>=d*.97)return [0,0,depth,false];k*=d/(d-depth)}
  return [X+(co*u-si*b)*k,Y-(si*u+co*b)*k,depth,true]
 }
 let marks=[],focus=sats.find(s=>s.p.id===selected19)||sats[0]
 for(let s of sats)s.xy=project(s.v)
 c.save()
 if(orbits&&!near&&!tiny&&sys){
  for(let s of sats){
   let points=track19(s.p,ms).map(v=>project(frame.local(v)))
   c.lineWidth=focus===s?1.28:.85;c.strokeStyle=focus===s?'#8cdfff9e':'#9fbfdf69'
   c.beginPath()
   for(let i=0;i<points.length;i++){
    let [x,y,z]=points[i]
    if(!i||z<0&&Math.hypot(x-X,y-Y)<radius)c.moveTo(x,y);else c.lineTo(x,y)
   }
   c.stroke()
  }
 }
 function moon(s){
  if(near&&s===eye)return
  let [x,y,dep,ok]=s.xy,dist=Math.hypot(x-X,y-Y)
  if(!ok||x<0||y<0||x>c.canvas.clientWidth||y>c.canvas.clientHeight||dep<0&&dist<radius)return
  let rr=radius*radii19[s.p.i]/R0
  let m=sys&&compact19?Math.max(rr,Math.max(tiny?2:4,Math.sqrt(radii19[s.p.i])*.16)):Math.max(rr,tiny?1:2)
  let selected=s===focus
  c.save();c.globalAlpha*=1-.83*s.eclipse
  if(selected&&!tiny){c.strokeStyle='#8ae6ffc2';c.lineWidth=1.1;c.beginPath();c.arc(x,y,m+5,0,tau);c.stroke()}
  if(m>3)globe(c,x,y,m,s.p.i,tiny,date,{pa,ya,tilt,light:frame.light,shadows:[]})
  else{c.fillStyle='#ffedcd';c.beginPath();c.arc(x,y,m,0,tau);c.fill()}
  c.restore()
  if(!tiny){hit(x,y,Math.max(11,m+3),s.p);marks.push({s,x,y,m,selected})}
 }
 for(let s of sats)if(s.xy[2]<0)moon(s)
 globe(c,X,Y,radius,parent.i,tiny,date,{pa,ya,tilt,light:frame.light,shadows:sh})
 hit(X,Y,radius,parent)
 for(let s of sats)if(s.xy[2]>=0)moon(s)
 if(names&&!tiny){
  let used=[]
  for(let {s,x,y,m,selected} of marks.sort((a,b)=>+b.selected-+a.selected)){
   let text=title(s.p)+(s.eclipse>.7?L(' · 食',' · eclipse'):'')
   c.font='500 13px system-ui';let W=c.measureText(text).width+18
   for(let dy of [-m-13,m+23,-m-35,m+45]){
    let yy=y+dy
    let xx=clamp(x,W/2+3,c.canvas.clientWidth-W/2-3)
    if(yy<20||yy>c.canvas.clientHeight-8||!safe19(xx-W/2,yy-16,W,22)||used.some(([a,b,f])=>Math.abs(yy-b)<23&&Math.abs(xx-a)<(W+f)/2))continue
    used.push([xx,yy,W]);txt(xx,yy,text,selected?'#9de7ff':'#dae7fa',13);hit(xx,yy-6,13,s.p);break
   }
  }
 }
 if(near){
  let size=span*2.35
  globe(c,X+span*.65,Y+span*3.14,size,eye.p.i,tiny,date,{pa:-pa,ya:ya+Math.PI,tilt:0,light:frame.light,shadows:[],foreground:true})
 }
 c.restore()
 if(!tiny)read19(parent,near?eye:focus,ms,sh)
}
function mount19(){
 let host=$('#moons19'),root=active19()
 host.hidden=!root||!!panel
 $('#status19').hidden=!sky||!!active||!!panel
 if(host.hidden){host.innerHTML='';return}
 let kids=families19[root.id],near=mode19==='near',sys=mode19==='system',moon=target!==root
 if(moon)selected19=target.id
 if(!kids.some(k=>k.id===selected19))selected19=kids[0].id
 let moonName=title(map[selected19])
 host.innerHTML='<div class="orbitTabs">'+
 B('sys19:'+root.id,L('衛星系統','Moons'),'orbit',sys?'on':'')+
 B('disk19:'+(moon?target.id:root.id),L('近景','Close-up'),'focus',!sys&&!near?'on':'')+
 sel('sat19',selected19,kids.map(p=>[p.id,title(p)]))+
 B('near19:'+selected19,L('回望','View ')+title(root),'eye',near?'on':'')+'</div>'+
 '<div class="orbitRead">'+(sys?B('scale19',compact19?L('壓縮距離','Compact'):L('等比距離','To scale'),'','on'):'')+
 B('run19',L('公轉演示','Animate'),'play')+
 (sys?B('orbits',L('軌道','Paths'),'',orbits?'on':''):'')+
 '<span id="read19"></span></div>'
 $('#sat19').setAttribute('aria-label',L('切換衛星','Select moon'))
 if(near){
  $('#hero h1').textContent=title(root)
  $('#hero .muted').textContent=L('從','From ')+moonName+L('附近回望 · 望遠視角',' · telephoto')
 }
 if(sys)$('#hero .muted').textContent=L('衛星系統 · 小天體放大顯示','Moon system · sizes enhanced')
}
let lastRead19=0
function read19(root,s,ms,sh){
 if(playing&&performance.now()-lastRead19<120)return
 lastRead19=performance.now()
 let el=$('#read19');if(!el)return
 let label=title(s.p)+' · '+cn(Math.round(Math.hypot(...s.v)))+' km'
 if(sh.length&&quality18.shadow)label+=' · '+sh.map(z=>title(z[6])).join(' / ')+L(' 投影',' shadow')
 if(!exact19(ms))label+=L(' · 近似',' · approx.')
 el.textContent=label
}
function command19(a,id){
 if(a==='scale19'){compact19=!compact19;render();return}
 if(a==='run19'){
  let root=active19(),p=map[selected19]
  if(!root)return
  if(mode19==='surface')go19(root,'system')
  let aim=period19(p)*86400/32
  rate=[600,1800,3600,7200,14400,43200,86400,172800].reduce((a,b)=>Math.abs(a-aim)<Math.abs(b-aim)?a:b)
  playing=1;return render()
 }
 if(a==='when19'){byNight19=!!+id;return openPanel('atlas')}
 if(a==='season19'){chosen19=id;skyTab16=2;byNight19=false;return openPanel('atlas')}
 if(a==='monthgo')return gotoMonth19(+id)
 let p=map[id];if(!p)return
 go19(p,a==='sys19'?'system':a==='near19'?'near':'surface')
}
function go19(p,mode){
 keep();reset();target=p;scale=0;focusMode=true;sky=false;homeBody=p.id;active=null
 setView19(p,mode);openPanel('')
}
function setView19(p,mode){
 mode19=mode
 if(mode==='near'){selected19=p.id;pitch=0;return}
 if(mode==='surface'&&p.parent){selected19=p.id;return}
 if(families19[p.id]){
  let L=frame19(p,new Date(t)).light
  yaw=Math.atan2(L[0],L[2])+.62
  pitch=mode==='system'?.48:.23
 }
}
function infoLinks19(p){
 let root=parent19(p)
 if(!root)return ''
 return (p!==root?btn('near19:'+p.id,L('從','From ')+title(p)+L('回望',' · view ')+title(root),'eye'):'')+
 btn('sys19:'+root.id,title(root)+L('衛星系統',' moon system'),'orbit')+
 '<p>'+L('2023–2030 年採 JPL Horizons 幾何位置插值。其他年份採近似軌道。軌道線為一個公轉週期的取樣，距離可切換等比。回望視角放大母行星，近處地景為示意。','JPL Horizons geometric interpolation in 2023–2030. Other years use approximations. Paths sample one orbit. Switch to true distances. Parent views use telephoto framing and illustrative foregrounds.')+'</p>'
}
