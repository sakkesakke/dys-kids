'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const http=require('node:http');
const {once}=require('node:events');
const {chromium}=require('playwright');
const app=path.resolve(__dirname,'../app');
const report=path.resolve(__dirname,'../audit-results/learning-workshops');
const content=require('../source/learning-content.json');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png'};
const server=http.createServer(async(req,res)=>{try{const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);const target=path.resolve(app,'.'+pathname+(pathname.endsWith('/')?'index.html':''));if(!target.startsWith(app+path.sep)){res.writeHead(403).end();return;}res.setHeader('Content-Type',types[path.extname(target)]||'application/octet-stream');res.end(await fs.readFile(target));}catch{res.writeHead(404).end();}});
(async()=>{
 await fs.mkdir(report,{recursive:true});server.listen(0,'127.0.0.1');await once(server,'listening');const base=`http://127.0.0.1:${server.address().port}`;
 const browser=await chromium.launch({headless:true});const results=[];
 try{
  for(const lang of Object.keys(content)){
   const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));const ui=content[lang].ui;
   await page.goto(`${base}/${lang}/#readinglab`);await page.locator('#sound-target').waitFor({state:'attached'});
   assert.equal(await page.locator('main h1').textContent(),ui.reading);
   await page.locator('[data-letter=f]').click();assert.equal(await page.locator('#lab-status').textContent(),ui.again);
   await page.locator('[data-letter=m]').click();assert.equal(await page.locator('#lab-status').textContent(),ui.correct);
   await page.locator('[data-lab=build]').click();const word=content[lang].words[0].join('');
   for(const letter of content[lang].words[0]){const tiles=page.locator('[data-tile]:enabled');let found=false;for(let i=0;i<await tiles.count();i++){if(await tiles.nth(i).textContent()===letter){await tiles.nth(i).click();found=true;break;}}assert(found,'Missing letter tile '+letter);}
   await page.locator('#build-check').click();assert(await page.locator('#build-memory').isVisible());assert(!(await page.locator('#build-target').isVisible()));
   await page.locator('#build-spelling').fill(word);await page.locator('#build-memory button').click();assert.equal(await page.locator('#lab-status').textContent(),ui.correct);
   await page.locator('[data-lab=stories]').click();assert.equal(await page.locator('.lab-passage h3').textContent(),content[lang].stories[0].title);await page.locator('#story-choice').selectOption('1');assert.equal(await page.locator('.lab-passage h3').textContent(),content[lang].stories[1].title);assert.equal(await page.evaluate(()=>document.activeElement.id),'story-choice');
   await page.locator('[data-lab=fluency]').click();await page.locator('#sentence-choice').selectOption('1');assert.equal(await page.locator('#fluency-sentence').textContent(),content[lang].stories[1].sentences[1]);await page.locator('#read-myself').click();assert.equal(await page.locator('#lab-status').textContent(),ui.practiceDone);
   await page.locator('[data-lab=meaning]').click();await page.locator(`[data-choice="${content[lang].stories[1].correct}"]`).click();assert.equal(await page.locator('#lab-status').textContent(),ui.correct);await page.locator(`[data-evidence="${content[lang].stories[1].evidence}"]`).click();assert.equal(await page.locator('#lab-status').textContent(),ui.evidenceGood);
   await page.goto(`${base}/${lang}/#numberlab`);await page.locator('[data-counter]').first().waitFor();
   await page.locator('#frame-check').click();assert.equal(await page.locator('#lab-status').textContent(),ui.again);
   for(let i=0;i<7;i++)await page.locator(`[data-counter="${i}"]`).click();await page.locator('#frame-check').click();assert.equal(await page.locator('#lab-status').textContent(),ui.correct);
   await page.locator('[data-lab=place]').click();assert((await page.locator('#place-total').textContent()).endsWith('= 23'));await page.locator('#place-exchange').click();assert((await page.locator('#place-total').textContent()).includes('2 × 10 + 3 = 23'));await page.locator('#place-unbundle').click();assert((await page.locator('#place-total').textContent()).includes('1 × 10 + 13 = 23'));
   await page.locator('#place-number').fill('0');await page.locator('#place-form button').click();assert(await page.locator('#place-remove').isDisabled());await page.locator('#place-number').fill('99');await page.locator('#place-form button').click();assert(await page.locator('#place-add').isDisabled());
   await page.locator('[data-lab=line]').click();await page.locator('#line-step').click();assert((await page.locator('.line-working').textContent()).includes('16 + 4 = 20'));await page.locator('#line-step').click();assert((await page.locator('.line-working').textContent()).includes('20 + 3 = 23'));assert.equal(await page.evaluate(()=>document.activeElement.id),'lab-title');await page.locator('#line-answer').fill('21');await page.locator('#line-transfer button').click();assert.equal(await page.locator('#lab-status').textContent(),ui.correct);
   await page.locator('#line-next').click();await page.locator('#line-next').click();await page.locator('#line-step').click();await page.locator('#line-step').click();assert((await page.locator('.line-working').textContent()).includes('10 − 2 = 8'));await page.locator('#line-answer').fill('8');await page.locator('#line-transfer button').click();assert.equal(await page.locator('#lab-status').textContent(),ui.correct);
   await page.locator('[data-lab=compare]').click();await page.locator('#compare-right').click();assert.equal(await page.locator('#lab-status').textContent(),ui.correct);await page.locator('#compare-next').click();await page.locator('#compare-equal').click();assert.equal(await page.locator('#lab-status').textContent(),ui.correct);
   await page.locator('[data-lab=problems]').click();await page.locator('#problem-step').click();await page.locator('#problem-step').click();assert.equal(await page.locator('#problem-working').textContent(),'10 + 3 = 13');assert.equal(await page.evaluate(()=>document.activeElement.id),'lab-title');await page.locator('#problem-answer').fill('21');await page.locator('#problem-transfer button').click();assert.equal(await page.locator('#lab-status').textContent(),ui.correct);
   for(const width of [320,390]){await page.setViewportSize({width,height:844});for(const route of ['readinglab','numberlab']){await page.goto(`${base}/${lang}/#${route}`);await page.locator('#lab-title').waitFor();for(const tab of route==='readinglab'?['sounds','build','stories','fluency','meaning']:['frames','place','line','compare','problems']){await page.locator(`[data-lab="${tab}"]`).click();const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth+1);assert(!overflow,`${lang}/${route}/${tab}: overflow at ${width}`);if(width===390&&tab===(route==='readinglab'?'stories':'place'))await page.screenshot({path:path.join(report,`${lang}-${tab}.png`),fullPage:true});}}}
   // Search pages render useful content without scripts and open the intended tool.
   const skills=['reading-workshop','number-workshop','word-building','reading-comprehension','ten-frames','place-value','number-lines'];
   const tabs=['sounds','frames','build','meaning','frames','place','line'];
   for(let i=0;i<skills.length;i++){
    await page.goto(`${base}/${lang}/${skills[i]}/`);
    assert.equal(await page.locator('h1').count(),1);
    assert(await page.locator('#practice-sheet').isVisible());
    for(const width of [320,390]){await page.setViewportSize({width,height:844});assert(!(await page.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth+1)),`${lang}/${skills[i]} overflow ${width}`);}
    await page.emulateMedia({media:'print'});
    assert(await page.locator('#practice-sheet').isVisible());
    assert(!(await page.locator('h1').isVisible()));
    assert(!(await page.locator('[data-print-sheet]').isVisible()));
    assert(!(await page.locator('article>details').isVisible()));
    await page.emulateMedia({media:'screen'});
    await page.locator('a.primary').click();await page.locator('#lab-title').waitFor();
    assert.equal(await page.locator('[data-lab][aria-current]').getAttribute('data-lab'),tabs[i]);
   }
   // Missing APIs must leave both modules usable, with no microphone request on page entry.
   await page.addInitScript(()=>Object.defineProperty(window,'MediaRecorder',{value:undefined,configurable:true}));await page.goto(`${base}/${lang}/#readinglab`);await page.reload();await page.locator('#sound-target').waitFor({state:'attached'});await page.locator('.adult-model>summary').click();await page.locator('.lab-record>summary').click();await page.locator('#lab-record').click();assert.equal(await page.locator('#lab-record-status').textContent(),ui.recordUnavailable);
   await page.goto(`${base}/${lang}/#resources`);await page.locator('.resource-directory').waitFor();assert.equal(await page.locator('.resource-directory a').count(),4);assert.equal(await page.locator('iframe').count(),0);assert.deepEqual(errors,[],`${lang}: script errors`);results.push({lang,status:'passed',widths:[320,390]});await context.close();
  }
  // Delayed voice discovery must respect Stop, replacement requests and sentence changes.
  const audioContext=await browser.newContext({serviceWorkers:'block'});
  await audioContext.addInitScript(()=>{
   let ready=false;const events=new EventTarget();window.testSpoken=[];
   const speech={getVoices:()=>ready?[{lang:'en-US',localService:true}]:[],addEventListener:(...x)=>events.addEventListener(...x),removeEventListener:(...x)=>events.removeEventListener(...x),cancel:()=>{},speak:u=>window.testSpoken.push(u.text)};
   Object.defineProperty(window,'speechSynthesis',{value:speech,configurable:true});
   window.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};
   window.testVoicesReady=()=>{ready=true;events.dispatchEvent(new Event('voiceschanged'));};window.testVoicesReset=()=>{ready=false;window.testSpoken=[];};
  });
  const audioPage=await audioContext.newPage();await audioPage.goto(`${base}/en/#readinglab`);await audioPage.locator('[data-lab=fluency]').click();
  await audioPage.locator('#lab-listen').click();await audioPage.locator('#lab-stop').click();await audioPage.evaluate(()=>window.testVoicesReady());assert.deepEqual(await audioPage.evaluate(()=>window.testSpoken),[]);
  await audioPage.evaluate(()=>window.testVoicesReset());await audioPage.locator('#lab-listen').click();await audioPage.locator('#sentence-choice').selectOption('1');await audioPage.evaluate(()=>window.testVoicesReady());assert.deepEqual(await audioPage.evaluate(()=>window.testSpoken),[]);
  await audioPage.evaluate(()=>window.testVoicesReset());await audioPage.locator('#lab-listen').click();await audioPage.locator('#lab-listen').click();await audioPage.evaluate(()=>window.testVoicesReady());assert.equal((await audioPage.evaluate(()=>window.testSpoken)).length,1);await audioContext.close();
  // Synthetic microphone APIs test cleanup without accessing microphone hardware.
  const recordContext=await browser.newContext({serviceWorkers:'block'});
  await recordContext.addInitScript(()=>{
   window.testMicCalls=0;window.testTracksStopped=0;window.testPendingMic=false;let resolveMic;
   const stream={getTracks:()=>[{stop:()=>window.testTracksStopped++}]};
   Object.defineProperty(navigator,'mediaDevices',{value:{getUserMedia:()=>{window.testMicCalls++;return window.testPendingMic?new Promise(resolve=>{resolveMic=resolve;}):Promise.resolve(stream);}},configurable:true});
   window.testResolveMic=()=>resolveMic(stream);
   window.MediaRecorder=class{state='inactive';mimeType='audio/webm';start(){this.state='recording';}stop(){this.state='inactive';this.ondataavailable?.({data:new Blob(['synthetic recording'])});this.onstop?.();}};
  });
  const recordPage=await recordContext.newPage();await recordPage.goto(`${base}/en/#readinglab`);await recordPage.locator('#sound-target').waitFor({state:'attached'});assert.equal(await recordPage.evaluate(()=>window.testMicCalls),0);
  await recordPage.locator('.adult-model>summary').click();await recordPage.locator('.lab-record>summary').click();await recordPage.locator('#lab-record').click();await recordPage.locator('[data-lab=stories]').click();assert.equal(await recordPage.evaluate(()=>window.testTracksStopped),1);assert.equal(await recordPage.locator('audio').count(),0);
  await recordPage.locator('[data-lab=sounds]').click();await recordPage.evaluate(()=>{window.testPendingMic=true;window.testTracksStopped=0;});await recordPage.locator('.adult-model>summary').click();await recordPage.locator('.lab-record>summary').click();await recordPage.locator('#lab-record').click();await recordPage.locator('[data-lab=build]').click();await recordPage.evaluate(()=>window.testResolveMic());assert.equal(await recordPage.evaluate(()=>window.testTracksStopped),1);assert.equal(await recordPage.locator('audio').count(),0);await recordContext.close();
  await fs.writeFile(path.join(report,'results.json'),JSON.stringify(results,null,2));console.log(JSON.stringify(results));
 }finally{await browser.close();server.close();}
})().catch(error=>{console.error(error);server.close();process.exitCode=1;});
