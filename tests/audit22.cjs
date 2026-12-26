const A=require(process.cwd()+'/astro.js'),fs=require('fs'),vm=require('vm')
const read=file=>fs.readFileSync(file+'.js','utf8')
const db=vm.runInNewContext(read('DB')+';DB')
const rows=vm.runInNewContext(read('compare22')+';reference22(A,db)',{A,db,Date})
const iso=x=>new Date(Math.round(x/1000)*1000).toISOString().slice(0,19)+'Z'
let csv=['group,event,reference_UTC,calculation_UTC,error_s,catalog_UTC,catalog_error_s,source']
const urls=vm.runInNewContext(read('compare22')+';sources22')
for(let r of rows)csv.push([['HKO','NASA Dallas','NASA lunar'][r.group],r.key,iso(r.ref),iso(r.calc),r.delta,r.cat?iso(r.cat):'',r.cat?Math.round((r.cat-r.ref)/1000):'',urls[r.group]].join(','))
for(let a of [rows,rows.filter(x=>x.key.startsWith('Moon')),rows.filter(x=>x.key.startsWith('Season')),rows.filter(x=>x.group===1),rows.filter(x=>x.group===2)]){
 let d=a.map(x=>Math.abs(x.delta))
 console.log(a.length,Math.max(...d),d.reduce((u,v)=>u+v)/d.length,a.filter((r,i)=>d[i]===Math.max(...d)).map(x=>x.key),Math.max(0,...a.filter(x=>x.cat).map(x=>Math.abs(Math.round((x.cat-x.ref)/1000)))))
}
if(rows.length!==65)throw Error('count')
if(process.argv[2])fs.writeFileSync(process.argv[2],csv.join('\n')+'\n')
