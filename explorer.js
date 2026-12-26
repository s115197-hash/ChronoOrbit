'use strict'
const extra18=[],byIndex18={},cities18=[['Taipei','',25.04,121.56,'TW','Asia/Taipei','台北'],['Hehuanshan','',24.14,121.27,'TW','Asia/Taipei','合歡山'],['Kaohsiung','',22.63,120.30,'TW','Asia/Taipei','高雄'],['Taitung','',22.76,121.15,'TW','Asia/Taipei','台東']]
const twFigs18='Ori UMa UMi Cas CMa Cyg Lyr Aql Sco Sgr Leo Tau Gem And Peg Vir Boo Cru'.split(' ')
let twSite18=-1,twEntries18=[],type18=0
function init18(){
 for(let [j,[id,zh,parent,els]] of small18.entries()){
 let p=add({id,zh,en:id,parent,els,extra:true,i:11+j,s:0,alt:(parent?parent+' '+map[parent].zh+' 衛星 moon satellite ':'小行星 矮行星 minor planet ')+({Titan:'泰坦',Europa:'歐羅巴',Io:'伊歐',Triton:'崔頓',Charon:'卡戎',Ceres:'谷神星',Eris:'阋神星',Bennu:'貝努星'}[id]||'')})
 extra18.push(p);byIndex18[p.i]=p
 }
 for(let [id,zh,en,lo,hi] of [['MainBelt','小行星帶','Asteroid Belt',2.1,3.3],['KuiperBelt','古柏帶','Kuiper Belt',30,50]]){
 let p=add({id,zh,en,s:0,i:extra18.length+11,extra:true,belt:true,lo,hi,alt:'帶狀區域 '+(lo>10?'柯伊伯帶 庫伯帶 海王星外':'主帶 main belt')})
 extra18.push(p);byIndex18[p.i]=p
 }
}
function ellipse18(a,e,w,M,i,n){
 let m=wrap(M)*R,E=m
 for(let j=0;j<14;j++)E-=(E-e*Math.sin(E)-m)/(1-e*Math.cos(E))
 let u=a*(Math.cos(E)-e),v=a*Math.sqrt(1-e*e)*Math.sin(E),c=Math.cos(w*R),s=Math.sin(w*R),x=c*u-s*v,y=s*u+c*v
 return [x*Math.cos(n*R)-y*Math.cos(i*R)*Math.sin(n*R),x*Math.sin(n*R)+y*Math.cos(i*R)*Math.cos(n*R),y*Math.sin(i*R)]
}
function world18(p,date,relative=false){
 if(p.belt)return A.HelioVector('Sun',date)
 if(!p.extra)return A.HelioVector(p.id,date)
 let time=new A.AstroTime(date),vec=arr=>new A.Vector(...arr,time),d=time.tt
 if(!p.parent){
 let [epoch,a,e,i,w,n,m]=p.els,days=d+51544.5-epoch
 return A.RotateVector(A.Rotation_ECL_EQJ(),vec(ellipse18(a,e,w,m+days*.9856076686/a**1.5,i,n)))
 }
 let v
 let eph=sample19(p.i,d)
 if(eph)v=vec(scal19(eph,1/A.KM_PER_AU))
 else if(p.parent==='Jupiter')v=A.JupiterMoons(date)[p.id.toLowerCase()]
 else{
 let [a,e,w,m,i,n,period,ra,dec]=p.els
 if(ra==null){let axis=A.RotationAxis(p.parent,date);ra=axis.ra*15;dec=axis.dec}
 let [x,y,z]=ellipse18(a/A.KM_PER_AU,e,w,m+360*d/period,i,n),u=ra*R,b=dec*R
 v=vec([-x*Math.sin(u)-y*Math.cos(u)*Math.sin(b)+z*Math.cos(u)*Math.cos(b),x*Math.cos(u)-y*Math.sin(u)*Math.sin(b)+z*Math.sin(u)*Math.cos(b),y*Math.cos(b)+z*Math.sin(b)])
 }
 if(relative)return v
 let parent=A.HelioVector(p.parent,date)
 return vec([parent.x+v.x,parent.y+v.y,parent.z+v.z])
}
function angle18(p,ms,site){
 let date=new Date(ms),v=world18(p,date),e=A.HelioVector('Earth',date),obs=observer(site),off=A.ObserverVector(date,obs,false)
 let h=A.HorizonFromVector(A.RotateVector(A.Rotation_EQJ_HOR(date,obs),new A.Vector(v.x-e.x-off.x,v.y-e.y-off.y,v.z-e.z-off.z,new A.AstroTime(date))),'normal')
 return {azimuth:h.lon,altitude:h.lat}
}
function info18(p){
 let a=p.belt?null:angle(p),text=row('<h2>'+title(p)+'</h2>',ic('fav','bookmark',L('收藏','Save'),marks.includes(p.id)?'starred':''))+'<p>'+p.en+' · '+p.zh+'</p>'
 if(p.belt)text+=item(L('距太陽約','Approx. solar distance'),p.lo+' – '+p.hi+' AU')+'<p>'+L('這是一片軌道區域。粒子密度與尺寸為示意，切換至地球視角時請選擇帶內天體定位。','An orbital region with illustrative particles. Select a member to locate it in the sky.')+'</p>'
 else{
 if(p.parent)text+=item(L('母行星','Parent body'),title(map[p.parent]))+item(L('軌道半長軸','Semimajor axis'),cn(p.els[0])+' km')+item(L('公轉週期（約）','Approx. period'),({Io:1.769,Europa:3.551,Ganymede:7.155,Callisto:16.689}[p.id]||+p.els[6].toFixed(3))+L(' 日',' days'))
 else text+=item(L('日心距離','Solar distance'),world18(p,new Date(t)).Length().toFixed(3)+' AU')
 text+=item(L('方位角 / 高度角','Az / Alt'),a.azimuth.toFixed(1)+'° / '+a.altitude.toFixed(1)+'°')+'<p>'+L(p.parent?'衛星表面採 NASA 地圖與示意補色。':'表面形狀與材質為示意。',p.parent?'NASA maps with illustrative gap filling.':'Illustrative shape and material.')+' '+L(p.parent&&exact19(t)?'位置採 JPL Horizons 插值。':p.parent==='Jupiter'?'位置由 Astronomy Engine 計算。':'採 JPL 平均或瞬時軌道要素近似，未計長期攝動與光行時。',p.parent&&exact19(t)?'Positions interpolated from JPL Horizons.':p.parent==='Jupiter'?'Jovian positions by Astronomy Engine.':'Approximate JPL orbital elements without long-term perturbations or light-time correction.')+'</p>'
 }
 text+=prim('focus',L('聚焦天體','Focus'),'focus')+(a?btn('look',L('在地球天空定位','Locate in sky'),'compass'):'')
 if(p.parent)text+=infoLinks19(p)+entry('obj:'+map[p.parent].idx,L('返回母行星','Parent')+' · '+title(map[p.parent]),'orbit')
 if(p.belt)text+=members18(p).map(x=>entry('obj:'+x.idx,title(x)+' · '+x.en,'star')).join('')
 return text
}
function solarMenu18(){
 let labels=L(['衛星','小天體','天體帶'],['Moons','Small bodies','Belts'])
 let list=extra18.filter(p=>type18===0?p.parent:type18===1?!p.parent&&!p.belt:p.belt)
 return tabs('set18',labels,type18)+list.map(p=>entry('obj:'+p.idx,'<span>'+title(p)+'　'+sml(p.en)+'<br>'+sml(p.parent?title(map[p.parent]):p.belt?p.lo+' – '+p.hi+' AU':p.els[1].toFixed(2)+' AU')+'</span>','focus')).join('')
}
function tw18(){
 let sites=o[4]==='TW'?[o,...cities18.filter(s=>s[6]!==o[6])]:cities18
 let site=sites[twSite18]||sites[0],z='Asia/Taipei',now=parts(t,z),base=toMS([...now.slice(0,3),10,0,0])-(now[3]<6?D:0)
 let rows=[],night=[]
 for(let i=0;i<=144;i++){
 let ms=base+i*300000
 if(ms>=min&&ms<=max&&angle(map.Sun,ms,site).altitude<=-12)night.push([i,ms,A.Rotation_EQJ_HOR(new Date(ms),observer(site)).rot])
 }
 const hh=i=>(i>=72?L("翌 ","+1 "):"")+clock(parts(base+i*300000,z)).slice(0,5)
 for(let k of new Set([...(atlas16[chosen19]?[chosen19]:target.code?[target.code]:[]),...twFigs18])){
 let p=atlas16[k];if(!p)continue;let best=-90,at=0,segments=[]
 for(let [i,ms,r] of night){
 let alt=Math.asin(clamp(r[0][2]*p.v[0]+r[1][2]*p.v[1]+r[2][2]*p.v[2],-1,1))/R
 if(alt<15)continue
 if(segments.at(-1)?.[1]===i-1)segments.at(-1)[1]=i;else segments.push([i,i])
 if(alt>best){best=alt;at=i}
 }
 rows.push({p,site,best,ms:base+at*300000,at,segments})
 }
 twEntries18=rows.sort((a,b)=>+(b.p===target)-+(a.p===target)||b.best-a.best)
 return '<h3>'+stamp(parts(base,z))+' · UTC+8</h3>'+sel('tw18',sites.indexOf(site),sites.map((x,i)=>[i,esc(place(x))]))+'<p>'+L('18:00 至翌日 06:00，每 5 分鐘取樣。太陽高度 ≤ −12°、星座連線中心 ≥ 15°。點選可到當晚最高的合格時刻。未計雲量、月光、光害及地形。','18:00 to 06:00 next day, sampled every 5 min. Sun ≤ −12°, pattern center ≥ 15°. Select the highest qualifying sample. Weather, moonlight, skyglow and terrain excluded.')+'</p>'+rows.map(({p,best,at,segments},i)=>segments.length?entry('twgo:'+i,'<span>'+title(p)+'　'+sml(hh(at)+' · '+Math.round(best)+'°')+'<br><span class="twRange">'+segments.map(([a,b])=>hh(a)+' – '+hh(b)).join(' · ')+'</span></span>','telescope'):item(title(p),L('當晚未達門檻','Below threshold'))).join('')
}
function members18(p){return (p.lo>10?[map.Pluto]:[]).concat(extra18.filter(x=>!x.parent&&!x.belt&&x.els[1]>=p.lo&&x.els[1]<=p.hi))}
function band18(c,p,X,Y,r,date,txt,hit,tiny){
 let B=!!p,cp=Math.sin(pitch+(B?.37:.42)),cy=Math.cos(yaw),sy=Math.sin(yaw),s=B?r*1.03:r
 for(let region of B?[p]:[map.MainBelt,map.KuiperBelt]){
 let outer=region.lo>10,mid=(region.lo+region.hi)*.5,n=tiny?380:(flying||moving)?(B?2200:760):B?5200:1450
 let rad=a=>B?.79*a/mid:.15+.203*Math.log1p(a*1.7)
 c.save();c.translate(X,Y)
 for(let i=0;i<n;i++){
 let a=region.lo+(region.hi-region.lo)*hazeTable[i+312],q=rad(a)*s,l=hazeTable[i+6311]*tau+yaw+(date-Date.UTC(2000,0,1))/D*.0172021/a**1.5
 let x=q*Math.cos(l),y=-q*cp*Math.sin(l)+s*(hazeTable[i+13500]-.5)*(B?.053:.022)
 c.fillStyle=outer?'#9dd2ff':'#f6ce99';c.globalAlpha=(B?.31:.17)+hazeTable[i+731]*.46
 let rr=.45+hazeTable[i+3000]**6*(B?2.2:.95);c.fillRect(x,y,rr,rr)
 }
 c.restore()
 if(!B){
 let l=outer?2.54:.60,x=X+Math.cos(l)*rad(mid)*s,y=Y-cp*Math.sin(l)*rad(mid)*s
 if(names&&!tiny&&x>28&&x<c.canvas.clientWidth-28&&safe19(x-31,y-16,62,20)){name27(c,txt,x,y,region,14,outer?'#acdfff':'#ffdca8')}
 }
 }
 if(!B)return
 globe(c,X,Y,Math.max(4,r*.047),0,tiny,date)
 if(!tiny&&names)txt(X,Y+r*.047+20,title(map.Sun))
 for(let m of members18(p)){
 let v=A.RotateVector(A.Rotation_EQJ_ECL(),world18(m,date)),k=.79*s/((p.lo+p.hi)*.5)
 let x=X+k*(cy*v.x-sy*v.y),y=Y-k*((sy*v.x+cy*v.y)*cp+v.z*Math.cos(pitch+.37))
 c.fillStyle='#ffdeb2';c.beginPath();c.arc(x,y,tiny?2:4,0,tau);c.fill();if(names&&!tiny)name27(c,txt,x,y-12,m);hit(x,y,15,m)
 }
}
