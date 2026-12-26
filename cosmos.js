'use strict'
// 0 planet, 1 heliocentric, 2 Galactic, 3 extragalactic. Fractional positions blend adjacent frames.
let velocity=0,steer=null,sliding=false,lastStep=-1000,travel=0,goal=0,flying=0,chart=false,homeBody='Earth',glideTime=0
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)}
function layer(){return !scale?+!focusMode:scale+1}
function cancelFlight(){velocity=0;steer=null;cancelAnimationFrame(flying);flying=0;travel=goal=layer()}
function setLevel(n){
 if(layer()===n)return
 if(layer()===0){homeBody=target.id;mode19='surface'}
 scale=Math.max(n-1,0);focusMode=n===0;target=map[homeBody]||map.Earth;chart=false
 track=false;zoom=1
}
function route(n,snap=false,silent=false){
 if((sky||active)&&!flying)bridge(false,true)
 if(sky||active){sky=false;active=null;track=false}
 if(panel){panel='';$('aside').hidden=true;document.body.classList.remove('open')}
 if(chart||(scale&&focusMode)){bridge(false);chart=false;focusMode=false;target=map[homeBody];pan=[0,0];zoom=1;cancelFlight()}
 if(!flying){if(!silent&&(snap||performance.now()-lastStep>800))keep();lastStep=performance.now();travel=layer()-Math.log(zoom)/Math.log(6);goal=travel}
 goal=clamp(n,-1,4.5)
 if(snap){cruise=false;steer=[Math.atan2(Math.sin(yaw),Math.cos(yaw)),pitch,pan[0],pan[1],travel]}
 else steer=null
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){travel=goal;velocity=0}
 if(!flying){glideTime=performance.now();flying=requestAnimationFrame(advance);if(!silent)render()}
}
function advance(now){
 let dt=clamp(now-glideTime,4,630);glideTime=now
 // Critically damped, continuous velocity across wheel events and reversals.
 let delta=travel-goal,omega=sliding?.017:steer?.0075:.0125
 let v=velocity+omega*delta,decay=Math.exp(-dt*omega)
 travel=goal+(delta+v*dt)*decay
 velocity=(velocity-omega*v*dt)*decay
 let done=Math.abs(goal-travel)<.002&&Math.abs(velocity)<.00004
 if(done){travel=goal;velocity=0}
 if(steer){
 let f=done?0:clamp(Math.abs(goal-travel)/Math.max(.001,Math.abs(goal-steer[4])),0,1)
 yaw=steer[0]*f;pitch=.26+(steer[1]-.26)*f;pan=[steer[2]*f,steer[3]*f]
 if(done)steer=null
 }
 let before=layer();setLevel(clamp(Math.round(travel),0,3));zoom=Math.pow(6,layer()-travel)
 if(done)flying=0
 if(!sliding&&$('#distance3'))$('#distance3').value=clamp(travel*100,0,300)
 if(layer()!=before||done)render();else draw(true)
 if(!done)flying=requestAnimationFrame(advance)
}
document.addEventListener('pointerdown',e=>{if(e.target.id==='distance3')sliding=true})
function finishSlider(){if(sliding){sliding=false;scaleUI()}}
document.addEventListener('pointerup',finishSlider);document.addEventListener('pointercancel',finishSlider)
function distanceNow(){return flying?goal:layer()-Math.log(zoom)/Math.log(6)}
function scaleUI(){
 const el=$('#journey');el.hidden=sky||!!active||!!panel
 if(el.hidden)return
 if(sliding&&$('#distance3'))return
 let focused=scale&&focusMode
 el.innerHTML=(scale?B('chart',chart?L('立體分布','3D view'):L('天球圖','Sky chart'),chart?'galaxy':'compass','switchMap'):'')+
 (chart||focused?B('scale:'+scale,L('返回全景','Overview'),'orbit'):('<div class="zoomLegend21"><span>'+L('近','Near')+'</span><span>'+L('縮放尺度','Zoom scale')+'</span><span>'+L('遠','Far')+'</span></div><input id="distance3" type="range" min="0" max="300" step="1" aria-label="'+L('縮放尺度','Zoom scale')+'" value="'+clamp((flying?travel:distanceNow())*100,0,300)+'">'))
}
function uxyz(p){
 const m=A.Rotation_EQJ_GAL().rot,a=p.ra*R,d=p.dec*R,x=Math.cos(a)*Math.cos(d),y=Math.sin(a)*Math.cos(d),z=Math.sin(d)
 return [0,1,2].map(i=>p.ly*(m[0][i]*x+m[1][i]*y+m[2][i]*z))
}
function xyz(p){
 if(p==='SS')return [-.52,0,0]
 if(p==='MW'||p==='GC')return [0,0,0]
 const [x,y,z]=uxyz(p),s=p.s===1?1/50000:Math.log1p(p.ly/500000)/5.25/p.ly
 return [x*s-(p.s===1?.52:0),y*s,z*s]
}
function galProject(pos,v){
 let [x,y,z]=pos,u=x*v.cy-y*v.sy,l=x*v.sy+y*v.cy
 return [v.X+v.r*u,v.Y-v.r*(l*v.sp+z*v.cp),l*v.cp-z*v.sp]
}
function view3(X,Y,r,beta){
 return {X,Y,r,sy:Math.sin(yaw),cy:Math.cos(yaw),sp:Math.sin(beta),cp:Math.cos(beta)}
}
// A deterministic barred spiral model. Decorative particles are never entered into the catalog.
const field3=(()=>{
 let seed=2718,rnd=()=>((seed=seed*16807%2147483647)/2147483647),normal=()=>rnd()+rnd()+rnd()+rnd()-2
 let arm=[],core=[],cloud=[]
 for(let i=0;i<54000;i++){
 let radius=.105+.95*Math.pow(rnd(),.86),phase=i%4*Math.PI/2+.95+Math.log(radius+.11)*3.85
 let width=.046+.155*rnd(),jitter=normal()*width,theta=phase+jitter/(radius+.1)+.068*Math.sin(25*radius+i%4)+.17*Math.cos(7*radius+i%4)+.035*Math.sin(48*radius+i%4)+(rnd()<.25?normal()*.68:0)
 let height=normal()*(.026+.038*(1-radius)),x=radius*Math.cos(theta),y=radius*Math.sin(theta)
 let tint=rnd()<.034?3:radius<.31||rnd()<.1?1:rnd()<.43?2:0
 arm.push([x,y,height,tint,rnd(),radius])
 if(i%7==0)cloud.push([x,y,height,tint,rnd(),radius])
 }
 for(let i=0;i<6700;i++){
 let a=normal(),b=normal(),k=.06+.35*rnd()
 core.push([a*k,b*k*.32,normal()*k*.39,1,rnd(),Math.abs(a*k)])
 }
 return {arm,core,cloud}
})()
const sprites=['159,194,252','255,194,126','99,137,252','255,105,151','255,240,200','86,160,244'].map(rgb=>{
 const a=document.createElement('canvas');a.width=a.height=80;let c=a.getContext('2d'),g=c.createRadialGradient(40,40,0,40,40,40)
 for(let [i,x] of [[0,1],[.14,.78],[.38,.31],[.7,.07],[1,0]])g.addColorStop(i,'rgba('+rgb+','+x+')')
 c.fillStyle=g;c.fillRect(0,0,80,80);return a
})
const spots=['#b7d4ff','#ffce97','#799cff','#ff8fb8','#fff6eb']
function shine(c,x,y,r,i,a){c.globalAlpha=Math.min(1,a);c.drawImage(sprites[i],x-r,y-r,2*r,2*r)}
function spiral(c,v,fast){
 let {X,Y,r,sy,cy,sp,cp}=v,m=Math.min(2.4,Math.max(.28,r/392))
 c.save();c.globalCompositeOperation='lighter'
 let W=c.canvas.clientWidth||c.canvas.width,H=c.canvas.clientHeight||c.canvas.height
 galLayer24(c,v)
 let gain24=effects.structure?clamp(.64*Math.sqrt(Math.abs(sp)+.16),.23,.68)*clamp(r/280,.18,1):1
 function plot(set,step,fog){
 let clr=-1
 for(let i=0;i<set.length;i+=step){
 let p=set[i],x=X+r*(p[0]*cy-p[1]*sy),y=Y-r*((p[0]*sy+p[1]*cy)*sp+p[2]*cp),k=p[3],a=p[4],edge=clamp((1.08-p[5])*3,.04,1)
 if(x<-50||x>W+50||y<-50||y>H+50)continue
 if(fog){shine(c,x,y,Math.min(170,r*(.028+.06*a)),k,(effects.structure?.004:.012)*step*edge);continue}
 if(clr!=k){c.fillStyle=spots[k];clr=k}
 let sz=(.46+.9*a*a*a)*m
 c.globalAlpha=clamp((.075+.5*a*a)*edge*(k===1?.50:1)*Math.sqrt(step)*gain24,0,1)
 c.fillRect(x,y,sz,sz)
 if(effects.halo&&a>.991)shine(c,x,y,(a>.999?10:5)*m,k,.69*edge*gain24)
 }}
 plot(field3.cloud,fast?11:1,true)
 plot(field3.arm,fast?7:1,false)
 dustVeil(c,v,fast);plot(field3.core,fast?5:1,false)
 shine(c,X,Y,r*.34,1,.29);shine(c,X,Y,r*.125,4,.43);shine(c,X,Y,r*.044,4,.68)
 c.restore()
}
const atlasNames={M81:['波德星系','Bode’s Galaxy'],M82:['雪茄星系','Cigar Galaxy'],M16:['鷹星雲','Eagle Nebula'],M22:['人馬座星團','Sagittarius Cluster'],M44:['蜂巢星團','Beehive Cluster'],M8:['礁湖星雲','Lagoon Nebula'],M15:['飛馬座星團','Pegasus Cluster'],M64:['黑眼星系','Black Eye Galaxy'],M20:['三裂星雲','Trifid Nebula']}
function initSpace(){
 for(let [id,[zh,enName]] of Object.entries(atlasNames)){let p=map[id];if(p){p.zh=zh;p.en=enName;p.key+=norm(zh+enName)}}
 for(let p of objects)if(p.s&&p.ly)p.xyz=xyz(p)
}
function littleGalaxy(c,x,y,size,phase,warm){
 c.save();c.translate(x,y);c.rotate(phase);c.scale(1,.3+.42*Math.abs(Math.sin(phase*3)))
 c.globalCompositeOperation='lighter'
 shine(c,0,0,size*1.4,warm?1:0,.34)
 c.lineWidth=Math.max(.6,size*.072)
 for(let arm=0;arm<3;arm++){
 c.beginPath();for(let j=0;j<33;j++){let a=j*.15+arm*tau/3,k=j*size/33;c.lineTo(k*Math.cos(a),k*Math.sin(a))}
 c.strokeStyle=warm?'#f8c29573':'#8abfff85';c.stroke()}
 shine(c,0,0,size*.5,1,.76);shine(c,0,0,size*.26,4,.95);c.restore()
}
function atlas(v,beyond,opt){
 const {c,tiny,txt,dot,ring,hit,w,h,labels,fast}=opt
 let {X,Y,r}=v
 if(!opt.onlyLabels){if(grid){c.save();c.strokeStyle='#8bc9ff26';for(let a=.2;a<1.1;a+=.2){c.beginPath();c.ellipse(X,Y,r*a,r*a*Math.abs(v.sp),0,0,tau);c.stroke()}c.restore()}
 if(!beyond){
 spiral(c,v,fast||tiny)
 if(effects.gas&&!tiny){
 c.save();c.globalCompositeOperation='lighter'
 for(let k of gasIds){let p=map[k];if(!p?.xyz)continue
 let [x,y]=galProject(p.xyz,v);shine(c,x,y,Math.min(43,r*.042),3,.44);shine(c,x+5,y-4,Math.min(26,r*.03),0,.5)}
 c.restore()}
 }
 else{
 littleGalaxy(c,X,Y,Math.min(115,r*.106),yaw-.38,false)
 for(let p of objects){if(p.s!==2||!p.xyz||isHole(p.id))continue
 let [x,y,z]=galProject(p.xyz,v)
 if(x<0||x>w||y<0||y>h)continue
 let radius=Math.min(126,(p.id=='M31'?.106:p.ly<5000000?.05:.026)*r)*(1-z*.2)
 if(effects.structure&&Object.hasOwn(galaxy24,p.id))galaxyPortrait24(c,p.id,x,y,radius*1.45,true,yaw)
 else littleGalaxy(c,x,y,radius,p.idx*2.3+yaw,p.idx%3==0)
 if(labels)hit(x,y,12,p)
 }}
 }
 if(!labels||tiny)return
 if(!beyond&&r>460){
 let intensity=clamp((r-460)/900,0,.95)
 c.save();c.globalAlpha=intensity
 for(let i=11;i<5081;i++){
 let p=objects[i];if(!p.xyz)continue
 let [x,y]=galProject(p.xyz,v)
 if(x<0||y<0||x>w||y>h)continue
 dot(x,y,clamp((6-p.m)*.43,.5,3),'#dcefff')
 if(p.m<2.4)halo(c,x,y,(4-p.m)*1.6,p.tint,.55);if(p.m<1.5)hit(x,y,5,p)}
 c.restore()
 }

 let pool=beyond?['MW','M31','M33','M81','M51','M87','M104','M101','M64','M82']:['SS','GC','M13','M42','M1','M22','M15','M8','M16','M57','M44','M20']
 let places=[],pins=[]
 if(!beyond&&r>820)pool.push('HIP 32349','HIP 11767','HIP 91262')
 if(focusMode&&target.s&&target.xyz)pool.unshift(target.id)
 for(let k of new Set(pool)){
 let node=map[k],gateway=k==='SS'||k==='MW'||k==='GC'
 if(!gateway&&!node?.xyz)continue
 let [x,y]=galProject(gateway?xyz(k):node.xyz,v)
 if(x<20||y<65||x>w-20||y>h-80)continue
 if(!gateway&&!(focusMode&&node===target)&&pins.some(([a,b])=>Math.hypot(a-x,b-y)<(mobile()?31:21)))continue
 pins.push([x,y])
 let name=k==='SS'?scales()[0]:k==='MW'?scales()[1]:k==='GC'?L('銀河中心 · Sgr A*','Center · Sgr A*'):title(node)
 let main=gateway||focusMode&&node===target,color=main?'#ffdb98':'#b6e3ff'
 if(!beyond||main){ring(x,y,main?7:4,color);dot(x,y,main?2.8:2,color)}
 if(!names){hit(x,y,11,node||{way:k});continue}
 let sz=mobile()?12:14;c.font='500 '+sz+'px system-ui,sans-serif';let width=c.measureText(name).width+10
 for(let [ox,oy] of [[14,-19],[14,27],[-width-14,-18],[-width-14,27],[20,-52],[-width-20,54]]){
 let left=x+ox,base=y+oy
 if(!safe19(left,base-16,width,21)||left<8||base<84||base>h-95||left+width>w-8||places.some(([l,b,d])=>left<l+d+6&&left+width+6>l&&Math.abs(base-b)<23))continue
 places.push([left,base,width])
 c.save();c.strokeStyle=main?'#ffda8fb0':'#96d5ff82';c.beginPath();c.moveTo(x,y);c.lineTo(ox>0?left:left+width,base-5);c.stroke();c.fillStyle='#02071895';c.fillRect(left,base-16,width,21)
 txt(left+5,base,name,color,sz,'left');c.restore()
 hit(left+width/2,base-6,11,node||{way:k})
 if(hits.length)hits[hits.length-1].bounds=[left,base-18,width,23]
 break
 }
 hit(x,y,main?13:9,node||{way:k})
 }
}
// A smaller scene shrinks toward its location in its parent model.
function voyage(opt){
 let {c,W,H,X,Y,tiny,date,txt,hit,w,h,open,mob}=opt
 let level=layer(),q=tiny?level:flying?travel:distanceNow()
 if(focusMode&&scale){q=level;if(portrait(opt))return}
 const fast=flying||moving||playing||cruise
 let b=pitch+.42*smooth(q)+.12*smooth(q-1),sp=Math.sin(b),cp=Math.cos(b),sy=Math.sin(yaw),cy=Math.cos(yaw)
 let s=Math.min(W*.455,H*.505),r=Math.min(W*.45,H*.52)
 let body=scale===0&&focusMode?target:map[homeBody]||map.Earth
 const factor=focusMode&&scale&&!tiny?zoom:1
 function planetPos(v){
 let {x,y,z}=v,len=Math.hypot(x,y,z),k=.15+.203*Math.log1p(len*1.7),u=(x*cy-y*sy)/len,l=(x*sy+y*cy)/len
 return [k*u,k*(l*sp+z/len*cp),k*(l*cp-z/len*sp)]
 }
 const vec=p=>A.RotateVector(A.Rotation_EQJ_ECL(),A.HelioVector(p.id,date))
 let child=body.i===0||body.belt||q>=1?[0,0]:planetPos(body.extra?A.RotateVector(A.Rotation_EQJ_ECL(),world18(body,date)):vec(body.i===10?map.Earth:body))
 let a=smooth(q),g=smooth(q-1),f=smooth(q-2)
 let reveal=n=>smooth((q-n-.08)/.65),fade=n=>1-smooth((q-n-.49)/.46)
 let arr=[fade(0),reveal(0)*fade(1),reveal(1)*fade(2),reveal(2)]
 let gal=view3(X,Y,r*(Math.pow(3.35,1-g))*(1-f*.91)*factor,b)
 let sun=galProject(xyz('SS'),gal)
 gal.X+=(X-sun[0])*(1-g);gal.Y+=(Y-sun[1])*(1-g)
 let outer=view3(X,Y,r*(Math.pow(3.6,1-f))*Math.pow(5,-Math.max(0,q-3))*factor,b)
 if(focusMode&&target.s&&target.xyz){let v=scale===1?gal:outer;let [x,y]=galProject(target.xyz,v);v.X+=X-x;v.Y+=Y-y}
 sun=galProject(xyz('SS'),gal)
 let ss=s*(Math.pow(3.8,1-a))*Math.pow(.038,g),sx=X-child[0]*ss*(1-a)+(sun[0]-X)*g,oy=Y+child[1]*ss*(1-a)+(sun[1]-Y)*g
 function blend(n,fn){
 if(arr[n]<.003)return
 c.save();c.globalAlpha=arr[n]
 if(n>=2&&arr[n]<.999){
 let tmp=blendCanvas,sc=1
 if(tmp.width!==Math.round(w*sc)||tmp.height!==Math.round(h*sc)){tmp.width=w*sc;tmp.height=h*sc}
 let ctx=tmp.getContext('2d');ctx.setTransform(sc,0,0,sc,0,0);ctx.clearRect(0,0,w,h)
 fn(ctx,false);c.drawImage(tmp,0,0,w,h);if(level===n){c.globalAlpha=1;atlas(n===2?gal:outer,n===3,{...opt,labels:true,onlyLabels:true,fast})}
 }else fn(c,n===level)
 c.restore()
 }
 blend(3,(ctx,show)=>atlas(outer,true,{...opt,c:ctx,labels:show,fast}))
 blend(2,(ctx,show)=>atlas(gal,false,{...opt,c:ctx,labels:show,fast}))
 blend(1,()=>{
 let points=[]
 if(orbits)band18(c,null,sx,oy,ss,date,txt,level===1?hit:()=>{},tiny)
 for(let p of extra18.filter(x=>['Ceres','Vesta','Haumea','Makemake','Quaoar'].includes(x.id))){
 let [x,y]=planetPos(A.RotateVector(A.Rotation_EQJ_ECL(),world18(p,date)))
 c.fillStyle='#e7ebed';c.beginPath();c.arc(sx+ss*x,oy-ss*y,tiny?1:2.6,0,tau);c.fill()
 if(level===1)hit(sx+ss*x,oy-ss*y,9,p)
 }
 for(let i=1;i<10;i++){
 let p=objects[i],v=vec(p)
 if(orbits){
 let key=p.id+date.getUTCFullYear()
 if(!paths.has(key)){
 let period=[0,87.969,224.7,365.256,687,4332.59,10759,30688,60182,90560][i],path=[]
 for(let j=0;j<=100;j++)path.push(A.RotateVector(A.Rotation_EQJ_ECL(),A.HelioVector(p.id,new Date(t+(j/100-.5)*period*D))))
 if(paths.size>35)paths.clear();paths.set(key,path)}
 c.strokeStyle='#89c9ec55';c.beginPath();for(let pt of paths.get(key)){let [x,y]=planetPos(pt);c.lineTo(sx+ss*x,oy-ss*y)}c.stroke()}
 let [x,y,z]=planetPos(v);points.push([sx+ss*x,oy-ss*y,z,p])}
 points.push([sx,oy,0,map.Sun]);let occupied=[]
 for(let [x,y,z,p] of points.sort((a,b)=>b[2]-a[2])){
 let rad=(p.i===0?19:[5,6].includes(p.i)?11:6)*Math.sqrt(ss/s)*(tiny?.38:1)
 let light=p.i?sunlight24(sx-x,y-oy,z*ss,yaw,pitch,p.i===6?.28:.1):null
 globe(c,x,y,rad,p.i,tiny,date,{light})
 if(level===1)hit(x,y,Math.max(15,rad),p)
 if(names&&!tiny&&level===1){let ly=y-rad-10;for(let l of occupied)if(Math.abs(l[0]-x)<65&&Math.abs(l[1]-ly)<19)ly-=22;occupied.push([x,ly]);name27(c,txt,x,ly,p)}}
 })
 blend(0,()=>{
 let size=Math.min(W*.96,H*1.48)*(open&&mob?.62:1),rr=(body.i===6?size*.207:Math.min(W*.33,H*.345))*Math.pow(6,-Math.min(q,0))*Math.pow(.048,a)
 let x=sx+ss*child[0],y=oy-ss*child[1]
 if(families19[body.id]||mode19==='near'&&parent19(body)){system19(c,parent19(body),x,y,rr,date,tiny,txt,hit);return}
 if(body.belt){band18(c,body,x,y,rr*1.19,date,txt,hit,tiny);return}
 globe(c,x,y,rr,body.i,tiny,date,{light:skyLight24(body,date)})
 if(level===0)hit(x,y,rr,body)
 if(!tiny&&names&&q>-.23&&q<.43){let l=x+rr*.35,k=y-rr*.72;if(safe19(l+65,k-53,Math.max(74,title(body).length*13),24)){c.strokeStyle='#94dafa99';c.beginPath();c.moveTo(l,k);c.lineTo(l+26,k-39);c.lineTo(l+65,k-39);c.stroke();txt(l+72,k-35,title(body),'#96deff',14,'left')}}
 })
}
const blendCanvas=document.createElement('canvas')
