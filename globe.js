// Orthographic camera. Lengths in equatorial radii. Camera angles are independent of the simulation clock.
let yaw=0,pitch=.26,cruise=false,moving=false,settle,orbitFrame=0
const textures={},tau=Math.PI*2,buffer=document.createElement('canvas'),bc=buffer.getContext('2d')
function loadMaps(){
 globeMaps.forEach((url,i)=>{const img=new Image();img.onload=()=>{
 let c=document.createElement('canvas'),w=c.width=img.width,h=c.height=img.height,ctx=c.getContext('2d')
 ctx.drawImage(img,0,0);textures[i?10:3]={w,h,data:ctx.getImageData(0,0,w,h).data};resource29();if(lab20){if(i&&lab20.m)phaseIcons20();drawLab20()}
 };img.src=url})
}
function surface(id){
 if(textures[id])return textures[id]
 const w=id===3||id===10?128:quality18.hd?256:512,h=w/2,data=new Uint8ClampedArray(w*h*4),S=Math.sin,C=Math.cos
 let seed=34+Math.max(0,id-30)*97,rand=()=>((seed=seed*16807%2147483647)/2147483647)
 let field=Float32Array.from({length:65536},()=>rand()-.5)
 function noise(x,y){
 let i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=(j&255)*256,b=((j+1)&255)*256,m=i&255,n=(i+1)&255
 u=u*u*(3-2*u);v=v*v*(3-2*v)
 return (1-v)*(field[a+m]*(1-u)+field[a+n]*u)+v*(field[b+m]*(1-u)+field[b+n]*u)
 }
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 let u=x*tau/w,v=(y/h-.5)*Math.PI,p=128+32*S(u)*C(v),q=128+32*C(u)*C(v)+v*20
 let a=noise(p*.18,q*.18),b=noise(p*.7,q*.7),f=noise(p*3,q*3),s=a*.55+b*.29+f*.12+(rand()-.5)*.06
 let z=v+s*.014+S(3*u+v*10)*.004,lat=Math.abs(z),band=S(z*26)+.7*S(z*48)+.45*S(z*100)+.3*S(z*239)+.12*S(z*636)
 let r,g,l
 switch(id){
 case 0:r=255;g=167+100*s+f*60;l=55+s*85;break
 case 2:r=213+band*14+40*s;g=r*.79;l=r*.54;break
 case 3:r=60;g=132;l=180;break
 case 4:r=193+s*163;g=r*.54;l=r*.36;if(lat>1.28+s*.3){r=224;g=202;l=185}break
 case 5:{
 let swirl=Math.hypot((u-3.9)*.42,v-.36)
 let k=z+.035*f+.052*b+.04*S(60*swirl)*Math.exp(-swirl*6),m=Math.pow(S(k*8),4)*.75+.18*S(k*35)+.14*band
 r=233-78*m+33*s;g=212-115*m+36*s;l=181-117*m+32*s
 if(swirl<.12){r=195+s*50;g=104+s*60;l=65+s*52}
 break}
 case 6:{let k=band*6+4*S(z*12)+s*16+12*Math.exp(-z*z*26)-lat*22
 r=222+k-50*lat;g=191+k-29*lat;l=145+k-2*lat;break}
 case 7:r=136+band*2;g=207+band*3;l=214+band*3;break
 case 8:r=46+band*6+32*s;g=98+band*8+40*s;l=202+band*8+30*s;break
 default:r=148+s*168;if(id>30){let ice=id>36;r+=(ice?38:-30)+25*S(id*72);g=r*(.88+.09*C(id*39));l=r*(ice?.89+.12*S(id*37):.74+.08*S(id));break}g=r*(id==9?.8:.94);l=r*(id==9?.65:.89)
 }
 let j=(y*w+x)*4;data[j]=r;data[j+1]=g;data[j+2]=l;data[j+3]=255
 }
 return textures[id]={w,h,data}
}
const ringTone=Float32Array.from({length:4096},(_,i)=>{
 let r=i/1700,base=r<1.23?0:r<1.52?.33:r<1.95?.91:r<2.03?.095:r<2.22?.66:r<2.24?.25:r<2.31?.56:r<2.327?.12:r<2.34?.46:0
 return base*(.94+.12*Math.sin(i*.071)+.08*Math.sin(i*.318)+.05*Math.sin(i*1.2)+.044*Math.sin(i*.021))
})
function globe(c,X,Y,r,id,tiny,time,view=null){
 const margin=r*(id===6?2.45:id===0?3.8:1.35)
 if(X+margin<0||Y+margin<0||X-margin>c.canvas.clientWidth||Y-margin>c.canvas.clientHeight)return
 const saturn=id===6,tex=material18(id,r),tw=tex.w,th=tex.h,src=tex.data
 const pa=view?.pa??pitch,ya=view?.ya??yaw,cp=Math.cos(pa),sp=Math.sin(pa),sy=Math.sin(ya),cy=Math.cos(ya),tilt=view?.tilt??(saturn?.28:.1),co=Math.cos(tilt),si=Math.sin(tilt)
 let obj=byIndex18[id],spin=obj?((+time/D)%((obj.parent?obj.els[6]:.62)))/(obj.parent?obj.els[6]:.62)*tau:(A.RotationAxis(planets[id],time).spin%360)*R
 let flow=solar18+(+time/1000%864000)*.0002
 const dx=cp*sy,dy=sp,dz=cp*cy,flatten=saturn?.902:id===5?.935:1,ob=1/(flatten*flatten)-1,aa=1+ob*dy*dy
 const extent=r*(saturn?2.37:1.03),W=c.canvas.clientWidth,H=c.canvas.clientHeight
 let x0=Math.max(0,X-extent),y0=Math.max(0,Y-extent),x1=Math.min(W,X+extent),y1=Math.min(H,Y+extent)
 if(x1<=x0||y1<=y0)return
 let fast=flying||moving||cruise||playing||id===0,ratio=Math.min(devicePixelRatio||1,Math.sqrt((typeof limits23==="undefined"?1:limits23[tier23].body)*(tiny?34000:fast?(view?.foreground?budget19*.37:(moving||flying?Math.min(58000,budget19):budget19)):view?.foreground?320000:1250000)/((x1-x0)*(y1-y0))))
 let w=Math.ceil((x1-x0)*ratio),h=Math.ceil((y1-y0)*ratio)
 if(buffer.width!==w)buffer.width=w
 if(buffer.height!==h)buffer.height=h
 let image=buffer.image23
 if(!image||image.width!==w||image.height!==h)image=buffer.image23=bc.createImageData(w,h)
 else image.data.fill(0)
 let out=image.data
 const [lx,ly,lz]=view?.light||[-.665,.406,.626]
 let shadows=quality18.shadow?view?.shadows:null
 let half=Math.sqrt(2+2*(lx*dx+ly*dy+lz*dz))||1,hasHD=hd18.has(3),litNight=id===3&&quality18.shadow&&night18
 let hx=lx+dx,hy=ly+dy,hz=lz+dz
 let relief=quality18.hd&&r>49&&!tiny&&(!fast||tier23>=2)&&[1,4,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30].includes(id)
 let sunspots=id===0&&r>48?spots24(spin):null
 let cloudTime=+time/D-10957.5
 let cloudDrift=id===3?Float32Array.from({length:512},(_,j)=>.024*Math.sin(cloudTime*1.07+j*.028)+.046*Math.sin(cloudTime*.27+j*.018)):null
 let detailed=id===3&&!tiny&&r>52&&(!fast||tier23>0)
 let ringView=Math.abs(dy),litFace=dy*ly>0
 let surfaceAA=id!==0&&r>58&&!tiny&&!fast&&tier23>0
 for(let j=0;j<h;j++){
 let up=(Y-y0-(j+.5)/ratio)/r
 for(let i=0;i<w;i++){
 let right=(x0-X+(i+.5)/ratio)/r,U=co*right+si*up,V=-si*right+co*up,rr=U*U+V*V
 if(rr>(saturn?5.53:1))continue
 let py=V*cp,px=U*cy-V*sp*sy,pz=-U*sy-V*sp*cy,bb=py*dy*ob,disc=bb*bb-aa*(rr-1+ob*py*py)
 let depth=disc>=0?(Math.sqrt(disc)-bb)/aa:-1e6
 let k=(j*w+i)*4
 if(saturn&&Math.abs(dy)>.0001){
 let along=-py/dy
 if(along>depth){
 let x=px+dx*along,z=pz+dz*along,rad=Math.sqrt(x*x+z*z),tone=ringTone[Math.floor(rad*1700)]
 if(tone){
 let a=x*lx+z*lz,shade=quality18.shadow&&a<0?smooth((rad*rad-a*a-.955)*11):1
 let trans=1-Math.exp(-tone*1.82/(.19+.81*ringView))
 let v=(.28+.63*tone)*(.16+.84*shade)*(litFace?.98:.64+.16*(1-tone))
 let warmth=rad<1.52?.93:rad<1.97?1:.94
 out[k]=253*v;out[k+1]=235*v;out[k+2]=216*v*warmth;out[k+3]=255*trans;continue
 }
 }}
 if(disc<0)continue
 let x=px+dx*depth,y=py+dy*depth,z=pz+dz*depth,n=y*(ob+1),len=ob?Math.sqrt(x*x+n*n+z*z):1
 let u=(Math.atan2(x,z)-spin)/tau+.5,v=.5-Math.asin(Math.max(-1,Math.min(1,y/flatten)))/Math.PI
 let ti=(Math.min(th-1,Math.floor(v*th))*tw+Math.floor((u-Math.floor(u))*tw))*4
 let nl=(x*lx+n*ly+z*lz)/len,edge=Math.max(0,1-(x*dx+n*dy+z*dz)/len),light=id===0?1.1-.36*edge:id===3?.022+1.075*Math.pow(Math.max(0,(nl+.048)/1.048),.58):.055+1.15*Math.pow(Math.max(0,nl),.65)
 if(shadows?.length&&nl>0)for(let [a,b,U,V,rad,pen] of shadows){
 let du=x*U[0]+y*U[1]+z*U[2]-a,dv=x*V[0]+y*V[1]+z*V[2]-b
 let softness=Math.max(.65/r,pen),limit=Math.abs(rad-pen)+pen+softness
 if(du*du+dv*dv>=limit*limit)continue
 let dist=Math.sqrt(du*du+dv*dv),fraction=Math.min(1,rad*rad/Math.max(pen*pen,1e-15));light*=1-.94*fraction*(1-smooth((dist-Math.abs(rad-pen)+softness-pen)/(2*softness)))
 }
 if(quality18.shadow&&saturn&&y*ly<0&&nl>0){let a=x-lx*y/ly,b=z-lz*y/ly;light*=1-.86*(ringTone[Math.floor(Math.sqrt(a*a+b*b)*1700)]||0)}
 let rim=edge*edge*edge*(.16+Math.max(0,nl))*(id===3?1.45:.32)
 let a=src[ti],b=src[ti+1],f=src[ti+2]
 if(surfaceAA){
  let row=Math.min(th-1,v*th),col=(u-Math.floor(u))*tw,j=ti+((col|0)===tw-1?4-4*tw:4),inc=(row|0)===th-1?0:4*tw
  let tx=col%1,ty=row%1,A=(1-tx)*(1-ty),B=tx*(1-ty),C=(1-tx)*ty,E=tx*ty
  a=a*A+src[j]*B+src[ti+inc]*C+src[j+inc]*E
  b=b*A+src[j+1]*B+src[ti+inc+1]*C+src[j+inc+1]*E
  f=f*A+src[j+2]*B+src[ti+inc+2]*C+src[j+inc+2]*E
 }
 if(relief&&nl>0&&ti>=4*tw+4&&ti<src.length-4*tw-4){
  let du=(src[ti+4]-src[ti-4])*.003,dv=(src[ti+tw*4]-src[ti-tw*4])*.003
  let reliefShade=du*(z*lx-x*lz)+dv*(y*(x*lx+z*lz)-(1-y*y)*ly)
  light*=clamp(1-reliefShade*(1.9-1.48*nl),.52,1.42)
 }
 if(id===3){
 let wet=f>a+18&&b>a
 if(wet&&!hasHD){a*=.24;b*=.48;f*=.75}
 let sf=wet?(x*hx+n*hy+z*hz)/(len*half):0
 let glint=sf>.78?(Math.pow(sf,125)*.42+Math.pow(sf,33)*.14):0
 let row=clamp((v*511)|0,0,511),cu=u+cloudDrift[row]
 let water=clouds17?lightCloud24(row*1024,cu):0
 let cloud=Math.min(.97,water*1.25),shade=1-cloud
 if(detailed&&clouds17&&nl>0&&quality18.shadow){
  let shift=.0034/(.4+nl),toLight=cu+(z*lx-x*lz)*shift
  let line=clamp(Math.round(row-(ly-y*nl)*shift*1024),0,511)
  let dim=1-.32*lightCloud24(line*1024,toLight)
  a*=dim;b*=dim;f*=dim
 }
 let cap=cloud*(.79+.21*water)
 a=(a+glint*185)*shade+cap*236;b=(b+glint*203)*shade+cap*241;f=(f+glint*222)*shade+cap*252
 let haze=quality18.air?(.16+.84*Math.max(0,nl))*edge*edge:0
 a+=18*haze;b+=56*haze;f+=94*haze
 if(quality18.air){
  let amber=smooth((.22-Math.abs(nl-.028))*4.6)*(.33+edge*.67)*(.56+cloud*.44)
  a+=amber*142;b+=amber*41
  rim*=.18+.65*smooth((nl+.27)*2.8)
 }
 }
 if(id===0){
 let q=grain(x*64+z*29+Math.sin(flow*.29+v*44),y*65-z*37+Math.cos(flow*.24+x*21))
 let gran=(grain(x*284+z*95+q*4,y*296-z*108+flow*.55)-.5)*74+(q-.5)*86
 a=a*1.09+gran*.54;b=b*.88+gran;f=f*.71+gran*.44;light=1.17-.57*edge
 if(sunspots)for(let n=0;n<sunspots.length;n++){
  let spot=sunspots[n],d=(x-spot[0])**2+(y-spot[1])**2+(z-spot[2])**2
  if(d<spot[3]*2){
   let f=d/spot[3]+.48*(q-.5)
   light*=1-.52*smooth((1.25-f)*1.5)-.36*smooth((.50-f)*3)
  }
 }
 }
 if(id===5||id===6){
 let wave=grain(x*11+z*18,v*140),n1=(grain(x*44+z*27+wave,v*790+wave*3)-.5)*11+(wave-.42)*8
 a+=n1;b+=n1;f+=n1
 }

 if(id===10)light*=1.48
 if(!quality18.air)rim=0
 let city=0
 if(litNight&&nl<0){let pixel=(Math.min(1023,Math.floor(v*1024))*2048+Math.floor((u-Math.floor(u))*2048))*4;city=Math.max(0,night18[pixel]-20)*smooth(-nl*5)*1.15}
 out[k]=a*light+65*rim+city;out[k+1]=b*light+138*rim+city*.7;out[k+2]=f*light+245*rim+city*.34;out[k+3]=255
 }}
 bc.putImageData(image,0,0)
 if(id===0&&quality18.glow&&r>45)corona18(c,X,Y,r,flow);else if(id===0&&quality18.glow){let g=c.createRadialGradient(X,Y,r*.96,X,Y,r*(id===0?1.65:1.08));g.addColorStop(0,id===0?'#ff9629cd':'#48adff99');g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(X-r*2,Y-r*2,r*4,r*4)}
 c.drawImage(buffer,x0,y0,w/ratio,h/ratio)
 if(!tiny&&!view?.foreground&&r>36)limb18(c,X,Y,r,id,lx,ly,lz,dx,dy,dz,cy,sy,sp,cp,tilt)
}
function cameraMotion(){moving=true;clearTimeout(settle);settle=setTimeout(()=>{moving=false;if(!flying&&!document.hidden)draw()},170)}
function orbitLoop(now){
 if(!cruise||sky||chart||panel||active){cruise=false;return}
 if(now-orbitFrame>36){yaw+=Math.min(90,now-orbitFrame)*.00027;orbitFrame=now;if(!playing&&!flying)invalidate22()}
 scheduleOrbit23()
}
