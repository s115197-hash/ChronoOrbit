'use strict';
const A=Astronomy,$=s=>document.querySelector(s),D=86400000,R=Math.PI/180,clamp=(x,l,h)=>Math.max(l,Math.min(x,h)),wrap=x=>(x%360+360)%360,pad=x=>String(x).padStart(2,'0'),esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),norm=x=>String(x).toLowerCase().replaceAll('臺','台').replace(/[\s-]/g,'').replace(/(ngc|ic|m)0+/g,'$1')
const load=(k,f)=>{try{let x=JSON.parse(localStorage.getItem('co1'+k))??f;return typeof f==='number'&&!Number.isFinite(x)||typeof f==='boolean'&&typeof x!=='boolean'?f:x}catch{return f}},save=(k,v)=>{try{localStorage.setItem('co1'+k,JSON.stringify(v));return true}catch{if(!save.warned){save.warned=true;setTimeout(()=>toast(L('瀏覽器無法儲存，本次變更只保留在此頁。','Storage unavailable. Changes are temporary.')),80)}return false}}
initAir15()
let en=load('en',false)===true,L=(z,e)=>en?e:z,cn=x=>x.toLocaleString('en-US'),icons=n=>IC[n]?'<svg aria-hidden="true"'+IC[n]:'',B=(act,t='',icon='',cls='',title='')=>'<button data-a="'+act+'" class="'+cls+'" title="'+esc(title||t.replace(/<[^>]+>/g," ") .trim()||L("設定時間","Date and time"))+'" aria-label="'+esc(title||t.replace(/<[^>]+>/g," ") .trim()||L("設定時間","Date and time"))+'">'+icons(icon)+t+'</button>',sml=x=>'<small>'+x+'</small>',row=(a,b)=>'<div class="row">'+a+b+'</div>',flex=(...x)=>'<div class="flex">'+x.join('')+'</div>',item=(a,b)=>'<div class="item">'+a+sml(b)+'</div>',entry=(a,b,c='chevron-right')=>B(a,b,c,'entry'),btn=(a,b,c='',d='')=>B(a,b,c,'btn '+d),prim=(a,b,c='')=>btn(a,b,c,'primary'),ic=(a,b,c,d='')=>B(a,'',b,d,c),sel=(id,v,list)=>'<select aria-label="'+id+'" id="'+id+'">'+list.map(x=>{let [a,b]=Array.isArray(x)?x:[x,x];return '<option value="'+a+'" '+(v==a?'selected':'')+'>'+b+'</option>'}).join('')+'</select>',nums=(n,a=0)=>Array.from({length:n},(_,i)=>[i+a,pad(i+a)]),tabs=(k,l,v)=>'<div class="tabs">'+l.map((t,i)=>B(k+':'+i,t,'',i==v?'on':'')).join('')+'</div>'
const earth=['Hehuanshan','Hehuanshan',24.14,121.27,'TW','Asia/Taipei','合歡山'],d=DB.sites.find(x=>x[0]=='Dallas'),dal=['Dallas','Dallas',+d[2],+d[3],'US',d[7],'達拉斯'],cities=[earth,dal,...DB.cities],place=o=>en?o[0]:o[6].split(' ')[0]||o[0],observer=o=>new A.Observer(o[2],o[3],0)
const planets='Sun Mercury Venus Earth Mars Jupiter Saturn Uranus Neptune Pluto Moon'.split(' '),colors='#ffbc54 #aba59c #f0b972 #5fa7e3 #d27a53 #dfae85 #eed2a0 #98e0e4 #548bef #c5afa4 #dddeda'.split(' '),extras={M31:['仙女座星系','Andromeda Galaxy'],M33:['三角座星系','Triangulum Galaxy'],M42:['獵戶座星雲','Orion Nebula'],M1:['蟹狀星雲','Crab Nebula'],M51:['渦狀星系','Whirlpool Galaxy'],M87:['室女座 A','Virgo A'],M104:['草帽星系','Sombrero Galaxy'],M13:['武仙座球狀星團','Hercules Cluster'],M57:['環狀星雲','Ring Nebula'],M8:['礁湖星雲','Lagoon Nebula'],M101:['風車星系','Pinwheel Galaxy']}
const objects=[],map={},add=o=>{o.idx=objects.length;o.key=norm([o.id,o.zh,o.en,o.alt||''].join(' '));objects.push(o);map[o.id]=o;return o}
planets.forEach((id,i)=>add({id,zh:DB.names[id]||'地球',en:id,s:0,i}))
for(let [h,n,ra,dec,m,z,ly] of DB.stars){let id='HIP '+h;if(!h)id='HYG '+objects.length;add({id,zh:DB.names[n]||z.split(' ')[0]||n||id,en:n||id,alt:z,ra,dec,m,ly,s:1})}
for(let [n,k,ra,dec,c,m] of DB.deep){let id=m?'M'+m:n,[zh,e]=extras[id]||[id,id];add({id,zh,en:e,alt:n,ra,dec,k,ly:+(DB.dist[id]??distances24[id]),s:k.startsWith('G')&&!['GCl'].includes(k)?2:1})}
const title=o=>en?o.en:o.zh,scales=()=>L(['太陽系','銀河系','銀河系外'],['Solar system','Milky Way','Beyond']),types={SET:['日全食','Total solar eclipse'],SEA:['日環食','Annular solar eclipse'],SEH:['全環食','Hybrid solar eclipse'],SEP:['日偏食','Partial solar eclipse'],LET:['月全食','Total lunar eclipse'],LEP:['月偏食','Partial lunar eclipse'],LEN:['半影月食','Penumbral lunar eclipse'],Moon0:['新月','New moon'],Moon90:['上弦月','First quarter'],Moon180:['滿月','Full moon'],Moon270:['下弦月','Last quarter'],Mars180:['火星衝日','Mars opposition'],JS0:['木土合相','Jupiter–Saturn conjunction'],Retro0:['火星留','Mars station'],Mercury:['水星凌日','Mercury transit'],Venus:['金星凌日','Venus transit'],Season0:['春分','March equinox'],Season90:['夏至','June solstice'],Season180:['秋分','September equinox'],Season270:['冬至','December solstice']}
const events=DB.times.map(([id,k,t,date,td])=>({id,k,t,date,td,g:k[0]=='S'?1:2}))
DB.phases.forEach(([k,j],i)=>events.push({id:'p'+i,k,t:+A.AstroTime.FromTerrestrialTime(j).date,g:k.startsWith('Moon')?3:k.startsWith('Season')?4:5}))
DB.transits.forEach(([k,t],i)=>events.push({id:'t'+i,k,t,g:6}));extendEvents();events.sort((a,b)=>a.t-b.t);events.forEach((x,i)=>x.i=i)
const eventName=e=>L(...types[e.k]),demo=events.find(e=>e.id=='SE09561'),min=Date.parse('0001-01-01T00:00Z'),max=Date.parse('3001-01-01T00:00Z')-1000
let t=Date.parse('2024-04-07T13:00Z'),o=earth,utc=false,target=map.Earth,scale=0,sky=false,playing=0,rate=60,panel='',zoom=1,pan=[0,0],az=180,alt=32,fov=104,cat=0,filter=0,year=2024,ev=null,active=null,back=null,hiddenHint=false,pip=true,marks=load('marks',[]),hist=load('hist',[]),names=true,grid=false,ground=true,orbits=true,notify=true,track=false,trail=[],offset=0,query='',eventQ='',focusMode=true
const fmt=new Map(),parts=(ms,zone=utc?'UTC':o[5])=>{if(!fmt.has(zone)&&fmt.size>=32)fmt.delete(fmt.keys().next().value);if(!fmt.has(zone))fmt.set(zone,new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23',era:'short'}));let a={};for(let v of fmt.get(zone).formatToParts(ms))a[v.type]=v.value;return [a.era=='BC'?1-a.year:+a.year,+a.month,+a.day,+a.hour,+a.minute,+a.second]},stamp=a=>String(a[0]).padStart(4,'0')+' / '+a.slice(1,3).map(pad).join(' / '),clock=a=>a.slice(3).map(pad).join(':'),dateStr=(ms,z)=>{let a=parts(ms,z);return stamp(a)+'　'+clock(a)},toMS=a=>{let q=new Date(0);q.setUTCFullYear(a[0],a[1]-1,a[2]);q.setUTCHours(...a.slice(3),0);return +q},zoneText=()=>{let m=Math.round((toMS(parts(t))-t)/60000);return m?'UTC'+(m>0?'+':'−')+Math.floor(Math.abs(m)/60)+(m%60?':'+pad(Math.abs(m%60)):''):'UTC'}
function angle(p,ms=t,site=o){
 if(p.id=='Earth'||p.belt)return null;if(p.extra)return angle18(p,ms,site)
 let time=new Date(ms),obs=observer(site)
 if(p.s===0){let r=A.Equator(p.id,time,obs,true,true);return A.Horizon(time,obs,r.ra,r.dec,'normal')}
 let l=A.HorizonFromVector(A.RotateVector(A.Rotation_EQJ_HOR(time,obs),A.VectorFromSphere(new A.Spherical(p.dec,p.ra,1),time)),'normal');return {azimuth:l.lon,altitude:l.lat}
}
function toast(m){let e=$('#toast');e.hidden=false;e.textContent=m;clearTimeout(toast.timer);toast.timer=setTimeout(()=>e.hidden=true,3000)}
function state(){return {mode19,selected19,compact19,rate,pip,chart,homeBody,yaw,pitch,t,o,utc,id:target.id,scale,sky,focusMode,zoom,pan:[...pan],az,alt,fov}}
function restore(a){if(!a||!Object.hasOwn(map,a.id)||!Number.isFinite(a.t))return; cancelFlight();mode19=a.mode19||"surface";selected19=a.selected19||"Moon";compact19=a.compact19??true;rate=a.rate??60;pip=a.pip??pip;chart=!!a.chart;homeBody=a.homeBody||'Earth';yaw=a.yaw??0;pitch=a.pitch??.26;t=a.t;o=a.o;utc=a.utc;target=map[a.id];scale=a.scale;sky=a.sky;focusMode=a.focusMode;zoom=a.zoom;pan=[...a.pan];az=a.az;alt=a.alt;fov=a.fov;playing=0;active=null;track=false;hiddenHint=false}
function keep(){trail.push(state());if(trail.length>40)trail.shift();hist=[state(),...hist].slice(0,40);save('hist',hist)}
function reset(){cancelFlight();mode19="surface";chart=false;yaw=0;pitch=.26;cruise=false;pan=[0,0];zoom=1;fov=104;az=180;alt=32;track=false}
function focus(p){keep();reset();target=p;if(!sky&&families19[p.id])setView19(p,'system');else if(!sky)aim24(p);scale=p.s;if(!scale)homeBody=p.id;chart=!!scale&&!p.xyz;focusMode=true;active=null;if(sky&&p.id!='Earth'&&!p.belt){let v=angle(p);az=v.azimuth;alt=v.altitude;track=true}else sky=false;openPanel('')}
let mobile=()=>matchMedia('(max-width:930px),(max-height:605px)').matches
const panels=()=>({search:L('搜尋','Search'),catalog:L('天體','Objects'),events:L('事件','Events'),land:L('景觀','Terrain'),layers:L('圖層','Layers'),marks:L('收藏','Saved'),history:L('歷史','History'),time:L('設定時間','Date & time'),city:L('觀測地點','Location'),info:L('天體資訊','Object data'),detail:L('事件詳情','Event details'),setup:L('設定與資料','Settings & data'),share:L('分享觀測','Share view'),atlas:L('星座與觀測','Sky atlas'),solar18:L('太陽系探索','Solar explorer')})
function headerTime(){update14();
 let node=$('#time'),p=parts(t),key=stamp(p)+'　'+clock(p)+'　<b>'+zoneText()+'</b>'
 if(node.dataset.time!==key){node.innerHTML=key;node.dataset.time=key}
 let ticks=$('#ticks')
 if(ticks){
  let value=[-2,0,2].map(h=>sml(clock(parts(t+h*3600000)).slice(0,5))).join('')
  if(ticks.dataset.time!==value){ticks.innerHTML=value;ticks.dataset.time=value}
 }
}
function nearby(){
 let a=Math.abs(new Date(t).getUTCFullYear()-new Date().getFullYear()),r=[1,7,30,92,183,365,1096,1826,3653][[1,5,10,50,100,300,500,1000,Infinity].findIndex(n=>n>=a)]
 return range23(t-r*D,t+r*D+1).filter(e=>Math.abs(t-e.t)<=r*D).sort((a,b)=>(a.g>2)-(b.g>2)||Math.abs(t-a.t)-Math.abs(t-b.t))[0]
}
function hint(){if(active?.seq){$('#hint').innerHTML='';return}
 let e=active?.e||(!hiddenHint&&notify&&nearby())
 $('#hint').innerHTML=!e||panel||(!active&&!pip)?'':row('<em>'+icons('eclipse')+'　'+L(active?'觀測中':'附近事件　／　全球',active?'Observing':'Nearby · Global')+'</em>',active?'':ic('dismiss','x',L('關閉','Close')))+B('event:'+e.i,eventName(e),'','eventName')+'<div class="desktop">'+sml(dateStr(e.t,'UTC').slice(0,14)+' · UTC')+'</div>'+row(active?B('return',L('返回原站','Return'),'undo-2'):sml(e===demo&&o===earth?L('本站不可見','Not visible here'):e.g>=7?'ChronoOrbit':e.id[0]=='p'?'AE · DE421':'NASA / GSFC'),B('event:'+e.i,L('詳情','Details'),'','starred'))
}
function render(){hideTip27();if(!active&&focusMode&&target?.s!=null&&target.s!==scale){scale=target.s;chart=!!scale&&!target.xyz}document.body.classList.toggle('sky19',sky&&!active);if(sky||chart||panel||active)cruise=false;
 let P=panels()
 $('#scene').setAttribute('aria-label',L(sky?'地球天空主畫面':'宇宙主畫面',sky?'Sky view':'Space view'))
 $('#mini').setAttribute('aria-label',L(sky?'宇宙小窗':'地球天空小窗',sky?'Space preview':'Sky preview'))
 document.documentElement.lang=en?'en':'zh-Hant';document.body.classList.toggle('open',!!panel)
 $('header').innerHTML=B('intro','<span class="emblem22">'+emblem22+'</span><span>ChronoOrbit<small>星軌時空</small></span>','','brand')+'<div class="group dates">'+B('time','<span id="time"></span>','calendar-days','stamp '+(panel=='time'?'on':''))+'<i></i>'+B('city','<span class="place">'+esc(place(o))+'</span>','map-pin','station')+'</div>'+flex(ic('shot','camera',L('擷取場景','Capture scene'),'camera21'),ic('share','share-2',P.share,'desktop'),B('lang',en?'EN':'繁中','languages'),ic('setup','settings',P.setup))
 $('nav').innerHTML=['search','orbit','calendar-days','mountain','layers','bookmark','clock'].map((x,i)=>{let a=Object.keys(P)[i];return B(a,P[a],x,panel===a||(panel=='detail'&&i==2)?'on':'')}).join('')+B('lab20:0',L('教室','Learn'),'sun','teach20')
 $('#crumb').innerHTML=(trail.length?ic('back','undo-2',L('返回','Back')):'')+(!sky?'<span class="where21">'+esc(scales()[scale])+'</span>':'')+(!pip?ic('pip','picture-in-picture-2',L('雙視角','Dual view')):'')
 if(!active&&(sky||chart))$('#crumb').insertAdjacentHTML('beforeend',B('atlas:0',L('星座','Atlas'),'star','atlas16'))
 $('#pip').hidden=!pip;$('#pt').innerHTML='<span>'+L(sky?'宇宙視角':'地球視角',sky?'Space':'Sky')+'</span>'+flex(active?.seq?'':ic('swap','arrow-right-left',L('交換視角','Swap views'),'on'),ic('pip','minus',L('隱藏','Hide')))
 $('#pc').innerHTML='<span>'+icons('compass')+' '+esc(sky?focusMode?title(target):scales()[scale]:place(o))+'</span>'+sml(sky?L('示意','Illustration'):L('星圖','Sky map'))
 $('#hero').hidden=!!panel;$('#hero').innerHTML='<div class="muted"><b>'+icons('focus')+'　'+L(sky?'地面觀測':focusMode?'目前焦點':'探索模式',sky?'Ground view':focusMode?'In focus':'Explore')+'</b>　'+(sky?L('地平座標','Alt / Az'):chart?L('天球投影','Sky projection'):scale?(focusMode&&effects.structure&&kind24(target)?badge24(kind24(target)):focusMode&&isHole(target.id)&&effects.lens?L('黑洞與吸積盤示意','Black hole illustration'):focusMode&&isGas(target.id)&&effects.gas?L('星雲氣體示意','Nebula illustration'):L('3D 空間示意','3D model')):L('展示比例','Illustrative'))+'</div><h1>'+esc(sky?place(o):focusMode?title(target):scales()[scale])+(!sky&&focusMode&&!en&&target.zh!=target.en?'<small>'+esc(target.en)+'</small>':'')+'</h1>'+flex(
  !pip?prim('swap',sky?L('宇宙視角','Space'):L('地球視角','Sky'),'arrow-right-left'):'',
  !sky&&focusMode?btn('info',P.info,'info'):'',
  sky?(target.id==='Earth'?btn('atlas:1',L('今晚推薦','Tonight'),'telescope'):btn(track?'track':'center15',track?L('解除追蹤','Untrack'):L('置中追蹤','Recenter'),'crosshair')):focusMode&&target.id!=='Earth'?btn('center15',L('地面追蹤','Track in sky'),'crosshair'):'',
  ic('mark', !focusMode&&!sky?'history':'bookmark',!focusMode&&!sky?L('保存視角至歷史','Save view to history'):marks.includes(target.id)?L('取消收藏','Remove saved object'):L('收藏天體','Save object'),'btn '+(marks.includes(target.id)?'starred':'')))
 if(mobile()&&sky)$('#hero .flex').insertAdjacentHTML('beforeend',ic('reset','rotate-ccw',L('重設','Reset'),'btn reset21'))
 if(!sky&&!chart&&!active)$('#hero .flex').insertAdjacentHTML('afterbegin',btn('orbit3',cruise?L('停止環繞','Stop orbit'):L('自動環繞','Orbit'),cruise?'pause':'orbit',cruise?'on':''))
 $('#tools').innerHTML=ic('minus','minus',L('縮小','Zoom out'))+ic('plus','plus',L('放大','Zoom in'))+'<i></i>'+ic('reset','rotate-ccw',L('重設','Reset'))+'<i></i>'+ic('pure','eye-off',L('純觀賞','Hide controls'))+ic('full','maximize',L('沉浸全螢幕','Immersive full screen'))
 $('footer').innerHTML='<div class="tabs scale">'+ic('earth','earth',L('返回地球','Back to Earth'),!sky&&focusMode&&target.id==='Earth'?'on':'')+scales().map((x,i)=>B('scale:'+i,x,['orbit','galaxy','telescope'][i],scale==i&&!sky&&!active&&(scale||!focusMode)?'on':'')).join('')+'</div>'+flex(ic('rev','rewind',L('倒轉','Reverse'),playing<0?'on':''),ic('play',playing?'pause':'play',playing?L('暫停','Pause'):L('播放','Play'),'primary play'),ic('fwd','fast-forward',L('快轉','Forward')),sel('rate',rate,[1,10,60,600,1800,3600,7200,14400,18000,43200,86400,172800,604800].map(n=>[n,n+'×'])),B('now',L('現在','Now'),'clock'))+'<div class="track"><input type="range" min="-7200" max="7200" value="0" id="scrub" aria-label="Timeline"><div class="row" id="ticks"></div></div>'+flex(ic('prev','skip-back',L('上個事件','Previous event')),ic('next','skip-forward',L('下個事件','Next event')))
 $('#tools').hidden=false;document.body.classList.remove('event14');headerTime();hint();scaleUI();panel14();mount19();sync27();draw()
}
let picked=target,draftZone=false,rec,local,siteOnly=false
function timeForm(a=parts(t,draftZone?'UTC':o[5])){
 return tabs('zone',[L('當地時間','Local'),'UTC'],+draftZone)+'<label>'+L('西元年份　0001 – 3000','Year　0001 – 3000')+'</label>'+flex(...String(clamp(a[0],1,3000)).padStart(4,'0').split('').map((n,i)=>sel('y'+i,n,nums(10).map(([i])=>i))))+flex(btn('dec','−'),sel('step',1,[1,10,100]),btn('inc','+'))+'<label>'+L('月　／　日','Month / Day')+'</label>'+flex(sel('month',a[1],nums(12,1)),sel('day',a[2],nums(31,1)))+'<label>'+L('時　／　分　／　秒','Hours / Minutes / Seconds')+'</label>'+flex(sel('hour',a[3],nums(24)),sel('minute',a[4],nums(60)),sel('second',a[5],nums(60)))+'<p id="tz">'+(draftZone?'UTC':o[5])+'</p>'+prim('apply',L('套用時間','Apply time'),'check')
}
function readTime(){
 let a=['y0','y1','y2','y3'].map(k=>$('#'+k).value).join(''),v=[+a,...['month','day','hour','minute','second'].map(k=>+$('#'+k).value)]
 if(!+a||a>3000){toast('0001 – 3000');return}
 let last=new Date(toMS([+a,v[1]+1,0,0,0,0])).getUTCDate()
 if(v[2]>last){$('#day').value=last;toast(L('已調至月底，請再套用','Adjusted to month end. Apply again.'));return}
 let n=toMS(v),z=draftZone?'UTC':o[5],arr=[...new Set([-D,0,D].map(dx=>n-(toMS(parts(n+dx,z))-n-dx)))].filter(x=>toMS(parts(x,z))===n)
 if(!arr.length){toast(L('當地不存在此時刻','Non-existent local time'));return}
 if(arr.length>1&&!confirm(L('夏令時間重複。確定選第一個，取消選第二個。','Time repeats. OK for first, Cancel for second.')+'\n'+arr.map(x=>dateStr(x,'UTC')+' UTC').join('\n')))return arr[1]
 return arr[0]
}
function searchBox(ph,v=''){return '<input type="search" id="q" autocomplete="off" aria-label="'+ph+'" placeholder="'+ph+'" value="'+esc(v)+'">'}
function findList(){
 let q=norm($('#q')?.value||''),a=[]
 if(panel=='atlas'){
 a=Object.values(atlas16).filter(p=>!q||p.key.includes(q)).sort((a,b)=>(norm(b.code)==q)-(norm(a.code)==q)||a.en.localeCompare(b.en)).map(card16)
 }else if(panel=='city'){
 let keys=cityIndex23()
 for(let i=0;i<keys.length;i++)if(q?keys[i].includes(q):i<2||cities[i][4]==='TW')a.push(i)
 }else if(panel=='events'){
 eventQ=$('#q').value;year=+$('#year').value;filter=+$('#filter').value
 let list=year23(year).filter(e=>(!filter||e.g==filter||filter==9&&e.pair)&&(!q||norm(types[e.k].join(' ')+e.id+(e.pair?'行星合相':'')+(e.code||'')+(e===demo?'北美 Dallas 達拉斯':'')).includes(q)))
 if(!year||year<1||year>3000)list=[];if(siteOnly)list=list.filter(e=>atSite(e,o))
 a=list.map(e=>entry('event:'+e.i,'<span>'+eventName(e)+'<br>'+sml(labelTime29(e)+' '+(utc?'UTC':esc(place(o))))+'</span>','eclipse'))
 }else{
 let list=catalog23(q,panel==='catalog'?cat:null)
 if(panel=="search"&&q)a=year23(parts(t)[0]).filter(e=>Math.abs(e.t-t)<367*D&&norm(types[e.k].join(' ')+e.id).includes(q)).slice(0,3).map(e=>entry('event:'+e.i,eventName(e)+' · '+dateStr(e.t).slice(0,14),'eclipse'))
 a=a.length?a.concat(list):list
 }
 let i=0,r=$('#results');r.innerHTML='<p>'+cn(a.length)+L(' 筆結果',' results')+'</p>';more=()=>{r.querySelector('[data-a=more]')?.remove();r.insertAdjacentHTML('beforeend',a.slice(i,i+50).map(card23).join('')+((i+=50)<a.length?btn('more',L('顯示更多','More')):''))};more()
}
let more
function atSite(e,x){
 try{if(e.g==7||e.g==8||e.pair)return candidate(e,x)
 if(e.g==1){let sol=A.SearchLocalSolarEclipse(new Date(e.t-D),observer(x));if(Math.abs(+sol.peak.time.date-e.t)>D||sol.peak.altitude<0)return null;return {o:x,t:+sol.peak.time.date,sol,h:sol.peak.altitude}}
 let p=map[e.g==2||e.g==3?'Moon':e.g==5?(e.k=='JS0'?'Jupiter':'Mars'):'Sun'],h=angle(p,e.t,x).altitude
 if(h<0||e.k=='Moon0'||e.g==5&&angle(map.Sun,e.t,x).altitude>-6)return null
 return {o:x,t:e.t,h}
 }catch{return null}
}
function recommend(e){if(e.g==7||e.g==8||e.pair||e.g==2)return best14(e)
 if(e===demo)return atSite(e,dal)
 if(e.g==1){let g=A.SearchGlobalSolarEclipse(new Date(e.t-D));if(!Number.isFinite(g.latitude)||Math.abs(+g.peak.date-e.t)>D)return null;let x=['Eclipse path','',g.latitude,g.longitude,'','UTC','食帶推算點'];return atSite(e,x)}
 if(e.k=='Moon0'||e.g==4)return null
 let best=null;for(let i=0;i<cities.length;i+=169){let r=atSite(e,cities[i]);if(r&&(!best||r.h>best.h))best=r}
 return best
}
function detail(){
 let e=ev;local=atSite(e,o);rec=siteOnly?local:recommend(e);if(enhanced(e))return detail14(e,rec,local)
 let h=x=>esc(place(x.o))+' · '+x.h.toFixed(1)+'°',kind=x=>x.sol?L({total:'全食',annular:'環食',partial:'偏食'}[x.sol.kind],x.sol.kind)+' · ':''
 let a=row('<h2>'+eventName(e)+'</h2>',ic('fav','bookmark',L('收藏','Save'),marks.includes(e.id)?'starred':''))+item(e.g<=2?L('全球食甚','Global maximum'):L('事件時刻','Time'),dateStr(e.t,'UTC')+' UTC')+item(esc(place(o)),local?kind(local)+local.h.toFixed(1)+'°':L('峰值不可見或不適用','Peak unavailable'))+(rec?'<h3>'+L('建議觀測點','Suggested site')+'</h3>'+item(h(rec),kind(rec)+dateStr(rec.t,rec.o[5]))+'<p>'+rec.o[5]+' · '+rec.o[2].toFixed(3)+'°, '+rec.o[3].toFixed(3)+'°</p>'+btn('go',L('前往觀測','Observe'),'telescope','primary gold'):'<p>'+L('沒有可靠推薦點，仍可查看全球時刻。','No site recommendation. Global time is available.')+'</p>')
 if(e.g===3||e.g===4)a+=prim('event20:'+ +(e.g===3),e.g===3?L('在教室查看月相','Explore Moon phases'):L('在教室查看二分二至','Explore seasons'),e.g===3?'moon':'sun')
 if(local&&(!rec||o!==rec.o))a+=btn('here',L('從本站觀測','Observe here'))
 a+=btn('global',L('前往全球時刻','Go to global time'))
 let sol=rec?.sol;if(sol)a+='<h3>'+L('推薦地階段','Local stages')+'</h3>'+Object.entries({partial_begin:L('初虧','First contact'),total_begin:L('食既','Second contact'),peak:L('食甚','Maximum'),total_end:L('生光','Third contact'),partial_end:L('復圓','Last contact')}).map(([k,n])=>sol[k]?entry('stage:'+k,n+'　'+clock(parts(+sol[k].time.date,rec.o[5])),'clock'):'').join('')+btn('sequence',L('播放全程','Play sequence'),'play')
 return a+diff28(e)+(e.k=='Venus'&&new Date(e.t).getUTCFullYear()==2854?'<p>'+L('待複核，僅供目錄查詢','Pending review')+'</p>':'')+'<p>'+(e.date?'NASA / GSFC · '+e.id+'<br>'+e.date+' '+e.td+' TD':e.g==6?'NASA / GSFC · UT':'Astronomy Engine · DE421')+'</p><p>'+L('時間為推算值。地點依峰值高度篩選，未計天氣、地形與完整可見時段。古代時區為回推。','Estimated times. Peak altitude only, excluding weather, terrain and partial windows. Historical time zones are approximate.')+'</p>'+btn('events',L('事件清單','Event list'))
}
function info(){
 if(picked.extra)return info18(picked)
 if(picked.code){let p=picked;return '<h2>'+esc(title(p))+'</h2>'+item(p.en,p.code)+item(L('連線恆星','Pattern stars'),p.ids.length)+item(L('中心高度','Center altitude'),angle(p).altitude.toFixed(1)+'°')+btn('season19:'+p.code,L('台灣觀測月份','Taiwan months'),'calendar-days')+prim('locate16:'+p.code,L('在地球天空定位','Locate in sky'),'focus')+btn('flat16:'+p.code,L('天球圖','Sky chart'),'star')+btn('atlas:0',L('88 星座','Constellations'))}

 let p=picked,h=angle(p),k=p.id;return row('<h2>'+esc(title(p))+'</h2>',ic('fav','bookmark',L('收藏','Save'),marks.includes(k)?'starred':''))+'<p>'+esc(p.en)+(p.en!=p.id?' · '+esc(p.id):'')+'</p>'+item(L('尺度','Scale'),scales()[p.s])+modelInfo24(p)+(p.s?'':item(L('3D 表面','Surface'),p.i===10?'NASA LRO':quality18.hd?L('高解析地圖與示意材質','HD maps & modeled textures'):L('程序生成示意','Procedural model')))+(p.s?item('RA / Dec · J2000',(p.ra/15).toFixed(4)+' h / '+p.dec.toFixed(3)+'°')+(p.ly?item(L('約略距離','Distance'),'≈ '+cn(p.ly)+' ly'):'')+(p.m!=null?item(L('視星等','Magnitude'),p.m):item(L('目錄類別','Class'),isHole(k)?L('超大質量黑洞','Supermassive black hole'):p.k)):p.id=='Earth'?'':item(L('地心距離','Geocentric distance'),A.GeoVector(k,new Date(t),true).Length().toFixed(5)+' AU'))+(h?item(L('方位角 / 高度角','Az / Alt'),h.azimuth.toFixed(2)+'° / '+h.altitude.toFixed(2)+'°')+item(esc(place(o)),h.altitude<0?L('地平線下','Below horizon'):L('地平線上','Above horizon')):'')+'<p>'+(isHole(k)?(k==='Sgr A*'?'Chandra · J2000':L('採用宿主星系 M87 的位置與距離','Using M87 host coordinates and distance'))+'<br>'+L('吸積盤亮度、光環與光線彎曲均為模型示意，不代表即時影像。','Disk brightness and lensing are illustrative, not live imagery.'):p.s?p.m!=null?'HYG v4.1 · J2000':'OpenNGC · J2000':'Astronomy Engine')+'<br>'+L('天體近景、尺寸與背景為示意。','Close-ups, sizes and background are illustrative.')+'</p>'+prim('focus',L('聚焦天體','Focus'),'focus')+(h?btn('look',L('在地球天空定位','Locate in sky'),'compass'):'')
}
function form(){
 let P=panels(),r='<div id="results"></div>',placeholder=L('天體、星座、HIP、M31…','Name, alias, HIP, M31…')
 switch(panel){
 case 'solar18':return solarMenu18();case 'atlas':return atlasForm16();case 'time':return timeForm()
 case 'city':return searchBox(L('搜尋地點，例如高雄','City, e.g. Kaohsiung'))+btn('gps',L('使用裝置位置','Locate device'),'locate-fixed')+'<label>'+L('緯度 / 經度 · 手動座標用 UTC','Latitude / Longitude · UTC')+'</label>'+flex('<input type="number" id="lat" value="'+o[2]+'">','<input type="number" id="lon" value="'+o[3]+'">')+btn('coords',L('套用座標','Use coordinates'))+r
 case 'search':case 'catalog':return link16()+btn('solar18',L('衛星、小天體與天體帶','Moons, small bodies & belts'),'orbit')+searchBox(placeholder)+flex(btn('show:M42',L('M42 星雲','M42')),btn('show:Sgr A*',L('銀河黑洞','Sgr A*')),btn('show:M87*','M87*'))+(panel=='catalog'?tabs('cat',scales(),cat):btn('city',L('搜尋地點','Search cities'),'map-pin'))+r
 case 'events':return labLinks20()+'<label>'+L('精選回放','Featured events')+'</label>'+samples()+searchBox(L('名稱或事件代碼','Event or ID'),eventQ)+flex('<input type="number" min="1" max="3000" id="year" value="'+year+'" aria-label="Year">',sel('filter',filter,L(['全部','日食','月食','月相','節氣','行星','凌日','流星雨','彗星','行星合相'],['All','Solar','Lunar','Moon','Seasons','Planets','Transits','Meteors','Comets','Conjunctions']).map((v,i)=>[i,v])))+tabs('site',[L('全球推薦','Global'),L('本站峰值可見','Local peak')],+siteOnly)+r
 case 'detail':return detail()
 case 'info':return info()+(picked.extra?'':infoLinks19(picked))
 case 'land':return environment15()+link16()
 case 'layers':return qualityMenu18()+layers16()+lightMenu()+[['names',L('天體名稱','Names'),names],['grid',L('座標網格','Grid'),grid],['orbits',L('公轉軌道','Orbits'),orbits],['ground',L('山景示意','Mountains'),ground],['notify',L('事件提示','Event hints'),notify],['pip',L('雙視角','Dual view'),pip]].filter(([a])=>panel!='land'||a!='ground').map(([a,n,v])=>entry(a,n,v?'check':'minus')).join('')
 case 'setup':return settings27()+about30()+auditPanel28()+settings23()+report29()+flex(btn('intro',L('重播開場','Replay intro'),'rotate-ccw'))+auditPanel22()+'<p>'+L('從地球往外捲動依序經過太陽系、銀河系和銀河系外。旋臂與光斑是示意，星表座標及估計距離用於定位。銀河系外距離經壓縮。缺少距離時改用天球圖。','Scroll out from Earth through the Solar System, Milky Way and beyond. Arms and glows are illustrative. Catalog positions use estimated distances, compressed beyond our galaxy. Objects without distance use the sky chart.')+'</p><p>'+L('3D 行星可拖曳環繞、滾輪或雙指縮放，右鍵拖曳平移。時間播放控制自轉。行星與衛星使用地圖或重建貼圖。材質補色、光照與自轉起始角為示意。','Drag to orbit, scroll or pinch to zoom, right-drag to pan. Play time for rotation. Mapped and reconstructed textures. Gap fills, lighting and orientation are illustrative.')+'</p>'+(mobile()?flex(btn('share',L('分享','Share')),btn('pure',L('純觀賞','Hide UI')),btn('full',L('全螢幕','Full screen'))):'')+'<h3>'+L('資料來源','Sources')+'</h3><p>NASA / GSFC · Fred Espenak　14,365 + 136<br>Astronomy Engine · Skyfield　1,702<br>GeoNames　34,306 · CC BY 4.0<br>HYG v4.1 · David Nash　5,070<br>OpenNGC · Mattia Verga　13,309<br>Stellarium Chinese · CC BY-SA 4.0<br>Solar System Scope · CC BY 4.0<br>NASA 3D Resources · JPL SSD<br><a href="credits.txt" target="_blank">'+L('來源與授權','Credits')+'</a> · <a target="_blank" href="lucide.txt">Lucide</a></p><p>'+L('日月食 0001–3000，月相、節氣和行星事件 2000–2030。星圖為 J2000 靜態星表轉換，不含自行。','Eclipses 0001–3000. Phases, seasons and planetary events 2000–2030. J2000 stars without proper motion.')+'</p>'
 case 'marks':return marks.map((id,i)=>{let p=map[id],e=events23.get(id);return p?entry('obj:'+p.idx,esc(title(p))):e?entry('event:'+e.i,eventName(e)+' '+stamp(parts(e.t))):''}).join('')||L('按書籤收藏天體或事件','Bookmark an object or event.')
 case 'history':return history21()
 case 'share':return share30()
 }
}
function openPanel(k,preserve=false){gpsSerial23++;
 if(ui27.mode&&k)restore27(true)
 if(k!=="history")clearPending21=false;if(k&&flying){cancelFlight();zoom=1;}
 if(panel!==k||!k)ui27.fold=false
 panel=k;let a=$('aside');a.hidden=!k;more=null
 if(k){playing=0;if(k=='time')draftZone=utc||parts(t)[0]<1||parts(t)[0]>3000;if(!preserve&&k=='catalog')cat=scale;if(!preserve&&k=='events'){year=parts(t)[0];eventQ='';filter=0}
 a.innerHTML=rail27(k)+'<div id="form">'+form()+'</div>';a.scrollTop=0;if($('#q'))findList()}
 render()
}

let seed=37,rand=()=>((seed=seed*16807%2147483647)/2147483647),dust=Array.from({length:1700},()=>[rand(),rand(),rand()]),hits=[]
let lastMini17=-Infinity,budget19=120000,avgDraw19=23,frames19=0,stamp19=0
function adapt19(start){
 let end=performance.now()
 avgDraw19=avgDraw19*.86+Math.min(120,end-start)*.14
 if(++frames19%10===0){
  if(avgDraw19>32)budget19=Math.max(48000,Math.round(budget19*.78))
  else if(avgDraw19<19)budget19=Math.min(158000,Math.round(budget19*1.12))
 }
}
const paths=new Map();function draw(frame=false){
 if(track&&!target.belt&&target.id!='Earth'){let h=angle(target);az=h.azimuth;alt=ground?Math.max(h.altitude,Math.min(10,fov*.16)):h.altitude}
 let begin=performance.now()
 if(frame!==true||begin-stamp19>250){bounds19();stamp19=begin}
 labels27=[];hints16=[];if(tip16&&!playing)tip16.hidden=true;hits=[];paint($('#scene'),sky,false);if(pip&&(frame!==true||(!flying&&!moving||sky||playing)&&performance.now()-lastMini17>Math.max(active19()?145:60,limits23[tier23].delay))){lastMini17=performance.now();paint($('#mini'),!sky,true)}
 sample29(performance.now()-begin,frame)
 if(frame===true&&(moving||flying||cruise||playing||active19())){adapt19(begin);measure23(performance.now()-begin)}
}
function paint(cv,isSky,tiny){
 let w=cv.clientWidth,h=cv.clientHeight;if(!w||!h||cv.lost23)return
 let ratio=ratio23(w,h,tiny)
 let width=Math.max(1,Math.round(w*ratio)),height=Math.max(1,Math.round(h*ratio))
 if(cv.width!==width)cv.width=width
 if(cv.height!==height)cv.height=height
 let c=cv.getContext('2d',{willReadFrequently:true,alpha:false})
 if(!c||c.isContextLost?.())return
 // Both viewports change roles. Start each frame opaque and independent of the last.
 c.setTransform(1,0,0,1,0,0)
 c.globalCompositeOperation='source-over';c.globalAlpha=1
 c.fillStyle='#03060e';c.fillRect(0,0,width,height);c.beginPath()
 c.setTransform(width/w,0,0,height/h,0,0)
 c.save()
 try {
  paintView(c,isSky,tiny,w,h)
  cv.renderFault=false
 } catch(error) {
  // Discard even nested save/clip stacks after an interrupted draw.
  if(!cv.renderFault){
   console.error('ChronoOrbit',cv.id,error)
   requestAnimationFrame(()=>{if(cv.renderFault)draw()})
  }
  cv.renderFault=true
  cv.width=width
  c.setTransform(width/w,0,0,height/h,0,0)
  c.fillStyle='#060f1d';c.fillRect(0,0,w,h)
  c.fillStyle='#d9efff';c.textAlign='center';c.font=(tiny?'13':'16')+'px system-ui'
  c.fillText(L('畫面中斷，請切換視角重繪','Switch views to redraw'),w*.5,h*.46,w-10)
 } finally {c.restore()}
}
function paintView(c,isSky,tiny,w,h){
 const mob=mobile(),open=panel&&!tiny&&!ui27.fold&&!ui27.mode
 let {X,Y,W,H,top,bottom}=tiny?{X:w/2,Y:h/2,W:w,H:h,top:0,bottom:h}:frame27(w,h)
 const date=new Date(t),dot=(x,y,r,col)=>{c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=col;c.fill()},txt=(x,y,s,col='#c0d7ef',sz=tiny?11:14,align='center')=>{c.save();c.shadowColor='#020611';c.shadowBlur=5;c.textAlign=align;c.font='500 '+sz+'px system-ui,sans-serif';c.fillStyle=col;c.fillText(s,x,y);c.restore()},ring=(x,y,r,col)=>{c.strokeStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.stroke()},hit=(x,y,r,p)=>{if(!tiny)hits.push({x,y,r,p})},Z=tiny?1:zoom
 function ball(x,y,r,i){let g=c.createRadialGradient(x-r*.38,y-r*.36,0,x,y,r);g.addColorStop(0,'#fff6e3');g.addColorStop(.38,colors[i]||'#b7d9ff');g.addColorStop(1,i===0?'#fd8035':'#050912');dot(x,y,r,g)}
 function backdrop(){background22(c,w,h,tiny,X,Y)}
 if(!tiny&&!ui27.mode&&mob&&active19()&&!open&&h>670){Y+=26}
 if(active?.seq){paint14({c,w,h,X,Y,W,H,tiny,isSky,txt,dot,ring,ball,backdrop});return}
 if(isSky)return paintSky15({c,w,h,X,Y,W,H,tiny,top,bottom,date,dot,ball,txt,hit})
 backdrop()
 if(!tiny){X+=pan[0];Y+=pan[1]}
 if(active?.sol&&t>=+active.sol.partial_begin.time.date&&t<=+active.sol.partial_end.time.date){
 let r=Math.min(W,H)*.12*Z;ball(X-r*2.7,Y,r,0);ball(X+2.8*r,Y,.55*r,3);ball(X+.65*r,Y,.18*r,10)
 txt(X,Y+1.6*r,L('日・月・地相對位置示意','Sun · Moon · Earth'))
 }else if(!chart||!scale){
 voyage({c,X,Y,W,H,w,h,open,mob,tiny,date,dot,txt,hit,ring})
 }else{
 let center=focusMode?target:scale==1?map['HIP 32349']:map.M31,unit=Math.min(W/190,H/114)*Z
 if(grid){c.fillStyle='#a3dcff29';for(let i=-12;i<=12;i++){c.fillRect(X+i*unit*15,0,1,h);c.fillRect(0,Y+i*unit*15,w,1)}}
 if(!tiny&&scale==1)paint16(c,w,h,unit,v=>{let [a,b]=angles16(v);return [X+(wrap(center.ra-a+180)-180)*unit,Y+(center.dec-b)*unit]})
 let labels=[]
 for(let p of objects){if(p.code||p.s!=scale)continue;let x=X+(wrap(center.ra-p.ra+180)-180)*unit,y=Y+(center.dec-p.dec)*unit
 if(x<0||x>w||y<0||y>h)continue
 if(p.m<2.8)halo(c,x,y,(4-p.m)*1.55,p.tint,.65);let major=isHole(p.id)||extras[p.id]||DB.names[p.en]||p===center
 if(p.k){c.beginPath();c.ellipse(x,y,major?8:1.6,major?3:1,-.55,0,7);c.fillStyle=major?'#ffd798':'#a0baff66';c.fill()}else dot(x,y,Math.max(.45,(7-p.m)*.47),p.m<2?'#fff4d2':'#bbd9ff99')
 if(!tiny&&p.m!=null)hints16.push([x,y,p]);if(major||Z>3){hit(x,y,9,p);if(major)labels.push([x,y,p])}}
 if(names&&!tiny)for(let [x,y,p] of labels)name27(c,txt,x,y-15,p)
 ring(X,Y,14,'#89dafa');hit(X,Y,14,center)
 }
 if(!tiny&&!mob&&!ui27.mode&&!ui27.compact&&(panel||active))txt(w/2,h-parseInt(getComputedStyle(document.body).getPropertyValue('--b'))-41,scale?chart?L('天球投影  ·  J2000','Sky projection  ·  J2000'):L('3D 空間示意','3D model'):focusMode?L('3D 示意　拖曳環繞 · 滾輪縮放','3D model · Drag to orbit'):L('日心角度  ·  軌道非等比','Heliocentric angles  ·  Not to scale'),'#a3b6ce',13)
}
function jump(r,seq=false){
 if(!r)return
 if(!active)back=state();keep();t=r.t;o=r.o;utc=false;active={...r,e:ev};sky=true;reset();target=map[ev.g==2||ev.g==3?'Moon':ev.g==5?(ev.k=='JS0'?'Jupiter':'Mars'):'Sun'];scale=0;focusMode=true;track=true
 active.seq=sequence14(ev,r);if(active.seq){if(ev.g===6&&r.t===ev.t)t=active.seq.anchor;track=false;rate=active.seq.rate;playing=seq?1:0;if(seq)t=active.seq.start;pip=true}
 openPanel('')
}
function setPlace(x){keep();o=x;active=null;hiddenHint=false;openPanel('')}
function coords(x,y){if(!Number.isFinite(x+y)||Math.abs(x)>90||Math.abs(y)>180)return toast(L('座標無效','Invalid coordinates'));setPlace(['GPS','',x,y,'','UTC','自訂座標'])}
function zoomBy(k){
 visited22=true
 cameraMotion()
 if(!sky&&!active&&!chart&&!(scale&&focusMode)){
 let n=distanceNow()-Math.log(k)/Math.log(6)
 if(!panel)return route(n)
 n=clamp(n,layer()-.38,layer()+.38);zoom=6**(layer()-n);return invalidate22()
 }
 if(sky)fov=clamp(fov/k,5,130);else zoom=clamp(zoom*k,.22,scale?20:6);invalidate22()}
function toggleMark(id){marks=marks.includes(id)?marks.filter(x=>x!=id):[id,...marks];save('marks',marks);toast(marks.includes(id)?L('已收藏','Saved'):L('已移除','Removed'));if(panel)openPanel(panel);else render()}
function click(a,v){
 if(a.endsWith('27'))return action27(a)
 if(ui27.tour>=0)finish27()
 if(a==='pure'||a==='full')return immerse27(a==='full')
 if(a==='pip')ui27.pip=null
 if(a===panel&&ui27.fold)return fold27()

 if(['near19','sys19','disk19','sun15','look','show','twgo','pick16','locate16','flat16','monthgo','chart','now'].includes(a))visited22=true
 if(a==='retry23'){failedMaps23.clear();if(flags16.art)art29(true);openPanel('setup');return toast(L('已允許重新載入貼圖','HD loading re-enabled'))}
 if(a==='lang22')return $('#intro').language?.()
 if(a==='skip22')return $('#intro').skip()
 if(a==='again22')return $('#intro').again()
 if(a==='start22')return endIntro21('start')
 if(a==='resume22')return endIntro21('resume')
 if(!['plus','minus'].includes(a)){cancelMotion22();if(drag||pointers.size){pointers.clear();drag=null;gap=0}}
 if(['apply','now','loc','coords','go','sequence','focus','look','earth','scale','swap','restore','back','track','center15','level','play','rev','fwd','apply20'].includes(a))visited22=true
 if(['swap','center15','look','earth','restore','back','go','sequence','return','apply20'].includes(a)&&!panel)bridge(!sky,true)

 if(a==='best25'||a==='effect25')return observe25(a)
 if(a.endsWith('26'))return action26(a,v)
 if(a==='window21')return cometWindow21()
 if(a==='lens20'&&active?.seq){active.seq.land20=!active.seq.land20;fov=104;return render()}
 if(a.endsWith('20'))return action20(a,v)
 if(['scale19','run19','sys19','disk19','near19','monthgo','season19','when19'].includes(a))return command19(a,v)
 if(a==='atlas'&&+v===2){chosen19='';byNight19=false}
 if(a=='shadowDemo'||a=='sunDemo'){
 let prev=state(),shadow=a=='shadowDemo';sky=false;playing=0
 if(shadow){t=Date.UTC(2024,3,8,11,20);quality18.shadow=true}else quality18.glow=true
 focus(shadow?map.Jupiter:map.Sun);if(shadow){setView19(map.Jupiter,'surface');selected19='Europa';render()}trail[trail.length-1]=prev;hist[0]=prev;save('hist',hist)
 if(shadow)toast(L('木衛投影示意 · 按播放可看影子移動','Moon shadow model · Press play for motion'))
 return
 }
 if(a=='q18'){let y=$('aside').scrollTop;quality18[v]=!quality18[v];save('quality18',quality18);openPanel('layers');$('aside').scrollTop=y;return}
 if(a=='set18'){type18=+v;return openPanel('solar18')}
 if(a=='twgo'){
 let {site,p,ms}=twEntries18[+v],prior=state();o=site;twSite18=-1;utc=false;locate16(p,ms);trail[trail.length-1]=prior;hist[0]=prior;save('hist',hist);return
 }
 if(target.belt&&['swap','land','track','center15'].includes(a)){target=target.id=='MainBelt'?map.Ceres:map.Makemake;homeBody=target.id;track=true;if(a=='track')a='center15';toast(L('改以代表天體定位','Using a representative member'))}

 if(a=='atlas'){skyTab16=+v||0;return openPanel('atlas')}
 if(a=='toggle16'){
 flags16[v]=!flags16[v];if(v==='art'&&flags16.art)art29(true);save('atlas16',flags16);let q=$('#q')?.value,y=$('aside').scrollTop
 openPanel(panel);if(q&&$('#q')){$('#q').value=q;findList()}$('aside').scrollTop=y;return}
 if(a=='locate16'||a=='flat16')return locate16(atlas16[v],t,a=='flat16')
 if(a=='pick16'){let {p,ms}=suggest16[v];return locate16(p,ms)}

 if(a=='sun15')return goSun15(+v)
 if(a=='haze15'){haze15=+v;save('haze15',haze15);return openPanel('land')}
 if(a=='moon15'){moonlight15=!moonlight15;save('moonlight15',moonlight15);return openPanel('land')}
 if(a=='aim15'){aim15=!aim15;return openPanel('land')}
 if(a=='center15'){cancelFlight();sky=true;aim15=true;track=true;return openPanel('')}

 if(a=='sample'){siteOnly=false;ev=events[+v];return openPanel('detail')}
 if(a=='mark14'){let s=sequence14(ev,rec);return jump({... (rec||{o}),t:s.marks[+v].ms})}
 if(a=='seek')return stage14(active.seq.marks[+v].ms)
 if(a=='guide17'){let s=active.seq;s.preview=s.preview===false;return render()}
 if(a=='replay'){active.seq.visual=0;active.seq.fixed=null;t=active.seq.start;rate=active.seq.rate;playing=1;return openPanel('')}
 if(active?.seq){let s=active.seq;if((a=='play'&&!playing||a=='fwd')&&t>=s.end)t=s.start;if(a=='rev'&&t<=s.start)t=s.end}

 if(a=='info')picked=target
 if(a=='fx'){effects[v]=!effects[v];save('effects',effects);let y=$('aside').scrollTop;openPanel(panel);$('aside').scrollTop=y;return}
 if(a=='show'){let opt=isHole(v)?'lens':isGas(v)?'gas':'structure';effects[opt]=true;save('effects',effects);picked=map[v];return click('focus')}
 if(a in panels()){if(a=='land'){if(!active&&target.id!='Earth'&&!sky)track=true;sky=true};return openPanel(a==panel?'':a)}
 if(a=='close')return openPanel('')
 if(a=='obj'){picked=objects[v];return openPanel('info')}
 if(a=='event'){ev=events[v];return openPanel('detail')}
 if(a=='zone'||a=='dec'||a=='inc'){
 let m=readTime();if(m==null)return
 let step=+$('#step').value;if(a=='zone'){let y=parts(m,+v?'UTC':o[5])[0];if(y<1||y>3000)return toast('0001 – 3000');draftZone=!!+v}
 let q=parts(m,draftZone?'UTC':o[5]);if(a!='zone')q[0]=clamp(q[0]+step*(a=='dec'?-1:1),1,3000)
 $('#form').innerHTML=timeForm(q);$('#step').value=step;return
 }
 if(a=='apply'){base=null;let m=readTime();if(m==null)return;if(m<min||m>max)return toast('UTC 0001–3000');keep();utc=draftZone;t=m;active=null;hiddenHint=false;return openPanel('')}
 if(a=='loc')return setPlace(cities[v])
 if(a=='coords')return coords($('#lat').valueAsNumber,$('#lon').valueAsNumber)
 if(a=='gps')return locate23()
 if(a=='cat'||a=='site'){if(a=='cat')cat=+v;else siteOnly=!!+v;let q=$('#q').value;$('#form').innerHTML=form();$('#q').value=q;return findList()}
 if(a=='more')return more()
 if(a=='scale')return route(1+(+v),true)
 if(a=='level'){return route(+v,true)}
 if(a=='chart'){bridge(false);cancelFlight();chart=!chart;pan=[0,0];zoom=1;if(!chart&&focusMode&&!target.xyz)focusMode=false;return render()}
 if(a=='focus'||a=='look'){if(a=='focus')bridge(true);let prev=state();sky=a=='look';if(sky)aim15=true;focus(picked);trail[trail.length-1]=prev;hist[0]=prev;save('hist',hist);if(sky&&angle(picked)?.altitude<0)toast(L('目標在地平線下，可在景觀關閉山景','Below horizon. Turn off terrain to see it.'));return}
 if(a=='track'){if(target.id=='Earth')return toast(L('地球為觀測站','Earth is the observer'));track=!track;if(track){sky=true;toast(L('地面視角追蹤目標','Tracking in sky view'))}}
 if(a=='swap'){cancelFlight();base=null;sky=!sky;return openPanel('')}
 if(a=='earth'){if(layer()===0||sky||active||chart||focusMode)return go19(map.Earth,'surface');homeBody='Earth';return route(0,true)}
 if(a=='orbit3'){cruise=!cruise;if(cruise){orbitFrame=performance.now();scheduleOrbit23()}}
 if(a=='reset'){let mode=mode19;reset();if(active19())setView19(target,mode);if(scale&&focusMode&&!target.xyz)chart=true;if(panel)return openPanel('')}
 if(a=='plus'||a=='minus')return queueZoom22(Math.log(a=='plus'?1.25:.8))
 if(a=='pip'){pip=!pip;pi.style.left=pi.style.top=pi.style.width=pi.style.height=''}
 if(a=='dismiss')hiddenHint=true
 if(a=='back'&&trail.length){bridge(false);restore(trail.pop());return openPanel('')}
 if(a=='restore'){restore(hist[v]);return openPanel('')}
 if(['clear','cancelClear21','erase21','remove21'].includes(a))return historyAction21(a,v)
 if(a=='mark'&&!focusMode&&!sky){hist=[state(),...hist].slice(0,40);save('hist',hist);return toast(L('此視角已存入歷史','View stored in history'))}if(a=='mark'||a=='fav')return toggleMark(a=='mark'?target.id:panel=='detail'?ev.id:picked.id)
 if(a=='go'||a=='sequence')return jump(rec||{o,t:ev.t},a=='sequence')
 if(a=='stage')return jump({...rec,t:+rec.sol[v].time.date})
 if(a=='here')return jump(local)
 if(a=='global')return jump({o,t:ev.t,...(local?.sol?{sol:local.sol}:{})})
 if(a=='return'){if(back)restore(back);else{active=null;playing=0}back=null;return openPanel('')}
 if(a=='prev'||a=='next'){if(active?.seq){let list=active.seq.marks;return stage14((a=='next'?list.find(m=>m.ms>t+1)||list.at(-1):list.findLast(m=>m.ms<t-1)||list[0]).ms)}let e=a=='next'?events.find(e=>e.t>t):events.findLast(e=>e.t<t);if(e){ev=e;return openPanel('detail')}return toast(L('目錄邊界','End of catalog'))}
 if(a=='now'){base=null;keep();active=null;t=Date.now();rate=1;playing=1;return openPanel('')}
 if(['play','rev','fwd'].includes(a))last=performance.now()
 if(a=='play')playing=playing?0:1
 if(a=='rev')playing=-1
 if(a=='fwd'){if(playing==1)rate=[10,60,600,3600,86400,604800].find(n=>n>rate)||1;playing=1}
 if(a=='lang'&&panel==='time'){let m=readTime();if(m==null)return;en=!en;save('en',en);$('aside h2').textContent=panels().time;$('#form').innerHTML=timeForm(parts(m,draftZone?'UTC':o[5]));return render()}
 if(a=='lang'){let portable=$('#view30')?.value,q=$('#q')?.value,old=playing;en=!en;save('en',en);openPanel(panel,true);if(portable&&$('#view30'))$('#view30').value=portable;if(q){$('#q').value=q;findList()}playing=old;return render()}
 if(a=='names')names=!names
 if(a=='grid')grid=!grid
 if(a=='ground')ground=!ground
 if(a=='notify')notify=!notify
 if(a=='orbits')orbits=!orbits
 if(a=='intro')return runIntro21()
 if(a=='enter')return endIntro21()
 if(a=='shot')return capture21()
 if(a=='closeShot21')return closeShot21()
 if(a=='copyShot21')return copyShot21()
 if(a=='copy'||a=='copyloc')return copyURL23(view30(a==='copyloc'))
 if(a==='restore30'){
  if(!restore30($('#view30').value))toast(L('請確認觀測碼、目標與時間','Check the view code, object and time'))
  return
 }
 if(panel&&['names','grid','ground','notify','orbits','pip'].includes(a))return openPanel(panel)
 render()
}
document.addEventListener('click',e=>{let x=e.target.closest('[data-a]');if(x)click(...x.dataset.a.split(':'))})

document.onkeydown=e=>{
 if(!$('#intro').hidden){if(e.key==='Escape'){e.preventDefault();if(!$('#intro').classList.contains('ready22'))$('#intro').skip();else endIntro21(prior21?.replay?'close':'start')}return}
 if(photo21){if(e.key==='Escape')closeShot21();return}
 if(e.key==='Escape'&&clearPending21)return historyAction21('cancelClear21')
 if(lab20){
 if(e.key==='Escape')leave20(false)
 else if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();lab20.exp?action26('play26'):action20('run20')}
 return
 }
 if(shortcut27(e))return
 if(e.key=='Escape'){openPanel('')}if(e.code=='Space'&&e.target===document.body){e.preventDefault();click('play')}}
let base=null
document.oninput=e=>{let k=e.target.id;if(k==='distance3'||k==='scrub'||k==='progress14')visited22=true;if(k==='progress14'){playing=0;let s=active.seq;t=s.start+(s.end-s.start)*e.target.value/10000;headerTime();draw();return}if(k=='distance3')return route(+e.target.value/100);if(k=='q'||k=='year')findList();if(k=='scrub'){if(base==null||base.source!==e.target)base={source:e.target,ms:t};playing=0;t=clamp(base.ms+1000*+e.target.value,min,max);headerTime();draw()}}
document.onchange=e=>{let k=e.target.id;if(k==='profile23'){setQuality23(+e.target.value);save('profile23',profile23);return openPanel('setup')}if(k==='fig19'){chosen19=e.target.value;return openPanel('atlas')}if(k==='sat19'){selected19=e.target.value;return go19(map[selected19],'near')}if(k=='tw18'){twSite18=+e.target.value;return openPanel('atlas')}if(k=='progress14')return render();if(k=='filter')findList();if(k=='rate'){rate=+e.target.value;if(active?.seq){active.seq.fixed=null;render()}};if(k=='scrub'){base=null;hiddenHint=false;render()}}
const cv=$('#scene'),pi=$('#pip'),pt=$('#pt');let drag=null,pointers=new Map(),gap=0
for(let surface of [cv,$('#mini')]){
 surface.addEventListener('contextlost',()=>{
  surface.lost23=true;surface.renderFault=true
  toast(L('正在恢復畫面…','Restoring display…'))
 })
 surface.addEventListener('contextrestored',()=>{surface.lost23=false;draw()})
}
$('#mini').onclick=()=>click('swap')

if(typeof ResizeObserver==='function')new ResizeObserver(()=>{if(pip)resource29()}).observe(pi)
installPointer22()
cv.onpointerup=e=>{
 if(!pointers.delete(e.pointerId))return
 if(pointers.size){let p=pointers.values().next().value;drag=[p.clientX,p.clientY,50,null];gap=0;dragVelocity22=[0,0];return}
 if(drag&&drag[2]>=6){visited22=true;release22(drag[3])}
 if(drag&&drag[2]<6&&ui27.mode){wake27();drag=null;return}
 if(drag&&drag[2]<6){let p=hits.findLast(a=>a.bounds?e.clientX>=a.bounds[0]&&e.clientX<=a.bounds[0]+a.bounds[2]&&e.clientY>=a.bounds[1]&&e.clientY<=a.bounds[1]+a.bounds[3]:Math.hypot(e.clientX-a.x,e.clientY-a.y)<a.r);if(p&&active19()&&mode19==='system'&&(p.p.parent||p.p.id==='Moon')){drag=null;return go19(p.p,'near')}if(p?.p.code){drag=null;return locate16(p.p,t,!sky)}if(p?.p.way){if(p.p.way=='GC'){picked=map['Sgr A*'];openPanel('info')}else route(p.p.way=='SS'?1:2,true)}else if(p){picked=p.p;openPanel('info')}else if(panel)openPanel('')}drag=null}

cv.oncontextmenu=e=>e.preventDefault()
window.onresize=()=>{resource29()}
let last=performance.now(),lastHint=0,lastHint17=0
function animate17(n){
 requestAnimationFrame(animate17)
 if(!playing||document.hidden){last=n;if(!document.hidden&&!playing&&target.id==='Sun'&&!photo21&&$('#intro').hidden)sunMotion18(n);return}
 if(n-last<(active19()?16:active?.seq&&(active.e.g===7||active.e.g===8)?30:46))return
 if(playing&&!document.hidden){let v=advanceTime23(t,playing,rate,n-last);if(active?.seq){let s=active.seq;motionClock17(s,Math.min(300,n-last));if(v>=s.end&&playing>0){v=s.end;playing=0}else if(v<=s.start&&playing<0){v=s.start;playing=0}}t=clamp(v,min,max);if(t!==v||t>=max&&playing>0||t<=min&&playing<0)playing=0;if(!playing)render();else{if(n-lastHint17>85){headerTime();lastHint17=n}if(!flying&&!redraw22)draw(true);if(n-lastHint>900){hint();lastHint=n}}}last=n}
requestAnimationFrame(animate17)
function advanceTime23(ms,direction,speed,elapsed){return ms+direction*speed*clamp(elapsed,0,500)}
document.addEventListener('visibilitychange',()=>{
 last=glideTime=orbitFrame=performance.now()
 if(document.hidden){suspend29()}
 else if(!lab20&&!photo21&&$('#intro').hidden)draw()
})
init16();init18();init19();initLight();initSpace();map['Sgr A*'].xyz=[0,0,0]
hist=cleanHistory21(hist);marks=marks23(marks)
readFlags23(quality18,'quality18')
setQuality23(load('profile23',0))
const params=new URLSearchParams(location.hash.slice(1))
applyHash23(params)
init27()
if(typeof requestIdleCallback==='function')requestIdleCallback(()=>{cityIndex23();catalog23('',null)})
loadMaps();texture17();render();if(!$('#load').dataset.failed)$('#load').hidden=true
if(['tilt','lunar-lab'].includes(params.get('learn'))){let m=params.get('learn')==='lunar-lab';setup20(m,t);setup26(m)}
else if(['moon','seasons'].includes(params.get('learn')))setup20(params.get('learn')==='moon',t)
else if(!Object.hasOwn(map,params.get('id')))welcome22()
window.addEventListener('hashchange',()=>{
 endIntro21();closeShot21();let unit=new URLSearchParams(location.hash.slice(1)).get('learn')
 if(['tilt','lunar-lab'].includes(unit)){let m=unit==='lunar-lab';setup20(m,t);setup26(m)}
 else if(['seasons','moon'].includes(unit))setup20(unit==='moon',lab20?.ms??t)
 else {
  let params=new URLSearchParams(location.hash.slice(1))
  if(lab20)leave20(false)
  if(applyHash23(params)){back=null;openPanel('')}
 }
})
