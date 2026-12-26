'use strict'
const atlas16={},stars16={},myths16=new Image(),flags16={lines:true,labels:true,art:false,sunpath:false,equator:false,band:true,hover:true}
let hints16=[],suggest16=[],skyTab16=0,gal16=[],tip16
function names16(){return {lines:L('星座連線','Star patterns'),labels:L('星座名稱','Constellation names'),art:L('神話藝術','Mythic art'),sunpath:L('黃道','Ecliptic'),equator:L('天球赤道','Celestial equator'),band:L('銀河帶','Milky Way band'),hover:L('恆星懸停資訊','Star tooltips')}}
function vec16(ra,dec){let b=dec*R,l=ra*R;return [Math.cos(b)*Math.cos(l),Math.cos(b)*Math.sin(l),Math.sin(b)]}
function mul16(m,[x,y,z]){return [0,1,2].map(k=>x*m[0][k]+y*m[1][k]+z*m[2][k])}
function angles16([x,y,z]){return [Math.atan2(y,x)/R,Math.atan2(z,Math.hypot(x,y))/R]}
function init16(){
 readFlags23(flags16,'atlas16')
 let [figs,points]=figures16
 for(let [id,[ra,dec,m]] of Object.entries(points))stars16[id]={ra,dec,m,v:vec16(ra,dec)}
 let alias={Ari:'白羊',Cap:'山羊 魔羯',Vir:'處女',Sco:'天蝎 Scorpio',Aqr:'水瓶',Sgr:'射手',Boo:'Bootes',Lac:'蠍虎',Ori:'獵人',UMa:'北斗七星 Big Dipper',UMi:'北極星 Little Dipper',Mon:'獨角獸',Vul:'小狐',And:'仙女'}
 for(let [code,zh,en,altName,lines,art] of figs){
 let ids=[...new Set(lines.flat())],sum=[0,0,0]
 for(let i of ids)stars16[i].v.forEach((v,j)=>sum[j]+=v)
 let [ra,dec]=angles16(sum),v=vec16(ra,dec)
 let span=2*Math.max(...ids.map(i=>Math.acos(clamp(stars16[i].v.reduce((s,x,k)=>s+x*v[k],0),-1,1))/R))
 let p=add({id:'IAU '+code,s:1,zh,en,ra:wrap(ra),dec,v,code,lines,art,ids,span,k:'Constellation',alt:code+' '+altName+' '+(alias[code]||'')+' 星座 constellation'})
 atlas16[code]=p
 }
 let m=A.Rotation_GAL_EQJ().rot
 for(let i=0;i<1440;i++){let l=i*.25,b=4.6*(Math.sin(13*i)+Math.sin(17.19*i)+Math.sin(i*3.07));gal16.push([mul16(m,vec16(l,b)),l,b])}
 tip16=document.createElement('div');tip16.id='tip16';tip16.hidden=true;$('#app').append(tip16)
 if(flags16.art)art29()
}
function link16(){return flex(btn('atlas:2',L('台灣月份','Taiwan'),'clock'),btn('atlas:0',L('星座圖鑑','Atlas'),'star'),btn('atlas:1',L('今晚推薦','Tonight'),'telescope'))}
function layers16(){return '<h3>'+L('互動星圖','Interactive sky')+'</h3>'+link16()+'<div class="switch16">'+Object.entries(names16()).map(([k,s])=>B('toggle16:'+k,s,flags16[k]?'check':'minus',flags16[k]?'enabled16':'')).join('')+'</div><p>'+L('圖層顯示於地球星空和銀河系天球圖。金線為黃道，青線為天球赤道。','Shown in the ground sky and Milky Way chart. Gold marks the ecliptic, cyan the equator.')+'</p>'}
function atlasForm16(){
 let head=tabs('atlas',[L('88 星座','88 figures'),L('今晚推薦','Tonight'),L('台灣月份','Taiwan')],skyTab16)
 if(skyTab16===2)return head+taiwan19()
 if(skyTab16)return head+tonight16()
 return head+searchBox(L('星座名稱、縮寫，例如獵戶、Ori','Name or code, e.g. Orion, Ori'),'')+flex(btn('layers',L('星圖圖層','Layers'),'layers'),btn('toggle16:art',L('神話藝術','Artwork'),flags16.art?'check':'minus'))+'<p>'+L('選擇星座即可定位。地平線下的星座可切換至天球圖。','Choose a figure to locate it. Use the chart for objects below the horizon.')+'</p><div id="results"></div>'
}
function card16(p){let a=angle(p);return entry('locate16:'+p.code,'<span>'+esc(title(p))+'　'+sml(p.code)+'<br>'+sml(esc(en?p.zh:p.en)+' · '+(a.altitude<0?L('地平線下','Below horizon'):L('高度 ','Alt '))+a.altitude.toFixed(1)+'°')+'</span>','focus')}
function locate16(p,ms=t,flat=false){
 keep();reset();t=ms;active=null;playing=0;hiddenHint=true;target=p;focusMode=true;scale=p.s;aim15=true;sky=!flat;track=sky;chart=flat||!!scale&&!p.xyz
 if(p.code){
 let a=angle(p)
 fov=clamp(p.span*1.48,36,129);zoom=clamp(89/fov,.64,3.5)
 if(!flat&&a.altitude<0)toast(L('星座中心在地平線下，可切換天球圖','Center below horizon. Switch to the chart.'))
 }
 openPanel('')
}
function tonight16(){
 let zone=o[5],local=parts(t,zone),base=toMS([...local.slice(0,3),18,0,0])-(local[3]<6?D:0)
 let choices=['Venus','Mars','Saturn','Jupiter','Mercury','Moon','M31','M42','M45','M13','M44','M7','M8','M35','M22','M41','M47','M11'].map(id=>map[id]).filter(Boolean).concat(objects.slice(11,5081).filter(x=>x.m<1.15))
 let best=new Map()
 for(let j=0;j<24;j++){
 let civil=base+j*1800000,ms=civil
 for(let q=0;q<2;q++)ms+=civil-toMS(parts(ms,zone))
 if(ms<min||ms>max||angle(map.Sun,ms).altitude>-12)continue
 let moon=angle(map.Moon,ms),lit=moon.altitude>0?(1-Math.cos(A.MoonPhase(new Date(ms))*R))/2:0
 for(let p of choices){
 let a=angle(p,ms),h=a.altitude;if(h<20)continue
 let sep=relative14(moon,a).sep,deep=!!p.k,pen=deep?haze15*9+lit*(15+20*Math.max(0,1-sep/60)):0
 if(deep&&pen>28)continue
 let score=h*.56+(p.s===0?28:deep?21:11-4*p.m)-pen-(j>10?4:0)
 if(!best.has(p)||best.get(p).score<score)best.set(p,{p,ms,h,score,deep})
 }}
 let all=[...best.values()].sort((a,b)=>b.score-a.score)
 suggest16=[...all.filter(x=>!x.p.s).slice(0,3),...all.filter(x=>x.deep).slice(0,3),...all.filter(x=>x.p.s&&!x.deep).slice(0,3)].sort((a,b)=>b.score-a.score)
 return '<h3>'+esc(place(o))+' · '+stamp(parts(base,'UTC'))+'</h3><p>18:00 – 06:00 · '+esc(zone)+' · '+light15()[haze15]+'</p><p>'+L('每半小時評估一次，選取太陽低於 −12°、天體高於 20° 的時段。深空目標另考量月光及光害。點選可前往建議時刻，未計天氣。','Local half-hour samples with Sun below −12° and target above 20°. Deep sky scores include moonlight and skyglow. Select a time to observe. Weather excluded.')+'</p>'+(suggest16.map(({p,h,ms},i)=>entry('pick16:'+i,'<span>'+esc(title(p))+'<br>'+sml(dateStr(ms,zone).slice(7,-3)+' · '+L('高度 ','Alt ')+h.toFixed(1)+'°')+'</span>','telescope')).join('')||L('此夜沒有符合條件的目標。','No targets meet these conditions.'))
}
function hover16(e){
 if(!tip16)return
 if(!e||!flags16.hover||panel||$('#ui').hidden||e.pointerType==='touch'){tip16.hidden=true;return}
 let d=100,star
 for(let [x,y,p] of hints16){let dd=(e.clientX-x)**2+(e.clientY-y)**2;if(dd<d){star=p;d=dd}}
 if(!star){tip16.hidden=true;return}
 let fig=atlas16[A.Constellation(star.ra/15,star.dec).symbol],a=angle(star)
 tip16.innerHTML='<b>'+esc(title(star))+'</b>　'+esc(fig?title(fig):'')+'<br>'+L('視星等 ','Mag ')+star.m+'　'+(star.ly?Number(star.ly).toFixed(1)+L(' 光年',' ly'):'')+'<br>'+L('方位 ','Az ')+a.azimuth.toFixed(1)+'°　'+L('高度 ','Alt ')+a.altitude.toFixed(1)+'°'
 tip16.hidden=false;tip16.style.left=clamp(e.clientX+16,6,innerWidth-tip16.offsetWidth-8)+'px';tip16.style.top=Math.max(8,e.clientY-tip16.offsetHeight-14)+'px'
}
function paint16(c,w,h,unit,project,light=1,hy=h){
 const flags=flags16,points=new Map(),labels=[],sel=target.code&&focusMode?target:null
 function pt(id){if(!points.has(id))points.set(id,project(stars16[id].v));return points.get(id)}
 c.save();c.beginPath();c.rect(0,0,w,clamp(hy,0,h));c.clip()
 function stroke(arr,color,width,step){
 c.beginPath();let prev=null
 for(let [x,y] of arr){if(!prev||Math.abs(prev-x)>step*unit)c.moveTo(x,y);else c.lineTo(x,y);prev=x}
 c.lineWidth=width;c.strokeStyle=color;c.stroke()
 }
 if(flags.band&&light>.015){
 c.save();c.globalCompositeOperation='screen'
 let m=A.Rotation_GAL_EQJ().rot
 for(let i=0;i<360;i+=3){
 let [x,y]=project(mul16(m,vec16(i,Math.sin(i*.31)*.9))),r=unit*(10+2*Math.cos(i*.39))
 if(x<-r||x>w+r||y<-r||y>h+r)continue
 let g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,'#b0c6ee');g.addColorStop(.44,'#65769c');g.addColorStop(1,'#43548900')
 c.globalAlpha=light*(.042+.027*Math.cos(i*R)+.009*Math.sin(i*.77));c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 c.fillStyle='#bcd4fb'
 for(let [v,l,b] of gal16){let [x,y]=project(v);if(x<0||y<0||x>w||y>h)continue;c.globalAlpha=light*(.25+.12*Math.cos(l*R))*(Math.abs(b)<1?.32:1);c.fillRect(x,y,.95,.95)}
 c.restore()
 }
 for(let [k,rot,color] of [['sunpath',A.Rotation_ECT_EQJ,'#ffca74'],['equator',A.Rotation_EQD_EQJ,'#62dbc9']]){
 if(!flags[k])continue
 let m=rot(new Date(t)).rot,curve=[]
 for(let j=0;j<=360;j++)curve.push(project(mul16(m,vec16(j,0))))
 c.setLineDash(k=='sunpath'?[9,5]:[3,5]);stroke(curve,color+'be',1.5,40);c.setLineDash([])
 let p=curve.find(([x,y])=>x>w*.26&&x<w*.68&&y>155&&y<h-250)
 if(p){c.save();c.font='13px system-ui';c.fillStyle=color;c.shadowColor='#010615';c.shadowBlur=5;c.fillText(names16()[k],p[0],p[1]-6);c.restore()}
 }
 let figs=Object.values(atlas16).sort((a,b)=>+(a===sel)-+(b===sel))
 if(flags.art&&!myths16.naturalWidth)art29()
 if(flags.art&&myths16.naturalWidth){
 c.save();c.globalCompositeOperation='screen'
 for(let p of figs){
 if(!p.art)continue
 let [j,anchors]=p.art,[[x,y,u,v],[a,b,r,s],[d,e,f,g]]=anchors.map(([id,u,v])=>[...pt(id),u,v])
 if(Math.max(x,a,d)-Math.min(x,a,d)>unit*150)continue
 r-=u;s-=v;f-=u;g-=v;a-=x;b-=y;d-=x;e-=y
 let det=r*g-s*f,A1=(a*g-d*s)/det,B1=(b*g-e*s)/det,C1=(d*r-a*f)/det,D1=(e*r-b*f)/det
 let width=Math.hypot(A1,B1),height=Math.hypot(C1,D1)
 if(!Number.isFinite(width+height)||Math.max(width,height)>unit*155||width<9)continue
 let X=x-u*A1-v*C1,Y=y-u*B1-v*D1
 if(X+Math.max(0,A1)+Math.max(0,C1)<0||X+Math.min(0,A1)+Math.min(0,C1)>w||Y+Math.max(0,B1)+Math.max(0,D1)<0||Y+Math.min(0,B1)+Math.min(0,D1)>h)continue
 c.save();c.globalAlpha=(p===sel||sel&&({Vel:'Car',Pup:'Car',Ser:'Oph'})[sel.code]===p.code)?.75:sel?.24:.44
 c.transform(A1/320,B1/320,C1/320,D1/320,X,Y);c.drawImage(myths16,j%10*320,Math.floor(j/10)*320,320,320,0,0,320,320);c.restore()
 }
 c.restore()
 }
 for(let p of figs){
 let chosen=p===sel,[x,y]=project(p.v)
 if(flags.lines){
 for(let line of p.lines)stroke(line.map(pt),chosen?'#ffda90':sel?'#89bae458':'#8ec6f392',chosen?2:1,78)
 for(let id of p.ids){let [a,b]=pt(id);if(a<0||a>w||b<0||b>h)continue;c.fillStyle=chosen?'#fff0c7':'#b2d7fbb0';c.beginPath();c.arc(a,b,chosen?2.2:1.15,0,7);c.fill()}
 }
 if(flags.labels&&x>30&&x<w-30&&y>0&&y<h)labels.push({p,x,y,chosen})
 }
 let occupied=[];c.textAlign='center';c.shadowColor='#010515';c.shadowBlur=5
 for(let {x,y,p,chosen} of labels.reverse()){
 if(chosen&&sky&&aim15)continue
 y+=chosen?34:19
 let text=title(p);c.font=(chosen?'600 16':'500 14')+'px system-ui'
 let r=c.measureText(text).width/2+6
 let slot=slot27(x-r,y-17,r*2,23,18,43,Math.min(h,hy))
 if(!slot)continue
 x+=slot[0];y+=slot[1]
 c.fillStyle=chosen?'#ffdb94':'#a8dafe';c.fillText(text,x,y)
 hits.push({bounds:[x-r,y-15,r*2,20],p})
 }
 c.restore()
}
