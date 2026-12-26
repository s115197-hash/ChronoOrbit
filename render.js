'use strict'
const hd18=new Map(),loading18=new Set(),paths18={},quality18={hd:true,air:true,volume:true,glow:true,shadow:true}
let night18,solar18=0,lastSun18=0
function qualityMenu18(){
 let labels={hd:L('高解析貼圖','HD maps'),air:L('立體大氣','Atmosphere'),volume:L('體積星雲','3D nebulae'),glow:L('光暈與日珥','Bloom & arcs'),shadow:L('投影與夜燈','Shadows & lights')}
 return '<h3>'+L('宇宙光影','Space lighting')+'</h3><div class="switch16">'+Object.entries(labels).map(([k,s])=>B('q18:'+k,s,quality18[k]?'check':'minus',quality18[k]?'enabled16':'')).join('')+'</div>'+flex(btn('shadowDemo',L('木衛投影示範','Jupiter shadow'),'orbit'),btn('sunDemo',L('太陽近景','Solar surface'),'sun'))
}
function load18(i){
 if(loading18.has(i)||hd18.has(i)||!quality18.hd||i===10||typeof i==='number'&&i>30)return
 if((failedMaps23.get(i)||0)>=2)return
 let im=new Image();loading18.add(i)
 function failed(){
  let count=(failedMaps23.get(i)||0)+1
  failedMaps23.set(i,count)
  if(count<2)setTimeout(()=>{loading18.delete(i);load18(i)},1200)
  else{loading18.delete(i);console.warn('Texture unavailable',i)}
 }

 im.onload=()=>{
 try{
 let a=document.createElement('canvas'),w=a.width=im.width,h=a.height=im.height,c=a.getContext('2d')
 c.drawImage(im,0,0);let data=c.getImageData(0,0,w,h).data
 if(i==='night')night18=data
 else{
 if(i>=11)for(let n=0;n<data.length;n+=4)if(data[n]+data[n+1]+data[n+2]<10){
 let q=66+27*grain(n/4%w*.052,Math.floor(n/4/w)*.052);data[n]=q;data[n+1]=q;data[n+2]=q
 }
 hd18.set(i,{w,h,data})
 trim23()
 }
 a.width=1;loading18.delete(i);failedMaps23.delete(i)
 }catch{return failed()}
 if(!playing&&!flying&&!moving)resource29();if(i===3&&lab20)drawLab20()
 }
 im.onerror=failed
 im.src=paths18[i]||'assets/'+i+'.webp'
}
function material18(i,r){
 if(quality18.hd&&hd18.has(i)&&!(i===3&&!night18)){
  let texture=hd18.get(i)
  if(hd18.size>1){hd18.delete(i);hd18.set(i,texture)}
  return texture
 }
 if(quality18.hd&&(!flying||i===3)&&(r>=25||i===target.i&&focusMode&&r>12)){
 load18(i);if(i===3&&!night18)load18('night')
 if(hd18.has(i))return hd18.get(i)
 }
 if(i>=11&&i<=30)return surface(byIndex18[i]?.id==="Titan"?2:1)
 return surface(i)
}
function sunMotion18(n){

 if(lab20||document.hidden||panel||moving||playing||cruise||flying||!focusMode||target.id!=='Sun'||sky||active||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 if(n-lastSun18>=76){solar18+=Math.min(125,n-lastSun18)/1000;lastSun18=n;draw()}
}
function corona18(c,X,Y,r,s){
 c.save();c.translate(X,Y);c.globalCompositeOperation='lighter'
 let g=c.createRadialGradient(0,0,r*.96,0,0,r*2.36)
 for(let [k,v] of [[0,'#ffcc81'],[.04,'#ff7b32ac'],[.15,'#ff560d3b'],[.57,'#a6341513'],[1,'#92280000']])g.addColorStop(k,v)
 c.fillStyle=g;c.fillRect(-2.4*r,-2.4*r,4.8*r,4.8*r)
 for(let i=0;i<1250;i++){
 let q=hazeTable[21000+i]*tau,l=r*(1.006+hazeTable[i]**2*(.054+.027*Math.sin(s*.64+q*7)+.018*Math.cos(q*19)))
 c.strokeStyle='#ff792114';c.lineWidth=r*(.002+.009*hazeTable[i+1700]);c.beginPath();c.moveTo(r*.99*Math.cos(q),r*.99*Math.sin(q));c.lineTo(l*Math.cos(q),l*Math.sin(q));c.stroke()
 }
 for(let i=0;i<12;i++){
 let q=hazeTable[i+7500]*tau+.04*Math.sin(.13*s+i),h=r*(.02+.13*hazeTable[i+300])*(.7+.3*Math.cos(s*.43+i))
 c.save();c.rotate(q)
 for(let j=0;j<18;j++){
 let p=h*(.86+.32*hazeTable[j+i*18])
 c.beginPath();c.moveTo(r*.995,-h*.55);c.bezierCurveTo(r+p,-h*.9,r+p,h*.8,r*.992,h*.62)
 c.strokeStyle='#ff632214';c.lineWidth=.75+j*.065;c.stroke()
 }
 c.restore()
 }c.restore()
}
// Integrate a thin spherical scattering shell along each camera ray near the limb.
function limb18(c,X,Y,r,id,lx,ly,lz,dx,dy,dz,cy,sy,sp,cp,tilt){
 let col=({2:[255,190,102],3:[69,165,255],4:[246,129,67],5:[251,190,132],6:[250,212,172],7:[151,241,251],8:[87,138,255]})[id]
 if(!col||r<36||!quality18.air)return
 let thick=id===3?.043:id===2?.054:.026,n=Math.min(1300,Math.ceil(tau*r)),u=lx*cy-lz*sy,v=ly*cp-(lx*sy+lz*cy)*sp,z=lx*dx+ly*dy+lz*dz
 c.save();c.translate(X,Y);c.rotate(-tilt);c.scale(1,id===5?.935:id===6?.902:1);c.globalCompositeOperation='lighter'
 let segments=playing||moving||cruise||flying?56:180
 for(let j=0;j<segments;j++){
 let a=j*tau/segments,illum=u*Math.cos(a)-v*Math.sin(a)
 let g=c.createRadialGradient(0,0,r*.965,0,0,r*(1+thick))
 for(let m=0;m<=12;m++){
 let d=.965+(.035+thick)*m/12,f=Math.sqrt(Math.max(0,(1+thick)**2-d*d)),start=d<1?Math.sqrt(1-d*d):-f,I=0
 for(let k=0;k<10;k++){
 let p=start+(f-start)*(k+.5)/10,height=(Math.hypot(d,p)-1)/thick
 I+=Math.exp(-height*4)*smooth((illum*d+p*z+.13)*1.65)*(f-start)/10
 }
 let alpha=m===0||m===12?0:Math.min(.85,I*4.7)*smooth(m/4)
 g.addColorStop(m/12,'rgba('+col.join(',')+','+alpha+')')
 }
 c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.arc(0,0,r*(1+thick),a-Math.PI/segments-.00032,a+Math.PI/segments+.00032);c.fill()
 }
 c.restore()
}
let density18=null,ray18=null
function field18(id){
 const n=80,field=new Uint8Array(n**3),seed=gasIds.indexOf(id)*251
 for(let z=0,k=0;z<n;z++)for(let y=0;y<n;y++)for(let x=0;x<n;x++,k++){
 let a=x/40-1,b=y/40-1,d=z/40-1,r2=a*a+b*b+d*d
 if(r2>=1)continue
 let u=seed+a*4+d*2.1,v=b*4-d*2.7,f=fbm(u,v,4),m=fbm(1.8*v+f*5,8*d-a*6+f*3,4)
 let fall=1-Math.sqrt(r2)
 if(id==='M57')fall=Math.exp(-((Math.hypot(a,b*1.22)-.5)**2*65+d*d*9))
 if(id==='M1')fall*=smooth((r2-.045)*8)
 field[k]=255*smooth((m+f*.4-.52)*3.25)*smooth(fall*2.1)
 }
 density18={id,field};return field
}
function volume18(c,X,Y,r,id){
 if(!quality18.volume)return
 let fast=moving||cruise||flying,n=fast?136:[200,300,380,448][tier23],key=[id,yaw,pitch,n].join()
 if(ray18?.key!==key){
 let vox=density18?.id===id?density18.field:field18(id),pic=sheet(n),cx=pic.getContext('2d'),im=cx.createImageData(n,n),out=im.data
 let ca=Math.cos(yaw),sa=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch)
 for(let j=0,k=0;j<n;j++)for(let i=0;i<n;i++,k+=4){
 let x=(i/n-.5)*80,y=(j/n-.5)*80,l=1600-x*x-y*y
 if(l<=0)continue
 let f=Math.sqrt(l),a=0,b=0,G=0,T=1,step=fast?2:1.25
 for(let d=-f;d<f&&T>.025;d+=step){
 let v=y*cp+d*sp,w=d*cp-y*sp,xx=40+x*ca+w*sa,zz=40+w*ca-x*sa,yy=40+v
 if(xx<0||xx>=79||yy<0||yy>=79||zz<0||zz>=79)continue
 let idx=(xx|0)+80*(yy|0)+6400*(zz|0),h=xx%1,m=yy%1
 let t=zz%1,lo=(vox[idx]*(1-h)+vox[idx+1]*h)*(1-m)+(vox[idx+80]*(1-h)+vox[idx+81]*h)*m
 idx+=6400
 let hi=(vox[idx]*(1-h)+vox[idx+1]*h)*(1-m)+(vox[idx+80]*(1-h)+vox[idx+81]*h)*m
 let s=(lo*(1-t)+hi*t)/255
 let weight=T*s*step*.055,hot=.5+.5*Math.sin(.087*xx+.07*yy+zz*.045)
 if(id==='M42'||id==='M57'){let warmth=(xx-40)**2+(yy-40)**2
  G+=weight*(id==='M42'?115:164)*smooth(1-warmth/950)
 }
 a+=weight*(80+173*hot);G+=weight*(57+68*(1-hot));b+=weight*(247-152*hot);T*=1-s*step*.063
 }
 out[k]=a;out[k+1]=G;out[k+2]=b;out[k+3]=255
 }
 cx.putImageData(im,0,0);ray18={key,pic}
 }
 c.save();c.globalCompositeOperation='screen';c.globalAlpha=.65;c.drawImage(ray18.pic,X-r,Y-r,r*2,r*2);c.restore()
}
