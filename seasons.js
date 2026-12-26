'use strict'
let byNight19=false,monthCache19=new Map(),monthly19=[],chosen19=''
function taiwan19(){
 let sites=o[4]==='TW'?[o,...cities18.filter(s=>s[6]!==o[6])]:cities18
 let site=sites[twSite18]||sites[0],year=parts(t,'Asia/Taipei')[0]
 let mode=tabs('when19',L(['觀測月份','單晚時段'],['Months','One night']),+byNight19)
 if(byNight19)return mode+tw18()
 let key=[year,site[2],site[3]].join('/')
 let rows=monthCache19.get(key)
 if(!rows){
  let obs=observer(site),figs=Object.values(atlas16)
  rows=figs.map(p=>({p,months:new Uint8Array(12),alt:-100,best:0,at:0}))
  // Taiwan civil evenings. Count nights with three consecutive half-hour samples.
  for(let m=0;m<12;m++){
   let start=toMS([year,m+1,1,12,0,0]),days=Math.round((toMS([year,m+2,1,12,0,0])-start)/D)
   let count=new Uint8Array(rows.length),peaks=rows.map(()=>({alt:-2,at:0}))
   for(let d=0;d<days;d++){
    let times=[]
    for(let j=0;j<=6;j++){
     let ms=start+d*D+j*1800000, r=A.Rotation_EQJ_HOR(new Date(ms),obs).rot
     times.push([r[0][2],r[1][2],r[2][2],ms])
    }
    for(let i=0;i<rows.length;i++){
     let row=rows[i],v=row.p.v,len=0,good=false,peak=-2,at
     for(let j=0;j<7;j++){
      let a=times[j],s=v[0]*a[0]+v[1]*a[1]+v[2]*a[2]
      len=s>=.3420201433256687?len+1:0
      if(len>=3)good=true
      if(s>peak){peak=s;at=a[3]}
     }
     if(good){count[i]++;if(peak>peaks[i].alt)peaks[i]={alt:peak,at}}
    }
   }
   for(let i=0;i<rows.length;i++)if(count[i]*2>=days){
    rows[i].months[m]=1
    if(peaks[i].alt>rows[i].alt)Object.assign(rows[i],peaks[i],{best:m+1})
   }
  }
  if(monthCache19.size>=5)monthCache19.clear()
  monthCache19.set(key,rows)
 }
 const codes=new Set([chosen19||target.code,...twFigs18])
 monthly19=rows.filter(a=>codes.has(a.p.code)).sort((a,b)=>+(b.p.code===(chosen19||target.code))-+(a.p.code===(chosen19||target.code))||a.best-b.best)
 let monthNames=L(Array.from({length:12},(_,i)=>i+1+'月'),'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '))
 function range(a){
  if(a.every(Boolean))return L('全年','All year')
  let groups=[]
  for(let i=0;i<12;i++)if(a[i]&&!a[(i+11)%12]){
    let j=i;while(a[(j+1)%12])j++
    groups.push(monthNames[i]+(j===i?'':' – '+monthNames[j%12]))
  }
  return groups.join(' · ')||L('未達門檻','Below threshold')
 }
 return mode+'<h3>'+year+L(' 年 · 台灣晚間',' · Taiwan evenings')+'</h3>'+sel('tw18',sites.indexOf(site),sites.map((x,i)=>[i,esc(place(x))]))+sel('fig19',chosen19||target.code||'all',[['all',L('常見星座','Popular constellations')],...Object.values(atlas16).sort((a,b)=>title(a).localeCompare(title(b),en?'en':'zh-TW')).map(p=>[p.code,title(p)+' · '+p.code])])+'<p>'+L('每月至少一半的夜晚，星座中心在 20–23 時之間有一小時達到 20° 以上。金色為建議月份，點選可定位到建議日期。','Pattern center ≥ 20° for an hour between 20:00 and 23:00 on at least half the nights. Gold marks a recommended month. Select to visit.')+'</p><div class="monthLegend">'+Array.from({length:12},(_,i)=>'<span>'+(i+1)+'</span>').join('')+'</div>'+monthly19.map(({p,months,at,best},i)=>{
 let m=months[best-1]?best:0,yes=months.some(Boolean)
 return '<button class="season19" '+(yes?'data-a="monthgo:'+i+'"':'disabled')+'><span class="row"><strong>'+esc(title(p))+'</strong><b>'+range(months)+'</b></span><span class="months19">'+Array.from(months,(v,j)=>'<i class="'+(m===j+1?'peak':v?'season':'')+'"></i>').join('')+'</span><small>'+esc(en?p.zh:p.en)+(m?'　·　'+L('推薦 ','Try ')+monthNames[m-1]:'')+'</small></button>'
 }).join('')+'<p>'+L('每半小時取樣。以星座連線中心估算，未計天氣、月光、地形或光害。可在星座圖鑑選其他星座。','Half-hour samples of the pattern center. Clouds, moonlight, terrain and skyglow excluded. Choose more constellations in Atlas.')+'</p>'
}
function gotoMonth19(i){
 let r=monthly19[i];if(!r)return
 let sites=o[4]==='TW'?[o,...cities18.filter(s=>s[6]!==o[6])]:cities18
 let prev=state();o=sites[twSite18]||sites[0];twSite18=-1;utc=false
 locate16(r.p,r.at);trail[trail.length-1]=prev;hist[0]=prev;save('hist',hist)
}
let blocks19=[]
function safe19(x,y,w,h){
 return !blocks19.some(b=>x+w>b.left-6&&x<b.right+6&&y+h>b.top-6&&y<b.bottom+6)
}
function bounds19(){
 blocks19=[]
 for(let el of document.querySelectorAll('header,footer,nav,aside,#hero,#tools,#hint,#pip,#crumb,#journey,#moons19,#status19,#deck,#guide27')){
  if(el.hidden)continue
  let b=el.getBoundingClientRect()
  if(b.width&&b.height)blocks19.push(b)
 }
}
function label19(x,y,w,h,cw,ch){
 let pts=[[x,y],[x,y-70],[x,y+139],[x+w*.6,y],[x-w*.6,y]]
 let best=Infinity,ret=[x,y]
 function consider(a,b){
  a=clamp(a,6,cw-w-6);b=clamp(b,6,ch-h-6)
  if(!safe19(a,b,w,h))return
  let score=(a-x)**2+(b-y)**2
  if(score<best){best=score;ret=[a,b]}
 }
 for(let [a,b] of pts)consider(a,b)
 if(best===Infinity)for(let j=8;j<ch-h;j+=13)for(let i=8;i<cw-w;i+=18)consider(i,j)
 return best===Infinity?null:ret
}
