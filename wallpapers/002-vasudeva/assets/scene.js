const canvas=document.querySelector('canvas'),c=canvas.getContext('2d',{alpha:false}),panel=document.querySelector('nav')
const defaults={},o={},inputs={}
for(const [key,name,v,max] of settings){
 if(v===undefined){document.querySelector('main').insertAdjacentHTML('beforeend','<h4>'+name+'</h4>');continue}
 defaults[key]=v
 let row=document.createElement('label')
 row.innerHTML='<span>'+name+'</span>'+(Array.isArray(max)?'<select>'+max.map((label,i)=>'<option value="'+i+'">'+label+'</option>').join('')+'</select>':max?'<input type="range" min="0" max="'+max+'"><output></output>':'<input type="checkbox">')
 document.querySelector('main').append(row)
 let i=inputs[key]=row.querySelector('input,select')
 if(key==='stars')i.max=300
 i.oninput=()=>{set(key,key==='stars'&&+i.value>150?150+Math.round((+i.value-150)*350/150):max?+i.value:i.checked);try{localStorage.setItem('vasudeva.4',JSON.stringify(o))}catch{}}
}
function maxStar(v){return Math.min(500,Math.max(0,Math.round(v)||0))}
function set(k,v){
 const i=inputs[k];if(!i)return
 if(k==='view'){o.view=[0,1,2].includes(+v)?+v:0;i.value=o.view;return}
 if(k==='dark'){
  panel.classList.toggle('night',!!v)
  for(const name of ['night','nightnebula'])inputs[name].parentElement.style.display=v?'flex':'none'
  inputs.nebula.parentElement.style.display=v?'none':'flex'
 }
 if(k==='stars'){
  o[k]=maxStar(v);i.value=o[k]<=150?o[k]:150+(o[k]-150)*150/350
  i.nextElementSibling.value=o[k];i.setAttribute('aria-valuetext',String(o[k]));return
 }
 if(i.type==='checkbox')o[k]=i.checked=!!v
 else{i.value=v;o[k]=+i.value;i.nextElementSibling.value=i.value}
}
function apply(obj){for(const k in defaults)set(k,obj[k]??defaults[k])}
apply(defaults)
const miniature=location.search==='?miniature'&&window.frameElement
if(miniature)apply({speed:65,depth:135})
else try{const saved=localStorage.getItem('vasudeva.4');if(saved)apply(JSON.parse(saved))
 else{
  const previous=localStorage.getItem('vasudeva.3')||localStorage.getItem('vasudeva.2')
  if(previous)apply({...JSON.parse(previous),view:defaults.view,dark:defaults.dark,speed:defaults.speed,original:false})
 }}catch{}
document.querySelector('#reset').onclick=()=>{apply(defaults);try{localStorage.setItem('vasudeva.4',JSON.stringify(defaults))}catch{}}
let paused=false
window.wallpaperPropertyListener={applyUserProperties(props){for(let k in props)set(k,props[k].value)}}
window.livelyPropertyListener=set
window.wallpaperPlaybackListener={setPaused(v){paused=v}}
onkeydown=e=>{if(e.key.toLowerCase()==='h')panel.hidden=!panel.hidden;if(e.key==='Escape')panel.hidden=true}
canvas.onclick=e=>panel.hidden=!(panel.hidden&&e.clientX<240&&e.clientY<110)
const {PI,sin,cos,exp,pow,abs,min,max,sqrt,log}=Math,T=2*PI
let seed=1002
function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
function surface(w,h){let a=document.createElement('canvas');a.width=w;a.height=h;return a.getContext('2d')}
function bloom(ctx,x,y,r,col,a=1){
 let g=ctx.createRadialGradient(x,y,0,x,y,r)
 for(let [p,f] of [[0,1],[.1,.65],[.35,.24],[.7,.05],[1,0]])g.addColorStop(p,'rgba('+col+','+a*f+')')
 ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)
}
function spiral(){
 const g=surface(1100,1100);g.translate(550,550);g.globalCompositeOperation='lighter'
 const colors=['#99c4ff','#adc3ff','#ee90be','#ffe4b2','#ece9ff']
 bloom(g,0,0,510,'77,100,212',.23)
 for(let i=0;i<97000;i++){
  let d=rand(),r=490*d,a=log(.055+d)*3+(i%2)*PI+(rand()+rand()-1)*(.35+d*.45)+sin(26*d)*.074
  if(i%4===0)a=rand()*T
  let x=r*cos(a),y=r*sin(a),s=.65+rand()**6*3
  g.fillStyle=colors[Math.floor(rand()*5)];g.globalAlpha=(1-d)**1.3*(.13+rand()*.7)
  g.fillRect(x,y,s,s)
 }
 g.globalAlpha=1;bloom(g,0,0,175,'255,165,90');bloom(g,0,0,60,'255,231,178')
 return g.canvas
}
function cloud(){
 const moon=surface(1536,864),mist=moon.createImageData(1536,864),g=surface(1536,864),im=g.createImageData(1536,864),grid=Float32Array.from({length:65536},rand)
 function n(x,y){
  let a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b;u*=u*(3-2*u);v*=v*(3-2*v)
  let i=(a+b*256)&65535
  return (grid[i]*(1-u)+grid[(i+1)&65535]*u)*(1-v)+(grid[(i+256)&65535]*(1-u)+grid[(i+257)&65535]*u)*v
 }
 for(let y=0,j=0;y<864;y++)for(let x=0;x<1536;x++){
  let u=x/1536,v=y/864,h=n(5*u,5*v),a=u*6+h,b=v*4+n(u*3,v*3),f=0,w=.58
  for(let i=0;i<8;i++){f+=w*n(a,b);w*=.54;a=a*2.09+20;b*=2.07}
  let z=(v-.69+.58*u+(h-.5)*.32+(f-.6)*.21),m=exp(-32*z*z)*(max(0,f-.29)**2)*1.85
  let hue=n(8*u+3,6*v),rose=max(0,1-abs(hue-.32)*5)
  mist.data[j]=m*(94+35*rose);mist.data[j+1]=m*(108+27*hue);mist.data[j+2]=m*(134+13*hue);mist.data[j+3]=255
  im.data[j++]=m*(46+190*rose);im.data[j++]=m*(64+135*hue);im.data[j++]=m*(170+65*hue);im.data[j++]=255
 }
 moon.putImageData(mist,0,0);nightClouds=moon.canvas;g.putImageData(im,0,0);return g.canvas
}
const star=()=>[rand(),rand(),rand()**5,rand()*T,rand()]
const stars=Array.from({length:3300},star),motes=stars.slice(2700,3000)
let W,H,s,X,Y,px=0,py=0,dx=0,dy=0,time=0,last=0
function resize(){
 let d=min(devicePixelRatio||1,3840/innerWidth,2400/innerHeight)
 W=canvas.width=Math.round(innerWidth*d);H=canvas.height=Math.round(innerHeight*d)
 s=min(H/1504,W/1430);X=min(W-2540*s,max(-1220*s,W*.735-1975*s));Y=(H-1504*s)/2
}
onresize=resize;resize()
onpointermove=e=>{dx=e.clientX/innerWidth*2-1;dy=e.clientY/innerHeight*2-1}
document.onmouseleave=()=>{dx=dy=0}
// Mapping from animation coordinates to pixels of the square source.
const detailMap=[2.719903,.000607,.001006,2.723675,-2961.699-576,-277.528-1024]
let portrait
function preparePortrait(detail){
 const g=surface(detail.width,detail.height)
 g.setTransform(...detailMap)
 g.drawImage(lord,0,0)
 g.resetTransform()
 // Preserve the transparent silhouette, including the spaces between the crown teeth.
 g.globalCompositeOperation='source-atop'
 g.drawImage(detail,0,0)
 return g.canvas
}
function drawFigure(){
 if(!portrait){c.drawImage(lord,1280,400,1180,920,1280,400,1180,920);return}
 c.save()
 const m=new DOMMatrix(detailMap).inverse()
 c.transform(m.a,m.b,m.c,m.d,m.e,m.f)
 c.drawImage(portrait,0,0)
 c.restore()
}
let orbitWorlds,lord,worlds,glass,sky,original,clouds,disk
function flare(x,y,r,alpha){
 c.save();c.translate(x,y);c.globalAlpha*=alpha;bloom(c,0,0,r*1.6,'255,182,95',.55)
 c.fillStyle='#fff5d7';c.beginPath()
 for(let i=0;i<4;i++){c.moveTo(0,-r);c.quadraticCurveTo(0,0,r,0);c.lineTo(0,0);c.rotate(PI/2)}c.fill();c.restore()
}
function galaxy(x,y,r,angle,t){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(1,.43);c.rotate(t*.009);c.drawImage(o.dark&&o.night?nightDisk:disk,-r,-r,r*2,r*2);c.restore()
}
// Cache the painted sky and the ambient reflections only when night is used.
let moonSky,nightClouds,nightDisk,nightWorlds,nightOrbit,nightGlass
function moonlit(source){
 const g=surface(source.width,source.height)
 g.filter='saturate(67%) brightness(92%)'
 g.drawImage(source,0,0);g.filter='none'
 const wash=g.createLinearGradient(0,0,0,source.height)
 wash.addColorStop(0,'rgba(174,208,215,.16)')
 wash.addColorStop(.5,'rgba(104,136,151,.09)')
 wash.addColorStop(1,'rgba(112,95,132,.12)')
 g.globalCompositeOperation='source-atop';g.fillStyle=wash;g.fillRect(0,0,source.width,source.height)
 return g.canvas
}
function prepareNight(){
 const g=surface(sky.width,sky.height)
 // Extract the darker brush strokes as pale ridges above an ink base.
 g.filter='grayscale(1) invert(1) contrast(176%) brightness(76%)'
 g.drawImage(sky,0,0)
 if(!('filter' in CanvasRenderingContext2D.prototype)){
  g.globalCompositeOperation='difference';g.fillStyle='#fff';g.fillRect(0,0,sky.width,sky.height)
 }
 g.filter='none'
 g.globalCompositeOperation='multiply'
 const tone=g.createLinearGradient(0,0,0,sky.height)
 tone.addColorStop(0,'#637f93');tone.addColorStop(.47,'#425971');tone.addColorStop(1,'#232236')
 g.fillStyle=tone;g.fillRect(0,0,sky.width,sky.height)
 g.globalCompositeOperation='lighter';g.fillStyle='#060a11';g.fillRect(0,0,sky.width,sky.height)
 moonSky=g.canvas
 nightWorlds=moonlit(worlds);nightOrbit=moonlit(orbitWorlds);nightGlass=moonlit(glass)
 const spiralLight=surface(disk.width,disk.height)
 spiralLight.filter='saturate(22%)';spiralLight.drawImage(disk,0,0);nightDisk=spiralLight.canvas
}
function heavens(t,s,X,Y){
 c.save()
 c.fillStyle='#cdd2d6';c.fillRect(0,0,W,H)
 // Hold the painted cloud bank behind the figure, even on wide displays.
 const close=o.view===1,orbit=o.view===2
 let f=max(W/2687,H/1504,close?s:0)*(orbit?1.48:1.08)
 let left=min(0,max(W-2687*f,X+1975*s-1975*f+px*46*s))
 let top=min(0,max(H-1504*f,Y+650*s-650*f+py*30*s))
 c.drawImage(sky,left,top,2687*f,1504*f)
 const night=o.dark?o.night/100:0
 if(night){
    if(!moonSky)prepareNight()
    c.globalAlpha=1-(1-night)**3
    c.drawImage(moonSky,left,top,2687*f,1504*f)
    c.globalAlpha=night**5*.5;c.fillStyle='#01030a';c.fillRect(0,0,W,H)
    c.globalAlpha=1
 }
 c.save();c.translate(X+px*32*s,Y+py*22*s);c.scale(s,s)
 c.globalCompositeOperation='screen';c.globalAlpha=.43*(1-night)**2
 bloom(c,1780,560,490,'255,249,229')
 if(night){
  c.globalAlpha=night*(1-.78*night**5)
  c.translate(1920+sin(t*.06)*18,325);c.rotate(.32);c.scale(.65,1.6)
  bloom(c,0,0,600,'126,158,170',.43)
 }
 c.restore()

 s=min(H/1504,W/1430)
 c.globalCompositeOperation='lighter';c.globalAlpha=(o.dark?o.nightnebula:o.nebula)/100
 c.drawImage(o.dark?nightClouds:clouds,-W*.055+px*26*s+sin(.04*t)*8*s,-H*.055+py*26*s,W*1.11,H*1.11)
 if(o.galaxy){
  c.globalAlpha=.28+.19*night;galaxy((orbit?.151:close?.213:.267)*W+px*s*37,(orbit?.30:close?.234:.485)*H+py*s*28,155*s,-.39,t)
  c.globalAlpha=.23+.14*night;galaxy((orbit?.84:.439)*W+px*s*24,(orbit?.71:close?.125:.263)*H+py*s*21,55*s,.53,-t)
 }
 c.translate(15*px*s,12*py*s);c.globalCompositeOperation="source-over"
 for(let i=0;i<o.stars*16;i++){
  let [u,v,k,a,b]=stars[i],x=(u*1.06-.03)*W,y=(v*1.06-.03)*H,r=max(.58,(.72+1.65*k)*s)
  c.globalAlpha=(.25+.17*sin(a+t*(.5+b))+.46*k)
  if(night){r*=.79;c.globalAlpha*=.72+.19*cos(a+t*.68)}
  c.fillStyle=night?(b>.80?'#d9c59b':'#e8e4d8'):(b>.85?'#ffefd2':'#ffffff')
  if(r<1)c.fillRect(x-r,y-r,2*r,2*r)
  else{c.beginPath();c.arc(x,y,r,0,T);c.fill()}
  if(night&&k>.81)bloom(c,x,y,6*s,'222,219,205',.36)
  if(k>.95)flare(x,y,(night?6:11)*s,night?.45:.8)
 }
 c.restore()
}
function dust(t,front){
 c.save();c.globalCompositeOperation='lighter'
 for(let i=0;i<o.dust*2;i++){
  let [u,v,k,a,b]=motes[i]
  if((b<o.front*.01)!==front)continue
  let z=front?2.2:1,x=(u*W+sin(t*.14+a)*25*s-px*32*z*s),y=((v+12-t*(.003+k*.006)*z)%1+1)%1*H-py*18*z*s
  c.globalAlpha=(.36+.22*sin(t+a))*min(1,max(0,min(y,H-y)/(.08*H)))
  if(o.dark)c.globalAlpha*=.65
  bloom(c,x,y,(4+k*9)*z*s,o.dark?'217,210,187':'255,193,100',.85)
  c.fillStyle='#ffe7a5';c.beginPath();c.arc(x,y,(.9+k)*s*z,0,T);c.fill()
 }
 c.restore()
}
function ring(x,y,r,a=0,b=T){c.beginPath();c.arc(x,y,r,a,b);c.stroke()}
function mandala(t){
 // Fitted to the outer crown teeth in the 2687 x 1504 foreground.
 // The inner rim stays registered while the raised layers shift slightly.
 c.save();c.translate(2090.32,593.93);c.rotate(.3955)
 const ct=.779,st=sqrt(1-ct*ct),lens=1120
 const offset=ct*st*107**2/lens
 function point(a,r,z=0){
  const x=cos(a)*r,y=sin(a)*r,k=lens/(lens-x*st-z*ct)
  return [((x*ct-z*st-offset)+z*px*.16)*k,(y+z*py*.13)*k]
 }
 const sweep=t*.47-.9
 function lustre(a){return pow(.5+.5*cos(a-sweep),22)+.5*pow(.5-.5*cos(a-sweep),28)}
 const metal=c.createLinearGradient(-140,-153,131,164)
 const midnight=o.dark&&o.night>24
 const colors=midnight?['#8db0ae','#ecdfc5','#bfa57b','#e3d1ab','#80a7a8','#d9c59b']:
 ['#15385e','#086a78','#152964','#126779','#16406a','#188889']
 colors.forEach((color,i)=>metal.addColorStop(i/5,color))
 c.lineJoin='round';c.lineCap='round'
 c.save();c.scale(ct,1);bloom(c,0,0,292,'255,178,54',.32);c.restore()
 function wire(width,alpha,style=metal){
  if(style===metal){
   c.globalAlpha=alpha*.47;c.strokeStyle=midnight?'#071632':'#e6ffff';c.lineWidth=width+1.3;c.stroke()
  }
  c.globalAlpha=alpha;c.strokeStyle=style;c.lineWidth=width*1.13;c.stroke()
 }
 function rim(r,z,w,opacity){
  c.beginPath()
  for(let j=0;j<144;j++)c.lineTo(...point(j*T/144,r,z))
  c.closePath();wire(w,opacity)
 }
 function petals(n,angle,root,tip,width,z,opacity){
  for(let i=0;i<n;i++){
   const a=angle+i*T/n,g=lustre(a),span=tip-root
   c.beginPath();c.moveTo(...point(a,root,z))
   for(const side of [1,-1]){
    const q=a+side*width
    c.bezierCurveTo(...point(q,root+span*(side>0?.36:.71),z+9),
     ...point(q,root+span*(side>0?.71:.36),z+9),...point(a,side>0?tip:root,z))
   }
   c.fillStyle=metal;c.globalAlpha=.045+.12*g;c.fill()
   wire(1.18,opacity)
   if(g>.03)wire(1.3,g*.42,'#fffde1')
   if(n===16){
    c.beginPath();c.moveTo(...point(a,root+12,z))
    c.lineTo(...point(a+.063,tip-30,z+8));c.lineTo(...point(a,tip-9,z))
    c.lineTo(...point(a-.063,tip-30,z+8));c.closePath();wire(.92,.63)
   }
  }
 }
 rim(196,-10,1,.54);rim(189,-10,1.4,.88)
 petals(32,-t*.025,147,188,.117,-9,.64)
 for(let i=0;i<96;i++){
  const a=i*T/96-t*.025
  c.beginPath();c.moveTo(...point(a,196,-10));c.lineTo(...point(a,i%3?199:205,-10));wire(1,.75)
 }
 petals(16,t*.037,119,173,.245,2,.94)
 rim(136,0,1.1,.71);rim(132,0,1.4,.81)
 c.save();c.beginPath();c.rect(-260,-260,520,520)
 for(let i=0;i<=144;i++){
  const p=point(i*T/144,113,0)
  if(i===0)c.moveTo(...p);else c.lineTo(...p)
 }
 c.closePath();c.clip('evenodd')
 for(let j=0;j<4;j++){
  c.beginPath()
  for(let i=0;i<3;i++)c.lineTo(...point(T*i/3+j*PI/6-.018*t,132,0))
  c.closePath();wire(1,.44)
 }
 c.restore();rim(107,0,1.55,.97);rim(111,0,.9,.73)
 for(let i=0;i<16;i++){
  const a=i*T/16-t*.025,g=lustre(a)
  const [x,y]=point(a,201,-10)
  c.globalAlpha=.95;c.fillStyle=midnight?'#e5d8bc':'#184863';c.beginPath();c.arc(x,y,1.25+.6*g,0,T);c.fill()
  if(g>.16)flare(x,y,2+g*6,g*.44)
 }
 c.restore()
}
function cluster(){
 c.moveTo(1300,700);c.lineTo(1655,700);c.lineTo(1655,720);c.lineTo(1714,720);c.lineTo(1714,870);c.lineTo(2220,835);c.lineTo(2260,704);c.lineTo(2489,704);c.lineTo(2489,1408);c.lineTo(1300,1408);c.closePath()
}
function orbitalScene(t){
 // Separate the iridescent worlds from the figure and light the orbital paths.
 c.save();c.translate(1880+px*34,819+py*25)
 const night=o.dark&&o.night>24
 for(let j=0;j<2;j++){
  c.save();c.rotate(-.36+j*.085+py*.024)
  const a=906-j*82,b=225+j*86
  c.beginPath();c.ellipse(0,0,a,b,0,0,T)
  c.strokeStyle=night?'#cbbb9d':'#264767';c.globalAlpha=j?.23:.39;c.lineWidth=1.15;c.stroke()
  for(let k=0;k<3;k++){
   let angle=(j?-.074:.105)*t+k*T/3+j*.7
   const x=a*cos(angle),y=b*sin(angle)
   c.globalAlpha=.8;c.fillStyle=night?'#ffdfaa':'#876039'
   c.beginPath();c.arc(x,y,k?2:4,0,T);c.fill()
   flare(x,y,k?7:19,.9)
  }
  c.restore()
 }
 c.restore()
 c.save();c.translate(1309+px*22,243+py*17+sin(t*.32)*7)
 c.drawImage(o.dark&&o.night?nightOrbit:orbitWorlds,0,0,1176,1175)
 c.restore()
}
function framing(){return {s,X,Y}}
function scene(t){
 let {s,X,Y}=framing()
 if(o.view===1){
  // Frame the crown and raised hand in the same shot as the showcase.
  s=min(H/695,W/1070)
  X=W*.5-1920*s;Y=H*.405-545*s
 }
 if(o.view===2){
  s=min(H/1270,W/1400)
  X=W*.5-1880*s;Y=H*.50-822*s
 }
 heavens(t,s,X,Y)
 c.save();c.translate(X,Y);c.scale(s,s)
 const rise=o.float?sin(t*.41)*8:0,fx=-px*8,fy=rise-py*6
 if(o.view===2)orbitalScene(t)
 else{
 c.save();c.translate(fx,fy)
 // Keep the world carrying the lotus locked to the stem.
 c.save();c.beginPath();cluster();c.clip()
 c.drawImage(o.dark&&o.night?nightWorlds:worlds,0,0);c.restore()
 c.restore()
 c.save();c.translate(px*22,py*17+sin(.26*t)*5)
 c.beginPath();c.rect(1290,220,1210,1190);cluster();c.clip('evenodd')
 c.drawImage(o.dark&&o.night?nightWorlds:worlds,0,0);c.restore()
 }
 c.restore();dust(t,false)
 c.save();c.translate(X,Y);c.scale(s,s)
 c.save();c.translate(fx,fy)
 if(o.halo)mandala(t)
 drawFigure()
 if(o.glow){
  c.globalCompositeOperation='lighter'
  let pulse=.75+.2*sin(t*1.7)
  bloom(c,2352,511,138,'255,155,48',pulse*.77)
  flare(2352,502,27,pulse*.6)
  for(let i=0;i<32;i++){
   let a=i*T/32+t*1.1
   flare(2352+cos(a)*64,511+sin(a)*9,1+i%3,.33)
  }
  bloom(c,1632,738,58,o.dark?'225,160,149':'255,104,66',o.dark?pulse*.56:pulse)
  for(let i=0;i<9;i++){
   let h=(t*17+i*8)%72;flare(1632+sin(t+i)*h*.26,732-h,6,1-h/72)
  }
 }
 c.restore()
 if(o.bubbles){
  for(let [x,y,r,z] of [[1290,1020,30,1],[1705,390,25,.7],[2130,1180,43,1.4],[1850,1066,21,1.1],[2430,1070,17,.9],[1230,680,12,.6],[1510,1130,12,1.6]]){
   let a=x-z*px*49+sin(t*.23+x)*12,b=y-z*py*36+cos(t*.3+x)*17
   c.drawImage(o.dark&&o.night?nightGlass:glass,1606,1120,268,268,a-r,b-r,2*r,2*r)
  }
 }
 c.restore();dust(t,true)

}
function corners(t){
 let d=new Date(),fmt=options=>new Intl.DateTimeFormat('en-US',{timeZone:o.india?'Asia/Kolkata':undefined,...options}).format(d)
 let u=min(W/1140,H/680)*o.size/100
 if(!u)return
 const cool=o.dark&&o.night>24
 const ink=cool?'#e2eff5':'#14253a',accent=cool?'#97c6cf':'#81421f'
 c.save();c.translate(W*.035,H*.059);c.scale(u,u)
 c.strokeStyle=accent;c.fillStyle=ink;c.lineWidth=.8
 if(o.title){
  c.save();c.rotate(t*.065)
  ring(0,0,13);ring(0,0,4)
  for(let i=0;i<12;i++){c.rotate(T/12);c.beginPath();c.moveTo(0,-4);c.lineTo(0,-16);c.stroke()}c.restore()
  c.font='18px Georgia';c.letterSpacing='4px';c.fillText('VASUDEVA',25,5)
  if(cool)c.fillStyle='#aecbd7'
  c.font='9px Segoe UI, sans-serif';c.letterSpacing='2.4px';c.fillText('002  /  VISHNU',26,22)
 }
 if(o.edges){
  c.save();c.translate(0,H*.88/u)
  c.beginPath();c.moveTo(0,0);c.lineTo(136,0);c.stroke()
  for(let i=0;i<=24;i++)c.fillRect(5*i,-6,1,i%6?-3:-8)
  c.fillStyle=accent;c.fillRect(60+60*sin(t*.29),-1,10,2)
  c.translate(160,-5);ring(0,0,12);ring(0,0,8,t*.2,t*.2+PI);ring(0,0,2)
  c.restore()
 }
 if(o.clock){
  c.fillStyle=o.dark?"#eff8ff":"#fff5dd";c.strokeStyle="#ecd09a";c.shadowColor="#09192e";c.shadowBlur=4*u;c.translate(W*.93/u,0);c.textAlign='right';c.letterSpacing='1px';c.font='18px Segoe UI, sans-serif'
  c.fillText(fmt({hour:'numeric',minute:'2-digit',hour12:o.twelve}),-43,4)
  if(o.date){if(o.dark)c.fillStyle='#c6dde8';c.font='10px Segoe UI, sans-serif';c.fillText(fmt({weekday:'short',month:'short',day:'numeric'}).toUpperCase()+(o.india?'  IST':''),-43,21)}
  let p=((d.getTime()-Date.UTC(2000,0,6,18,14))/86400000/29.53058885%1+1)%1
  c.translate(-14,4)
  if(o.dark){
   // Keep the glow centered on the lit hemisphere and scale it with the HUD.
   const phase=cos(T*p),light=(1-phase)/2,side=p<.5?1:-1
   c.shadowBlur=0
   bloom(c,side*4*(1-light),0,34,'153,208,245',.10+.32*light)
   c.strokeStyle='#b6d9e4';c.lineWidth=.78;ring(0,0,17)
   c.fillStyle='#13253685';c.beginPath();c.arc(0,0,10,0,T);c.fill()
   c.beginPath();c.arc(0,0,10,-PI/2,PI/2,side<0)
   c.ellipse(0,0,10*abs(phase),10,0,PI/2,-PI/2,side*phase>0)
   c.closePath();c.shadowColor='rgba(167,220,255,.85)';c.shadowBlur=7*u
   c.fillStyle='#f2fbff';c.fill()
  }else{
  ring(0,0,17);c.beginPath()
  for(let i=-10;i<=10;i++){let half=sqrt(100-i*i),sign=p<.5?1:-1;c.moveTo(sign*half,i);c.lineTo(sign*half*cos(T*p),i)}
  c.lineWidth=1.2;c.strokeStyle="#fff5dd";c.stroke()
  }
 }
 c.restore()
}
function frame(now){
 requestAnimationFrame(frame)
 if(paused||document.hidden||now-last<31)return
 let delta=min(.08,(now-last)/1000);last=now;time+=delta*o.speed/100
 let f=o.parallax?o.depth*.01:0
 px+=(dx*f-px)*(1-exp(-delta*4));py+=(dy*f-py)*(1-exp(-delta*4))
 if(o.original){
  let k=min(max(W/2944,H/1648),H/1250);c.drawImage(original,0,0,550,1648,0,0,W,H)
  c.drawImage(original,W>2944*k?W-2944*k:(W-2944*k)*.78,(H-1648*k)*.60,2944*k,1648*k)
 }else{scene(time);corners(time)}
}
const layers=['lord','worlds','glass','sky']
if(!miniature)layers.push('vasudeva','detail','orbit')
Promise.all(layers.map(async name=>{
 return new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=reject;image.src='assets/'+name+'.webp'})
})).then(images=>{
 [lord,worlds,glass,sky,original]=images
 if(!miniature){portrait=preparePortrait(images[5]);orbitWorlds=images[6]}
 clouds=cloud();disk=spiral();while(stars.length<8000)stars.push(star());frame(performance.now()+40)
 if(miniature)miniature.classList.add('playing')
})
