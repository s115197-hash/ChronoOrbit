'use strict'
// Limit canvas and texture costs independently of the astronomy clock and layer switches.
const limits23=[
 {motion:350000,live:630000,still:1700000,body:.55,cache:2,delay:135},
 {motion:620000,live:1400000,still:4000000,body:1,cache:3,delay:95},
 {motion:1100000,live:2600000,still:6500000,body:1.4,cache:4,delay:75},
 {motion:2000000,live:5100000,still:9500000,body:2,cache:4,delay:60}
]
let profile23=0,tier23=1,samples23=0,total23=0,fast23=0
function setQuality23(value){
 profile23=[0,1,2,3,4].includes(value)?value:0
 tier23=profile23?profile23-1:1
 samples23=total23=fast23=0
 trim23()
}
function trim23(){
 while(hd18.size>limits23[tier23].cache)hd18.delete(hd18.keys().next().value)
}
function measure23(ms){
 if(profile23||!Number.isFinite(ms)||document.hidden)return
 total23+=Math.min(125,ms)
 if(++samples23<24)return
 let avg=total23/samples23
 samples23=total23=0
 fast23=avg<16?fast23+1:0
 if(avg>37&&tier23>0){tier23--;trim23()}
 if(fast23>=3&&tier23<2){tier23++;fast23=0}
}
function ratio23(w,h,tiny){
 let limit=limits23[tier23],motion=flying||moving||cruise
 let budget=tiny?300000:motion?limit.motion:playing?limit.live:limit.still
 return Math.min(8192/w,8192/h,Math.sqrt(budget/(w*h)),tiny?1:motion?1+tier23*.15:tier23===0?1.25:2,devicePixelRatio||1)
}
function settings23(){
 let labels=L(['自動','節能','標準','高畫質','極致'],['Auto','Eco','Standard','High','Ultra'])
 let name=L('畫質與效能','Rendering quality')
 return '<label for="profile23">'+name+'</label>'+sel('profile23',profile23,labels.map((v,i)=>[i,v])).replace('aria-label="profile23"','aria-label="'+name+'"')+
 '<p>'+(profile23?L('固定畫質等級，移動時降低繪圖負載。','Fixed quality tier, with lighter rendering in motion.'):L('依繪圖速度自動調整，目前為','Adapts to rendering speed. Current tier · ')+labels[tier23+1])+L('　不影響天文計算與時間倍率。',' Astronomy and time speed are unchanged.')+'</p>'+
 (failedMaps23.size?btn('retry23',L('重試載入高解析貼圖','Retry HD textures'),'rotate-ccw'):'')
}
const failedMaps23=new Map()
let gpsSerial23=0
function locate23(){
 let id=++gpsSerial23
 const fail=()=>{if(id===gpsSerial23)toast(L('無法定位，請搜尋地點','Search for a city instead'))}
 try{
  if(!navigator.geolocation)return fail()
  navigator.geolocation.getCurrentPosition(p=>{
   if(id===gpsSerial23&&panel==='city')coords(p.coords.latitude,p.coords.longitude)
  },fail,{timeout:8000})
 }catch{fail()}
}
function copyURL23(url){
 const box=$('#manual23')
 if(!box)return
 box.value=url;$('#export30').hidden=false
 box.onclick=()=>box.select()
 function manual(){
  if(!box.isConnected||box.value!==url)return
  box.focus();box.select()
  toast(L('請手動複製已選取的內容','Copy the selected text manually'))
 }
 try{
  if(!navigator.clipboard?.writeText)return manual()
  navigator.clipboard.writeText(url).then(()=>{
   if(box.isConnected&&box.value===url)toast(L('已複製','Copied'))
  },manual)
 }catch{manual()}
}
function eventAt23(ms){
 let i=0,j=events.length
 while(i<j){let m=(i+j)>>>1;if(events[m].t<ms)i=m+1;else j=m}
 return i
}
function range23(a,b){return events.slice(eventAt23(a),eventAt23(b))}
function year23(y){
 if(!Number.isInteger(y)||y<1||y>3000)return []
 let zone=utc?'UTC':o[5],key=zone+'|'+y
 if(years29.has(key))return years29.get(key)
 let list=range23(toMS([y,1,1,0,0,0])-D,toMS([y+1,1,1,0,0,0])+D).filter(e=>parts(e.t,zone)[0]===y)
 return bounded29(years29,key,list,12)
}
let cities23,sorted23,events23
function cityIndex23(){
 if(!cities23)cities23=cities.map(x=>norm(x[0]+' '+x[1]+' '+x[4]+' '+x[6]))
 return cities23
}
function catalog23(q,category){
 if(!sorted23){
  for(let x of objects){
   x.rank23=x.s===0?-50+x.i:extras[x.id]?-40:DB.names[x.en]?-30:x.m??(x.id.startsWith('M')?10:20)
  }
  sorted23=objects.slice().sort((a,b)=>a.rank23-b.rank23)
 }
 let list=sorted23
 if(category!==null)list=list.filter(x=>x.s===category)
 if(!q)return list
 let rank=x=>x.code?-102:isHole(x.id)&&q!=='m87'?-101:[x.id,x.zh,x.en].some(n=>norm(n)===q)?-100:x.rank23
 return list.filter(x=>x.key.includes(q)).map(x=>[rank(x),x]).sort((a,b)=>a[0]-b[0]||a[1].idx-b[1].idx).map(pair=>pair[1])
}
function card23(x){
 if(typeof x==='string')return x
 if(typeof x==='number'){
  let p=cities[x]
  return entry('loc:'+x,'<span>'+esc(place(p))+' · '+p[4]+'<br>'+sml(esc(p[0])+'　'+p[2].toFixed(2)+', '+p[3].toFixed(2))+'</span>','map-pin')
 }
 return x.code?card16(x):entry('obj:'+x.idx,'<span>'+esc(title(x))+'　'+sml(esc(x.id))+'</span>',x.s?'star':'orbit')
}
function marks23(a){
 if(!Array.isArray(a))return []
 if(!events23)events23=new Map(events.map(x=>[x.id,x]))
 return [...new Set(a.filter(id=>typeof id==='string'&&(Object.hasOwn(map,id)||events23.has(id))))]
}
function validMode23(mode,p){
 if(mode==='system'&&families19[p.id]||mode==='near'&&parent19(p)&&parent19(p)!==p)return mode
 return 'surface'
}
function body23(id){
 return typeof id==='string'&&Object.hasOwn(map,id)&&map[id].s===0?id:'Earth'
}
function normalize23(a){
 if(!a||typeof a.id!=='string'||!Object.hasOwn(map,a.id))return null
 let p=map[a.id],site=a.o
 if(!Array.isArray(site)||![0,5,6].every(i=>typeof site[i]==='string'&&site[i].length<=512)||!site[5]||
    !Number.isFinite(site[2])||!Number.isFinite(site[3])||Math.abs(site[2])>90||Math.abs(site[3])>180)return null
 if(!Array.isArray(a.pan)||a.pan.length!==2||![...a.pan,a.t,a.zoom,a.az,a.alt,a.fov].every(Number.isFinite)||
    a.zoom<=0||a.fov<=0||a.t<min||a.t>max||![0,1,2].includes(a.scale))return null
 try{parts(a.t,site[5])}catch{return null}
 let focused=!!a.focusMode,s=focused?p.s:a.scale
 return {id:p.id,o:site.slice(0,7),t:a.t,zoom:clamp(a.zoom,.06,20),scale:s,focusMode:focused,
  az:wrap(a.az),alt:clamp(a.alt,-90,90),fov:clamp(a.fov,5,130),pan:a.pan.map(n=>clamp(n,-100000,100000)),
  mode19:validMode23(a.mode19,p),selected19:body23(a.selected19)==='Earth'?'Moon':a.selected19,
  compact19:a.compact19!==false,rate:Number.isFinite(a.rate)?clamp(a.rate,1,604800):60,
  yaw:Number.isFinite(a.yaw)?a.yaw%tau:0,pitch:Number.isFinite(a.pitch)?clamp(a.pitch,-1.55,1.55):.26,
  sky:!!a.sky,utc:!!a.utc,track:!!a.track,pip:a.pip!==false,chart:!!s&&(!!a.chart||focused&&!p.xyz),
  homeBody:focused&&!s?p.id:body23(a.homeBody)}
}
function applyHash23(params){
 let id=params.get('id')
 if(!Object.hasOwn(map,id))return false
 let num=(k,def)=>{let v=params.get(k);return v?.trim()&&Number.isFinite(+v)?+v:def}
 let p=map[id],s=num('s',p.s),site=earth
 let lat=num('lat',NaN),lon=num('lon',NaN)
 if(Math.abs(lat)<=90&&Math.abs(lon)<=180)site=['GPS','',lat,lon,'','UTC','自訂座標']
 let a=normalize23({id,t:clamp(num('t',t),min,max),o:site,utc:params.get('utc')==='1',
  scale:[0,1,2].includes(s)?s:p.s,focusMode:params.get('f')!=='0',sky:params.get('sky')==='1',
  homeBody:params.get('body'),mode19:params.get('mode'),compact19:params.get('compact')!=='0',
  chart:params.get('view')==='1',az:num('az',180),alt:num('alt',32),fov:num('fov',104)>0?num('fov',104):104,
  zoom:num('zoom',1)>0?num('zoom',1):1,yaw:num('yaw',0),pitch:num('pitch',.26),pan:[num('x',0),num('y',0)],pip,rate})
 if(!a)return false
 cancelMotion22();cruise=false;restore(a);cancelFlight();return true
}
function readFlags23(flags,key){
 let value=load(key,{})
 for(let k of Object.keys(flags))if(typeof value?.[k]==='boolean')flags[k]=value[k]
}
let orbitRequest23=0
function scheduleOrbit23(){
 if(!orbitRequest23)orbitRequest23=requestAnimationFrame(n=>{orbitRequest23=0;orbitLoop(n)})
}
