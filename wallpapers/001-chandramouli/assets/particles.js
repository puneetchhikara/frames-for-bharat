// Chandramouli weather layer. Use draw(ctx, seconds, inFront, settings, view).
window.ChandraWeather=(()=>{
const {min,sin,tau=2*Math.PI}=Math
const ashCount=v=>Math.round(v<=50?v*30:1500+87*(v-50))
let seed=774
const rand=()=> (seed=seed*16807%2147483647)/2147483647
const pools=[3750,5850].map(length=>Array.from({length},()=>Array.from({length:7},rand)))
const flurry=document.createElement('canvas');flurry.width=flurry.height=64
const fctx=flurry.getContext('2d'),grad=fctx.createRadialGradient(32,32,0,32,32,32)
grad.addColorStop(0,'#ffffffdd');grad.addColorStop(.44,'#f3faff80');grad.addColorStop(1,'#f8ffff00');fctx.fillStyle=grad;fctx.fillRect(0,0,64,64)
function draw(c,t,near,opt,view){
 const {l,r,topY,bottomY,px=0,py=0}=view
 const w=r-l+120,h=bottomY-topY+100
 for(let snow of [true,false]){
 if(!(snow?opt.snowon:opt.ashon))continue
 const flakes=pools[snow?0:1]
 const count=snow?Math.round(12.5*opt.snow):ashCount(opt.ash)
 for(let index=0;index<count;index++){let [u,v,z,p,q,k,j]=flakes[index]
 
 if((p<opt.front/100)!==near)continue
 z=near?.56+.44*z:.84*z
 let d=z**3,phase=t*(.38+q*.39)+p*tau
 let x=l-60+(u*w+t*(13+d*41)+sin(phase)*34+sin(t*.24+v*7)*57+px*(near?-180-d*250:230-d*165)+w)%w
 let y=topY-50+(v*h+t*(snow?52+d*133:15+d*50)+py*(snow?1:-1)*(near?-94-d*136:116-d*80)+h)%h
 if(!snow)y=topY+bottomY-y+sin(phase)*19
 let mask=near&&view.protectFace?min(1,((x-2160)/315)**2+((y-410)/340)**2):1
 if(mask<.16)continue
 let a=(.28+q*.48)*mask*(.79+.2*sin(phase*2))
 if(snow){
 let radius=1.1+d*4.8
 c.globalAlpha=a
 if(z>.89)c.drawImage(flurry,x-radius*2,y-radius*2,4*radius,4*radius)
 else{c.fillStyle='#eff7fa';c.beginPath();c.ellipse(x,y,radius*.82,radius*(1.05+k*.48),phase,0,tau);c.fill()}
 }else{
 c.globalAlpha=a*.91;c.fillStyle=k<.44?'#252525':k<.78?'#b3afa7':'#dedbd0'
 c.save();c.translate(x,y);c.rotate(phase);c.scale(1+d*5,.65+d*2.6)
 c.beginPath();c.moveTo(-1,0);c.lineTo(-.45,-1);c.lineTo(1,-.36);c.lineTo(.38,.84);c.closePath();c.fill();c.restore()
 }
 }
 }
 c.globalAlpha=1
}

return {draw,ashCount}
})()
