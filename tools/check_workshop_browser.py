"""Optional Playwright smoke test. Serve app/ at http://localhost:8173 first."""
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch()
 c=b.new_context()
 p=c.new_page()
 p.set_default_timeout(3000)
 p.on('pageerror',lambda e:print('ERROR',e))
 for lang in ['en','fr','nl','de','es']:
  base='http://localhost:8173/'+lang+'/'
  p.goto(base+'#numberlab/line')
  for w in [320,360,390,430,1366]:
   p.set_viewport_size({'width':w,'height':800})
   p.reload()
   p.fill('#line-answer','21')
   for step in range(2):
    p.click('#line-step')
    assert p.input_value('#line-answer')=='21'
    assert p.evaluate("()=>{let r=document.querySelector('.number-line-scroll circle').getBoundingClientRect(),v=document.querySelector('.number-line-scroll').getBoundingClientRect();return r.left>=v.left&&r.right<=v.right}")
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),(lang,w)
   p.click('#line-reset')
   assert p.input_value('#line-answer')=='21'
  p.click('[data-lab=problems]')
  assert p.url.endswith('/problems')
  p.reload()
  p.fill('#problem-answer','21')
  p.click('#problem-step')
  assert p.input_value('#problem-answer')=='21'
  p.go_back()
  p.wait_for_selector('#line-answer')
  p.goto(base+'#school')
  p.fill('#assignment','Test '+lang)
  p.press('#assignment','Enter')
  p.reload()
  assert p.input_value('#assignment')=='Test '+lang
  p.evaluate("void (Storage.prototype.setItem=()=>{throw Error('blocked')})")
  p.locator('#plan input').first.check()
  assert p.inner_text('#plan-notice')
  p.goto(base+'#readinglab/build')
  p.locator('[data-tile]').first.click()
  assert p.evaluate("document.activeElement.hasAttribute('data-tile')")
  print(lang,'OK')
 p.evaluate('navigator.serviceWorker.ready.then(()=>true)')
 print(p.evaluate('async()=> (await (await caches.open((await caches.keys())[0])).keys()).length'))
 c.set_offline(True)
 for lang in ['en','fr','nl','de','es']:
  p.goto('http://localhost:8173/'+lang+'/#numberlab/line')
  p.wait_for_selector('#line-answer')
 print('offline OK')
