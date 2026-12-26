'use strict'
// The two sites display identical times for events in the same time zone.
// Keep the zone with every cached result, including UTC and DST transitions.
const years29=new Map(),dates29=new Map(),land29=[[],[]]
function bounded29(cache,key,value,max){
 if(cache.size>=max&&!cache.has(key))cache.delete(cache.keys().next().value)
 cache.set(key,value)
 return value
}
function labelTime29(e){
 let z=utc?'UTC':o[5],key=z+'|'+e.t
 return dates29.get(key)??bounded29(dates29,key,dateStr(e.t,z),320)
}
let pending29=0,failArt29=false
function resource29(){
 if(pending29||document.hidden)return
 pending29=requestAnimationFrame(()=>{
  pending29=0
  if(!flying&&!document.hidden&&!photo21&&!lab20&&$('#intro').hidden)draw()
 })
}
function art29(retry=false){
 if(myths16.naturalWidth||myths16.src&&!myths16.complete||failArt29&&!retry)return
 failArt29=false
 myths16.onload=()=>{failedMaps23.delete('art');if(flags16.art)resource29()}
 myths16.onerror=()=>{
  failArt29=true;failedMaps23.set('art',2)
  if(flags16.art)toast(L('星座藝術圖載入失敗，可在設定重試。','Art unavailable. Retry in Settings.'))
 }
 myths16.src='myths.png'
}
// Store just one horizon per viewport. Changes to the sun and moon still
// shade the paths on every frame. A moving camera invalidates the geometry.
function terrain29(w,h,X,hy,deg,center,tiny,j){
 let cache=land29[+!!tiny],key=[w,h,X,hy,deg,center].join(',')
 if(cache.key!==key){cache.length=0;cache.key=key}
 if(cache[j])return cache[j]
 let path=new Path2D()
 if(j<4){
  path.moveTo(-1,h)
  for(let x=0;x<w+4;x+=tiny?3:1.5)path.lineTo(x,hy-deg*ridge15(center+(x-X)/deg,j))
  path.lineTo(w+3,h)
 }else{
  for(let i=Math.floor((center-X/deg)*5)-5;i<(center+(w-X)/deg)*5+5;i++){
   let x=X+(i/5-center)*deg,y=hy-deg*ridge15(i/5,3)+2,l=deg*(.35+noise15(wrap(i/5)*5)**3*2.1)
   for(let k=0;k<4;k++){
    let b=l*(.06+.028*k),p=y-l*(1-k*.18)
    path.moveTo(x,p);path.lineTo(x+b,p+.48*l);path.lineTo(x-b,p+.48*l);path.closePath()
   }
  }
 }
 return cache[j]=path
}
function suspend29(){
 cancelMotion22();pointers.clear();drag=null;gap=0
 clearTimeout(settle);moving=false
 cancelAnimationFrame(hover22);hover22=0;mouse22=null
 cancelAnimationFrame(pending29);pending29=0
 for(let slot of backdrops23){
  if(slot.pic){slot.pic.width=slot.pic.height=1;delete slot.pic}
  slot.key=null
 }
 for(let cache of land29)cache.length=0
 hover16()
}
const frameStats29={count:0,ms:new Float64Array(90)}
function sample29(ms,frame){
 if(frame!==true||!Number.isFinite(ms)||document.hidden)return
 frameStats29.ms[frameStats29.count++%90]=ms
}
function report29(){
 let {count,ms}=frameStats29,n=Math.min(count,ms.length),v=ms.slice(0,n).sort()
 let median=n?v[Math.floor((n-1)/2)].toFixed(1)+' ms':'—'
 let canvas=$('#scene')
 return '<details id="report29" class="health29"><summary>'+L('效能與載入狀態','Performance & loading')+'</summary>'+
 item(L('主畫布像素','Canvas pixels'),canvas.width+' × '+canvas.height)+
 item(L('最近繪圖耗時中位數','Median draw time'),median)+
 item(L('高解析快取','HD cache'),hd18.size+' / '+limits23[tier23].cache)+
 item(L('載入中 / 失敗','Loading / failed'),loading18.size+' / '+failedMaps23.size)+
 '<p>'+L('開啟設定時的快照。統計最近 '+n+' 次動態繪圖的程式耗時，不含螢幕顯示延遲。僅保留於此分頁。','Snapshot when settings opened. Last '+n+' dynamic draws, excluding display latency. Kept in this tab only.')+'</p></details>'
}
