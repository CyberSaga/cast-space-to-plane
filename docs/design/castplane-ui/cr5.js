function L(h){const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]}
const cr=(a,b)=>{const x=L(a),y=L(b);return ((Math.max(x,y)+.05)/(Math.min(x,y)+.05)).toFixed(2)};
const V={
1:{bg:'#F3F4F1',desk:'#EBEDE9',card:'#FAFBF9',ink:'#3E4441',t2:'#5E6561',line:'#8E9792',tint:'#E4E8E4',solid:'#4A524E',warn:'#A8693F',err:'#A94F57'},
2:{bg:'#F8F5EF',desk:'#F1ECE4',card:'#FFFDF9',ink:'#4A4340',t2:'#6E635D',line:'#9A8B7E',tint:'#EEE6DB',solid:'#6B5D54',warn:'#A8562F',err:'#B4474F'}};
for(const k in V){const v=V[k];console.log(k,'t2/desk',cr(v.t2,v.desk),'t2/tint',cr(v.t2,v.tint),'ink/card',cr(v.ink,v.card),'line/card',cr(v.line,v.card),'line/bg',cr(v.line,v.bg),'line/desk',cr(v.line,v.desk),'white/solid',cr('#FFFFFF',v.solid),'ink/tint',cr(v.ink,v.tint),'warn/card',cr(v.warn,v.card),'err/card',cr(v.err,v.card))}
