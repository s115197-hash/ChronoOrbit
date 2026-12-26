'use strict'
const gasIds=['M42','M8','M16','M20','M1','M57'],holeIDs=['Sgr A*','M87*']
let effects={structure:true,veil:true,gas:true,halo:true,lens:true}
const isGas=id=>gasIds.includes(id),isHole=id=>holeIDs.includes(id)
function initLight(){readFlags23(effects,'effects');
 add({id:'Sgr A*',zh:'人馬座 A*',en:'Sagittarius A*',alt:'銀河中心 銀河系中心 黑洞 人馬座A 射手座A black hole Sgr A',s:1,k:'SMBH',ra:266.4166667,dec:-29.0077778,ly:26000})
 const host=map.M87
 add({id:'M87*',zh:'M87* 黑洞',en:'M87*',alt:'室女座 星系中心 black hole 黑洞',s:2,k:'SMBH',ra:host.ra,dec:host.dec,ly:host.ly})
 for(let o of objects)if(o.m!=null)o.tint=starColor(colorIndex[o.id.slice(4)])
}
function starColor(b){return b==null?0:b<0?2:b<.35?0:b<.8?4:b<1.32?1:3}
function halo(c,x,y,size,tint=0,opacity=.7){
 if(!effects.halo||size<1)return
 const alpha=c.globalAlpha,blend=c.globalCompositeOperation
 c.globalCompositeOperation='lighter'
 shine(c,x,y,size*5,tint,.34*alpha*opacity)
 shine(c,x,y,size*1.65,tint,.85*alpha*opacity)
 shine(c,x,y,size*.65,4,alpha*opacity)
 c.globalCompositeOperation=blend;c.globalAlpha=alpha
}
const hazeTable=(()=>{let z=19391;return Float32Array.from({length:65536},()=>((z=z*16807%2147483647)/2147483647))})()
function grain(x,y){
 let i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j
 a=a*a*(3-2*a);b=b*b*(3-2*b)
 let k=i&255,l=(i+1)&255,u=(j&255)<<8,v=((j+1)&255)<<8,T=hazeTable
 return (1-b)*((1-a)*T[u+k]+a*T[u+l])+b*((1-a)*T[v+k]+a*T[v+l])
}
function fbm(x,y,n=6){
 let f=0,amp=.49
 for(let i=0;i<n;i++){f+=amp*grain(x,y);let a=1.74*x-1.11*y+19;y=1.11*x+1.74*y+63;x=a;amp*=.535}
 return f
}
function sheet(n){let a=document.createElement('canvas');a.width=a.height=n;return a}
let lanes=null
// An extinction mask in the galaxy plane, with turbulent structure along the model's spiral ridges.
function makeLanes(){
 let n=850,a=sheet(n),c=a.getContext('2d'),b=c.createImageData(n,n),d=b.data
 for(let j=0,k=0;j<n;j++)for(let i=0;i<n;i++,k+=4){
 let x=(2*i/n-1)*1.13,y=(2*j/n-1)*1.13,r=Math.sqrt(x*x+y*y)
 if(r>1.08||r<.05)continue
 let v=fbm(x*9+8,y*9),a=Math.atan2(y,x)-.95-Math.log(r+.11)*3.85
 let ridge=.5+.5*Math.cos(4*a+v*3-.86),f=fbm(x*34+v*6,y*34+v*5)
 let depth=smooth((f-.34)*3.3)*(.21+.78*ridge**3)*smooth((r-.05)*8)*smooth((1.07-r)*4)
 d[k]=15;d[k+1]=8;d[k+2]=12;d[k+3]=238*depth
 }
 c.putImageData(b,0,0);return a
}
function dustVeil(c,v,fast=false){
 if(!effects.veil&&!effects.gas&&!effects.halo)return
 let {X,Y,cy,sy,cp,sp,r}=v
 c.save()
 if(effects.veil){
 lanes??=makeLanes()
 c.save();c.globalCompositeOperation='source-over';c.globalAlpha=effects.structure?.63:.95;c.translate(X,Y);c.scale(r,-r*(Math.abs(sp)<.042?.042:sp));c.rotate(Math.atan2(sy,cy));c.drawImage(lanes,-1.13,-1.13,2.26,2.26);c.restore()
 }
 c.globalCompositeOperation='lighter'
 if(effects.gas)for(let i=3;i<field3.cloud.length;i+=fast?69:23){
 let p=field3.cloud[i],x=X+r*(p[0]*cy-p[1]*sy),y=Y-r*((p[0]*sy+p[1]*cy)*sp+p[2]*cp)
 if(p[5]<.22)continue
 let s=(.009+.024*p[4])*r
 shine(c,x,y,s*2.3,3,.13);shine(c,x,y,s,3,.26);shine(c,x,y,s*.34,4,.36)
 }
 if(effects.halo)for(let i=37;i<field3.arm.length;i+=fast?758:379){
 let p=field3.arm[i],[x,y]=galProject(p,v)
 c.globalAlpha=1;halo(c,x,y,(1.8+3*p[4])*clamp(r/330,.35,1),p[3],.72)
 }
 c.restore()
}
const clouds=new Map()
// Each emissive layer has its own displacement and optical depth.
function makeGas(id,layer){
 let n=[352,512,640,768][tier23],a=sheet(n),c=a.getContext('2d'),b=c.createImageData(n,n),d=b.data
 let seed=gasIds.indexOf(id)*13.17+layer*2.13
 for(let j=0,k=0;j<n;j++)for(let i=0;i<n;i++,k+=4){
 let x=2*i/n-1,y=2*j/n-1,r=Math.hypot(x,y)
 if(r>=1)continue
 let X=4*x+seed,Y=4*y+11*layer
 let h=fbm(X,Y,5),g=fbm(X-8+h*1.6,Y+5,5)
 let f=fbm(X*2+g*4,Y*2+h*4,7),w=fbm(X*4+f*2,Y*4-f*3,5)
 let e=r+.46*(h-.5)+.16*(g-.5),shape=Math.max(0,1-e)
 if(id==='M57')shape=Math.exp(-((Math.hypot(x,y*1.35)-.47+.11*(f-.5))**2)*51)*.77+.14*shape
 if(id==='M1')shape=Math.exp(-((e-.42)**2)*16)*.7+.21*shape
 if(id==='M16')shape*=.48+smooth(.5+Math.sin(x*15+g*3-y*2)*.7-y*.25)
 let intensity=shape*smooth((f*.69+w*.31-.25)*2.7)*smooth((1-r)*4),rim=1-Math.min(1,Math.abs(f-.52)*25)
 let heat=clamp((h+f*.5-.53)*2.35,0,1),cold=1-heat
 if(layer===2){
 d[k]=9;d[k+1]=6;d[k+2]=19;d[k+3]=226*shape*smooth((w+.55*h-.72)*5)*smooth((1-r)*4);continue
 }
 let t=intensity*(.8+.65*rim)*1.32
 d[k]=t*(62+190*heat);d[k+1]=t*(51+82*cold+33*w);d[k+2]=t*(108+147*cold)
 if(id==='M16'||id==='M1'){d[k+1]*=1.35;d[k+2]*=.7}
 d[k+3]=255
 }
 c.putImageData(b,0,0);return a
}
function gasCloud(c,X,Y,r,id){
 volume18(c,X,Y,r,id)
 if(clouds.has(id)&&clouds.get(id)[0].width!==[352,512,640,768][tier23])clouds.delete(id)
 if(!clouds.has(id)){if(clouds.size>=3)clouds.delete(clouds.keys().next().value);clouds.set(id,[0,1,2].map(l=>makeGas(id,l)))}
 c.save();c.translate(X,Y);c.rotate(-.24+.25*Math.sin(yaw));c.scale(1,.89+.13*Math.cos(pitch))
 let maps=clouds.get(id)
 for(let l=0;l<3;l++){
 c.globalCompositeOperation=l===2?'source-over':'lighter'
 c.globalAlpha=quality18.volume?(l===0?.59:.52):(l===0?.83:.72)
 let dx=Math.sin(yaw)*r*(l-1)*.14,dy=Math.sin(pitch)*r*(l-1)*.12
 c.drawImage(maps[l],dx-r,dy-r,2*r,2*r)
 if(!l){shine(c,0,0,r*.39,0,.19);shine(c,0,0,r*.19,4,.21)}
 }
 c.globalAlpha=1;nebula24(c,id,r);c.globalCompositeOperation='lighter'
 for(let i=0;i<640;i++){
 let x=(hazeTable[i]*2-1)*r,y=(hazeTable[i+900]*2-1)*r,l=hazeTable[i+3000],q=1-(x*x+y*y)/(r*r)
 if(q<=0)continue
 x+=Math.sin(yaw)*r*.11*l;y+=Math.sin(pitch)*r*.13*l
 if(l>.91)halo(c,x,y,r*.011,l>.98?1:0,q)
 c.fillStyle='rgba(221,238,255,'+q*.86+')';c.fillRect(x,y,1.1+l,1.1+l)
 }
 c.restore()
}
// Analytic illustration of a luminous disk with direct, bent and secondary images.
// Coordinates and disk velocities are illustrative, not a GR integration.
const holeBuffer=sheet(2)
function blackHole(c,X,Y,r,opt){
 let fast=moving||cruise||playing||opt.tiny,density=Math.min(fast?365:1040,r*8)/(r*8)
 let x0=Math.max(0,X-r*4),y0=Math.max(0,Y-r*4),x1=Math.min(opt.w,X+r*4),y1=Math.min(opt.h,Y+r*4)
 if(x0>=x1||y0>=y1)return
 let w=holeBuffer.width=Math.ceil((x1-x0)*density),h=holeBuffer.height=Math.ceil((y1-y0)*density),ctx=holeBuffer.getContext('2d'),im=ctx.createImageData(w,h),a=im.data
 let tilt=.14+.16*Math.sin(yaw)+(target.id==='M87*'?-.48:0),co=Math.cos(tilt),si=Math.sin(tilt),s=.08+.81*Math.abs(Math.sin(pitch*.91+(target.id==='M87*'?.4:0))),phase=yaw+(t/3600000%360)*R
 for(let j=0,k=0;j<h;j++)for(let i=0;i<w;i++,k+=4){
 let dx=(x0+(i+.5)/density-X)/r,dy=(y0+(j+.5)/density-Y)/r,x=co*dx-si*dy,y=si*dx+co*dy,d=Math.sqrt(x*x+y*y)
 if(d>=4)continue
 let side=x/(d+.02),front=(y+.045)/(s+.02),direct=Math.sqrt(x*x+front*front)
 let edge=d-1,arc=Math.abs(y)/(d+.001),far=(edge-.04)/(.43*s+.24*arc+.03)+1
 let gap=y>0?direct:far
 let u=Math.atan2(y,x)+phase,knot=gap+.044*Math.sin(9*u+gap*6)+.016*Math.sin(23*u+gap*17)
 let noise=.38+.74*grain(knot*33,u*2+21)+.25*Math.sin(91*knot+u*3)+.17*Math.sin(165*knot)
 let plane=smooth((gap-1.16)*4.2)*smooth((3.96-gap)*.72)
 let brightness=plane*Math.max(.08,noise)*(3.1/(.4+gap*gap))
 if(y>0&&d<1.04)brightness*=smooth((d-.74)*3.4)
 let ring=Math.exp(-Math.abs(edge)*75)*1.55+Math.exp(-Math.abs(edge-.068)*34)*.56
 let bent=y>0?.51*Math.exp(-Math.abs(edge-.145)*11):0
 let streak=.63*Math.exp(-Math.abs(y+.02)*12)*smooth((Math.abs(x)-.82)*3.4)*smooth((3.94-d)*.55)
 let glow=.17*Math.exp(-Math.abs(edge)*3.9)+.09*Math.exp(-Math.abs(y)*3)*smooth((d-.7)*4)
 let v=(brightness*1.7+ring+bent+streak+glow)*(.98-.54*side)*smooth((4-d)*1.5)
 
 if(y<0&&y>-.25&&Math.abs(x)>1.05){
 let upper=(.43+.24*Math.sin(91*direct+u*2)+.27*grain(direct*32,u*3))*smooth((direct-1.16)*3)*smooth((3.96-direct)*.72)
 v+=upper*smooth((y+.25)/.25)*2.9/(.3+direct*direct)*(.98-.52*side)
 }
 v*=smooth((d-.69)/.19)
 let alpha=Math.max(smooth((1.06-d)*15),smooth(v*4.2))
 if(alpha<.001)continue
 a[k]=255*(1-Math.exp(-v*2.3))/alpha;a[k+1]=253*(1-Math.exp(-v*.99))/alpha;a[k+2]=248*(1-Math.exp(-v*(.33-.12*side)))/alpha;a[k+3]=255*alpha
 }
 ctx.putImageData(im,0,0);c.drawImage(holeBuffer,x0,y0,w/density,h/density)
}
function portrait(opt){
 let {c,X,Y,W,H,tiny,txt,hit}=opt
 let size=Math.min(W,H*1.14)*(tiny?1:clamp(zoom,.22,7))
 if(isGas(target.id)&&effects.gas)gasCloud(c,X,Y,size*.45,target.id)
 else if(isHole(target.id)&&effects.lens)blackHole(c,X,Y,size*.125,opt)
 else if(!deep24(c,target,X,Y,size,tiny))return false
 hit(X,Y,size*.24,target)
 if(!tiny&&$('#ui').hidden)txt(X,opt.h-32,target.id+' · '+L('科學示意','Illustration'),'#b9cdea',14)
 return true
}
function lightMenu(){
 return examples24()+'<h3>'+L('深空近景','Deep space')+'</h3>'+flex(btn('show:M42','M42'),btn('show:Sgr A*','Sgr A*'),btn('show:M87*','M87*'))+
 [['structure',L('星體近景與星系結構','Close-ups & structure')],['veil',L('銀河塵埃','Dust lanes')],['gas',L('星雲氣體','Nebular gas')],['halo',L('恆星光暈','Stellar glow')],['lens',L('黑洞與吸積盤','Black holes')]].map(([k,n])=>entry('fx:'+k,n,effects[k]?'check':'minus')).join('')+'<p>'+L('吸積盤、光線彎曲及星雲結構均為示意。切換天球圖可查看星表方向。','The accretion disk, light bending and gas shapes are illustrations. Switch to the sky chart for catalog directions.')+'</p>'
}

// Retain a single previous frame during a change of reference frame.
let veilAnim=null
function bridge(expand,swap=false){
 if(reduced22()||$('#ui').hidden||!$('#intro').hidden)return
 let old=$('#scene'),cover=$('#oldFrame')
 if(!old.width||!cover.animate||old.renderFault)return
 veilAnim?.cancel()
 cover.width=old.width;cover.height=old.height
 cover.getContext('2d').drawImage(old,0,0)
 cover.hidden=false
 let anim=veilAnim=cover.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale('+(expand?1.065:.955)+')'}],{duration:swap?335:400,easing:'cubic-bezier(.2,.64,.3,1)',fill:'both'})
 anim.onfinish=()=>{if(anim!==veilAnim)return;cover.hidden=true;cover.width=cover.height=1;anim.cancel();veilAnim=null}
}
