const [base,overlay]=document.querySelectorAll('canvas'),b=base.getContext('2d'),c=overlay.getContext('2d'),img=new Image(),nav=document.querySelector('nav')
const {sin,cos,PI,exp,pow,min,max,floor}=Math,tau=2*PI
const opt={snowon:true,ashon:true,speed:100,twelve:false,showdate:true,clock:true,corners:52,graphics:true,pulse:true,light:true,mist:true,motion:true,depth:true,strength:100,front:27,original:false,snow:85,ash:55,city:''}
const storageKey='chandra8.'+location.pathname
const miniature=location.search==='?miniature'&&window.frameElement
// Keep the gallery title settled and the upper right clear for the open button.
if(miniature)Object.assign(opt,{pulse:false,clock:false,strength:65,speed:65})
if(!miniature)try{Object.assign(opt,JSON.parse(localStorage.getItem(storageKey)||'{}'))}catch{}
opt.original=false
function sync(save=true){
 for(let el of nav.querySelectorAll('[data-key]'))el.setAttribute('aria-pressed',opt[el.dataset.key])
 for(let el of nav.querySelectorAll('input')){
 if(el!==document.activeElement)el.value=opt[el.id]
 if(el.type==='range')el.nextElementSibling.value=opt[el.id]+'%'
 }
 if(save)try{localStorage.setItem(storageKey,JSON.stringify(opt))}catch{}
}
nav.onclick=e=>{
 let el=e.target
 if(el.id==='replay'){opt.original=false;opt.graphics=true;opt.pulse=true;titleEpoch=performance.now()/1000;sync();return}
 if(el.id==='hide'){nav.hidden=true;return}
 if(el.tagName!=='BUTTON')return
 if(el.dataset.key!=='original')opt.original=false
 if(el.id==='clear')opt.snowon=opt.ashon=false
 if(el.dataset.key)opt[el.dataset.key]=!opt[el.dataset.key]
 sync()
}
nav.oninput=e=>{
 let el=e.target;opt.original=false
 if(el.id==='city'){opt.city=el.value;opt.clock=true}
 else{opt[el.id]=Number(el.value);if(['snow','ash'].includes(el.id))opt[el.id+'on']=true;else if(el.id==='strength')opt.depth=true}
 sync()
}
sync(false)
nav.hidden=location.hash!=='#studio'
onkeydown=e=>{if(e.key==='Escape'){nav.hidden=true;document.activeElement.blur()}else if(e.target.tagName!=='INPUT'&&e.key.toLowerCase()==='h')nav.hidden=!nav.hidden}
overlay.onclick=e=>{if(e.clientX<innerWidth*.15&&e.clientY<innerHeight*.15)nav.hidden=!nav.hidden}

let fps=30,W,H,s,X,Y,l,r,topY,bottomY,px=0,py=0,mx=0,my=0
window.wallpaperPropertyListener={applyUserProperties(changes){
 for(const [key,p] of Object.entries(changes)){
 if(!Object.hasOwn(opt,key)||key==='original')continue
 opt[key]=typeof opt[key]==='number'?Number(p.value):p.value
 }
 opt.original=false;sync(false)
},applyGeneralProperties(p){if(p.fps)fps=p.fps}}
document.documentElement.onmouseleave=()=>{mx=my=0}
onmousemove=e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5}
function size(){
 const d=min(devicePixelRatio,4096/innerWidth,4096/innerHeight)
 W=base.width=overlay.width=Math.round(innerWidth*d);H=base.height=overlay.height=Math.round(innerHeight*d)
 // Single continuous image. For very wide displays preserve the full height and expand only empty margins.
 s=max(H/2360,min(W/4210,H/2290));X=W/2-2115*s;Y=H/2-1184*s
 l=-X/s;r=(W-X)/s;topY=-Y/s;bottomY=(H-Y)/s
 b.imageSmoothingQuality='high'
 if(l>=0)b.drawImage(img,X,Y,4230*s,2368*s)
 else {
 // Continuous horizontal coordinate mapping with unit slope at the central field.
 for(let i=0;i<W;i+=2){
 let map=u=>{let z=(u-W/2)/s,a=Math.abs(z),f=(a-1380)/(W/(2*s)-1380)
 return 2115+Math.sign(z)*(a<1380?a:1380+730*f)}
 let a=map(i),z=map(i+2)
 b.drawImage(img,a*img.width/4230,0,(z-a)*img.width/4230,img.height,i,Y,2,2368*s)
 }
 }
 c.setTransform(s,0,0,s,X,Y);c.imageSmoothingQuality='medium';panel=cleanPanel()
}
let seed=496
function rand(){return (seed=seed*16807%2147483647)/2147483647}
function glow(x,y,rgb,radius,alpha,k=1){
 c.save();c.translate(x,y);c.scale(1,k)
 let g=c.createRadialGradient(0,0,0,0,0,radius)
 for(let [p,v] of [[0,1],[.35,.5],[1,0]])g.addColorStop(p,'rgba('+rgb+','+alpha*v+')')
 c.fillStyle=g;c.fillRect(-radius,-radius,radius*2,radius*2);c.restore()
}
const fog=document.createElement('canvas');fog.width=1024;fog.height=160
const fc=fog.getContext('2d'),data=fc.createImageData(1024,160)
const field=Float32Array.from({length:65536},rand)
function noise(x,y,n){
 let i=floor(x),j=floor(y),a=x-i,b=y-j
 a=a*a*(3-2*a);b=b*b*(3-2*b)
 let row=k=>field[k*256+i%n]*(1-a)+field[k*256+(i+1)%n]*a
 return row(j)*(1-b)+row(j+1)*b
}
for(let y=0;y<160;y++)for(let x=0;x<1024;x++){
 let f=0
 for(let n=4;n<=256;n*=2)f+=noise(x*n/1024,y*n/480,n)*pow(4/n,.66)
 data.data.set([230,236,235,min(255,155*pow(max(0,f-.42),1.7)*sin(y*PI/160)**2)],4*(y*1024+x))
}
fc.putImageData(data,0,0)
function mist(t,near){
 for(let i=0;i<3;i++){
 if((i===2)!==near)continue
 let w=2820+i*975,h=430-i*98,x=l-w+(t*(14+i*13)+i*1413+px*(i===2?-225:115)+w)%w
 c.globalAlpha=[.34,.38,.46][i]
 for(;x<r;x+=w)c.drawImage(fog,x,2140-h*.5+sin(t*.19+i)*19+i*42,w+.6,h)
 }
 c.globalAlpha=1
}
function air(t,near){ChandraWeather.draw(c,t,near,opt,{l,r,topY,bottomY,px,py,protectFace:true})}
// Each band follows a cross section of the painted silhouette. The base remains stationary.
function ripple(points,motion){
 for(let i=1;i<points.length;i++){
 let [y0,a,b]=points[i-1],[y1,A,B]=points[i]
 let end=Math.round(Y+y1*s)
 for(let row=Math.round(Y+y0*s);row<end;row+=3){
 let y=(row-Y)/s,f=(y-y0)/(y1-y0),x=a+(A-a)*f,w=b+(B-b)*f-x
 let dx=motion(y)*s, start=Math.round(X+x*s),width=Math.round(w*s),h=min(3,end-row)
 c.drawImage(subject,(start-X)/s-1180,y,width/s,h/s,(start-X+dx)/s,y,width/s,h/s)
 }
 }
}
function living(t){
 ripple([[114,2186,2201],[145,2153,2210],[176,2139,2180],[198,2137,2159]],y=>3.8*sin((y-114)*PI/84)*sin(t*1.2+y*.022))
 

 ripple([[1220,2415,2450],[1360,2367,2512],[1470,2392,2580],[1555,2440,2652],[1630,2512,2670]],y=>sin(PI*(y-1220)/410)**2*(7*sin(t*1.3-y*.012)+3*sin(.68*t-y*.007)))
 ripple([[1020,2085,2113],[1190,2060,2172],[1430,2015,2270],[1580,2060,2355],[1770,2120,2460],[1970,2204,2510],[2080,2300,2470]],y=>sin(PI*(y-1020)/1060)**2*(4.4*sin(t*1.07-y*.009)+2.1*sin(t*1.9-y*.016)))
}
const gold='255,207,117'
function light(t){
 const a=.54+.36*sin(.66*t)+.08*sin(1.18*t)
 glow(2059,303,gold,146,a*.38);glow(2081,295,gold,49,a*.63);glow(2045,330,gold,68,a*.6,.39)
 glow(510+sin(t*.12)*445,770,'189,211,230',1190,.045+.027*sin(.22*t))
 glow(3690+sin(t*.14)*340,1210,'152,182,210',1180,.046+.025*cos(.17*t))
 const u=(t+3)%17/7
 if(u<1){
 c.save()
 c.clip(new Path2D('M1498 123 Q1557 238 1462 358 Q1340 502 1553 565 L1562 524 Q1423 492 1501 338 Q1550 219 1498 123 M1614 109 L1575 347 L1592 367 L1590 394 L1555 414 L1661 407 L1624 393 L1629 359 L1645 340 Z M1728 106 Q1640 270 1751 363 Q1836 481 1657 552 L1656 514 Q1790 496 1718 309 Q1660 221 1728 106'))
 c.globalCompositeOperation='screen';c.translate(1610,560-500*u);c.rotate(-.39)
 glow(0,0,gold,390,.78*sin(PI*u),.12);glow(0,0,'255,240,186',340,.52*sin(PI*u),.025);c.restore()
 }
}
const ivory='#f5f0db',red='#ef4637',ink='#1c2528'
function line(x,y,a,b,color=ivory,alpha=.6,width=2){
 c.globalAlpha=alpha;c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()
}
function arc(x,y,r,a,b,color=ivory,alpha=.7,width=2){
 c.globalAlpha=alpha;c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.arc(x,y,r,a,b);c.stroke()
}
function text(str,x,y,size,spacing,color=ivory,alpha=.84){
 c.font=size+'px Consolas, monospace';c.fillStyle=color;c.globalAlpha=alpha
 for(let ch of str){c.fillText(ch,x,y);x+=size*.56+spacing}
}
// Low-order solar and lunar longitudes relative to J2000, in degrees.
function phase(ms){
 const d=ms/86400000-10957.5,rad=PI/180,S=x=>sin(x*rad)
 const D=297.8501921+12.19074912*d,M=357.5291092+.98560028*d,P=134.9633964+13.06499295*d,F=93.272095+13.22935024*d
 return rad*(D+6.289*S(P)+1.274*S(2*D-P)+.658*S(2*D)+.214*S(2*P)-.186*S(M)-.114*S(2*F)+.059*S(2*D-2*P)+.057*S(2*D-M-P)+.053*S(2*D+P)+.046*S(2*D-M)+.041*S(M-P)-.035*S(D)-.031*S(M+P)-1.915*S(M)-.02*S(2*M))
}
const dayFormat=new Intl.DateTimeFormat('en-GB',{weekday:'long',day:'2-digit',month:'short'})
const zone=Intl.DateTimeFormat().resolvedOptions().timeZone
const area=/Asia\/(Kolkata|Calcutta)/.test(zone)?'INDIA · IST':zone.replaceAll('_',' ')
function clock(){
 let now=new Date(),p=phase(now.getTime()),cx=r-222,cy=topY+195
 c.save()
 const scale=opt.corners/100
 c.translate(r-112,topY+87);c.scale(scale,scale);c.translate(112-r,-topY-87)
 c.textAlign='right';c.fillStyle=ivory;c.globalAlpha=.96
 c.font='500 82px Bahnschrift, "Segoe UI", sans-serif'
 c.fillText(opt.twelve?now.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',hour12:true}):now.toTimeString().slice(0,5),cx-147,cy+21,435)
 c.font='500 37px Bahnschrift, Segoe UI, sans-serif';c.letterSpacing='3px'
 if(opt.showdate)c.fillText(dayFormat.format(now).toUpperCase(),cx-148,cy-64,440)
 c.font='500 33px Bahnschrift, Segoe UI, sans-serif';c.letterSpacing='4px';c.globalAlpha=.94
 c.fillText((opt.city.trim()||window.chandraCity||area).toUpperCase(),cx-148,cy+81,433)
 for(let i=0;i<60;i++){
 let a=i*tau/60-PI/2,d=i%5===0?16:7
 line(cx+cos(a)*97,cy+sin(a)*97,cx+cos(a)*(97+d),cy+sin(a)*(97+d),ivory,i%5?.4:.9,2.8)
 }
 arc(cx,cy,81,0,tau,ivory,.55,2)
 let a=tau*(now.getSeconds()+now.getMilliseconds()/1000)/60-PI/2
 arc(cx,cy,81,a-.23,a,red,1,7)
 c.translate(cx,cy)
 c.globalAlpha=1;c.beginPath();c.arc(0,0,58,0,tau);c.fillStyle='#454e50';c.fill()
 c.scale(sin(p)>=0?1:-1,1)
 c.beginPath();c.arc(0,0,58,-PI/2,PI/2)
 for(let i=0;i<=90;i++){let u=PI*i/90;c.lineTo(58*cos(p)*sin(u),58*cos(u))}
 c.closePath();c.fillStyle=ivory;c.fill()
 arc(0,0,58,0,tau,ivory,.36,1.6)
 c.restore()
}
// Feather a clean band of adjacent background over the baked-in pseudo lettering.
function cleanPanel(){
 const patch=document.createElement('canvas'),ctx=patch.getContext('2d')
 patch.width=660;patch.height=264
 ctx.drawImage(base,X+2830*s,Y+330*s,360*s,163*s,0,0,660,264)
 ctx.globalCompositeOperation='destination-in'
 for(let g of [ctx.createLinearGradient(0,0,660,0),ctx.createLinearGradient(0,0,0,264)]){
 g.addColorStop(0,'transparent');g.addColorStop(.085,'black');g.addColorStop(.915,'black');g.addColorStop(1,'transparent')
 ctx.fillStyle=g;ctx.fillRect(0,0,660,264)
 }
 return patch
}
let panel

// Original geometric lettering, in a 70 unit cap height.
const shivaMark=[
 [0,'M76 0H16L0 16V30L12 41H57V55H11L0 69H60L74 55V39L62 28H17V15H63Z'],
 [88,'M0 0H17V28H49L38 42H17V69H0ZM56 0H73V69H56V42H45L56 28Z'],
 [177,'M0 13L17 -3V56L0 72Z'],
 [205,'M0 0H20L42 45L65 0H83L45 71H37Z'],
 [278,'M0 69L38 -2H46L85 69H64L42 25L19 69Z']
].map(([x,d])=>[x,new Path2D(d)])
const notch=new Path2D('M310 59L320 46H329L336 59Z')
function signature(left,y,t){
 c.save();c.translate(left,y-29);c.scale(opt.corners/100,opt.corners/100)
 const cycle=(t-titleEpoch+18)%18
 const u=opt.pulse?cycle:10
 const signal=u<2.6?sin(PI*u/2.6)**2:0
 const beam=(u/2.6)*545-35
 const cut=(x,y,w,h,col,alpha=1)=>{c.fillStyle=col;c.globalAlpha=alpha;c.fillRect(x,y,w,h)}
 // Three tapered bars, with a single red point.
 for(let i=0;i<3;i++){
 const z=i*18+12,shift=signal*7*sin(7*u+i)
 c.fillStyle=ivory;c.globalAlpha=.94;c.beginPath()
 c.moveTo(shift,z);c.lineTo(shift+85-i*5,z);c.lineTo(shift+76-i*5,z+8);c.lineTo(shift+5,z+8);c.fill()
 }
 c.beginPath();c.arc(39,34,12+signal*2,0,tau);c.fillStyle=red;c.globalAlpha=1;c.fill()
 c.save();c.translate(112,0);c.transform(.955,0,-.06,1,5,0)
 for(let i=0;i<shivaMark.length;i++){
 const [x,path]=shivaMark[i],p=(u-.17-i*.32)/.88
 const kick=p>0&&p<1?sin(PI*p)**2:0
 c.save();c.translate(x+i*4,0)
 function band(y,h,dx,col,alpha){
 c.save();c.beginPath();c.rect(-30,y,160,h);c.clip();c.translate(dx,0)
 c.globalAlpha=alpha;c.fillStyle=col;c.fill(path);c.restore()
 }
 if(kick>.001){
 band(24,17,-17*kick,red,.93*kick)
 band(-6,30,-4*kick,ivory,.98)
 band(24,17,10*kick,ivory,1)
 band(41,40,-2*kick,ivory,.96)
 }else{c.globalAlpha=.96;c.fillStyle=ivory;c.fill(path)}
 c.restore()
 }
 c.fillStyle=red;c.globalAlpha=1;c.translate(16,0);c.fill(notch);c.restore()
 cut(0,99,475,2,ivory,.42)
 cut(0,98,69+19*sin(t*.55),5,red)
 if(signal>.001){
 const x=min(469,max(2,beam))
 cut(x,96,16,8,red,signal)
 cut(x,81,2,13,ivory,signal)
 cut(x-12,-21,23,3,red,signal)
 cut(x,-15,2,9,ivory,signal)
 }
 c.save();c.font='500 32px Bahnschrift, Segoe UI, sans-serif';c.letterSpacing='5px';c.fillStyle=ivory;c.globalAlpha=.92;c.fillText('001 / CHANDRAMOULI',0,149,361);c.restore()
 for(let i=0;i<7;i++)cut(391+i*12,124,i%3===0?5:2,16,ivory,.26+.55*(.5+.5*cos(t*1.6-i*.9)))
 c.restore()
}
let titleEpoch=0

function graphic(t){
 c.save()
 let left=l+127+px*48,right=r-127+px*48,y=topY+133+py*25,foot=bottomY-180+py*25
 signature(left,y,t)
 for(let side of [-1,1]){
 let x=side===1?right:left
 for(let i=0;i<41;i++){
 let v=1184+(i-20)*21
 line(x,v,x-side*(i%5?10:32),v,ivory,.28+.36*pow(.5+.5*sin(t*.7-side*i*.16),6),2.5)
 }
 let j=1184+375*sin(.22*t+side)
 line(x,j,x-side*47,j,red,.92,5)
 }
 const k=(1+sin(t*.32))/2
 line(right-370,foot,right,foot,ink,.67,2)
 for(let i=0;i<56;i++){
 let x=right-368+i*6.6,h=5+pow(.5+.5*sin(i*.21+t*.95),2)*(14+31*pow(sin(i*1.7+t*.58),2))
 line(x,foot-9,x,foot-h-10,i===floor(k*55)?red:ink,.74,3)
 }
 text('KAILASH  /  01',right-365,foot+42,23,6,ink)
 for(let i=0;i<34;i++)line(left+i*8,foot-7,left+i*8,foot-7-(i%4?15:27),ink,.64,2)
 line(left,foot+6,left+265,foot+6,ink,.58)
 line(left+248*k,foot+5,left+248*k+17,foot+5,red,1,8)
 // Original printed indicators
 if(l<900&&l>=0){
 c.translate(px*155,py*76)
 c.save();c.globalAlpha=1
 c.beginPath();c.rect(1034,294,18,394);c.clip()
 for(let j=0;j<2;j++) c.drawImage(base,X+1034*s,Y+294*s,18*s,394*s,1034,294+394*(j-t%65/65),18,394)
 c.restore()
 let q=(t%18)/18
 line(1030,302+373*q,1056,302+373*q,red,.9,3)
 c.globalAlpha=1;glow(1045,302+373*q,'245,242,225',22,.32,3)
 for(let i=0;i<3;i++){
 let yy=[628,685,1349][i];line(3142,yy,3142+22*sin(t+i),yy,red,.8,5)
 }

 }
 c.restore()
}
// Remove only printed fragments outside the painted contours.
function refine(a,src){
 const w=src.width,h=src.height,p=src.data
 // Close transparent pinholes in metal, cloth and scales. Never fill an
 // opening connected to the outside, or the large gap under the cobra.
 const seen=new Uint8Array(w*h),queue=new Int32Array(w*h)
 for(let i=0;i<seen.length;i++){
 if(seen[i]||p[i*4+3]>96)continue
 let end=1,edge=false
 seen[i]=1;queue[0]=i
 for(let n=0;n<end;n++){
 const j=queue[n]
 if(j<w||j>=w*(h-1)||j%w===0||j%w===w-1){edge=true;continue}
 for(let k=0;k<4;k++){
 const u=j+(k===0?-1:k===1?1:k===2?-w:w)
 if(!seen[u]&&p[u*4+3]<=96){seen[u]=1;queue[end++]=u}
 }
 }
 if(!edge&&end<490)for(let n=0;n<end;n++)p[queue[n]*4+3]=255
 }
 a.putImageData(src,0,0)
 a.save();a.globalCompositeOperation='destination-out'
 a.fill(new Path2D('M2320 363 H2420 V411 L2380 420 Q2362 419 2340 415 Q2330 413 2320 414 Z'))
 a.fill(new Path2D('M2398 560 L2407 582 L2411 603 L2415 612 L2410 613 L2411 661 L2416 675 L2437 697 L2447 745 L2458 747 L2469 760 L2460 768 L2464 782 L2454 784 L2458 823 L2484 877 L2487 902 L2481 950 L2480 985 L2550 985 L2550 560 Z'))
 a.fill(new Path2D('M1500 1462 H1590 V1522 H1500 Z M1610 1460 H1646 V1522 H1610 Z'))
 a.restore()
}
// All glyphs are drawn before the figure. The two arcs share a center and
// stay on the portrait plane, independent of the snake's local movement.
let glyphs
function inscriptions(dx,dy,t){
 c.save()
 c.translate(dx,dy)
 if(!glyphs){
 glyphs=layer(980,770)
 const g=glyphs.getContext('2d');g.scale(2,2)
 g.font='12px Consolas, monospace';g.fillStyle=ivory
 for(let j=0;j<24;j++)for(let i=0;i<29;i++){
 const k=(i*379+j*839+i*j*17)%101
 g.globalAlpha=.067+.16*(k/101)
 g.fillText('0123456789ABCDEF'[k%16],16.5*i,14+j*15.6)
 }
 }
 c.drawImage(glyphs,2345,572,490,385)
 const scan=580+370*(.5+.5*sin(.32*t))
 line(2370,scan,2816,scan,ivory,.16)
 c.globalAlpha=1;glow(2610,scan,'220,237,239',196,.071,.24)
 text('CHANDRAMOULI   /   SHIVA   +   01   /   108',1268,1487,11,1.95,ivory,.52)
 text('KAILASH   /   MAHADEVA     01  /  108',1268,1512,10,2,ivory,.43)
 c.restore()
 c.save();c.translate(-px*30,-py*13)
 arc(2176,255,236,-.87,-.105,ivory,.71,2.3)
 line(2310,250,2423,250,ivory,.75,2)
 arc(2176,255,236,.04,.61,ivory,.46,1.8)
 arc(2176,255,244,.38,.61,ivory,.62,2)
 line(2176+236*cos(.38),255+236*sin(.38),2176+244*cos(.38),255+244*sin(.38),ivory,.63,2)
 c.restore()
}

const layer=(w,h)=>{let a=document.createElement('canvas');a.width=w;a.height=h;return a}
let far,subject,ground,hood,hoodMoved=false
function moveHood(t){
 const ctx=subject.getContext('2d'),x0=2280-1180
 const d=3.6*(sin(.81*t)+.32*sin(1.64*t))
 // Lock the root to the neck. Stretch a short joining band while
 // translating the hood rigidly, tapering back to zero at its base.
 ctx.save();ctx.resetTransform()
 ctx.clearRect(x0,390,136,127)
 for(let i=0;i<127;i++){
 const k=min(1,i/20,max(0,(124-i)/74)),dx=d*k*k*(3-2*k)
 ctx.drawImage(hood,0,i,45,1,x0,390+i,45+dx,1)
 ctx.drawImage(hood,44,i,92,1,x0+44+dx,390+i,92-dx,1)
 }
 ctx.restore();hoodMoved=true
}
function splitScene(){
 // Reconstruct the hidden backdrop at low resolution by diffusing the
 // surrounding colours into the silhouette, then retain the sharp source
 // wherever the painted subject differs from the background.
 const envelope=new Path2D('M1390 400 L1480 235 L1470 91 L1530 85 L1540 290 L1590 80 L1645 78 L1670 245 L1705 77 L1766 75 L1740 242 L1840 390 L1810 526 L1740 578 L1678 601 L1780 666 L1750 720 L1650 734 L1650 754 L1710 782 L1830 795 L1890 800 L1948 584 L2026 526 L2050 365 L1984 345 L1988 304 L2052 296 L2044 215 L2113 169 L2190 98 L2230 124 L2186 192 L2250 270 L2305 376 L2380 397 L2408 470 L2372 520 L2426 581 L2440 658 L2505 877 L2465 1050 L2445 1210 L2490 1340 L2676 1580 L2568 1647 L2380 1500 L2432 1692 L2490 1753 L2448 1772 L2548 1952 L2502 2075 L2640 2160 L2810 2192 L2780 2301 L1460 2301 L1460 2230 L1565 2194 L1574 875 L1500 735 L1446 685 L1505 632 L1500 579 L1381 499 Z')
 const core=new Path2D('M2145 242 L2200 315 L2297 568 L2355 613 L2395 902 L2325 1196 L2373 1690 L2468 1988 L2435 2075 L2560 2215 L1820 2221 L1900 1972 L1890 1550 L1730 1440 L1723 846 L1930 873 L2020 646 L2120 522 Z')
 const erase=new Path2D(envelope)
 erase.rect(2290,58,152,385)
 erase.rect(2360,565,475,405)
 erase.rect(1260,1459,440,74)
 const w=530,h=297,small=layer(w,h),sc=small.getContext('2d',{willReadFrequently:true})
 sc.drawImage(img,0,0,w,h)
 const rgb=sc.getImageData(0,0,w,h),f=new Float32Array(rgb.data)
 sc.clearRect(0,0,w,h);sc.scale(w/4230,h/2368);sc.lineWidth=28;sc.fill(erase);sc.stroke(erase)
 const mask=sc.getImageData(0,0,w,h).data,ids=[]
 for(let i=4*w;i<f.length-4*w;i+=4)if(mask[i+3]){
 ids.push(i)
 for(let j=0;j<3;j++)f[i+j]=(f[i-i%(4*w)+160*4+j]+f[i-i%(4*w)+357*4+j])/2
 }
 for(let step=0;step<210;step++)for(let n=0;n<ids.length;n++){
 let i=ids[n]
 for(let j=i;j<i+3;j++)f[j]=.25*(f[j-4]+f[j+4]+f[j-w*4]+f[j+w*4])
 }
 rgb.data.set(f);sc.putImageData(rgb,0,0)
 const fw=1710,fh=2368,x0=1180
 subject=layer(fw,fh);const a=subject.getContext('2d',{willReadFrequently:true})
 a.drawImage(img,-x0,0,4230,2368)
 const src=a.getImageData(0,0,fw,fh)
 a.drawImage(small,-x0,0,4230,2368)
 const fill=a.getImageData(0,0,fw,fh)
 a.clearRect(0,0,fw,fh);a.translate(-x0,0);a.fill(envelope)
 const region=a.getImageData(0,0,fw,fh).data
 a.clearRect(x0,0,fw,fh);a.fill(core)
 const solid=a.getImageData(0,0,fw,fh).data
 const p=src.data,q=fill.data
 for(let i=0;i<p.length;i+=4){
 if(!region[i+3]){p[i+3]=0;continue}
 let diff=max(Math.abs(p[i]-q[i]),Math.abs(p[i+1]-q[i+1]),Math.abs(p[i+2]-q[i+2]))
 p[i+3]=solid[i+3]||min(255,max(0,(diff-14)*17))
 q[i+3]=255
 }
 refine(a,src)
 a.resetTransform()
 hood=layer(136,127)
 hood.getContext('2d').drawImage(subject,1100,390,136,127,0,0,136,127)
 far=layer(4230,2368)
 const bg=far.getContext('2d'),hidden=layer(fw,fh)
 const hc=hidden.getContext('2d')
 hc.putImageData(fill,0,0)
 hc.translate(-x0,0)
 hc.globalCompositeOperation='destination-in'
 const stencil=layer(fw,fh),st=stencil.getContext('2d')
 st.translate(-x0,0);st.filter='blur(27px)';st.lineWidth=84;st.stroke(erase);st.fill(erase);st.filter="none";st.fill(erase)
 hc.drawImage(stencil,x0,0)
 bg.drawImage(img,0,0,4230,2368)
 bg.drawImage(hidden,x0,0)
 bg.drawImage(panel,2620,54,660,264)
 ground=layer(4230,203)
 const g=ground.getContext('2d')
 g.drawImage(img,0,-2165,4230,2368)
 g.globalCompositeOperation='destination-in'
 const fade=g.createLinearGradient(0,0,0,51)
 fade.addColorStop(0,'transparent');fade.addColorStop(1,'black')
 g.fillStyle=fade;g.fillRect(0,0,4230,203)
}
// Background details baked into the painting. Cache each printed and blank
// area at startup so switching the graphics never rebuilds the depth matte.
let decals=[],printed=true
function prepareDecals(){
 decals=[];printed=true;ground.getContext("2d").globalCompositeOperation="source-over"
 function patch(canvas,x,y,w,h,offset){
 const old=layer(w,h),clean=layer(w,h),m=clean.getContext('2d')
 old.getContext('2d').drawImage(canvas,x,y,w,h,0,0,w,h)
 const buf=old.getContext('2d').getImageData(0,0,w,h),pix=buf.data
 for(let j=0;j<h;j++){
 const row=j*w*4
 for(let k=0;k<3;k++){
 let A=0,B=0
 for(let a=0;a<10;a++){A+=pix[row+4*a+k]/10;B+=pix[row+4*(w-1-a)+k]/10}
 for(let i=0;i<w;i++){
 const f=i/(w-1),idx=row+4*i+k,val=A*(1-f)+B*f
 if(Math.abs(pix[idx]-val)>5||y>2200||canvas===ground)pix[idx]=val+((i*773+j*317+i*j*23)%31-15)*.084
 }
 }
 }
 m.putImageData(buf,0,0)
 m.globalCompositeOperation='destination-in'
 for(let [a,b] of [[w,0],[0,h]]){
 const g=m.createLinearGradient(0,0,a,b),k=min(.24,15/(a+b))
 g.addColorStop(0,'transparent');g.addColorStop(k,'black');g.addColorStop(1-k,'black');g.addColorStop(1,'transparent')
 m.fillStyle=g;m.fillRect(0,0,w,h)
 }
 m.globalCompositeOperation='destination-over';m.drawImage(old,0,0)
 decals.push({canvas,x,y,old,clean})
 }
 patch(far,1007,266,72,448,89)
 patch(far,2676,195,146,390,165)
 patch(far,3096,484,110,900,118)
 for(let canvas of [far,ground]){
 let y=canvas===far?2368:203
 patch(canvas,23,y-120,356,98,370)
 patch(canvas,923,y-119,475,110,-481)
 patch(canvas,4057,y-125,145,110,-165)
 }
}
function showDecals(show){
 if(printed===show)return
 for(let {canvas,x,y,old,clean} of decals)canvas.getContext('2d').drawImage(show?old:clean,x,y)
 printed=show
}

function backdrop(dx,dy){
 const margin=max(0,-l)+165
 // As the wall meets the floor, match the motion of the feet and cast shadow.
 function strip(y,end,amount){
 const x=dx*amount-30*px*(1-amount)
 const v=dy*amount-13*py*(1-amount)
 const next=end<=1580?1:end>=2200?0:.5+.5*cos(PI*(end-1580)/620)
 const a=Math.round(Y+(y+v)*s),d=Math.round(Y+(end+dy*next-13*py*(1-next))*s)
 const dest=(a-Y)/s,height=(d-a+1)/s
 c.drawImage(far,0,y,900,end-y,x-margin,dest,900+margin,height)
 c.drawImage(far,898,y,2434,end-y,898+x,dest,2434,height)
 c.drawImage(far,3330,y,887,end-y,3330+x,dest,900+margin,height)
 }
 c.save();c.translate(0,dy*2);c.scale(1,-1);strip(0,100,1);c.restore()
 strip(0,1580,1)
 for(let y=1580;y<2200;y+=10)strip(y,y+10,.5+.5*cos(PI*(y-1580)/620))
 strip(2200,2368,0)
 c.drawImage(far,0,2340,4230,28,-margin,2339-py*13,4230+2*margin,75)
}

let weatherTime=0,last=-100,previewStart
function frame(ms){
 requestAnimationFrame(frame)
 if(ms-last<1000/fps-.65)return
 previewStart??=ms
 const age=(ms-previewStart)*.001
 const ramp=miniature?min(1,age/.55):1
 weatherTime+=min(100,ms-last)*opt.speed/100000*ramp;last=ms
 let t=miniature?age*.7:ms*.001
 const depth=opt.depth?opt.strength/100*ramp:0
 px+=(mx*depth-px)*.063;py+=(my*depth-py)*.063
 c.clearRect(l-1,topY-1,r-l+2,bottomY-topY+2)
 if(opt.original)return
 const dx=px*155,dy=py*76
 showDecals(opt.graphics)
 backdrop(dx,dy)
 if(opt.graphics)inscriptions(dx,dy,t)
 if(opt.mist)mist(t,false)
 if(opt.snowon||opt.ashon)air(weatherTime,false)
 c.save()
 c.translate(-px*30,-py*13)
 if(opt.motion)moveHood(t)
 else if(hoodMoved){subject.getContext('2d').clearRect(1100,390,136,127);subject.getContext('2d').drawImage(hood,1100,390);hoodMoved=false}
 c.drawImage(subject,1180,0);
 c.drawImage(ground,0,0,891,203,-max(60,-l+60),2165,891+max(60,-l+60),203);c.drawImage(ground,889,0,2452,203,889,2165,2452,203);c.drawImage(ground,3339,0,878,203,3339,2165,891+max(60,-l+60),203)
 if(opt.motion)living(t)
 if(opt.light)light(t)
 c.restore()
 if(opt.mist)mist(t,true)
 if(opt.snowon||opt.ashon)air(weatherTime,true)
 if(opt.graphics)graphic(t)
 if(opt.clock)clock()
 if(miniature&&age===0)miniature.classList.add('playing')
}
img.onload=()=>{size();splitScene();prepareDecals();titleEpoch=performance.now()/1000;onresize=size;requestAnimationFrame(frame)}
img.src=originalSource









