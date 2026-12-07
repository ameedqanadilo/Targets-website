import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import { spawn } from 'child_process'; import fs from 'fs';
const [,,name,out,stills]=process.argv; const fps=30;
const data=JSON.parse(fs.readFileSync('/home/claude/reels/k_data.json'))[name];
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--font-render-hinting=none']});
const page=await browser.newPage({viewport:{width:1080,height:1920}});
await page.goto('file:///home/claude/reels/kinetic.html');
const dur=await page.evaluate(k=>build(k),data); await page.evaluate(()=>document.fonts.ready);
const ev={dur:+dur.toFixed(2),pops:[],whoosh:[0]};
data.pairs.forEach((p,i)=>{const s=0.15+i*3.0;ev.whoosh.push(+(s+1.9).toFixed(2));ev.pops.push(+(s+2.1).toFixed(2));});
fs.writeFileSync(out+'.ev.json',JSON.stringify(ev));
if(stills){for(const t of stills.split(',')){await page.evaluate(x=>render(x),+t);await page.screenshot({path:`${out}_${t}.jpg`,type:'jpeg',quality:85});}await browser.close();process.exit(0);}
const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','30','-i','-','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-r','30',out],{stdio:['pipe','inherit','inherit']});
const n=Math.round(dur*fps);
for(let i=0;i<n;i++){await page.evaluate(x=>render(x),i/fps);const b=await page.screenshot({type:'jpeg',quality:90});if(!ff.stdin.write(b))await new Promise(r=>ff.stdin.once('drain',r));}
ff.stdin.end();await new Promise(r=>ff.on('close',r));await browser.close();console.log('ok',n);
