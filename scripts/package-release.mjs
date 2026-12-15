import {catalog} from './catalog.mjs'
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
const requested=process.argv[2]
const items=catalog().filter(m=>!requested||m.id===requested)
if(!items.length)throw Error('Unknown cartridge')
fs.mkdirSync('dist',{recursive:true})
for(const m of items){
 const info={AppVersion:'2.0.0.0',Title:m.title,Desc:m.description,Author:'Frames from Bharat',License:null,Contact:null,Type:1,FileName:m.entry,Arguments:null,IsAbsolutePath:false,Thumbnail:m.preview,Preview:null}
 execFileSync(process.platform==='win32'?'python':'python3',['scripts/zip.py'],{input:JSON.stringify({m,info})})
 console.log('dist/'+m.zip)
}
