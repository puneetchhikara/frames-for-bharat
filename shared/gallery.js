import {setup} from './setup.js?v=5381f4cd623c'
const q=s=>document.querySelector(s), list=q('#list')
try {
 const {github,items}=await (await fetch('catalog.json')).json()
 if(github){q('#git').hidden=false;q('#git').href=github}
 const chooser=q('#choice select')
 items.forEach((m,i)=>chooser.add(new Option(m.title,i)))
 q('#choice').hidden=items.length<2
 chooser.onchange=()=>{
   const host=document.createElement('div')
   q('#platform').replaceChildren(host)
   setup(host,items[chooser.selectedIndex],new URL('./',location.href))
 }
 if(items.length)chooser.onchange()
 const search=q('input')
 search.hidden=items.length<2
 function render(){
  list.replaceChildren()
  const results=items.filter(m=>[m.title,m.id,...m.tags].join(' ').toLowerCase().includes(search.value.trim().toLowerCase()))
  q('#count').textContent='/ '+String(results.length).padStart(3,'0')
  list.className=items.length>1?'grid':''
  if(!results.length)list.textContent='No matches. Try a different title or effect.'
  for(const m of results){
   const card=q('template').content.cloneNode(true), el=s=>card.querySelector(s)
   el('img').src=m.dir+m.preview
   el('img').alt='Preview '+m.title
   el('.live').href=el('.art').href=m.dir+m.entry
   el('.num').textContent=m.id.slice(0,3)+'  /  '+m.aspect
   el('h2').textContent=m.title
   el('p').textContent=m.description
   el('.tags').textContent=m.tags.join('   ·   ')
   if(m.download)el('.zip').href=m.download
   else if(location.hostname==='127.0.0.1')el('.zip').href='/local-zip/'+m.zip
   else el('.zip').textContent='Release pending'
   list.append(card)
  }
 }
 search.oninput=render
 render()
}catch{list.textContent='Cannot load the archive. Run npm start locally or reload the hosted gallery.'}
