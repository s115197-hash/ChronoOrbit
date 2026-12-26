'use strict'
// Rendering coordinates are local to each illustration. Catalog data stays in EQJ.
// Approximate light years, see credits.txt for individual catalog pages.
const distances24={M6:1590,M36:4100,M37:4511,M38:4200,M41:2300}
const galaxy24={
 M31:[.29,-.33,2,4.1],M33:[.64,.53,4,3.2],M51:[.91,-.28,2,2.36],
 M81:[.59,.64,2,3.4],M82:[.24,-.49,0,0],M87:[.91,.24,0,0],
 M101:[.94,.23,5,2.74],M104:[.16,-.16,0,0],M64:[.56,.29,2,5.1]
}
const star24=['HIP 32349','HIP 27989','HIP 24436','HIP 91262','HIP 69673','HIP 11767','HIP 71683','HIP 30438','HIP 24608','HIP 37279','HIP 7588','HIP 68702','HIP 97649','HIP 65474','HIP 80763']
const cluster24=['M13','M22','M15','M3','M5','M4','M44','M7','M35','M11','M41','M67','M6','M37','M36','M38']
function kind24(p){
 if(!p?.xyz)return ''
 if(Object.hasOwn(galaxy24,p.id))return 'galaxy'
 if(star24.includes(p.id))return 'star'
 if(cluster24.includes(p.id))return p.k==='GCl'?'globular':'open'
 return ''
}
function badge24(k){
 return ({star:L('恆星表面示意','Stellar model'),galaxy:L('星系結構示意','Galaxy model'),globular:L('球狀星團示意','Globular model'),open:L('疏散星團示意','Open cluster model')})[k]
}
function examples24(){
 let group=(ids)=>'<div class="switch16">'+ids.map(id=>map[id]&&map[id].xyz?B('show:'+id,esc(title(map[id])),map[id].s===2?'galaxy':'star',''):'' ).join('')+'</div>'
 return '<h3>'+L('星體近景','Close-up views')+'</h3>'+group(['HIP 32349','HIP 27989','M13','M44','M31','M51','M87','M104'])+
 '<p>'+L('拖曳旋轉，滾輪縮放。關閉「星體近景與星系結構」可看天體在立體星圖上的位置。恆星色調參考星表色指數，表面紋理、星團成員與星系形態為示意。','Drag to rotate and scroll to zoom. Turn off Close-ups & structure for the 3D location. Stellar hues use catalog colors. Surface detail, cluster members and galaxy shapes are illustrative.')+'</p>'
}
function modelInfo24(p){
 let k=kind24(p)
 if(!k)return ''
 let bv=colorIndex[p.id.slice(4)]
 return (distances24[p.id]?item(L('距離來源','Distance source'),'Messier Objects'):'')+(k==='star'&&Number.isFinite(bv)?item(L('色指數 B−V','Color index B−V'),bv.toFixed(3)):'')+item(L('近景','Close-up'),badge24(k))
}
function random24(seed){
 return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
}
function soft24(c,x,y,r,col,intensity=1,aspect=1){
 if(!(r>0&&aspect>0))return
 c.save();c.translate(x,y);c.scale(1,aspect)
 let g=c.createRadialGradient(0,0,0,0,0,r)
 for(let [k,a] of [[0,1],[.06,.86],[.19,.48],[.41,.19],[.71,.044],[1,0]])g.addColorStop(k,'rgba('+col+','+Math.min(1,a*intensity)+')')
 c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);c.restore()
}
// Disk textures are evaluated in their own plane. Camera changes do not randomize dust.
const disks24=new Map()
function disk24(id,n){
 let key=id+':'+n+':'+(+effects.veil)+(+effects.gas)
 if(disks24.has(key))return disks24.get(key)
 let mw=id==='MW',p=galaxy24[id],arms=mw?4:p[2],twist=mw?3.85:p[3]
 let off=mw?0:parseInt(id.slice(1))*3.14,flat=id==='M104',burst=id==='M82'
 let pic=sheet(n),ctx=pic.getContext('2d'),im=ctx.createImageData(n,n),data=im.data,rand=random24(295+off|0)
 for(let j=0,k=0;j<n;j++)for(let i=0;i<n;i++,k+=4){
  let x=(2*(i+.5)/n-1)*1.13,y=(2*(j+.5)/n-1)*1.13,r=Math.sqrt(x*x+y*y)
  if(r>=1.1)continue
  let taper=smooth((1.09-r)*3.2),phase=Math.atan2(y,x)-(mw?.95:.24)-twist*Math.log(r+.11)
  let u=off+x*7,v=y*7+.73*off,h=fbm(u,v,4),l=fbm(u*3+h*4,v*3-h*2,n<160?3:5)
  let w=grain(u*22+5*l,v*22+3*h),s=arms*(phase+(h-.46)*.85+.23*Math.sin(6*r+phase*arms)+.29*(l-.5))
  let a=arms?Math.max(0,.5+.5*Math.cos(s)):flat?.32+.16*Math.cos(51*r):.47
  let arm=a*a*a,clumps=smooth((.8*l+.2*w-.35)*3.1),hot=effects.gas&&arms?smooth((w+.64*l-1.06)*6)*arm:0
  let scatter=.72+.52*l+.39*(rand()-.5),atten=effects.veil?1-.87*smooth((l+.21*h-.57)*5)*(.34+.66*(.5+.5*Math.cos(s+.89))):1
  let old=Math.exp(-r*2.44)*(.49+.5*h)*scatter,blue=(.076+arm*.79)*(.25+clumps)*(.52+w)*smooth((r-.08)*4)
  if(id==='M31'||flat||id==='M64'){blue*=.62;old*=1.5}
  if(burst){blue*=.8;old*=2}
  let bar=mw?Math.exp(-x*x*14-y*y*159):0
  let shine=(rand()>.967?rand()**3:0)*(.17+arm*.68)*(.35+clumps)
  let f=taper*(.7+.3*smooth((1-r)*3))*atten
  data[k]=f*(old*195+blue*105+hot*200+bar*108+shine*157)
  data[k+1]=f*(old*169+blue*153+hot*55+bar*86+shine*187)
  data[k+2]=f*(old*141+blue*231+hot*99+bar*62+shine*250)
  data[k+3]=255
 }
 ctx.putImageData(im,0,0)
 let sum=n*n
 for(let value of disks24.values())sum+=value.width**2
 while(disks24.size&&(sum>3100000||disks24.size>=16)){
  let k=disks24.keys().next().value;sum-=disks24.get(k).width**2;disks24.delete(k)
 }
 disks24.set(key,pic);return pic
}
function diskSize24(r,mw=false){
 if(r<60)return 104
 if(r<128)return 224
 return (mw?[448,704,856,1024]:[448,768,960,1120])[tier23]
}
function galLayer24(c,v){
 let {X,Y,r,sp,cy,sy}=v
 if(!effects.structure||r<12)return
 c.save();c.translate(X,Y);c.globalCompositeOperation='screen'
 let thickness=Math.max(.038,Math.abs(sp))
 soft24(c,0,0,r*1.21,'125,150,211',.33,thickness+.09)
 c.save();c.scale(r,-r*(sp<0?-1:1)*thickness);c.rotate(Math.atan2(sy,cy))
 c.globalAlpha=.94;c.drawImage(disk24('MW',diskSize24(r,true)),-1.13,-1.13,2.26,2.26);c.restore()
 soft24(c,0,0,r*.49,'255,206,150',.61,.44+.48*thickness)
 c.restore()
}
function galaxyPortrait24(c,id,X,Y,r,small=false,angle=0){
 let [incl,roll]=galaxy24[id],s=small?incl:Math.sin(Math.asin(incl)+(pitch-.26)*.83)
 let aspect=Math.max(.045,Math.abs(s)),ell=id==='M87',flat=id==='M104',burst=id==='M82'
 c.save();c.translate(X,Y);c.rotate(roll+(small?angle:.16*Math.sin(yaw)))
 c.globalCompositeOperation='screen'
 let bulge=ell?1.34:flat?.87:id==='M31'?.56:.39
 soft24(c,0,0,r*1.15,ell?'252,202,157':'138,160,217',ell?.44:.27,ell?.84:.16+aspect*.8)
 if(!ell){
  c.save();c.scale(r,-r*aspect*(s<0?-1:1));c.rotate(small?0:yaw)
  c.drawImage(disk24(id,small?104:diskSize24(r)),-1.13,-1.13,2.26,2.26)
  if(id==='M51'){
   soft24(c,.68,-.59,.27,'243,181,139',.81);soft24(c,.68,-.59,.092,'255,242,214',1)
  }
  c.restore()
 }
 soft24(c,0,0,r*bulge,'255,199,132',.94,.72+aspect*.23)
 soft24(c,0,0,r*bulge*.58,'255,236,196',.91,.69+aspect*.27)
 soft24(c,0,0,r*.104,'255,250,219',.91,.89)
 if(!small){
  let rand=random24(911+parseInt(id.slice(1))),N=tier23===0?2000:4800
  let co=Math.cos(yaw),si=Math.sin(yaw)
  for(let i=0;i<N;i++){
   let az=rand()*tau,d=rand()**1.6*1.02,x=d*Math.cos(az),y=d*Math.sin(az),z=(rand()+rand()-1)*(.09+.09*(1-d))
   let a=r*(x*co-y*si),b=r*((x*si+y*co)*(ell?.86:s)+z),m=rand()
   c.fillStyle=i%4?'#d6e2ff':'#ffe1ad';c.globalAlpha=(1-d*.76)*(.09+.68*m**4)
   let w=.55+m*m*Math.min(1.6,r/290);c.fillRect(a,b,w,w)
   if(m>.996&&effects.halo)halo(c,a,b,1.9,i%3?0:1,.58)
  }
  c.globalAlpha=1
 }
 if(ell&&effects.gas){
  c.save();c.rotate(-.59);for(let i=0;i<30;i++)soft24(c,-r*(.044+.017*i),.003*r*Math.sin(i),r*(.024+.013*grain(i,5)),'129,204,255',.23+grain(i,6)*.58,.42);c.restore()
 }
 if(burst&&effects.gas){
  let rand=random24(63)
  for(let j of [-1,1])for(let i=0;i<130;i++){
   let u=rand(),x=rand()-.5
   soft24(c,x*r*(.34+u*.45),j*r*(.06+u*.55),r*(.032+rand()*.054),'255,73,71',.21*(1-u),2.1)
  }
 }
 if(!ell&&effects.veil&&aspect<.7){
  c.save();c.globalCompositeOperation='source-over'
  let width=flat?.91:.78
  for(let i=0;i<7;i++){
   c.beginPath()
   for(let j=-96;j<=96;j++){
    let x=j/96,y=aspect*Math.sqrt(1-x*x)*(.48+.05*i)+(grain(x*13,2*i)-.5)*.014
    c.lineTo(x*width*r,y*r)
   }
   c.lineWidth=r*(.007+(flat?.025:.012)*grain(i,0));c.strokeStyle='rgba(20,10,11,'+(flat?.64:.31)*(1-aspect)+')';c.stroke()
  }
  c.restore()
 }
 c.restore()
}
const population24=new Map()
function clusterPortrait24(c,p,X,Y,r,tiny){
 const glob=p.k==='GCl'
 let stars=population24.get(p.id)
 if(!stars){
  let rand=random24(7219+p.idx),all=glob?15400:740
  stars=new Float32Array(all*5)
  for(let j=0;j<stars.length;j+=5){
   let d=glob?.115/Math.sqrt(Math.pow(1-rand()*.983,-2/3)-1):Math.sqrt(rand())*(.58+.44*rand())
   let a=rand()*tau,z=rand()*2-1,u=d*Math.sqrt(1-z*z)
   stars[j]=u*Math.cos(a);stars[j+1]=u*Math.sin(a);stars[j+2]=d*z
   stars[j+3]=rand();stars[j+4]=rand()
  }
  if(population24.size>=3)population24.delete(population24.keys().next().value)
  population24.set(p.id,stars)
 }
 let cy=Math.cos(yaw),sy=Math.sin(yaw),sp=Math.sin(pitch),cp=Math.cos(pitch)
 let step=tiny?4:tier23===0&&glob?2:1
 c.save();c.translate(X,Y);c.globalCompositeOperation='lighter'
 if(glob){soft24(c,0,0,r*.79,'136,159,229',.46);soft24(c,0,0,r*.36,'255,221,169',.71)}
 else soft24(c,0,0,r,'105,146,222',.12)
 let sz=clamp(r/280,.28,3)
 for(let j=0;j<stars.length;j+=5*step){
  let x=stars[j],y=stars[j+1],z=stars[j+2],k=stars[j+3],tint=stars[j+4],u=x*sy+y*cy
  let a=(x*cy-y*sy)*r,b=(u*sp+z*cp)*r
  if(Math.abs(a)>r*1.2||Math.abs(b)>r*1.2)continue
  let rad=(glob?.28+.76*k**5:.52+1.8*k**4)*sz*(1+.14*(u*cp-z*sp))
  let warm=tint>(glob?.69:.87)
  if(effects.halo&&k>(glob?.982:.84)){c.globalAlpha=.86;halo(c,a,b,rad*2.7,warm?1:0,glob?.58:.78)}
  c.globalAlpha=Math.min(1,(.21+.78*k)*Math.sqrt(step)*(glob?.42+.48*smooth((a*a+b*b)/(r*r*.053)):1))
  c.fillStyle=warm?'#ffd298':tint<.41?'#adcfff':'#fcf7ee'
  if(rad<.82)c.fillRect(a,b,rad*2,rad*2)
  else{c.beginPath();c.arc(a,b,rad,0,tau);c.fill()}
 }
 c.restore()
}
function starRGB24(bv){
 const stops=[[-.33,164,199,255],[0,197,219,255],[.36,240,244,255],[.67,255,239,206],[1.09,255,207,156],[1.65,255,157,96],[2.1,255,123,66]]
 let t=clamp(bv??.4,-.33,2.1)
 for(let i=1;i<stops.length;i++){
  let a=stops[i-1],b=stops[i]
  if(t<=b[0])return [1,2,3].map(j=>Math.round(a[j]+(b[j]-a[j])*(t-a[0])/(b[0]-a[0])))
 }
}
let starBuffer24
// Sample a continuous 3D field. Every visible surface point keeps its own pattern when rotating.
function granule24(x,y,z){
 let k=Math.floor(z),f=z-k
 f=f*f*(3-2*f)
 let u=x+k*37,v=y-k*67
 return grain(u,v)*(1-f)+grain(u+37,v-67)*f
}
function starPortrait24(c,p,X,Y,r,tiny){
 let bv=colorIndex[p.id.slice(4)]??.4,rgb=starRGB24(bv),color=rgb.join(',')
 let fast=moving||cruise||playing||flying
 let n=Math.min(Math.max(64,Math.ceil(r*2)),tiny?92:fast?[120,176,220,288][tier23]:[300,496,640,800][tier23])
 let cy=Math.cos(yaw),sy=Math.sin(yaw),sp=Math.sin(pitch),cp=Math.cos(pitch)
 let cell=bv>1.45?9:33,time=t/86400000,seed=p.idx%255
 let key=[p.id,n,yaw,pitch,t].join()
 if(starBuffer24?.key!==key){
  let pic=sheet(n),ctx=pic.getContext('2d'),im=ctx.createImageData(n,n),arr=im.data
  for(let j=0,k=0;j<n;j++)for(let i=0;i<n;i++,k+=4){
   let a=2*(i+.5)/n-1,b=1-2*(j+.5)/n,z=1-a*a-b*b
   if(z<=0)continue
   z=Math.sqrt(z)
   let e=z*cp-b*sp,x=a*cy+e*sy,y=b*cp+z*sp,d=e*cy-a*sy
   let u=seed+cell*x,v=cell*y,w=cell*d
   let tex=granule24(u*.43,v*.43,w*.43+time*.11)
   let g=granule24(u+tex*1.9,v+time*.35+tex,w-tex*1.7)
   let f=granule24(u*4.8+g*2,v*4.8+tex*2,w*4.8+time*.58)
   let h=granule24(x*7+seed,y*7+time*.09,d*7)
   let shade=.7+.26*tex+.24*g+.3*f-.21*smooth((.32-g)*5)
   shade*=.54+.46*z;shade*=1-(bv>1.3?.41:.22)*smooth((h-.72)*7)
   let hot=.46*smooth((shade-.86)*2.15)
   for(let q=0;q<3;q++)arr[k+q]=(rgb[q]+hot*(255-rgb[q]))*shade
   arr[k+3]=255*clamp(z*z*n*.25,0,1)
  }
  ctx.putImageData(im,0,0);starBuffer24={pic,key}
 }
 if(effects.halo){
  c.save();c.globalCompositeOperation='screen'
  soft24(c,X,Y,r*3.7,color,.7)
  let g=c.createRadialGradient(X,Y,r*.97,X,Y,r*1.6)
  for(let [s,v] of [[0,.95],[.08,.45],[.25,.14],[1,0]])g.addColorStop(s,'rgba('+color+','+v+')')
  c.fillStyle=g;c.fillRect(X-2*r,Y-2*r,4*r,4*r);c.restore()
 }
 c.drawImage(starBuffer24.pic,X-r,Y-r,r*2,r*2)
}
function deep24(c,p,X,Y,size,tiny){
 let kind=kind24(p)
 if(!effects.structure||!kind)return false
 if(kind==='galaxy')galaxyPortrait24(c,p.id,X,Y,size*.473)
 else if(kind==='star')starPortrait24(c,p,X,Y,size*.264,tiny)
 else clusterPortrait24(c,p,X,Y,size*.48,tiny)
 return true
}
// Convert the projected Sun vector to the orthographic camera basis of globe().
function sunlight24(x,y,d,ya,pa,tilt){
 let u=x*Math.cos(tilt)+y*Math.sin(tilt),v=y*Math.cos(tilt)-x*Math.sin(tilt)
 let h=d*Math.cos(pa)-v*Math.sin(pa)
 return unit19([u*Math.cos(ya)+h*Math.sin(ya),v*Math.cos(pa)+d*Math.sin(pa),h*Math.cos(ya)-u*Math.sin(ya)])
}
function skyLight24(p,date){
 if(!p.i||p.belt)return null
 if(!p.extra)return frame19(p,date).light
 if(p.parent)return frame19(map[p.parent],date).light
 let v=A.RotateVector(A.Rotation_EQJ_ECL(),world18(p,date))
 return unit19([-v.x,-v.z,-v.y])
}
function aim24(p){
 if(!p.i||p.belt||p.s!==0)return
 let l=skyLight24(p,new Date(t))
 yaw=Math.atan2(l[0],l[2])+.72;pitch=clamp(.14+.65*Math.asin(clamp(l[1],-1,1)),-1,1)
}
function lightCloud24(row,u){
 let x=(u-Math.floor(u))*1024,i=x|0
 let a=clouds17[(row+i)*4+3],b=clouds17[(row+((i+1)&1023))*4+3]
 return (a+(b-a)*(x-i))/255
}
// Photospheric spots rotate in the surface frame. Their positions are illustrative.
function spots24(spin){
 return [[1.32,.23,.063], [1.42,.27,.034],[1.38,.18,.022],[2.15,-.33,.029],
  [3.6,.09,.035], [4.12,-.24,.047],[4.23,-.21,.03],[5.58,.41,.052],[5.67,.46,.023],[.05,-.18,.05]]
 .map(([a,b,s])=>[Math.sin(a+spin)*Math.cos(b),Math.sin(b),Math.cos(a+spin)*Math.cos(b),s*s])
}
function nebula24(c,id,r){
 if(id!=='M42'&&id!=='M20'&&id!=='M57')return
 c.save();c.globalCompositeOperation='screen'
 if(id==='M42'){
  soft24(c,0,0,r*.54,'97,190,209',.75)
  soft24(c,0,0,r*.23,'255,222,189',.92)
  for(let [x,y,w] of [[-.035,-.012,1],[-.014,.027,.7],[.017,-.032,1.2],[.028,.012,.84]]){
   let a=r*x,b=r*y
   halo(c,a,b,r*.015*w,0,.95)
   c.fillStyle='#fffefa';c.beginPath();c.arc(a,b,Math.max(.85,r*.005*w),0,tau);c.fill()
  }
 }else if(id==='M57'){
  soft24(c,0,0,r*.61,'32,211,223',.77,.78)
  halo(c,0,0,r*.011,0,1)
 }else if(effects.veil){
  c.globalCompositeOperation='source-over'
  for(let a of [.31,2.08,4.28]){
   c.save();c.rotate(a)
   for(let i=0;i<85;i++){
    let x=i/85,y=.06*Math.sin(x*5)+.05*grain(x*15,7)-.026
    soft24(c,x*r*.64,y*r,r*.065,'13,6,19',.74*(1-x))
   }
   c.restore()
  }
 }
 c.restore()
}
