import fs from 'node:fs'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('../', import.meta.url)))
let repo=process.env.GITHUB_REPOSITORY
if(!repo) {
  try { repo=execFileSync('git',['remote','get-url','origin'],{stdio:['ignore','pipe','ignore']}).toString().trim().match(/github\.com[:/]([\w.-]+\/[\w.-]+?)(?:\.git)?$/)?.[1] } catch {}
}
if(repo&&!/^[\w-]+\/[\w.-]+$/.test(repo)) throw Error('Invalid GitHub owner/repository')
export const github=repo?'https://github.com/'+repo:null
const [owner,name]=(repo||'GITHUB_USERNAME/REPO_NAME').split('/')
export const site=process.env.SITE_URL||'https://'+owner+'.github.io/'+(name.toLowerCase()===owner.toLowerCase()+'.github.io'?'':name+'/')
export function catalog(){
 const numbers=new Set()
 return fs.readdirSync('wallpapers',{withFileTypes:true}).filter(d=>d.isDirectory()).map(({name:id})=>{
  const dir='wallpapers/'+id+'/', m=JSON.parse(fs.readFileSync(dir+'manifest.json'))
  const fail=msg=>{throw Error(id+' — '+msg)}
  if(m.schema!==1||m.id!==id||!/^\d{3}-[a-z0-9-]+$/.test(id)||numbers.has(id.slice(0,3)))fail('invalid or repeated number')
  numbers.add(id.slice(0,3))
  if(!/^\d+\.\d+\.\d+$/.test(m.version)||!m.title||!m.description||!Array.isArray(m.tags)||!m.credits||!m.aspect)fail('missing metadata or invalid version')
  if(m.entry!=='index.html'||m.preview!=='preview.webp'||![m.entry,m.preview].every(f=>m.files.includes(f)))fail('missing entry or preview')
  for(const f of [...m.files,'manifest.json']){
   if(!/^[a-zA-Z0-9_/-]+\.(html|js|css|json|webp|avif|woff2|glsl|svg|wasm)$/.test(f)||f.startsWith('/')||!fs.realpathSync(dir+f).startsWith(fs.realpathSync(dir)+path.sep)||!fs.statSync(dir+f).isFile())fail('unsafe asset '+f)
  }
  if(m.inlineImage&&(!m.files.includes(m.inlineImage)||!m.files.includes('assets/source.js')))fail('missing inline image or loader')
  if(fs.statSync(dir+m.preview).size>=150000)fail('preview exceeds 150 KB')
  const tag=id+'-v'+m.version, zip=tag+'.zip'
  return {...m,dir,tag,zip,download:github?github+'/releases/download/'+tag+'/'+zip:null}
 }).sort((a,b)=>b.id.localeCompare(a.id))
}
