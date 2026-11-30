const {chromium}=require('playwright');
(async()=>{
const b=await chromium.launch();
for(const [n,w,h] of [['desktop',1440,900],['mobile',390,844]]){
 const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:1});
 await p.goto('file://'+__dirname+'/castplane-design-demo-v2.html');
 await p.evaluate(()=>document.fonts.ready);
 await p.waitForTimeout(800);
 const r=await p.evaluate(()=>({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,huninn:document.fonts.check('20px Huninn','設計系統'),faces:[...document.fonts].map(f=>f.family+':'+f.status)}));
 console.log(n,JSON.stringify(r));
 await p.screenshot({path:__dirname+'/castplane-design-demo-v2-'+n+'.png',fullPage:true});
}
await b.close();
function L(h){const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]}
const cr=(a,b)=>{const x=L(a),y=L(b);return ((Math.max(x,y)+.05)/(Math.min(x,y)+.05)).toFixed(2)};
console.log('sec/desk',cr('#6E635D','#EEEBE6'),'warn',cr('#A8562F','#FBEFE6'),'err',cr('#B4474F','#FBECEC'),'ink/tint',cr('#4A4340','#E9E6F3'));
})();
