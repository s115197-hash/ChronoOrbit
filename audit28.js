'use strict'
function diff28(e){
 const v=auditData28.events[e.id]
 if(v===undefined)return ''
 const [d,status,kind]=Array.isArray(v)?v:[v,'paired','']
 const special=status!=='paired',astro=e.g<=2||e.g===6,comet=e.g===8
 const source=astro?'NASA / GSFC':comet?['Marsden & Williams','MPCW','K. Muraoka','Rudenko'][+e.k.slice(3)]:'Skyfield · DE421'
 const u=e.g===6?'UT':'TT'
 const delta=d===null?L('未配對','No match'):(d>0?'+':'')+d.toFixed(2)+' s'
 const caption=status==='adopted'?L('已更新軌道','Orbit updated'):delta
 const info={
  different:()=>L('食相分類不同。保留 NASA 目錄分類，模型判定為','Types differ. NASA classification retained. Model predicts ')+L({total:'全食',partial:'偏食',annular:'環食',penumbral:'半影食'}[kind],kind)+'.',
  hybrid:()=>L('NASA 列為全環食。模型沒有獨立的全環食類別，只比對食甚時刻。','NASA lists a hybrid eclipse. The model has no hybrid class. Only maximum time is compared.'),
  unmatched:()=>L('在目錄時刻前後一天內找不到對應的模型事件。保留目錄資料，請勿以回放判讀接觸時刻。','No model event within one day of the catalog time. Use the catalog and disregard simulated contacts.'),
  adopted:()=>L('改用接近該次近日點的軌道根數。舊版近日點比採用值早 ','Elements updated for this return. The previous perihelion was early by ')+(Math.abs(kind)/3600).toFixed(1)+L(' 小時。這是資料修訂，未獨立驗證整條軌跡。',' h. This is a data update. The full trajectory was not independently verified.'),
  otherEpoch:()=>L('兩組軌道根數的曆元不同。沿用較接近近日點的 JPL 資料。','The element epochs differ. The JPL set nearer perihelion is retained.')
 }
 let note=info[status]?.()||''
 if(e.g===7)note=L('核對太陽視黃經到達指定值的時刻，實際流星雨高峰可能不同。','Checks the apparent solar longitude crossing. Actual shower peaks can differ.')
 if(astro)note+=' '+L('目錄採用 '+u+'。畫面上的 UTC 為近似換算，全球時刻與當地觀測時間可能不同。','Catalog scale is '+u+'. Displayed UTC is approximate. Local circumstances vary.')
 if(!comet&&!astro)note+=' '+L('核對地心視黃經。兩個模型的差值不代表實際觀測誤差。','Geocentric apparent longitudes. Model differences do not measure observational error.')
 return '<details class="audit28 delta28"'+(special?' open':'')+'><summary>'+L('資料核對','Cross-check')+' · '+caption+'</summary><b>'+source+' · '+u+'</b>'+
  (d!==null&&status!=='adopted'?'<p>'+L('模型減參考值。正值表示模型較晚。','Model minus reference. Positive means the model is later.')+'</p>':'')+'<p>'+note+'</p></details>'
}
function auditPanel28(){
 const {groups:g,catalog:c}=auditData28
 function section(z,e,keys,desc,open=false){
  return '<details'+(open?' open':'')+'><summary>'+L(z,e)+'</summary><p>'+desc+'</p>'+keys.map(([k,z,e])=>{
   let a=g[k],unit=a.unit==='arcsec'?'″':' s'
   return '<div class="stat28"><div><b>'+L(z,e)+'</b><small>'+cn(a.paired)+L(' 筆',' pairs')+'</small></div><div><span>P95 '+a.p95+unit+'</span><span>'+L('最大 ','Max ')+a.max+unit+'</span></div></div>'
  }).join('')+'</details>'
 }
 const jump=id=>{let e=events.find(v=>v.id===id);return e?entry('sample:'+e.i,new Date(e.t).getUTCFullYear()+' · '+eventName(e)):''}
 return '<details class="audit28"><summary>'+L('天文資料交叉驗證','Astronomical cross-checks')+' · v2.8</summary><p>'+L('點選事件可查看個別差值。以下統計取絕對值，P95 表示至少 95% 的配對差值不超過此數。','Open any event for its result. P95 is the upper bound for at least 95% of absolute differences among matched samples.')+'</p>'+
 section('月相與行星事件','Phases & planets',[['Moon','四大月相','Moon phases'],['Season','二分二至','Seasons'],['Mars','火星衝日','Mars opposition'],['Retro','火星留','Mars stations'],['JS','木土合相','Jupiter–Saturn'],['conjunction','其他行星合相','Other conjunctions'],['meteor','流星雨參考時刻','Shower markers']],L('2000–2030 年，與 Skyfield 使用 JPL DE421 計算的時刻比對。以地球時 TT 計算秒差。流星雨只核對太陽黃經。','2000–2030, compared with Skyfield using JPL DE421. Differences in TT seconds. Shower markers check solar longitude only.'),true)+
 section('天空方位','Sky positions',[['geo','地心方向','Geocentric'],['local','地平座標','Local sky']],L('2000–2030 年每月取樣。太陽、月球、七大行星與冥王星，對照 DE421。六站包含合歡山與臺北。比較未折射方向的球面角距，單位為角秒。','Monthly, 2000–2030. Sun, Moon, seven planets and Pluto vs DE421. Six sites including Hehuanshan and Taipei. Angular separation in arcseconds before refraction.'))+
 section('日月食與凌日','Eclipses & transits',[['SE','日食','Solar eclipses'],['LE','月食','Lunar eclipses'],['Mercury','水星凌日','Mercury transits'],['Venus','金星凌日','Venus transits']],L('NASA 目錄與模型比較。1–3000 年共 14,365 筆日月食，109 筆分類不同，296 筆全環食單獨處理，13 筆未配對。2000–2030 年的 141 筆食甚最大差約 14.3 秒。凌日採 UT，2854 年金星凌日未配對。','NASA catalog vs model. Of 14,365 eclipses in years 1–3000, 109 differ in type, 296 are hybrid and 13 are unmatched. In 2000–2030 the maximum difference for 141 eclipse maxima was about 14.3 s TT. Transits use UT. The 2854 Venus transit is unmatched.'))+
 '<details><summary>'+L('彗星與星表','Comets & catalogs')+'</summary><p>'+L('哈雷、海爾波普採用當次回歸資料。百武、新智保留接近近日點的 JPL 根數。回放僅作二體近似。','Halley and Hale-Bopp use return-specific elements. Hyakutake and NEOWISE retain near-perihelion JPL elements. Two-body playback is approximate.')+'</p><p>HYG · '+cn(c.stars)+'<br>OpenNGC · '+cn(c.deep)+'<br>GeoNames · '+cn(c.cities)+'</p><p>'+L('已核對來源欄位與匯入結果。星距、星雲形狀與天空亮度仍有不確定性。','Selected import fields checked against source files. Distances, nebula shapes and sky brightness remain approximate.')+'</p></details>'+
 '<h3>'+L('查看範例','Inspect examples')+'</h3>'+jump('SE09539')+jump('SE09561')+jump('com0')+jump('com1')+
 '<p><a target="_blank" rel="noopener noreferrer" href="https://eclipse.gsfc.nasa.gov/SEcat5/SE2001-2100.html">NASA / GSFC</a> · <a target="_blank" rel="noopener noreferrer" href="https://ssd.jpl.nasa.gov/planets/eph_export.html">JPL</a> · <a target="_blank" rel="noopener noreferrer" href="https://rhodesmill.org/skyfield/positions.html">Skyfield</a></p></details>'
}
