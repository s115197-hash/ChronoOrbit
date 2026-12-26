'use strict'
// Reference times are published to the minute. Convert the HKO calendar from UTC+8
// and the Dallas table from CDT before doing any time differences.
const hk22=[
 '031803 102348 190352 261247','020609 092043 172001 242028',
 '031938 111739 190923 260318','021012 101252 171952 241032',
 '020123 100510 170401 231911 311645','081801 151054 220555 300757',
 '080329 141744 211906 292236','061021 130137 201046 281219',
 '041551 111127 190444 270049','032125 102350 190013 261212',
 '020428 091502 171948 242254','011409 090852 171343 240928 310300']
const sources22=[
 'https://www.hko.gov.hk/tc/gts/astron2026/files/HKO_almanac_2026.pdf',
 'https://science.nasa.gov/eclipses/future-eclipses/eclipse-2024/where-when/',
 'https://science.nasa.gov/solar-system/moon/march-2026-total-lunar-eclipse-your-questions-answered/',
 'https://ssd.jpl.nasa.gov/horizons/']
function reference22(A,db){
 let rows=[],idx=0
 function add(group,key,ref,calc,cat=null){
  if(!Number.isFinite(ref+calc)||cat!==null&&!Number.isFinite(cat))throw Error('Missing reference '+key)
  rows.push({group,key,ref,calc,cat,delta:Math.round((calc-ref)/1000)})
 }
 let table=db.phases.filter(([k])=>/^(Moon|Season)/.test(k)).map(([k,n])=>[k,+A.AstroTime.FromTerrestrialTime(n).date])
 function check(key,ref,calc){
  let rec=table.find(([k,v])=>k===key&&Math.abs(v-ref)<86400000)
  if(!rec)throw Error('Missing catalog time '+key)
  add(0,key,ref,calc,rec[1])
 }
 const hk=(mm,s)=>Date.UTC(2026,mm-1,+s.slice(0,2),+s.slice(2,4)-8,+s.slice(4))
 for(let [m,str] of hk22.entries())for(let s of str.split(' ')){
  let ref=hk(m+1,s),deg=[180,270,0,90][idx++%4]
  check('Moon'+deg,ref,+A.SearchMoonPhase(deg,new Date(ref-86400000),3).date)
 }
 let seasons=A.Seasons(2026)
 ;['202246','211625','230805','220450'].forEach((s,i)=>check('Season'+i*90,hk(i*3+3,s),+seasons[['mar_equinox','jun_solstice','sep_equinox','dec_solstice'][i]].date))
 let site=db.sites.find(p=>p[0]==='Dallas'),sun=A.SearchLocalSolarEclipse(new Date('2024-04-07T18:00Z'),new A.Observer(+site[2],+site[3],0))
 let labels=['first','begin','peak','end','last']
 ;[1223,1340,1342,1344,1502].forEach((v,i)=>add(1,labels[i],Date.UTC(2024,3,8,Math.floor(v/100)+5,v%100),+sun[['partial_begin','total_begin','peak','total_end','partial_end'][i]].time.date))
 let moon=A.SearchLunarEclipse(new Date('2026-03-02T11:34Z'))
 ;[844,950,1104,1203,1317,1423].forEach((v,i)=>add(2,['pen1','first','begin','end','last','pen2'][i],Date.UTC(2026,2,3,Math.floor(v/100),v%100),+moon.peak.date+60000*(i<3?-1:1)*[moon.sd_penum,moon.sd_partial,moon.sd_total][Math.min(i,5-i)]))
 return rows.sort((a,b)=>a.group-b.group||a.ref-b.ref)
}
// The classroom and the event browser use the same instant when a timed entry exists.
function catalog22(key,ms){
 if(typeof events==='undefined')return ms
 return events.find(e=>e.k===key&&Math.abs(e.t-ms)<3600000)?.t??ms
}
function auditPanel22(){
 const rows=reference22(A,DB),fmt=ms=>new Date(Math.round(ms/1000)*1000).toISOString().slice(5,19).replace('T',' ')
 let group=L(['香港天文台 · 2026 月相與節氣','NASA · 2024 達拉斯日全食','NASA · 2026 年 3 月月全食'],['HKO · Phases & seasons 2026','NASA · Dallas solar eclipse 2024','NASA · Lunar eclipse Mar 2026'])
 let html='<details class="audit22"><summary>'+L('星曆核對 · 65 個時刻','Reference check · 65 times')+'</summary><p>'+L('全部換算為 UTC。差值為程式時刻減去公布時刻，正值代表較晚。公開表格精確到分鐘，秒差僅供比對。','All times in UTC. Positive differences are later than the published minute. Seconds show differences, not measurement precision.')+'</p>'
 for(let g=0;g<3;g++){
  let sample=rows.filter(x=>x.group===g),max=Math.max(...sample.map(x=>Math.abs(Math.round(((x.cat??x.calc)-x.ref)/1000))))
  html+='<details><summary>'+group[g]+'</summary><p>'+sample.length+L(' 筆，網站採用時刻最大差 ',' times, largest in-app difference ')+max+' s</p><a rel="noopener" target="_blank" href="'+sources22[g]+'">'+L('查看原始資料 ↗','Reference table ↗')+'</a>'
  for(let r of sample){
   let time=(label,value)=>row(label,fmt(value)+'　'+((value-r.ref)>499?'+':'')+Math.round((value-r.ref)/1000)+' s')
   html+='<section><b>'+(g?phaseLabel(r.key):L(...types[r.key]))+'</b>'+row(L('公布','Published'),fmt(r.ref).slice(0,-3))+time(L('計算','Model'),r.calc)+(r.cat?time(L('採用星曆','Catalog'),r.cat):'')+'</section>'
  }
  html+='</details>'
 }
 return html+'<p>'+L('JPL Horizons 衛星位置抽查涵蓋 21 顆衛星、1,134 個樣本。最大三維插值差為 1.23 公里。星曆比對不代表肉眼能見度。','1,134 JPL Horizons positions across 21 moons. Largest sampled 3D interpolation difference 1.23 km. Visibility depends on observing conditions.')+'</p><a href="'+sources22[3]+'" target="_blank" rel="noopener">JPL Horizons ↗</a></details>'
}
