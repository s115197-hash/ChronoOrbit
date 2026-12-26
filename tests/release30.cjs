'use strict'
// Run after unpacking, with the site root as the working directory.
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto'),vm=require('node:vm')
const manifest=JSON.parse(fs.readFileSync('verification/manifest30.json','utf8'))
const page=fs.readFileSync('index.html','utf8')
const refs=[...page.matchAll(/(?:href|src)="([^"]+\.(?:js|css))([^"]*)"/g)]
for(let [,path,ver] of refs){
 assert.equal(ver,'?v=3.0',path)
 assert(Object.hasOwn(manifest,path),path)
}
let scripts=0
for(let [file,sum] of Object.entries(manifest)){
 const b=fs.readFileSync(file)
 assert.equal(crypto.createHash('sha256').update(b).digest('hex'),sum,file+' changed')
 if(/\.(js|css)$/.test(file))assert.equal(refs.filter(r=>r[1]===file).length,1,file)
 if(file.endsWith('.js')){new vm.Script(b.toString(),{filename:file});scripts++}
}
assert.equal(refs.at(-1)[1],'app.js')
assert.equal(Object.keys(manifest).filter(s=>s.endsWith('.webp')).length,31)
console.log('PASS',Object.keys(manifest).length,'files,',scripts,'scripts,',refs.length,'unique includes')
assert.equal(refs.at(-2)[1],'publish30.js')
const paths=Object.keys(manifest)
assert.equal(paths.length,84)
for(let name of paths){
 assert(/^(?:assets\/)?[a-zA-Z0-9_.-]+$/.test(name) && !name.startsWith('.'),name)
 assert(fs.lstatSync(name).isFile(),name)
}
if(process.argv.includes('--stage')){
 const path=require('node:path')
 fs.mkdirSync('_site')
 for(let name of paths){
  const dest=path.join('_site',name)
  fs.mkdirSync(path.dirname(dest),{recursive:true})
  fs.copyFileSync(name,dest,fs.constants.COPYFILE_EXCL)
 }
 console.log('PASS staged',paths.length,'files')
}
