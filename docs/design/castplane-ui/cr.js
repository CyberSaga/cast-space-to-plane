function L(h){const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]}
const cr=(a,b)=>{const x=L(a),y=L(b);return ((Math.max(x,y)+.05)/(Math.min(x,y)+.05)).toFixed(2)};
for(const [a,b] of [['#6E635D','#F1ECE4'],['#FFFFFF','#6B5D54'],['#FFFFFF','#7A6C62'],['#9A8B7E','#FFFDF9'],['#8C7B6B','#F1E7D8'],['#4A4340','#F1E7D8'],['#9A8B7E','#F1ECE4']])console.log(a,b,cr(a,b));
