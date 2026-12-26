const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const ctx=vm.createContext({atob})
for(let name of ['horizons19','lunar'])vm.runInContext(fs.readFileSync(name+'.js','utf8'),ctx)
let count=0,max=0
for(let line of fs.readFileSync('verification/moons22.csv','utf8').trim().split('\n').slice(1)){
 let [index,id,jd,x,y,z]=line.split(',').map(Number),v=ctx.sample19(index,jd-2451545)
 let diff=Math.hypot(v[0]-x,v[1]-y,v[2]-z)
 max=Math.max(max,diff);count++
}
assert.equal(count,1134);assert(max<1.23);console.log(count,max,'km')
