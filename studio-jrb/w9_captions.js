const fs=require('fs');
global.r=null;const W=require('./w9_data.js');
const strip=s=>s.replace(/<br>/g,' ').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
const H='#محلات_فلسطين #مشاريع_فلسطين';
const TRY='ابعتلنا كلمة «جرّب» عالخاص، والتجربة أسبوع ببلاش.';
const out={};
W.forEach(([t,n,o])=>{let c;
 if(t==='C'){c=`${o.h[0]} ${o.h[1]}\n\n${o.goodV.replace(/ ?✅/,'')}.${o.note?' (* مثال توضيحي)':''}\n\n${o.ask[0]} ${o.ask[1]}\n\n${n.includes('BOT')?'#الرد_الآلي ':''}${H}`;
  if(n.includes('BOT'))c=c.replace(`\n\n${o.ask[0]}`,`\n\n${TRY}\n\n${o.ask[0]}`);}
 else{c=`${strip(o.h)}\n\n${o.tip[0]}${o.tip[1]?'، '+o.tip[1]:''}.${o.note?' (* مثال توضيحي)':''}\n\n`+(o.cta?`${TRY}\n\n#الرد_الآلي ${H}`:`${o.ask[0]} جاوبونا بالتعليقات 👇\n\n${H}`);}
 out[n]=c.replace(/\.\./g,'.').replace(/؟\./g,'؟').replace(/!\./g,'!');});
fs.writeFileSync('w9_captions.json',JSON.stringify(out,null,1));
console.log(Object.keys(out).length);console.log(out['W9-COMMENT-PRICE']);console.log('---');console.log(out['W9-NIGHT-SIZE']);console.log('---');console.log(out['W9-DELIVERY-WHEN']);console.log('---');console.log(out['W9-BOT-TRY']);
