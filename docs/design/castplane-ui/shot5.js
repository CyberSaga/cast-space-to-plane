const {chromium}=require('playwright');
function L(h){const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]}
const cr=(a,b)=>{const x=L(a),y=L(b);return ((Math.max(x,y)+.05)/(Math.min(x,y)+.05)).toFixed(2)};
(async()=>{
const b=await chromium.launch();
for(const v of ['1','2']){
 for(const [n,w,h] of [['desktop',1440,900],['mobile',390,844]]){
  const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:1});
  await p.goto('file://'+__dirname+'/castplane-design-demo-v5-'+v+'.html');
  await p.evaluate(()=>document.fonts.ready);
  await p.waitForTimeout(800);
  const r=await p.evaluate(()=>{const s=getComputedStyle(document.documentElement);const g=k=>s.getPropertyValue(k).trim();return {sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,huninn:document.fonts.check('20px Huninn','設計系統'),faces:[...document.fonts].map(f=>f.family+':'+f.status),t:Object.fromEntries(['--text-2','--desk','--ink','--card','--line-c','--bg','--solid','--tint','--warn','--err'].map(k=>[k,g(k)]))}});
  console.log('v5-'+v,n,JSON.stringify({sw:r.sw,cw:r.cw,huninn:r.huninn,faces:r.faces}));
  if(n==='desktop'){const t=r.t;console.log(' t2/desk',cr(t['--text-2'],t['--desk']),'ink/card',cr(t['--ink'],t['--card']),'line/card',cr(t['--line-c'],t['--card']),'line/bg',cr(t['--line-c'],t['--bg']),'white/solid',cr('#FFFFFF',t['--solid']),'ink/tint',cr(t['--ink'],t['--tint']),'warn/card',cr(t['--warn'],t['--card']),'err/card',cr(t['--err'],t['--card']))}
  await p.screenshot({path:__dirname+'/castplane-design-demo-v5-'+v+'-'+n+'.png',fullPage:true});
 }
}
await b.close();
})();
