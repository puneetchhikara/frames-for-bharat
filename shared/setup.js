export function detectOS(n) {
  const ua=n.userAgent||'', platform=n.userAgentData?.platform||n.platform||''
  if(n.userAgentData?.mobile||/iPhone|iPad|iPod|Android|Mobile/i.test(ua)||(/^Mac/i.test(platform)&&n.maxTouchPoints>1)) return 'mobile'
  if(/^Win/i.test(platform)||/Windows/i.test(ua)) return 'windows'
  if(/^Mac/i.test(platform)||/Macintosh/i.test(ua)) return 'mac'
  return 'other'
}

export function plashLink(url,title){
  return 'plash:add?url='+encodeURIComponent(url)+'&title='+encodeURIComponent(title)
}

export function setup(container,item,base) {
  const os=detectOS(navigator)
  const link=new URL(item.dir+'wallpaper.html',base).href
  const zip=item.download||(location.hostname==='127.0.0.1'?'/local-zip/'+item.zip:null)
  const root=container.attachShadow({mode:'open'})
  root.innerHTML=`<style>
    *{box-sizing:border-box} [hidden]{display:none!important}
    :host{display:block;font:15px/1.5 Arial,sans-serif;color:#d5d6d4}
    .switch,.actions{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
    .switch{background:#111312;border:1px solid #414441;padding:4px;border-radius:10px;width:fit-content}
    button,a{color:#faf9f5;font:inherit;cursor:pointer;text-underline-offset:3px}
    button,.primary{border:0;background:none;padding:9px 16px;border-radius:6px;font-size:14px;font-weight:600}
    button:hover{background:#ffffff10}button[aria-pressed=true]{background:#393d3b;color:#fff}
    .primary{background:#ff633e;color:#161616;text-decoration:none;display:inline-block}
    .primary:hover{background:#ff8062}
    .actions{gap:14px;font-size:14px}.copy{padding:6px 0;font-weight:400;text-decoration:underline}
    p{margin:16px 0;max-width:62ch}a:focus-visible,button:focus-visible{outline:2px solid #ff815d;outline-offset:2px}
    input{width:100%;margin-top:10px;padding:8px}
  </style>
  <div class="switch" role="group" aria-label="Desktop platform">
    <button data-os="mac">macOS</button><button data-os="windows">Windows</button>
  </div>
  <div aria-live="polite">
    <section id="mac">
      <p>Install <a href="https://sindresorhus.com/plash" target="_blank" rel="noopener">Plash ↗</a> on your Mac, then add the wallpaper. If your browser blocks the link, paste the wallpaper URL into Plash.</p>
      <div class="actions"><a class="primary" id="add">Add to Plash ↗</a><button class="copy">Copy wallpaper URL</button><a class="zip">Offline ZIP ↓</a></div>
    </section>
    <section id="windows">
      <p>Install <a href="https://www.rocksdanister.com/lively/" target="_blank" rel="noopener">Lively Wallpaper ↗</a>, then drag the downloaded ZIP into Lively and select it. Leave the ZIP compressed.</p>
      <div class="actions"><a class="primary zip">Download ZIP ↓</a><button class="copy">Copy wallpaper URL</button></div>
    </section>
    <section id="other"><p>Choose your desktop platform above. You can also copy the clean wallpaper link or extract the ZIP and open index.html offline.</p>
      <div class="actions"><button class="primary">Copy wallpaper URL</button><a class="zip">Download ZIP ↓</a></div>
    </section>
  </div>
  <input hidden readonly aria-label="Wallpaper URL">`
  const all=s=>root.querySelectorAll(s)
  root.querySelector('#add').href=plashLink(link,item.title+' · Frames for Bharat')
  for(const a of all('.zip')){if(zip)a.href=zip;else a.hidden=true}
  const field=root.querySelector('input')
  field.value=link
  for(const b of all('.actions button')) b.onclick=async()=>{
    try{await navigator.clipboard.writeText(link);b.textContent='Copied ✓';setTimeout(()=>b.textContent='Copy wallpaper URL',2000)}
    catch{field.hidden=false;field.focus();field.select()}
  }
  function select(id){
    field.hidden=true
    for(const b of all('[data-os]')) b.setAttribute('aria-pressed',String(b.dataset.os===id))
    for(const panel of all('section')) panel.hidden=panel.id!==id
  }
  for(const b of all('[data-os]'))b.onclick=()=>select(b.dataset.os)
  select(os==='mobile'?'other':os)
}
