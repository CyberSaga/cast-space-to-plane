function L(h){const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]}
const cr=(a,b)=>((Math.max(L(a),L(b))+.05)/(Math.min(L(a),L(b))+.05)).toFixed(2);
for(const l of ['#868F8A','#838C87','#808984'])console.log(l,cr(l,'#FAFBF9'),cr(l,'#F3F4F1'),cr(l,'#EBEDE9'));
for(const w of ['#A8693F','#9F6339','#9A6038'])console.log(w,cr(w,'#FAFBF9'));
