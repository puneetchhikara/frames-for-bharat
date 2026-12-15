(async()=>{
 if(window!==top||!/^https?:$/.test(location.protocol))return
 const {items}=await (await fetch('../../catalog.json')).json()
 const item=items.find(m=>location.pathname.includes('/'+m.dir))
 if(!item)return
 const host=document.createElement('div'),root=host.attachShadow({mode:'open'})
 document.body.append(host)
 root.innerHTML=`<style>
 :host{position:fixed;bottom:4%;left:50%;transform:translateX(-50%);z-index:1;transition:opacity .3s;color:white;font:14px Arial,sans-serif}
 :host([quiet]){opacity:0;pointer-events:none}
 div,aside{background:#171917f5;border-radius:12px;box-shadow:0 10px 32px #0003;padding:7px}
 div{display:flex;align-items:center;white-space:nowrap}a,button{font:inherit;color:inherit;border:none;cursor:pointer;background:none;padding:12px;text-decoration:none;border-radius:7px}
 button:hover,a:hover{background:#ffffff15}#use,aside a:first-of-type{background:#ff592f;color:#151515;font-weight:bold}
 aside{max-width:85vw;width:320px;margin:0 auto 10px;padding:20px;line-height:1.55}
 aside a{display:inline-block;text-decoration:underline}aside button{float:right;padding:0 5px;font-size:18px}
 @media(max-width:540px){a,button{padding:11px 8px;font-size:12px}#full{display:none}}
 </style><aside hidden><button aria-label="Close">×</button><strong>Desktop setup</strong><p>Windows · Install Lively once. Drag the ZIP into its window and select the wallpaper. On Mac, extract the ZIP and open the local site in Plash (experimental).</p><a id="get">Download ZIP ↓</a> <a href="https://www.rocksdanister.com/lively/" target="_blank" rel="noopener">Lively ↗</a><a href="https://sindresorhus.com/plash" target="_blank" rel="noopener">Plash ↗</a></aside>
 <div><a href="../../">← Gallery</a><button id="settings">Effects</button><button id="full">Full screen</button><button id="use">Use as wallpaper</button></div>`
 const $=s=>root.querySelector(s),panel=$('aside'),settings=document.querySelector('nav')
 if(item.download)$('#get').href=item.download
 else if(location.hostname==='127.0.0.1')$('#get').href='/local-zip/'+item.zip
 else $('#get').textContent='Release pending'
 let timer
 function wake(){
  host.toggleAttribute('quiet',!!settings&&!settings.hidden)
  clearTimeout(timer)
  timer=setTimeout(()=>{if(panel.hidden&&!host.matches(':hover,:focus-within'))host.setAttribute('quiet','')},3300)
 }
 $('#use').onclick=$('aside button').onclick=()=>{panel.hidden=!panel.hidden;wake()}
 if(settings){
  $('#settings').onclick=()=>{panel.hidden=true;settings.hidden=false;wake()}
  new MutationObserver(wake).observe(settings,{attributes:true,attributeFilter:['hidden']})
 }else $('#settings').hidden=true
 $('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
 document.addEventListener('fullscreenchange',()=>$('#full').textContent=document.fullscreenElement?'Exit full screen':'Full screen')
 for(const ev of ['pointermove','pointerdown','focusin','keydown'])document.addEventListener(ev,e=>{if(e.key==='Escape')panel.hidden=true;wake()})
 wake()
})()
