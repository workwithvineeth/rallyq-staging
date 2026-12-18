import { chromium } from 'playwright';
import fs from 'node:fs';
const browser = await chromium.launch({channel:'chrome'});
try {
  const page = await browser.newPage({viewport:{width:1280,height:720},serviceWorkers:'block'});
  const base = process.argv[2] || 'http://127.0.0.1:4173/';
  await page.goto(base+'#/overlay/stg-central-s8/1',{ waitUntil:'domcontentloaded' });
  await page.locator('.overlay-heading').waitFor({timeout:25000});
  await page.evaluate(()=>document.fonts.ready);
  const info = await page.evaluate(()=>{
    const rect = s => document.querySelector(s)?.getBoundingClientRect().toJSON();
    return { label:document.querySelector('.overlay-event')?.textContent, live:!!document.querySelector('.overlay-live'),
      canvas:['html','body','#root'].map(x=>getComputedStyle(document.querySelector(x)).backgroundColor),
      predicted:document.querySelector('.ov-leader')?.textContent,
      marks:document.querySelectorAll('.mdna .dna i').length, ring:document.querySelectorAll('.mdna .dna i.now').length,
      bar:rect('.overlay-bar-position'),panel:rect('.ov-analysis'),promo:rect('.overlay-promo'),
      clipped:[...document.querySelectorAll('.overlay-panels *')].filter(el=>{
        const x=el.getBoundingClientRect();return x.left<-.5||x.right>1280.5||x.top<-.5||x.bottom>720.5;
      }).map(el=>el.className) };
  });
  console.log('COURT1',JSON.stringify(info));
  const png = await page.screenshot({omitBackground:true, path:'../dist/club/overlay-720.png'});
  const bytes=png.toString('base64');
  for(let i=0;i<bytes.length;i+=3000)console.log('PNG720 '+bytes.slice(i,i+3000));
  if(info.canvas.some(c=>c!=='rgba(0, 0, 0, 0)') || !info.bar || Math.abs(info.bar.bottom-708)>1 ||
     Math.abs(info.bar.left+info.bar.width/2-640)>1 || info.clipped.length ||
     info.bar.right>info.promo.left || (info.marks>0 && info.ring!==1)) throw Error('Overlay geometry check failed');
} finally {await browser.close()}
