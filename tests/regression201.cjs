'use strict'
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const A=require(process.cwd()+'/astro.js'),D=86400000
const planets='Sun Mercury Venus Earth Mars Jupiter Saturn Uranus Neptune Pluto Moon'.split(' ')
let site=['Hehuanshan','',24.14,121.27,'TW','Asia/Taipei','合歡山']
let op='source-over',alpha=1,stack=[],draws=0
const c={save(){stack.push([op,alpha])},restore(){if(stack.length)[op,alpha]=stack.pop()},set globalCompositeOperation(v){op=v},set globalAlpha(v){alpha=v},fillRect(){},beginPath(){},arc(){},fill(){},stroke(){},moveTo(){},lineTo(){}}
const read=f=>fs.readFileSync(f,'utf8')
let v=vm.createContext({Date,Math,A,D,document:{createElement:()=>({})},R:Math.PI/180,t:Date.UTC(2026,11,25,13),o:site,observer:s=>new A.Observer(s[2],s[3],0),wrap:x=>(x%360+360)%360,clamp:(x,a,b)=>Math.min(b,Math.max(x,a)),smooth:x=>Math.min(1,Math.max(0,x)),planets,map:Object.fromEntries(planets.map((id,i)=>[id,{id,s:0,i}])),ground:true,grid:false,names:false,az:182,alt:34.1,fov:104,mobile:()=>true,safe19:()=>false,load:(k,d)=>d})
const app=read('app.js')
vm.runInContext(app.slice(app.indexOf('function angle('),app.indexOf('function toast(')),v)
vm.runInContext(read('air.js'),v)
vm.runInContext('initAir15();',v)
Object.assign(v,{atmosphere15(){},paint16(){},hills15(){},halo(){},orientation20(){return {rot:0,light:0}},target:v.map.Earth,objects:Array(5081).fill({m:99,ra:0,dec:0}),face20(ctx,x,y,r,lit){assert(Number.isFinite(lit)&&lit>=0&&lit<=1);assert.equal(lit,A.Illumination('Moon',new Date(v.t)).phase_fraction);assert.equal(op,'screen');draws++}})
function check(tiny){
 let w=tiny?260:1280,h=tiny?150:765
 v.paintSky15({c,w,h,X:w*.44,Y:h/2,W:w*.69,H:h*.8,tiny,top:0,bottom:h,date:new Date(v.t),dot(){},ball(){},txt(){},hit(){}})
 assert.equal(op,'source-over');assert.equal(alpha,1);assert.equal(stack.length,0)
}
check(false);check(true);console.log('matched case',draws,'moon draws')
for(let k=0;k<720;k++){v.t+=3600000;let m=v.angle(v.map.Moon);v.az=m.azimuth;v.alt=Math.max(0,m.altitude);check(false);check(true)}
assert(draws>500)
console.log('passed 1440 hourly sky renders (instrumented), total Moon passes',draws)
let saved=v.face20;v.face20=()=>{throw new Error('interruption')};v.t=Date.UTC(2026,11,25,13);v.az=v.angle(v.map.Moon).azimuth;v.alt=v.angle(v.map.Moon).altitude
assert.throws(()=>check(false),/interruption/);assert.equal(op,'source-over');assert.equal(alpha,1);assert.equal(stack.length,0)
v.face20=saved;check(true);check(false);console.log('passed fault recovery')
