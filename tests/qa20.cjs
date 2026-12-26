const fs=require('fs'),vm=require('vm'),A=require(process.cwd()+'/astro.js'),assert=require('assert')
let ctx=vm.createContext({A,Date,Intl,Math,window:{addEventListener(){}},D:86400000,clamp:(v,a,b)=>Math.max(a,Math.min(v,b)),R:Math.PI/180,map:{Sun:{id:'Sun',s:0},Moon:{id:'Moon',s:0}},o:['Hehuanshan','',24.14,121.27,'TW','Asia/Taipei','合歡山'],observer:s=>new A.Observer(s[2],s[3],0)})
let app=fs.readFileSync("app.js","utf8"); vm.runInContext(app.slice(app.indexOf("const fmt="),app.indexOf("function toast(")),ctx)
for(let f of ['optics.js','lessons.js'])vm.runInContext(fs.readFileSync(f,'utf8'),ctx)
for(let year of [2000,2024,2025,2026,2030]){let d=Date.UTC(year,3,20),s=ctx.span20(d,false),ll=s.times.map(x=>ctx.daylight20(x).dur/3600000); console.log(year,ll);assert(ll[1]>ll[3]);for(let j=0;j<12;j++){let p=ctx.span20(Date.UTC(year,j,10),true);assert(p.end-p.start>29*ctx.D&&p.end-p.start<30*ctx.D);p.times.forEach((ms,k)=>assert(Math.abs((A.MoonPhase(new Date(ms))-k*45+540)%360-180)<.001))}}
for(let [lat,lon,z] of [[-33.86,151.2,'Australia/Sydney'],[69.65,18.95,'Europe/Oslo'],[-34.6,-58.4,'America/Argentina/Buenos_Aires']]){
ctx.o=['','',lat,lon,'',z];let s=ctx.span20(Date.UTC(2026,3,20),false),ll=s.times.map(x=>ctx.daylight20(x).dur/3600000);console.log(z,ll);assert(lat*(ll[1]-ll[3])>0)}
