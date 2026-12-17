import assert from 'node:assert/strict'
import fs from 'node:fs'
import {detectOS,plashLink} from '../shared/setup.js'
for(const [client,expected] of [
  [{platform:'Win32'},'windows'],[{userAgentData:{platform:'Windows'}},'windows'],
  [{platform:'MacIntel'},'mac'],[{userAgentData:{platform:'macOS'}},'mac'],
  [{platform:'MacIntel',maxTouchPoints:5},'mobile'],[{userAgent:'Android'},'mobile'],
  [{platform:'Linux'},'other'],[{},'other']
])assert.equal(detectOS(client),expected)
for(const item of JSON.parse(fs.readFileSync('_site/catalog.json')).items){
  const read=f=>fs.readFileSync('_site/'+item.dir+f,'utf8')
  const clean=read('wallpaper.html')
  assert.doesNotMatch(clean,/shared\/overlay|shared\/setup/)
  assert.match(clean,/querySelector\("nav"\)\?\.remove/)
  assert.match(read(item.entry),/type="module" src="..\/..\/shared\/overlay.js\?v=[a-f0-9]+"/)
  const url='https://example.org/repo/'+item.dir+'wallpaper.html'
  const link=new URL(plashLink(url,item.title+' & more'))
  assert.equal(link.protocol,'plash:')
  assert.equal(link.pathname,'add')
  assert.equal(link.searchParams.get('url'),url)
  assert.equal(link.searchParams.get('title'),item.title+' & more')
}
console.log('Platform detection, Plash links and clean player checks passed.')
