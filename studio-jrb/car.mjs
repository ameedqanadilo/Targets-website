import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const D=JSON.parse(fs.readFileSync('/home/claude/reels/car_data.json','utf8'));fs.mkdirSync('/home/claude/reels/out8c',{recursive:true});
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const p=await b.newPage({viewport:{width:1080,height:1350}});
await p.goto('file:///home/claude/reels/car.html');
for(const [k,d] of Object.entries(D)){for(let i=0;i<d.slides.length;i++){await p.evaluate(([d,i])=>show(d,i),[d,i]);await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:`/home/claude/reels/out8c/${k}-${i+1}.jpg`,type:'jpeg',quality:90});}}
await b.close();console.log('ok');
