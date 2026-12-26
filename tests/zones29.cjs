// Check time entry against the site's actual parser and IANA support in this runtime.
const fs=require('node:fs'),assert=require('node:assert/strict')
const db=Function(fs.readFileSync('DB.js','utf8')+';return DB')()
const source=fs.readFileSync('app.js','utf8')
const build=Function('o','form','choice',`
const D=86400000,utc=false,draftZone=false,toast=()=>{},L=z=>z,confirm=()=>choice.value
const pad=x=>String(x).padStart(2,'0'),$=k=>({value:form[k.slice(1)]})
${source.slice(source.indexOf('const fmt='),source.indexOf('function angle('))}
${source.slice(source.indexOf('function readTime()'),source.indexOf('function searchBox('))}
return {readTime,parts,fmt}`)
let o=[],form={},choice={value:true}
let {readTime,parts,fmt}=build(o,form,choice)
function enter(a,first=true){
 const [y,month,day,hour,minute,second]=a
 ;[form.y0,form.y1,form.y2,form.y3]=String(y).padStart(4,'0')
 Object.assign(form,{month,day,hour,minute,second});choice.value=first
 return readTime()
}
let zones=new Set(),n=0
for(let x of db.cities){
 assert(Number.isFinite(x[2])&&Math.abs(x[2])<=90&&Number.isFinite(x[3])&&Math.abs(x[3])<=180)
 assert(x[5]);zones.add(x[5])
}
for(let z of zones){
 o[5]=z
 for(let year of [2000,2024,2026,2030])for(let month=0;month<12;month++){
  let ms=Date.UTC(year,month,15,17,42,19),values=parts(ms)
  assert(enter(values)===ms||enter(values,false)===ms,z+' '+ms)
  n++
 }
}
o[5]='America/Chicago'
assert.equal(enter([2026,3,8,2,30,0]),undefined)
assert.equal(enter([2026,11,1,1,30,0]),Date.UTC(2026,10,1,6,30))
assert.equal(enter([2026,11,1,1,30,0],false),Date.UTC(2026,10,1,7,30))
o[5]='Pacific/Apia'
assert.equal(enter([2011,12,30,12,0,0]),undefined)
o[5]='Asia/Kathmandu'
assert.equal(enter([2026,1,1,0,0,0]),Date.UTC(2025,11,31,18,15))
assert(fmt.size<=32)
console.log('PASS',db.cities.length,'cities,',zones.size,'zones,',n,'round trips and 5 boundary cases')
