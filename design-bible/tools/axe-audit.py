"""design-bible/tools/axe-audit.py — automated a11y smoke test (axe-core via Playwright).

Setup (once):   npm i axe-core && pip install playwright && playwright install chromium
Run:            python3 -m http.server 8765 &      # from the repo root
                python3 design-bible/tools/axe-audit.py [--channel chrome]
Prints axe violations per page (WCAG 2.0/2.1/2.2 A+AA + best-practice) and every interactive
element smaller than 24x24 CSS px (WCAG 2.2 SC 2.5.8). Automated checks find only a fraction of
real problems: always add the manual procedure in 04-accessibility.md.
"""
import json, sys, os
from playwright.sync_api import sync_playwright
pages=["index.html","face/","overlays/live-activity/","overlays/tab-switchers/","overlays/liquid-glass/","overlays/widgets/","overlays/widget-board/","overlays/voice-recorder/","overlays/side-drawer/"]
axe=open(os.environ.get('AXE_JS','node_modules/axe-core/axe.min.js')).read()
out={}
with sync_playwright() as p:
    channel=sys.argv[sys.argv.index("--channel")+1] if "--channel" in sys.argv else None
    b=p.chromium.launch(**({"channel":channel} if channel else {}),args=["--no-sandbox"])
    for pg in pages:
        ctx=b.new_context(viewport={'width':1280,'height':800}, permissions=['microphone'])
        page=ctx.new_page()
        errs=[]
        page.on('pageerror',lambda e: errs.append(str(e)))
        page.goto("http://localhost:8765/"+pg, wait_until="load")
        page.wait_for_timeout(1500)
        page.evaluate(axe)
        res=page.evaluate("""async()=>{const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']}});
          return {violations:r.violations.map(v=>({id:v.id,impact:v.impact,help:v.help,nodes:v.nodes.length,sample:v.nodes.slice(0,3).map(n=>n.target.join(' '))})), incomplete:r.incomplete.map(v=>({id:v.id,nodes:v.nodes.length}))}}""")
        small=page.evaluate("""()=>{const out=[];document.querySelectorAll('a,button,input,select,textarea,[role=tab],[role=button],[tabindex]').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&r.height&&(r.width<24||r.height<24)&&getComputedStyle(e).visibility!=='hidden')out.push((e.id?'#'+e.id:e.tagName.toLowerCase()+'.'+(e.className||'').toString().split(' ')[0])+' '+Math.round(r.width)+'x'+Math.round(r.height))});return out.slice(0,15)}""")
        res['small_targets']=small
        res['errors']=errs
        out[pg]=res
        ctx.close()
    b.close()
json.dump(out,open('axe-report.json','w'),indent=1)
for pg,r in out.items():
    print('==',pg,'errors',r['errors'])
    for v in r['violations']: print('  ',v['impact'],v['id'],v['nodes'],v['sample'][:2])
    print('   small:',r['small_targets'][:6])
