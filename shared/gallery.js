import {setup} from './setup.js?v=1313f1598b86'
const q=s=>document.querySelector(s), list=q('#list')
const motion=matchMedia('(prefers-reduced-motion: no-preference)')
let active=null
function stopPreview(){
 if(!active)return
 clearTimeout(active.timer)
 clearTimeout(active.idle)
 const {frame}=active
 active=null
 if(!frame)return
 frame.classList.add('leaving')
 const w=frame.contentWindow
 w.dispatchEvent(new w.MouseEvent('mousemove',{clientX:w.innerWidth/2,clientY:w.innerHeight/2}))
 setTimeout(()=>frame.remove(),420)
}
function hoverPreview(link,dir){
 let origin
 function move(e){
  if(!origin)return
  if(active?.link!==link){
   // With reduced motion, require deliberate movement and rest when it stops.
   if(!motion.matches&&Math.hypot(e.clientX-origin.x,e.clientY-origin.y)<10)return
   start()
  }
  if(!motion.matches){
   clearTimeout(active.idle)
   active.idle=setTimeout(stopPreview,4000)
   origin={x:e.clientX,y:e.clientY}
  }
  const rect=link.getBoundingClientRect()
  active.point={clientX:e.clientX-rect.left,clientY:e.clientY-rect.top}
  forward(active)
 }
 function forward(state){
  const w=state.frame?.contentWindow
  if(!w)return
  w.dispatchEvent(new w.PointerEvent('pointermove',state.point))
  w.dispatchEvent(new w.MouseEvent('mousemove',state.point))
 }
 link.onpointerenter=e=>{
  if(e.pointerType==='touch'||navigator.connection?.saveData)return
  stopPreview()
  origin={x:e.clientX,y:e.clientY}
  move(e)
 }
 function start(){
  stopPreview()
  const state=active={link}
  // Ignore brief passes while moving between cards.
  state.timer=setTimeout(()=>{
   const frame=state.frame=document.createElement('iframe')
   frame.className='miniature'
   frame.tabIndex=-1
   frame.setAttribute('aria-hidden','true')
   frame.src=dir+'wallpaper.html?miniature'
   frame.onload=()=>{if(active===state)forward(state)}
   link.append(frame)
  },160)
 }
 link.onpointermove=move
 link.onpointercancel=link.onpointerleave=()=>{origin=null;if(active?.link===link)stopPreview()}
}
motion.addEventListener('change',stopPreview)
document.addEventListener('visibilitychange',stopPreview)
window.addEventListener('pagehide',stopPreview)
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
  stopPreview()
  list.replaceChildren()
  const results=items.filter(m=>[m.title,m.id,...m.tags].join(' ').toLowerCase().includes(search.value.trim().toLowerCase()))
  q('#count').textContent='/ '+String(results.length).padStart(3,'0')
  list.className=items.length>1?'grid':''
  if(!results.length)list.textContent='No matches. Try a different title or effect.'
  for(const m of results){
   const card=q('template').content.cloneNode(true), el=s=>card.querySelector(s)
   el('img').src=m.dir+m.preview+new URL(import.meta.url).search
   el('img').alt='Preview '+m.title
   el('.live').href=el('.art').href=m.dir+m.entry
   hoverPreview(el('.art'),m.dir)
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
