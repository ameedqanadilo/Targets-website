// ===== W9 (10–31/12/2026): notebook-story (old W6 look) + slow classic chat =====
if(typeof document!=='undefined'&&!document.getElementById('nbcss')){document.head.insertAdjacentHTML('beforeend',`<style id="nbcss">
.bg-note{background:linear-gradient(135deg,#9a7350,#7d5a3c 60%,#6b4a30)}
.paper{position:absolute;left:36px;right:36px;top:40px;bottom:40px;border-radius:14px;background:#fbf7ee;
 background-image:repeating-linear-gradient(180deg,transparent 0 70px,#d9e2ea 70px 73px);box-shadow:0 18px 40px rgba(0,0,0,.35)}
.paper:before{content:'';position:absolute;top:0;bottom:0;right:96px;width:3px;background:#f1b5b5}
.rings{position:absolute;top:18px;left:70px;right:70px;height:46px;display:flex;justify-content:space-between;z-index:3}
.rings i{width:24px;height:46px;border-radius:12px;background:linear-gradient(90deg,#666,#ddd,#777);display:block}
.nh{padding:0 90px 0 80px;text-align:right;font:900 58px/1.34 Nun,Alex;color:#151515}
.nh .r{color:#e53935}.nh .rb{background:#ff4343;color:#fff;padding:0 16px 6px;border-radius:10px;display:inline-block;transform:rotate(-1.5deg)}
.nrow{padding:0 100px;display:flex}.nrow.c{justify-content:flex-start}.nrow.s{justify-content:flex-end}
.nb{position:relative;max-width:780px;background:#fff;border:5px solid #151515;border-radius:28px;padding:16px 30px 18px;font:800 48px/1.45 Nun,Alex;color:#151515;box-shadow:6px 8px 0 rgba(0,0,0,.12)}
.nb .nm{position:absolute;top:-40px;font:800 28px Nun,Alex;color:#7a7a7a;white-space:nowrap}.nrow.c .nb .nm{right:8px}.nrow.s .nb .nm{left:8px}
.nb.bot{background:#e9fbe9;border-color:#0a8f4a}.nb.bot .nm{color:#0a8f4a}
.nx:after{content:'';position:absolute;inset:-6px;background:linear-gradient(to top left,transparent 47%,#e53935 47% 53%,transparent 53%),linear-gradient(to top right,transparent 47%,#e53935 47% 53%,transparent 53%)}
.vrd{text-align:center}.vrd span{display:inline-block;background:#ff6b5b;color:#fff;font:900 66px/1.35 Nun,Alex;padding:14px 40px;transform:rotate(-2deg);box-shadow:0 10px 24px rgba(0,0,0,.2);max-width:860px}
.ann{padding:0 110px;text-align:right;font:900 44px Nun,Alex;color:#e53935}
.tipb{margin:0 90px;background:#151515;color:#fff;font:900 54px/1.4 Nun,Alex;text-align:center;padding:26px 30px;border-radius:8px;transform:rotate(1deg);box-shadow:0 12px 26px rgba(0,0,0,.3)}
.tipb em{font-style:normal;color:#ff6b5b;display:block}
.askc{margin:0 110px;background:#ff6b5b;color:#fff;text-align:center;padding:50px 40px;transform:rotate(-2deg);box-shadow:0 18px 40px rgba(0,0,0,.25)}
.askc b{display:block;font:900 76px/1.3 Nun,Alex}.askc small{display:block;margin-top:18px;font:800 40px Nun,Alex;opacity:.95}
.askc.g{background:#25D366}
.nnote{text-align:center;font:700 28px Nun,Alex;color:#888}
.hd2{padding:0 90px;text-align:right;font:900 66px Nun,Alex;color:#151515}
.hd2 u{text-decoration:none;border-bottom:8px solid #ff6b5b}
</style>`);}
const PAPER=`<div class="paper"></div><div class="rings">${'<i></i>'.repeat(12)}</div>`;
// bubble on paper: k = c (customer, right) | s (shop, left) | b (auto-reply, left) ; x = crossed out later at time xt
const NB=(top,k,txt,t,name,x)=>el(top,`<div class="nrow ${k==='c'?'c':'s'}"><div class="nb${k==='b'?' bot':''}${x?' nx':''}"><span class="nm">${name}</span>${txt}</div></div>`,t,'pop');
// NOTEBK: o={h, cust, shop, bad:[[k,txt],..], cross:idx, verdict, good:[[k,txt],..], ann:[a,b], tip:[a,b], ask:[q,sub] | cta:true, note, gt}
const NOTEBK=o=>L=>{L=TA;const cust=o.cust||'الزبون',shop=o.shop||'المحل',nm=k=>k==='c'?cust:k==='b'?'⚡ الرد الآلي':shop;
 const hl=o.h.replace(/<[^>]+>/g,'').length;if(!o.y0)o.y0=hl>46?600:520;const top0=o.htop||175,gap=o.gap||200;let y=o.y0,h1='';
 o.bad.forEach(([k,t],i)=>{h1+=NB(y,k,t,0.6+i*1.2,nm(k));y+=gap+(t.length>34?70:0)});
 if(o.cross!==undefined){const cy=o.y0||520;let yy=cy;for(let i=0;i<o.cross;i++)yy+=gap+(o.bad[i][1].length>34?70:0);
  const [k,t]=o.bad[o.cross];h1+=NB(yy,k,t,0.6+o.bad.length*1.2+0.2,nm(k),1);}
 h1+=el(Math.max(y+40,1250),`<div class="vrd"><span>${o.verdict}</span></div>`,0.6+o.bad.length*1.2+0.8,'pop');
 let y2=360,h2='';o.good.forEach(([k,t],i)=>{h2+=NB(y2,k,t,[0.3,1.5,3.3,4.3][i],nm(k));y2+=gap+(t.length>34?(t.length>70?150:80):0)});
 if(o.ann)h2+=el(y2+10,`<div class="ann">${o.ann.map((a,i)=>`${i+1} ${a}`).join(' &nbsp;·&nbsp; ')}</div>`,[0.3,1.5,3.3,4.3][o.good.length-1]+0.6,'up');
 h2+=el(Math.max(y2+120,1300),`<div class="tipb">${o.tip[0]}${o.tip[1]?`<em>${o.tip[1]}</em>`:''}</div>`,[0.3,1.5,3.3,4.3][o.good.length-1]+1.2,'pop');
 const end=o.cta?el(560,`<div class="askc g"><b>بدك رد آلي زي هاد؟</b><small>ابعتلنا كلمة «جرّب» · أسبوع تجربة ببلاش</small></div>`,0.1,'pop'):
  el(600,`<div class="askc"><b>${o.ask[0]}</b><small>${o.ask[1]||'جاوبونا بالتعليقات 👇'}</small></div>`,0.1,'pop');
 return{ltr:false,dur:20.3,scenes:[
 {s:0,e:8.2,bg:'bg-note',html:PAPER+el(top0,`<div class="nh">${o.h}</div>`,0,'up')+h1+(o.note?el(1720,`<div class="nnote">* مثال توضيحي</div>`,0.5):'')},
 {s:8.2,e:16.2,bg:'bg-note',html:PAPER+el(170,`<div class="hd2"><u>${o.gt||'الرد الأحسن:'}</u></div>`,0,'up')+h2+(o.note?el(1720,`<div class="nnote">* مثال توضيحي</div>`,0.5):'')},
 {s:16.2,e:19,bg:'bg-note',html:PAPER+el(170,`<div class="nh" style="opacity:.35">${o.h}</div>`,0,'up')+end},
 endCard(19)]}};

// CHAT2: slow classic WhatsApp with one persistent top headline sticker per half
const CHAT2=o=>L=>{L=TA;const who=o.who||'زبونة',st=o.st||'متصلة الآن';return{ltr:false,dur:19.8,scenes:[
 {s:0,e:8.4,bg:'bg-app',html:APP(who,st,BB(o.bad,0.6,1.5),{time:o.time})+STK(1000,o.h[0],o.h[1],0,'s')+STK(1330,'',o.badV,0.6+o.bad.length*1.5+0.3,'s')+(o.note?NOTE(1760):'')},
 {s:8.4,e:16,bg:'bg-app',html:APP(who,st,BB(o.good,0.3,1.7),{time:o.time})+STK(1000,'الأحسن 👇','',0,'s')+STK(1330,'',o.goodV,0.3+(o.good.length-1)*1.7+1.0,'s')+(o.note?NOTE(1760):'')},
 {s:16,e:18.5,bg:'bg-red',html:el(560,`<div class="title m">${o.ask[0]}</div>`,0)+el(820,`<div class="title s"><span class="hlw">${o.ask[1]}</span></div>`,0.4,'pop')},
 endCard(18.5)]}};

Object.assign(REELS,{
 'W9-TEST-NB':NOTEBK({h:'زبون كتب لـ<span class="r">سامر</span>: «<span class="r">غالي</span>»<br>وسامر ردّ: <span class="rb">«هاد سعرنا»</span>',cust:'الزبون',shop:'سامر',
  bad:[['c','غالي 😕'],['s','هاد سعرنا.'],['c','تمام… 👋']],cross:1,verdict:'الرد الجاف بيسكّر الباب 🚪',
  good:[['c','غالي 😕'],['s','معك حق تسأل 🙏 السعر بيشمل جلد طبيعي + كفالة سنة، وفي موديل أرخص بـ35$'],['c','طيب ورجيني الأرخص 😊']],
  ann:['وضّح القيمة','اعرض بديل'],tip:['اشرح شو بياخد مقابل السعر','واعرض خيار أرخص'],ask:['شو بترد لما حدا يقلك «غالي»؟'],note:1}),
 'W9-TEST-CH':CHAT2({time:'21:10',h:['زبونة سألت عن مقاس…','الساعة ٩ بالليل'],bad:[['i','في مقاس M؟','21:10'],['x','آه','23:40'],['i','خلص اشتريت من محل تاني','23:45']],badV:'رد متأخر بكلمة = بيعة راحت ❌',
  good:[['i','في مقاس M؟','21:10'],['o','أهلين 🌸 M متوفر بالأسود والبيج، 35$ والتوصيل يومين. أي لون؟','21:11'],['i','البيج 😍','21:12']],goodV:'رد سريع + كل التفاصيل ✅',ask:['إنت بكم دقيقة بترد؟','اكتبلنا 👇'],note:1}),
});
