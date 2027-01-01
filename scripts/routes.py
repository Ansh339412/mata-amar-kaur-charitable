"""Check built HTML at every requested width. No external network."""
from playwright.sync_api import sync_playwright
from urllib.parse import urlparse
from pathlib import Path
import os
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--disable-gpu'])
    page=browser.new_page(reduced_motion='reduce')
    problems=[]
    page.on('pageerror',lambda err: problems.append(str(err)))
    def route(r):
        u=urlparse(r.request.url)
        if u.netloc!='local.test':
            problems.append('unexpected host')
            return r.abort()
        if u.path.startswith('/api/'):
            return r.fulfill(json=dict(rows=[],details=None))
        f=Path('dist'+u.path)
        if f.is_dir():f=f/'index.html'
        if f.is_file():return r.fulfill(path=f)
        problems.append(u.path)
        return r.abort()
    page.route('**/*',route)
    count=0
    for f in sorted(Path('dist').rglob('*.html')):
        if f.parent.name=='manage':continue
        path=str(f.relative_to('dist')).replace('index.html','')
        page.goto('https://local.test/'+path)
        page.wait_for_function('document.fonts.status==="loaded"')
        if not page.locator('main h1').count(): problems.append((path,'missing heading'))
        for width in [320,390,768,1024,1366,1920]:
            page.set_viewport_size(dict(width=width,height=840))
            if page.evaluate("document.documentElement.scrollWidth>innerWidth+1"): problems.append((path,width,'overflow'))
            count+=1
    print(count,problems,flush=True)
    assert not problems
