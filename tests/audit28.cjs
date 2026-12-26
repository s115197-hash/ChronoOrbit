// Run from unpacked website root with Node. --write rebuilds published results.
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const base=process.cwd()+'/',A=require(base+'astro.js'),DB=Function(fs.readFileSync('DB.js','utf8')+';return DB')()
const {checks,ecl,trans}=require(base+'verification/ref28.json'),sky=require(base+'verification/sky28.json')
const hash=a=>crypto.createHash('sha256').update(JSON.stringify(a)).digest('hex')
let audit={catalog:{},groups:{},events:{}},rows=['group,id,epoch,site,model_minus_reference,unit,status,model_kind,reference_kind'],samples={}
const tt=x=>A.AstroTime.FromTerrestrialTime(x),r=Math.round,abs=Math.abs
for(let [key,[n,sig]] of Object.entries(checks)){
 let a=DB[key]
 if(key==='stars')a=a.map(([h,n,x,y,m,_,d])=>[h,n,r(1e6*x),r(1e6*y),r(100*m),r(100*d)])
 if(key==='deep')a=a.map(([h,n,x,y,c,m])=>[h,n,r(1e6*x),r(1e6*y),c,m])
 if(key==='cities')a=a.map(([n,a,x,y,c,z])=>[n,a,r(1e5*x),r(1e5*y),c,z])
 if(!Array.isArray(a))a=Object.entries(a)
 assert.equal(a.length,n,key)
 assert.equal(hash(a),sig,key)
 audit.catalog[key]=n
}
function record(group,id,epoch,site,value,unit,status='paired',model='',ref=''){
 let s=samples[group]??={d:[],counts:{},unit}
 s.counts[status]=(s.counts[status]||0)+1
 if(value!==null){assert(Number.isFinite(value));s.d.push(abs(value))}
 rows.push([group,id,epoch,site,value===null?'':value.toFixed(5),unit,status,model,ref].join(','))
 if(!site)audit.events[id]=[value===null?null:+value.toFixed(2),status,model]
}
assert.equal(DB.phases.length,sky.events.length)
for(let [i,[k,t]] of DB.phases.entries()){
 let [name,ref]=sky.events[i]
 assert.equal(name,k);assert(abs(t-ref)<1)
 record(k.replace(/\d+/g,''),'p'+i,tt(t).date.toISOString(),'',(t-ref)*86400,'s TT','paired',k,name)
}
assert.equal(DB.transits.length,trans.length)
for(let [i,[name,ms]] of DB.transits.entries()){
 let [b,u]=trans[i];assert.equal(b,name);assert(abs(ms-(u+10957.5)*86400000)<1)
 let t=A.SearchTransit(name,new Date(ms-86400000)).peak.ut,paired=abs(t-u)<1
 record(name,'t'+i,new Date(ms).toISOString(),'',paired?(t-u)*86400:null,'s UT',paired?'paired':'unmatched')
}
const cycles=Function(fs.readFileSync('cycles.js','utf8')+';return cycles')()
const returns=Function(fs.readFileSync('return28.js','utf8')+';return passage28')()
const extra=require(base+'verification/extra28.json')
const cometRef=['19860209.4589','19970401.13727','19960501.39481','20200703.65334']
const epoch=str=>Date.UTC(+str.slice(0,4),+str.slice(4,6)-1,1)/86400000+Number(str.slice(6))-1-10957.5
assert.equal(cycles.length,Object.keys(extra).length+4)
for(let [id,k,ms,g,a,b] of cycles){
 const moment=new A.AstroTime(new Date(ms))
 if(g===8){
  let j=Number(k.slice(3)),orbit=returns[j]||DB.comet[j]
  let baseline=(epoch(DB.comet[j][7])-epoch(cometRef[j]))*86400
  assert(abs(epoch(orbit[7])-moment.tt)<2e-8)
  record('comet',id,moment.date.toISOString(),'',(epoch(orbit[7])-epoch(cometRef[j]))*86400,'s TT',j<2?'adopted':'otherEpoch')
  audit.events[id][2]=+baseline.toFixed(2)
 }else{
  assert(abs(moment.tt-extra[id])<1)
  record(g===7?'meteor':'conjunction',id,moment.date.toISOString(),'',(moment.tt-extra[id])*86400,'s TT','paired',g===7?DB.meteor[+k.slice(2)][1]:a+'-'+b)
 }
}

function unit(l,b){
 l*=Math.PI/180;b*=Math.PI/180
 return [Math.cos(l)*Math.cos(b),Math.sin(l)*Math.cos(b),Math.sin(b)]
}
function separation(a,b){
 let l=Math.hypot(...a),m=Math.hypot(...b)
 return 2*Math.asin(Math.min(1,Math.hypot(...a.map((v,i)=>v/l-b[i]/m))/2))*648000/Math.PI
}
for(let [id,[geo,sites]] of Object.entries(sky.bodies)){
 for(let [i,utc] of sky.utc.entries()){
  let t=tt(sky.tt[i]),v=A.GeoVector(id,t,true),time=new Date(utc)
  record('geo',id,utc,'Earth',separation([v.x,v.y,v.z],geo[i]),'arcsec')
  for(let [j,[name,lat,lon]] of sky.sites.entries()){
   let o=new A.Observer(lat,lon,0),p=A.Equator(id,time,o,true,true),h=A.Horizon(time,o,p.ra,p.dec)
   record('local',id,utc,name,separation(unit(h.azimuth,h.altitude),unit(...sites[j][i])),'arcsec')
  }
 }
}
console.log('Catalogs, positions, phases and transits complete')
const kind={P:'partial',T:'total',A:'annular',N:'penumbral',H:'hybrid'}
assert.equal(DB.times.length,ecl.length)
assert.equal(new Set(DB.times.map(x=>x[0])).size,ecl.length)
for(let [i,[id,k,t,dt,date,clock]] of ecl.entries()){
 const [key,c,ms,day,td]=DB.times[i]
 assert.deepEqual([key,c,day,td],[id,k,date,clock])
 assert(abs(ms-((t+10957.5)*86400000-dt*1000))<=1,id)
 const event=(k[0]==='S'?A.SearchGlobalSolarEclipse:A.SearchLunarEclipse)(tt(t-1))
 const paired=abs(event.peak.tt-t)<1,expected=kind[k[2]]
 assert(expected)
 const status=!paired?'unmatched':expected==='hybrid'?'hybrid':event.kind===expected?'paired':'different'
 record(k.slice(0,2),id,date+' '+clock,'',paired?(event.peak.tt-t)*86400:null,'s TT',status,paired?event.kind:'',expected)
}
assert.equal(Object.keys(audit.events).length,16817)
for(let [key,{d,unit,counts}] of Object.entries(samples)){
 d.sort((a,b)=>a-b)
 const quantile=p=>+d[Math.ceil(p*d.length)-1].toFixed(3)
 audit.groups[key]={paired:d.length,p50:quantile(.5),p95:quantile(.95),max:quantile(1),unit,counts}
}
console.log(audit.groups)
// Store the signed residual alone for ordinary matches.
for(const [key,a] of Object.entries(audit.events))if(a[1]==='paired')audit.events[key]=a[0]
const code='const auditData28='+JSON.stringify(audit)+';\n'
for(let [file,s] of [['verification/differences28.csv',rows.join('\n')+'\n'],['results28.js',code]]){
 if(process.argv.includes('--write'))fs.writeFileSync(file,s)
 else assert(hash(fs.readFileSync(file,'utf8'))===hash(s),'Mismatch '+file)
}
console.log(rows.length-1,'comparisons completed')
