const load=n=>require('fs').readFileSync(n+'.js','utf8'),A=require(process.cwd()+'/astro.js'),hour14=36e5,rad14=Math.PI/180,observer=o=>new A.Observer(o[2],o[3],0),clamp=(v,l,h)=>Math.max(l,Math.min(h,v))
// Reference NASA Table 4 https://eclipse.gsfc.nasa.gov/OH/tran/TOV2012-Tab04.pdf
console.log('site,latitude,longitude,stage,nasa_utc,model_utc,delta_seconds')
eval(load('DB')+';'+load('theater').split('function relative14')[1].split('function limb14')[0].replace('(a,b){','function relative14(a,b){')+load('events25')+`
let e={k:'Venus',id:'v12',t:Date.UTC(2012,5,6,1,28)}
for(let [city,offset,ref] of [['Tokyo',9,[71049,72833,102939,132955,134730]],['Hong Kong',8,[61149,62942,93129,123121,124852]],['Beijing',8,[61001,62748,93040,123159,124928]]]){
 let pos=DB.cities.find(x=>x[0]===city);if(!pos){console.log(city,'missing');continue}
 let site=['','',+pos[2],+pos[3]]
 let tr=transit25(e,site)
 tr.marks.forEach(({ms,k},i)=>{
  let a=ref[i],b=Date.UTC(2012,5,6,Math.floor(a/10000)-offset,Math.floor(a/100)%100,a%100)
  console.log([city,...site.slice(2),k,new Date(b).toISOString(),new Date(ms).toISOString(),Math.round((ms-b)/1e3)].join(','))
 })
}
`)
