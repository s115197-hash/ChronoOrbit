'use strict'
const hour14=3600000, day14=86400000, rad14=Math.PI/180
function extendEvents(){
 const showerNames=['雙子座','南寶瓶座 δ','四月天琴座','英仙座','獵戶座','象限儀座','獅子座','小熊座','寶瓶座 η']
 for(let [id,k,t,g,a,b] of cycles){
 let e={id,k,t,g}
 if(g===7){
 let j=+k.slice(2),row=DB.meteor[j];e.rad={s:1,ra:+row[4],dec:+row[5]};e.code=row[1]
 types[k]=[showerNames[j]+'流星雨',row[2]+' meteor shower']
 }else if(g===8){
 let j=+k.slice(3);e.orbit=passage28[j]||DB.comet[j];types[k]=[['哈雷','海爾波普','百武','新智'][j]+'彗星',e.orbit[0]+' comet']
 }else{e.pair=[a,b];types[k]=[DB.names[a]+'合'+DB.names[b],a+'–'+b+' conjunction']}
 events.push(e)
 }
 for(let e of events)if(e.k==='JS0'){e.pair=['Jupiter','Saturn'];types[e.k]=['木土合相','Jupiter–Saturn conjunction']}
}
const enhanced=e=>e&&(e.g===1||e.g===2||(e.g===6&&!(e.k==='Venus'&&new Date(e.t).getUTCFullYear()===2854))||e.g===7||e.g===8||e.pair)
function samples(){
 const a=[demo,events.find(e=>e.id==='LE09707'),events.find(e=>e.id==='m2024PER'),events.find(e=>e.k==='JS0'&&e.t>Date.UTC(2020,0)),events.find(e=>e.id==='com3'),events.find(e=>e.k==='Mercury'&&new Date(e.t).getUTCFullYear()===2019)]
 return '<div class="examples">'+a.map((e,i)=>B('sample:'+e.i,L(['日全食','月全食','流星雨','行星合相','彗星','凌日'][i],['Solar','Lunar','Meteors','Conjunction','Comet','Transit'][i])+'<small>'+new Date(e.t).getUTCFullYear()+'</small>')).join('')+'</div>'
}
function source14(e){
 if(e.g===6)return 'NASA / GSFC · UT · '+L('接觸時刻採觀測站視位置與圓盤近似，未計日面折射差。','Local contacts from apparent disc geometry without differential refraction.')+(e.k==='Venus'&&new Date(e.t).getUTCFullYear()===2854?L(' 此筆待複核，僅供目錄查詢。',' Pending review. Catalog only.'):'')
 if(e.g===7)return 'IAU MDC · '+e.code+' · '+L('太陽黃經參考時刻，非逐年極大預報。','Solar longitude reference, not a peak forecast.')
 if(e.g===8)return (passage28.includes(e.orbit)?e.orbit[8]:'JPL SSD')+' · '+e.orbit[0]+' · '+L('近日點前後 30 天採二體近似。600× 以下播放時，金色空心標記另以 12 秒預演前後各一小時的路徑，白色彗核維持所選時刻。','Two-body estimate ±30 days. At 600× or lower, a gold-ringed preview sweeps ±1 hour in 12 seconds. The white nucleus follows the clock.')
 if(e.pair)return 'Astronomy Engine · '+L('地心視黃經相等，與角距極小可能不同。','Equal apparent geocentric ecliptic longitude, not necessarily minimum separation.')
 return 'NASA / GSFC · '+e.id+' · '+e.date+' '+e.td+' TD'
}
function cometXYZ(e,ms){
 let [,epoch,Q,E,I,w,N]=e.orbit,q=+Q,ec=+E,i=I*rad14,n=N*rad14,a=q/(1-ec),M=.01720209895*(ms-e.t)/day14/a**1.5,u=Math.cbrt(6*M)
 for(let j=0;j<14;j++)u-=(u-ec*Math.sin(u)-M)/(1-ec*Math.cos(u))
 let x=a*(Math.cos(u)-ec),y=a*Math.sqrt(1-ec*ec)*Math.sin(u),r=Math.hypot(x,y),b=Math.atan2(y,x)+w*rad14
 return {x:r*(Math.cos(n)*Math.cos(b)-Math.sin(n)*Math.sin(b)*Math.cos(i)),y:r*(Math.sin(n)*Math.cos(b)+Math.cos(n)*Math.sin(b)*Math.cos(i)),z:r*Math.sin(b)*Math.sin(i),r}
}
function cometPoint(e,ms,tail=0){
 let q=cometXYZ(e,ms),dt=new Date(ms),earth=A.RotateVector(A.Rotation_EQJ_ECL(),A.HelioVector('Earth',dt)),k=1+tail/q.r
 let v=A.RotateVector(A.Rotation_ECL_EQJ(),new A.Vector(q.x*k-earth.x,q.y*k-earth.y,q.z*k-earth.z,new A.AstroTime(dt))),s=A.SphereFromVector(v)
 return {s:1,ra:s.lon,dec:s.lat}
}
function coordinates(e,ms,site){
 let solar=angle(map.Sun,ms,site),p=e.g==7?e.rad:e.g==8?cometPoint(e,ms):e.pair?map[e.pair[0]]:map[e.g==2?'Moon':'Sun'],a=angle(p,ms,site)
 let b=e.pair?angle(map[e.pair[1]],ms,site):a
 return {a,b,sun:solar,h:Math.min(a.altitude,b.altitude)}
}
function candidate(e,x,ms=e.t){
 let {h,sun}=coordinates(e,ms,x)
 if(h<0||sun.altitude>(e.g==7?-12:-6))return null
 return {o:x,t:ms,h}
}
function best14(e){
 if(e.g===2&&e.id==='LE09707')return atSite(e,earth)
 let best=null,score=-Infinity
 let times=e.g==8?[0,3,-3,7,-7,14,-14,21,-21,27,-27]:[0]
 for(let day of times)for(let j=0;j<cities.length;j+=e.g==8?459:179){
 let x=cities[j],r=candidate(e,x,e.t+day*day14)
 if(r&&r.h-Math.abs(day)*.18>score){best=r;score=r.h-Math.abs(day)*.18}
 }
 return best
}
const label14={in1:['外切入','Ingress I'],in2:['內切入','Ingress II'],out2:['內切出','Egress III'],out1:['外切出','Egress IV'],closest:['凌甚','Closest'],first:['初虧','First contact'],begin:['食既','Totality begins'],peak:['食甚','Maximum'],end:['生光','Totality ends'],last:['復圓','Last contact'],pen1:['半影食始','Penumbral start'],pen2:['半影食終','Penumbral end'],ring1:['環食始','Annularity begins'],ring2:['環食終','Annularity ends'],before:['接近','Approach'],after:['遠離','Departure'],same:['黃經相合','Conjunction'],stream:['參考時刻','Reference time'],peri:['近日點','Perihelion'],start:['開始','Start'],finish:['結束','End']}
const phaseLabel=k=>L(...label14[k])
function sequence14(e,r){
 if(!enhanced(e))return null
 if(e.g===6){let tr=transit25(e,r?.o||o);return tr?{...tr}:null}
 let marks=[],add=(k,ms)=>marks.push({k,ms}),anchor=e.t,rate=600,model=null
 if(e.g==1){
 let s=r?.sol;if(!s)return null
 anchor=+s.peak.time.date;let ring=s.kind=='annular'
 for(let [a,b] of [['first','partial_begin'],[ring?'ring1':'begin','total_begin'],['peak','peak'],[ring?'ring2':'end','total_end'],['last','partial_end']])if(s[b])add(a,+s[b].time.date)
 }else if(e.g==2){
 model=A.SearchLunarEclipse(new Date(e.t-day14))
 if(Math.abs(+model.peak.date-e.t)>hour14*8)return null
 anchor=+model.peak.date
 for(let [a,b,v] of [['pen1','pen2',model.sd_penum],['first','last',model.sd_partial],['begin','end',model.sd_total]])if(v>0){add(a,anchor-v*60000);add(b,anchor+v*60000)}
 add('peak',anchor)
 }else{
 let span=e.pair?3*day14:e.g==7?3*hour14:30*day14
 rate=e.pair?18000:e.g==7?600:172800
 add(e.g==7?'start':'before',anchor-span);add(e.pair?'same':e.g==7?'stream':'peri',anchor);add(e.g==7?'finish':'after',anchor+span)
 }
 marks.sort((a,b)=>a.ms-b.ms)
 return {marks,anchor,rate,model,start:marks[0].ms,end:marks.at(-1).ms}
}
function phaseNow(){
 let {seq,e}=active,a=seq.marks.filter(x=>x.ms<=t+.5).at(-1)||seq.marks[0]
 if(t<seq.start-.5||t>seq.end+.5)return L('時段外','Outside window')
 if(Math.abs(t-seq.end)<1)return phaseLabel(seq.marks.at(-1).k)
 if(Math.abs(t-seq.anchor)<1000)return phaseLabel(seq.marks.find(m=>m.ms==seq.anchor).k)
 if(e.g===6)return Math.abs(t-a.ms)<1000?phaseLabel(a.k):L('凌日中','In transit')
 if(e.g==7)return L('輻射點追蹤','Radiant tracking')
 if(e.pair||e.g==8)return phaseLabel(t<seq.anchor?'before':'after')
 return L(({pen1:'半影階段',first:'偏食',begin:'全食',ring1:'環食',end:'偏食',ring2:'偏食',last:'半影階段'})[a.k]||({total:'全食',partial:'偏食',annular:'環食',penumbral:'半影階段'})[active.sol?.kind||seq.model?.kind],({pen1:'Penumbral',first:'Partial',begin:'Total',ring1:'Annular',end:'Partial',ring2:'Partial',last:'Penumbral'})[a.k]||active.sol?.kind||seq.model?.kind)
}
function detail14(e,r,here){
 let seq=sequence14(e,r),when=e.g===6?L('目錄凌甚','Catalog mid-transit'):e.g===1||e.g===2?L('全球食甚','Global maximum'):phaseLabel(e.g===7?'stream':e.pair?'same':'peri')
 let text=row('<h2>'+eventName(e)+'</h2>',ic('fav','bookmark',L('收藏','Save'),marks.includes(e.id)?'starred':''))+item(when,dateStr(e.t,'UTC')+' UTC')+item(esc(place(o)),here?here.h.toFixed(1)+'°':L('此時刻不符觀測條件','Not suitable at this time'))
 if(r)text+='<h3>'+L('建議觀測點','Suggested site')+'</h3>'+item(esc(place(r.o)),(r.sol?L({total:'全食',partial:'偏食',annular:'環食'}[r.sol.kind],r.sol.kind)+' · ':'')+r.h.toFixed(1)+'°')+'<p>'+dateStr(r.t,r.o[5])+' · '+r.o[5]+'</p>'+btn('go',L('前往觀測','Observe'),'telescope','primary gold')
 else text+='<p>'+L('無合適推薦點。可用全球時刻檢視幾何關係。','No recommended site. Explore geometry at the global time.')+'</p>'
 if(seq)text+=btn('sequence',L('播放全程','Play sequence'),'play')
 if(here&&r?.o!==o)text+=btn('here',L('從本站觀測','Observe here'))
 text+=btn('global',L('前往全球時刻','Go to global time'))
 if(seq)text+='<h3>'+L('階段','Stages')+' · '+(r?.o||o)[5]+'</h3>'+seq.marks.map((a,j)=>entry('mark14:'+j,phaseLabel(a.k)+'　'+dateStr(a.ms,(r?.o||o)[5]).slice(7),'clock')).join('')
 if(e.g===1&&r?.sol?.kind==='total')text+='<p>'+L('回放時點「接觸慢放」，可交替觀看食既與生光。貝利珠是月緣地形造成的光點，位置與亮度為示意。','Slow contact alternates between the start and end of totality. The beads illustrate light passing through lunar valleys.')+'</p>'
 if(e.g===2)text+='<p>'+L('地影輪廓以藍色虛線標示半影外緣，橘色標示本影邊界。','Blue dashes mark the penumbra. Orange dashes mark the umbra.')+'</p>'
 if(e.pair)text+='<p>'+L('望遠鏡模式依觀測站角距調整視野，天體旁顯示視直徑，最小半徑為 1 像素。','Telescope framing follows local separation. Labels show angular diameters. Minimum radius is 1 pixel.')+'</p>'
 if(seq)text+='<p>'+L('「觀測時刻」在回放區間取樣，依地平線、日照及事件階段選擇。合相優先取暗空中角距較小的時刻。','Best view samples this replay for altitude, daylight and timing. Conjunctions favor close pairs in dark skies.')+'</p>'
 if(e.g===1||e.g===6)text+='<p class="caution20">'+L('實地觀日請使用合格日食眼鏡。一般太陽眼鏡無法保護眼睛。','Use proper solar viewers for observing the Sun. Ordinary sunglasses are unsafe.')+'</p>'
 return text+diff28(e)+'<p>'+source14(e)+'</p><p>'+L('示意播放。亮度、軌跡與大小經調整，幾何可見性未計天氣及遮擋。','Illustration. Sizes, tracks and brightness enhanced. Weather and terrain excluded.')+'</p>'+btn('events',L('事件清單','Events'))
}
function panel14(){
 let seq=active?.seq,el=$('#deck');el.hidden=!seq||!!panel
 if(!seq)return
 $('#hint').innerHTML=''
 $('#journey').hidden=true;$('#hero').hidden=true;$('#tools').hidden=true
 $('#crumb').innerHTML=(!pip?ic('pip','picture-in-picture-2',L('雙視角','Dual view')):'')+B('return',back?L('返回原站','Return'):L('離開回放','Exit replay'),'undo-2')+'<span class="where21">'+esc(eventName(active.e))+'</span>'
 $('#pc').innerHTML=L(sky?'宇宙 · 示意':'地面 · 示意',sky?'Orbit · Model':'Sky · Model')
 el.innerHTML=row(flex(B('replay',L('重播','Replay'),'rotate-ccw'),'<strong id="phase14"></strong>'),flex(B('swap',L('交換視角','Swap'),'arrow-right-left'),B('event:'+active.e.i,L('詳情','Details'),'info')))+'<input type="range" aria-label="Event timeline" id="progress14" min="0" max="10000" step="1">'+ '<div class="stageRow">'+seq.marks.map((a,j)=>B('seek:'+j,phaseLabel(a.k),'','stage14')).join('')+'</div>'
 if(sky){
 let label=seq.land20?L('特寫','Close-up'):L('地景','Wide')
 el.querySelector('.row .flex:last-child').insertAdjacentHTML('afterbegin',B('lens20',label,'',seq.land20?'on':''));el.insertAdjacentHTML('beforeend','<div id="read20"><span></span>'+(active.e.g===8?B('window21',L('尋找暗空時段','Find dark sky')):'')+'</div>')
 }
 el.querySelector('.stageRow').insertAdjacentHTML('beforeend',guides25(active.e,seq))
 if(active.e.g===8)el.querySelector('.stageRow').insertAdjacentHTML('beforeend',B('guide17',L('縮時軌跡','Time-lapse'),'','stageToggle '+(seq.preview===false?'':'on')))
 document.body.classList.toggle('event14',true)
 $('footer .track').hidden=true
 $('#rate').innerHTML=[1,10,60,600,3600,18000,86400,172800,604800].map(v=>'<option '+(v==rate?'selected':'')+' value="'+v+'">'+v+'×</option>').join('')
 update14()
}
function update14(){
 if(!active?.seq||!$('#phase14'))return
 const seq=active.seq
 $('#phase14').textContent=phaseNow()
 $('#progress14').value=10000*(t-seq.start)/(seq.end-seq.start)
 let j=seq.marks.findLastIndex(a=>t>=a.ms)
 if(active.e.pair||active.e.g===8)j=seq.marks.findIndex(a=>a.k===(Math.abs(t-seq.anchor)<1000?(active.e.pair?'same':'peri'):t<seq.anchor?'before':'after'))
 document.querySelectorAll('.stage14').forEach((x,i)=>x.classList.toggle('on',i==j))
}
function stage14(ms){playing=0;t=ms;openPanel('')}
function relative14(a,b){
 let x=(b.azimuth-a.azimuth)*rad14,u=a.altitude*rad14,v=b.altitude*rad14
 let east=Math.sin(x)*Math.cos(v),up=Math.cos(u)*Math.sin(v)-Math.sin(u)*Math.cos(v)*Math.cos(x)
 return {x:east/rad14,y:-up/rad14,sep:Math.acos(clamp(Math.sin(u)*Math.sin(v)+Math.cos(u)*Math.cos(v)*Math.cos(x),-1,1))/rad14}
}
function limb14(e){
 let {seq,sol}=active
 if(e.g===1){
 let sun=A.Equator('Sun',new Date(t),observer(o),true,true),moon=A.Equator('Moon',new Date(t),observer(o),true,true)
 let p=[sun,moon].map(z=>A.Horizon(new Date(t),observer(o),z.ra,z.dec,'normal')),d=relative14(...p),r=695700/(sun.dist*A.KM_PER_AU)/rad14
 return {x:d.x/r,y:d.y/r,m:1737.4/(moon.dist*A.KM_PER_AU)/rad14/r}
 }
 let v=A.GeoMoon(new Date(t)),dist=v.Length()*A.KM_PER_AU,rs=A.GeoVector('Sun',new Date(t),true).Length()*A.KM_PER_AU
 let um=(6378*1.01-dist*689322/rs)/1737.4,pen=(6378*1.01+dist*702078/rs)/1737.4
 let {sd_total:a,sd_partial:b,sd_penum:p}=seq.model
 let speed=Math.sqrt(((pen+1)**2-(um+1)**2)/(p*p-b*b)),offset=Math.sqrt(Math.max(0,(pen+1)**2-(p*speed)**2))
 if(a){speed=Math.sqrt(4*um/(b*b-a*a));offset=Math.sqrt(Math.max(0,(um-1)**2-a*a*speed*speed))}
 if(!b){offset=(um+pen)/2+1;speed=Math.sqrt((pen+1)**2-offset**2)/p}
 return {x:speed*(t-seq.anchor)/60000,y:offset,um,pen}
}
function paint14(opt){
 if(opt.isSky)return eventSky20(opt)
 let {c,w,h,X,Y,W,H,tiny,isSky,txt,dot,ring,ball,backdrop}=opt
 let {e,seq}=active,ms=new Date(t),p=(t-seq.start)/(seq.end-seq.start),A14=coordinates(e,t,o)
 let {a,b,h:height,sun}=A14,lit=sun.altitude>-6,day=e.g>2&&lit,below=height<0
 let sz=tiny?10:mobile()?12:14
 if(!tiny&&!ui27.mode){H=Math.max(95,H-(mobile()?104:138));Y-=mobile()?46:59;if(mobile()){Y+=53;H=Math.max(84,H-105)}}
 let size=Math.min(W*.95,H*1.25),K=tiny?1:clamp(isSky?104/fov:zoom,.45,2.3),S=size*K
 if(!tiny&&!isSky){X+=pan[0];Y+=pan[1]}
 const line=(x,y,u,v,color,width=1)=>{c.beginPath();c.strokeStyle=color;c.lineWidth=width;c.moveTo(x,y);c.lineTo(u,v);c.stroke();c.lineWidth=1},tag=(x,y,n,color='#d2e8ff')=>{if(names)txt(x,y,n,color,sz)},light=(x,y,r,k,alpha)=>{c.save();c.globalCompositeOperation='lighter';shine(c,x,y,r,k,alpha);c.restore()}
 let caption='',body=e.g===1||e.g===2,starSky=isSky&&!body
 backdrop()
 if(body){
 let solar=e.g===1,{x,y,m,um,pen}=limb14(e),r=S*.078,xx=X-4.45*r,ex=X+2*r
 let dx=solar?x*.26:x*.14,dy=solar?y*.3:y*.14,mx=solar?X-.6*r+dx*r:ex+2.82*r+dx*r,my=Y+dx*r+dy*r
 ball(xx,Y,r,0);light(xx,Y,r*2.45,1,.55)
 function cone(x1,y1,r1,x2,y2,r2,col){c.fillStyle=col;c.beginPath();c.moveTo(x1,y1-r1);c.lineTo(x2,y2-r2);c.lineTo(x2,y2+r2);c.lineTo(x1,y1+r1);c.fill()}
 if(!solar){ex=X-.15*r;mx=ex+2.9*r+dx*r;my=Y+dx*r+dy*r
 cone(ex,Y,.66*r,ex+5.1*r,Y,r*1.18,'#7fa0dc4c');cone(ex,Y,.66*r,ex+5.1*r,Y,.37*r,'#040815f7')}
 else{let endY=my+(my-Y)*(ex-mx)/(mx-xx)
 cone(mx,my,.21*r,ex,endY,.79*r,'#899ac16e');cone(mx,my,.21*r,ex,endY,.068*r,'#010412e0')}
 globe(c,ex,Y,r*.67,3,tiny,ms);globe(c,mx,my,r*.21,10,tiny,ms)
 if(solar){dot(ex-r*.47,Y+dy*r+dx*r,.11*r,'#141324aa');ring(ex-r*.47,Y+dy*r+dx*r,.135*r,'#efd29b')}
 else dot(mx,my,r*.21,'rgba(127,39,9,'+(.8*smooth(1-(Math.hypot(x,y)-um+1)/2))+')')
 tag(xx,Y-1.27*r,title(map.Sun));tag(ex,Y-r,title(map.Earth));tag(mx,my+.6*r,title(map.Moon))
 caption=solar?L('月影掃過地球','Lunar shadow on Earth'):L('地影掃過月球','Earth’s shadow on the Moon')
 }else if(e.g==7){
 let r=S*.17
 c.save();c.translate(X,Y);c.rotate(-.32)
 let band=c.createLinearGradient(0,-r,0,r);band.addColorStop(0,'#21488100');band.addColorStop(.5,'#689aff42');band.addColorStop(1,'#21488100');c.fillStyle=band;c.fillRect(-S*.54,-r,S*1.08,2*r)
 for(let j=0;j<130;j++){
 let x=((hazeTable[j]+(seq.visual||0)*.24)%1-.5)*S,y=(hazeTable[j+132]-.5)*r*1.8
 line(x,y,x+.032*S,y,'#b9dcff91',tiny?.6:1.3)}
 c.restore()
 let l=Y+(p-.5)*S*.34
 globe(c,X,l,r,3,tiny,ms);ring(X,l,r*1.028,'#80d9ff8c')
 for(let j=0;j<24;j++){let v=(hazeTable[j+17]+(seq.visual||0)*.82)%1,u=Math.PI+.95*(hazeTable[j+299]-.5);if(v<.25)light(X+Math.cos(u)*r,l+Math.sin(u)*r,7,1,1-v*4)}
 caption=L('地球穿越流星體流','Earth crosses a meteoroid stream')
 }else{
 const comet=e.g===8,ids=comet?['Earth']:e.g===6?['Earth',e.k]:['Earth',...e.pair],r=S*.405
 let origin=globePosition('Earth',t),a0=Math.atan2(origin.y,origin.x),extent=comet?1.55:Math.max(...ids.map(id=>globePosition(id,t).r))*1.14
 let project=v=>[X+r*(v.x*Math.cos(a0)+v.y*Math.sin(a0))/extent,Y-r*((v.y*Math.cos(a0)-v.x*Math.sin(a0))*.78+v.z*.52)/extent]
 let E=project(origin),period={Earth:365.256,Mercury:88,Venus:224.7,Mars:687,Jupiter:4333,Saturn:10759}
 if(orbits)for(let id of ids){
 let key=id+new Date(e.t).getUTCFullYear()
 if(!tracks14.has(key))tracks14.set(key,Array.from({length:145},(_,j)=>globePosition(id,e.t+(j/144-.5)*period[id]*day14)))
 c.beginPath();for(let v of tracks14.get(key))c.lineTo(...project(v));c.strokeStyle='#9fcbef66';c.stroke()
 }
 ball(X,Y,S*.021,0);light(X,Y,S*.067,1,.61);tag(X,Y-18,title(map.Sun))
 if(comet){
 c.beginPath();for(let j=0;j<=120;j++)c.lineTo(...project(cometXYZ(e,seq.start+j/120*(seq.end-seq.start))));c.strokeStyle='#e9cd9277';c.stroke()
 let v=cometXYZ(e,t),[x,y]=project(v);line(...E,x,y,'#b3eeff45');tail14(c,x,y,Math.atan2(y-Y,x-X),S*.185/Math.max(v.r,.7),tiny);tag(x,y-17,eventName(e));caption=L('日心距離 ','Heliocentric ')+v.r.toFixed(3)+' AU'
 }else{
 if(e.g===6){
 let v=project(globePosition(e.k,t));line(...E,X,Y,'#ffdb9190',1.4);line(...E,...v,'#97daff',1.5)
 caption=L('從地球看，行星穿越日面','Planet crosses the Sun as seen from Earth')
 }else{
 for(let id of e.pair){let [x,y]=project(globePosition(id,t));line(...E,x,y,id===e.pair[0]?'#87dcff':'#ffd085',1.5)}
 caption=L('地心角距 ','Geocentric ')+A.AngleBetween(A.GeoVector(e.pair[0],ms,true),A.GeoVector(e.pair[1],ms,true)).toFixed(3)+'°'
 }
 }
 for(let id of ids){let p=map[id],[x,y]=project(globePosition(id,t));ball(x,y,Math.max(3,S*.014),p.i);tag(x,y+(id==='Earth'?22:-18),title(p))}
 }
 if(!tiny){
 if(isSky&&aim15){
 let loc=v=>v.azimuth.toFixed(1)+'° / '+v.altitude.toFixed(1)+'°'
 let detail=e.pair?title(map[e.pair[0]])+' '+loc(a)+'   '+title(map[e.pair[1]])+' '+loc(b):(e.g==1?title(map.Sun):e.g==2?title(map.Moon):e.g==7?L('輻射點','Radiant'):eventName(e))+'   '+loc(a)
 txt(X,Y-H*.39,(mobile()?'':L('方位 / 高度　','Az / Alt   '))+detail,'#aff0ff',mobile()?11:14)
 }
 let warn=isSky&&(below||day),msg=below?L('地平線下','Below horizon'):L('暮光或白晝','Bright sky')
 txt(X,Y+Math.min(H*.42,size*.355),caption+(warn?' · '+msg:''),warn?'#ffcb8b':'#c8e6fa',sz)
 }
}
const tracks14=new Map()
function globePosition(id,ms){let v=A.RotateVector(A.Rotation_EQJ_ECL(),A.HelioVector(id,new Date(ms)));return {x:v.x,y:v.y,z:v.z,r:v.Length()}}
let moon14
function textures14(){
 if(moon14)return moon14
 let im=surface(10),src=document.createElement('canvas');src.width=im.w;src.height=im.h;src.getContext('2d').putImageData(new ImageData(im.data,im.w,im.h),0,0)
 moon14=sheet(512);moon14.getContext('2d').drawImage(src,im.w*.27,im.h*.08,im.w*.46,im.h*.84,0,0,512,512);return moon14
}
const tails17=new Map()
function tail14(c,x,y,d,len,tiny,alpha=1,side=1){
 let n=tiny?112:448
 if(!tails17.has(n)){
 let pic=document.createElement('canvas');pic.width=1.5*n;pic.height=n
 buildTail17(pic.getContext('2d'),n*.24,n*.5,0,n,tiny)
 tails17.set(n,pic)
 }
 c.save();c.translate(x,y);c.rotate(d);c.scale(1,side);c.globalAlpha=alpha;c.globalCompositeOperation='lighter'
 c.drawImage(tails17.get(n),-.24*len,-.5*len,1.5*len,len);c.restore()
}
function buildTail17(c,x,y,d,len,tiny,alpha=1){
 c.save();c.translate(x,y);c.rotate(d);c.globalCompositeOperation='lighter'
 for(let j=0;j<2;j++){
 let l=len*(j?.78:1),g=c.createLinearGradient(0,0,l,0)
 g.addColorStop(0,j?'#ffe7afc4':'#9cddffdf');g.addColorStop(.6,j?'#ffe0ae47':'#65abff6a');g.addColorStop(1,'#87aeee00')
 c.strokeStyle=g;c.lineCap='round'
 for(let n=-26;n<=26;n++){
 let a=n/26,k=Math.exp(-a*a*4),offset=(j?.21+.19*a:a*.067)*l
 c.globalAlpha=k*.19*alpha;c.lineWidth=Math.max(.8,l*(j?.024:.009))
 c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(.52*l,j?offset*.08:offset*.5,l,offset);c.stroke()
 }
 }
 c.globalAlpha=1
 shine(c,0,0,len*.19,5,.78*alpha);shine(c,0,0,len*.095,4,.86*alpha);c.globalAlpha=alpha;c.fillStyle='#e9ffff';c.beginPath();c.arc(0,0,tiny?1.7:3.5,0,7);c.fill();c.restore()
}
