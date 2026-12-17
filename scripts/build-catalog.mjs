import {catalog,site,github} from './catalog.mjs'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
const items=catalog()
const out='_site/'
fs.rmSync(out,{recursive:true,force:true})
function put(f,b){fs.mkdirSync(out+f.slice(0,f.lastIndexOf('/')+1),{recursive:true});fs.writeFileSync(out+f,b)}
const json=JSON.stringify({github,items},null,2)+'\n'
fs.writeFileSync('catalog.json',json)
put('catalog.json',json)
const assets=['shared/setup.js','shared/overlay.js','shared/archive.css','shared/gallery.js']
const hash=createHash('sha256')
for(const file of assets)hash.update(fs.readFileSync(file))
const version=hash.digest('hex').slice(0,12)
for(const file of assets)put(file,fs.readFileSync(file,'utf8').replace('./setup.js','./setup.js?v='+version))
put('index.html',fs.readFileSync('index.html','utf8').replace(/shared\/(archive\.css|gallery\.js)/g,'$&?v='+version))
for(const f of ['media/chandramouli.jpg','shared/mark.svg'])put(f,fs.readFileSync(f))
let readme=`# Frames for Bharat

A numbered collection of interactive live wallpapers inspired by Indian mythology. Each frame is a small web project you can explore in a browser or keep offline.

**[Open the gallery](${site})** · [All releases](${github}/releases)

`
for(const m of items){
 for(const f of [...m.files,'manifest.json']){
  let data=fs.readFileSync(m.dir+f)
  if(f===m.entry){
   const html=data.toString()
   // The scene initializes its own controls synchronously. Detach them in wallpaper mode.
   const clean=html.replace('<!-- browser-tools -->','<script>document.querySelector("nav")?.remove()</script>')
   put(m.dir+'wallpaper.html',clean.replace('assets/scene.js"', 'assets/scene.js?v='+version+'"'))
   data=html.replace('<!-- browser-tools -->','<script type="module" src="../../shared/overlay.js?v='+version+'"></script>')
  }
  put(m.dir+f,data)
 }
 const demo=site+m.dir
 const animation='media/'+m.id+'.gif'
 const cover=fs.existsSync(animation)?animation:m.dir+m.preview
 readme+=`## ${m.id.slice(0,3)} / ${m.title}

[![${m.title} live wallpaper](${cover})](${demo})

${m.description}

**[Live preview](${demo})** · [Clean wallpaper](${demo}wallpaper.html) · **[Download offline ZIP](${m.download||'RELEASE_PENDING'})**

_${m.credits}_

`
}
readme+=`## Use a frame

- **Browser** — Open the live preview and choose **Effects**. For offline playback, extract the release ZIP and open \`index.html\`.
- **Windows** — Drag the release ZIP into [Lively Wallpaper](https://www.rocksdanister.com/lively/) and select it.
- **macOS** — Install [Plash](https://sindresorhus.com/plash), open the gallery and choose **macOS → Add to Plash**. You can also paste the clean wallpaper URL into Plash. For offline use, extract the ZIP and add the local site. Native Mac playback is experimental.

Use the numbered ZIP in Releases for a single wallpaper. GitHub’s Source code download contains the repository.

## Development

Run \`npm start\` with Node 22+ and Python 3.10+. No package installation is needed.

[Build and release instructions](CONTRIBUTING.md)
`
fs.writeFileSync('README.md',readme)
console.log(items.length+' cartridge(s) built.',github||'Local preview only. Configure GITHUB_REPOSITORY before publishing.')
