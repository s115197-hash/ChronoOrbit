const fs=require("fs"),vm=require('vm'),assert=require('assert')
let c=vm.createContext({Date,performance,atob,A:require(process.cwd()+'/astro.js'),D:86400000,R:Math.PI/180,wrap:x=>(x%360+360)%360,clamp:(x,l,h)=>Math.min(h,Math.max(x,l)),smooth:x=>Math.max(0,Math.min(1,x)),observer:s=>new c.A.Observer(s[2],s[3],0),map:Object.fromEntries(['Earth','Moon','Jupiter','Saturn','Mars','Neptune','Uranus','Pluto'].map(id=>[id,{zh:id,id,i:'Sun Mercury Venus Earth Mars Jupiter Saturn Uranus Neptune Pluto Moon'.split(' ').indexOf(id)}])),add:p=>c.map[p.id]=p,Image:class{},load:(x,v)=>v,parts:t=>[new Date(t).getUTCFullYear()],L:(v,e)=>c.en?e:v,esc:v=>v,tabs:()=>'',sel:()=>'',place:s=>s[0],title:p=>p.en,en:false,toMS:a=>Date.UTC(a[0],a[1]-1,...a.slice(2)),target:{},tau:Math.PI*2,quality18:{shadow:true},playing:false,yaw:.4,pitch:.2,orbits:true,names:true,globe:(c,X,Y,r,id,tiny,date,view)=>{assert([X,Y,r,id,...view.light].every(Number.isFinite));assert(r>0)},document:{getElementById:()=>null},$:()=>null})
for(let f of ['horizons19.js','lunar.js','orbits18.js','explorer.js','seasons.js','figures.js','atlas.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c)
vm.runInContext("init18();init19();this.unit19=unit19;this.fam=families19;this.sites=cities18;this.fi=figures16;this.at=atlas16",c)
for(let [code,zh,en,altName,lines] of c.fi[0]){
 let sum=[0,0,0]
 for(let i of new Set(lines.flat()))c.vec16(...c.fi[1][i]).forEach((v,j)=>sum[j]+=v)
 c.at[code]={code,zh,en,v:c.unit19(sum)}
}
for(let site of c.sites)for(let y of [2024,2026]){
 c.o=site;c.t=Date.UTC(y,3,14)
 for(let en of [false,true]){
 c.en=en;let html=c.taiwan19();assert(!html.includes('undefined'));assert.equal(html.split('class="season19"').length,19)
 for(let r of vm.runInContext('monthly19',c))if(r.months.some(Boolean))assert(r.best&&r.best===new Date(r.at).getUTCMonth()+1&&r.months[r.best-1])
 }
}
let num=0,ctx=new Proxy({canvas:{clientWidth:1360,clientHeight:900},measureText:()=>({width:50})},{get(o,p){return o[p]||(()=>{})}})
for(let [k,sats] of Object.entries(c.fam))for(let y of [2022,2023,2026,2030,2033])for(let type of ['system','surface','near']){
 for(let sat of sats){
 c.t=Date.UTC(y,3,3);c.target=type=='near'?sat:c.map[k];c.setView19(c.target,type)
 c.system19(ctx,c.map[k],545,405,248,new Date(c.t),false,()=>{},()=>{});num++
 }
}
console.log('Valid family frames',num,'season tables',16)
let a=fs.readFileSync("app.js","utf8")
vm.runInContext(a.slice(a.indexOf("let lastMini17"),a.indexOf("const paths=new Map()")),c)
for(let slow of [true,false]){
 for(let i=0;i<75;i++)vm.runInContext('adapt19(performance.now()-'+(slow?65:5)+')',c)
 let budget=vm.runInContext('budget19',c)
 console.log('adaptive playback budget',budget);assert(slow?budget===48000:budget>48000)
}
for(let root in c.fam){
 let p=c.map[root];c.t=Date.UTC(2026,11,24);c.target=p;c.setView19(p,'system')
 let locations=[]
 for(let compact of [true,false]){
 vm.runInContext('compact19='+compact,c)
 for(let j=0;j<4;j++){
 let coords=[]
 c.system19(ctx,p,545,405,248,new Date(c.t+([0,720000,720000,0][j])),false,()=>{},(x,y,r,b)=>coords.push([x,y,r,b.id]))
 locations.push(JSON.stringify(coords))
 }
 }
 assert(locations[0]!==locations[1]);assert.equal(locations[1],locations[2]);assert.equal(locations[0],locations[3]);assert(locations[0]!==locations[4]);console.log(root,'position, pause, reverse, scale passed')
}
