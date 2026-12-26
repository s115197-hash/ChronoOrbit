// Isolate repeated year filtering and local timestamp conversion, without DOM or rendering.
const fs=require('node:fs'),assert=require('node:assert/strict')
const read=f=>fs.readFileSync(f+'.js','utf8')
const A=require(process.cwd()+'/astro.js'),DB=Function(read('DB')+';return DB')()
const app=read('app'),stability=read('stability23'),release=read('release29')
const bench=Function('A','DB',`
const D=86400000,o=['','',24.14,121.27,'TW','Asia/Taipei'],utc=false,pad=x=>String(x).padStart(2,'0')
${read('cycles')}
function extendEvents(){ for(let [id,k,t,g] of cycles)events.push({id,k,t,g}) }
${app.slice(app.indexOf('const events='),app.indexOf('const eventName='))}
${app.slice(app.indexOf('const fmt='),app.indexOf('function angle('))}
${stability.slice(stability.indexOf('function eventAt23'),stability.indexOf('let cities23'))}
${release.slice(release.indexOf('const years29='),release.indexOf('let pending29'))}
const year=2026
function baseline(){
 return range23(toMS([year,1,1,0,0,0])-D,toMS([year+1,1,1,0,0,0])+D).filter(e=>parts(e.t)[0]===year).map(e=>dateStr(e.t))
}
function cached(){return year23(year).map(labelTime29)}
return {baseline,cached}
`)(A,DB)
const {baseline,cached}=bench
assert.deepEqual(baseline(),cached())
let samples=[[],[]],calls=0
for(let i=-3;i<31;i++)for(let j of [0,1]){
 const k=(i+j)&1,fn=k?cached:baseline,start=performance.now()
 for(let it=0;it<10;it++)calls+=fn().length
 if(i>=0)samples[k].push((performance.now()-start)/10)
}
assert(calls>0)
console.log('Taipei 2026',cached().length,'events, median ms per repeated transform, uncached vs cached:',...samples.map(s=>s.sort((a,b)=>a-b)[15].toFixed(4)))
