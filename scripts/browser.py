"""Run after npm run build. Python Playwright, CHROMIUM and AXE_PATH required."""
from playwright.sync_api import sync_playwright
from pathlib import Path
from urllib.parse import urlparse
import os,sys
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--disable-gpu'])
 errors=[];violations=[]
 for w in [320,390,768,1024,1366,1920]:
  t=b.new_page(viewport={'width':w,'height':844},reduced_motion='reduce')
  t.set_default_timeout(7500)
  t.on('pageerror',lambda e:errors.append(str(e)))
  t.on('dialog',lambda d:d.accept())
  live_form=False
  def render(route):
   u=urlparse(route.request.url)
   if u.path=='/api/bank' and live_form:
    return route.fulfill(json={'details':dict(holder='SAMPLE',bank='SAMPLE',number='[ACCOUNT NUMBER]',ifsc='[IFSC CODE]',branch='[BRANCH NAME]',instructions='Do not transfer',contact='SAMPLE',form=True)})
   if u.path=='/api/transfer':return route.fulfill(status=202,json={'message':'Reference submitted for review.'})
   if u.path.startswith('/api/'):
    if u.path.endswith('contact'):return route.fulfill(status=503,json={'message':'Service unavailable.'})
    return route.fulfill(json={'details':None,'rows':[]})
   f=Path('dist'+u.path)
   if f.is_dir(): f=f/'index.html'
   if not f.is_file():
    errors.append(u.path);return route.abort()
   return route.fulfill(path=f)
  t.route('https://local.test/**',render)
  def layout():
   if t.evaluate('document.documentElement.scrollWidth>innerWidth+1'):errors.append((w,t.url,'overflow',t.evaluate("Array.from(document.querySelectorAll('*')).filter(el=>el.getBoundingClientRect().right>innerWidth+1).slice(0,4).map(el=>el.tagName+el.className)")))
  def axe():
   t.add_script_tag(path=os.environ['AXE_PATH'])
   v=t.evaluate("""async()=> (await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(v=>[v.id,v.nodes.slice(0,3).map(x=>x.target)])""")
   if v:violations.append((w,t.url,v))
  for page in ['/','/contact/','/giving/','/news/','/schools/']:
   t.goto('https://local.test'+page)
   t.locator('main').wait_for()
   if page=='/':
    t.get_by_role('button',name='Play slides').wait_for()
    t.keyboard.press('Tab')
    assert t.evaluate("document.activeElement.classList.contains('skip')")
    if t.locator('.hamburger').is_visible():t.locator('.hamburger').press('Enter')
    t.locator('nav button').first.press('Enter')
    t.locator('.pop a').first.wait_for()
    t.keyboard.press('Escape')
    t.locator('.coverTrack button').last.press('Enter')
    assert t.evaluate("document.activeElement.matches('.coverTrack button')")
    t.wait_for_function("document.querySelector('.coverImage img').src.endsWith('relief.webp') && document.querySelector('.coverImage img').naturalWidth>0")
    if w==390:t.screenshot(path='/tmp/mobile10.png')
   if page=='/giving/':t.get_by_text('Bank details are unavailable.').wait_for()
   if page=='/contact/':
    t.locator('main input[name=name]').fill('Visitor')
    t.locator('main input[name=email]').fill('visitor@example.org')
    t.locator('main select').first.select_option('Other')
    t.locator('textarea').fill('Message for testing')
    t.get_by_text('Send message',exact=True).click()
    t.get_by_text('Service unavailable.',exact=True).wait_for()
   if w==390:axe()
   layout()
  live_form=True
  t.goto('https://local.test/giving/')
  t.locator('[name=reference]').fill('SIMULATED-100')
  t.locator('[name=amount]').fill('2500')
  t.locator('[name=sent]').fill('2026-01-01')
  t.locator('.reportForm input[type=checkbox]').check()
  layout()
  if w==390:axe()
  t.get_by_text('Submit reference',exact=True).click()
  t.get_by_text('Reference submitted for review',exact=True).wait_for()
  if w==390:
   t.goto(Path('preview/Dhanoa-Welfare.html').resolve().as_uri()+'#/giving')
   t.get_by_text('[IFSC CODE]',exact=True).wait_for()
   assert t.locator('.bankSheet button').count()==0
  t.goto(Path('preview/Staff-Demo.html').resolve().as_uri())
  t.locator('.entry').first.wait_for()
  layout()
  if w in [390,1366]:t.screenshot(path='/tmp/desk'+str(w)+'.png')
  if w==390:axe()
  t.locator('.entry').first.click()
  t.get_by_text('Match bank credit').click()
  t.locator('dialog input[name=reference]').fill('PRACTICE0000')
  t.locator('dialog input[name=amount]').fill('2500')
  t.locator('dialog input[type=date]').fill('2026-01-01')
  t.locator('dialog input[type=checkbox]').check()
  if w==390:axe()
  t.get_by_text('Confirm verification').click()
  t.get_by_text('Issue receipt',exact=True).click()
  t.locator('dialog input[type=checkbox]').check()
  t.get_by_text('Confirm issuance').click()
  t.get_by_text('View receipt',exact=False).click()
  t.locator('.issuedSheet').wait_for()
  if w==390:
   t.emulate_media(media='print')
   assert t.locator('.issuedSheet').is_visible() and not t.locator('.desk header').is_visible()
   t.pdf(path='/tmp/simulated10.pdf')
   t.emulate_media(media='screen')
  t.locator('dialog .back').click()
  t.locator('.entry').nth(1).click()
  t.get_by_text('Reject',exact=True).click()
  t.locator('dialog textarea').fill('No statement match')
  t.locator('dialog input[type=checkbox]').check()
  t.get_by_text('Confirm rejection').click()
  t.get_by_text('Report rejected.',exact=True).wait_for()
  assert t.locator('dialog').get_by_text('Issue receipt').count()==0
  t.locator('dialog .back').click()
  t.locator('.sections button').nth(3).click()
  t.locator('.eventFeed li').first.wait_for()
  layout()
  t.get_by_text('Traffic',exact=True).click()
  t.get_by_text('Estimated visitors').wait_for()
  layout()
  t.locator('.sections button').nth(1).click()
  t.get_by_text('New post').click()
  t.locator('input[type=file]').set_input_files('public/schools.webp')
  t.get_by_label('Image description').fill('Classroom')
  Path('/tmp/cover10').write_text(t.locator('.coverUpload img').get_attribute('src'))
  layout()
  t.close()
  print(w,'flows completed',flush=True)
 print('errors',errors,'axe',violations)
 assert not errors and not violations
