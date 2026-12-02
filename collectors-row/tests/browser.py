"""Disposable Chromium contexts. Pass the game base URL and optional BROWSER_BIN."""
import json, os, sys
from playwright.sync_api import sync_playwright
base=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4173/'
slot='collectors-row-mythborn-v2.slot1'
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('BROWSER_BIN','/usr/bin/chromium'),args=['--no-sandbox'])
    errors=[]
    for w,h in ((375,667),(390,844),(768,1024),(1280,800)):
        ctx=browser.new_context(viewport={'width':w,'height':h},accept_downloads=True)
        page=ctx.new_page()
        page.on('pageerror',lambda error: errors.append(str(error)))
        page.goto(base)
        page.get_by_role('heading',name='Lantern House').wait_for()
        def act(a,id=None):
            selector='[data-a="'+a+'"]'+('' if id is None else '[data-id="'+str(id)+'"]')
            root=page.locator('dialog') if page.locator('dialog').is_visible() else page
            root.locator(selector).first.click()
        def close():
            page.get_by_role('button',name='Close dialog').click()
        def state():
            return json.loads(page.evaluate('(k)=>localStorage.getItem(k)',slot))
        for tab in ('Supply','Packs','Album','Office','Shop'):
            act('tab',tab)
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(tab,w)
        if w==390:
            page.screenshot(path='/tmp/myth-shop-review.png')
            act('serve')
            assert state()['cash']==50400
            act('shelves');act('move',1);act('rotate');act('undo');close()
            act('tab','Supply');act('product','origins');page.locator('#orderQty').fill('7');act('order','origins')
            assert state()['inventory']['origins']==43
            act('tab','Packs');act('open',1)
            page.get_by_text('Card 1 of 5',exact=True).wait_for()
            page.screenshot(path='/tmp/myth-card-review.png')
            act('next');act('summary');act('close');act('open',25);act('close')
            assert sum(state()['cards'].values())==130
            act('tab','Album');page.locator('#own').select_option('owned')
            act('inspect');k=page.locator('dialog [data-a=lock]').get_attribute('data-id')
            act('lock',k);assert k in state()['locks'];act('zoom',k);close()
            act('tab','Shop');act('case');act('buyLot');act('list')
            listed=page.locator('dialog [data-a=post]').get_attribute('data-id')
            act('post',listed);assert state()['case'][0]['k']==listed
            act('bulk');act('sellBulk');assert state()['case'];close()
            act('tab','Office');act('hire','cashier');assert 'cashier' in state()['staff']
            act('settings');page.locator('#shopname').fill('Cedar & Lantern');act('rename');act('speed',0);close()
            act('backup')
            with page.expect_download() as download:act('export')
            exported=json.loads(open(download.value.path()).read());assert exported==state()
            act('slot',2);act('backup');act('import')
            page.locator('#file').set_input_files({'name':'save.json','mimeType':'application/json','buffer':json.dumps(exported).encode()})
            act('restore');assert page.evaluate("JSON.parse(localStorage.getItem('collectors-row-mythborn-v2.slot2')).name")==exported['name']
            act('backup');act('slot',1);act('tab','Shop')
            page.get_by_role('heading',name='Cedar & Lantern').wait_for()
            page.evaluate('navigator.serviceWorker.ready.then(()=>true)')
            page.reload();page.get_by_role('heading',name='Cedar & Lantern').wait_for()
            assert page.evaluate('!!navigator.serviceWorker.controller')
            ctx.set_offline(True);page.reload();page.get_by_role('heading',name='Cedar & Lantern').wait_for()
            act('tab','Album');act('inspect');act('zoom')
            assert page.locator('dialog .artzoom').evaluate('el=>el.decode().then(()=>el.naturalWidth>100)')
            close();ctx.set_offline(False)
            before=state();second=ctx.new_page();second.goto(base);second.get_by_role('heading',name='Cedar & Lantern').wait_for()
            page.get_by_role('button',name='Shop',exact=True).click();act('restock')
            page.get_by_role('button',name='Ring up sale').click();second.get_by_role('button',name='Ring up sale').click()
            assert state()['sold']==before['sold']+2;second.close()
            page.evaluate("""(k)=>{let s=JSON.parse(localStorage.getItem(k));s.speed=1;s.last=Date.now()-7200000;
            s.staff=['cashier','stocker'];s.inventory.origins=30;s.shelves=[{p:'origins',n:12,pos:0,rot:false}];
            s.layoutUndo=null;s.case=[];s.autoList=false;localStorage.setItem(k,JSON.stringify(s))}""",slot)
            initial=state()['sold'];page.reload();page.get_by_role('heading',name='Cedar & Lantern').wait_for()
            assert state()['sold']==initial+42
            page.reload();page.get_by_role('heading',name='Cedar & Lantern').wait_for();assert state()['sold']==initial+42
            page.evaluate("(k)=>localStorage.setItem(k,'broken')",slot)
            page.reload();page.get_by_role('heading',name='Cedar & Lantern').wait_for();assert state()['version']==2
        print(f'{w}x{h} layout passed')
        ctx.close()
    assert not errors,errors
    print('Gameplay, slots, import/export, offline cold launch, offline artwork, two-tab sales and recovery passed.')
    browser.close()
