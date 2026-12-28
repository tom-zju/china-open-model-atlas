const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),vm=require('node:vm'),os=require('node:os');
const {createHash}=require('node:crypto');
const root=path.join(__dirname,'dist');
function assert(value,message){if(!value)throw Error(message);}
async function main(){
  const manifest=JSON.parse(fs.readFileSync(path.join(root,'release-manifest.json'),'utf8'));
  const expected=new Set([...manifest.files.map(file=>file.name),'release-manifest.json']);
  for(const name of fs.readdirSync(root))assert(expected.has(name),'Unexpected published file '+name);
  for(const file of manifest.files){
    const body=fs.readFileSync(path.join(root,file.name));
    assert(body.length===file.bytes,'Size mismatch '+file.name);
    assert(createHash('sha256').update(body).digest('hex')===file.sha256,'Checksum mismatch '+file.name);
    if(file.name.endsWith('.js'))new vm.Script(body.toString('utf8'),{filename:file.name});
    assert(!/C:[\\/]Users[\\/]|C:[\\/]AI_study[\\/]|127\.0\.0\.1:4173/.test(body.toString('utf8')),'Local path leaked into '+file.name);
  }
  const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
  for(const [,url] of html.matchAll(/(?:src|href)="([^"#]+)"/g)){
    if(!/^https?:/.test(url))assert(fs.existsSync(path.join(root,url)),'Missing page asset '+url);
  }
  const sandbox={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'data.js'),'utf8'),sandbox);
  assert(sandbox.window.ATLAS.models.length===36,'Model snapshot incomplete');
  assert(fs.readFileSync(path.join(root,'_headers'),'utf8').includes("script-src 'self'"),'Deployment headers missing');
  console.log('PASS: release whitelist, checksums, scripts, linked assets, 36-model data snapshot and absence of local paths.');
  if(!process.argv.includes('--browser'))return;
  let playwright;
  try{playwright=require('playwright');}catch{
    const bundled=path.join(os.homedir(),'.cache','codex-runtimes','codex-primary-runtime','dependencies','node','node_modules','playwright');
    try{playwright=require(process.env.MODEL_ATLAS_PLAYWRIGHT_PATH||bundled);}catch{throw Error('Browser checks require Playwright. Install it or set MODEL_ATLAS_PLAYWRIGHT_PATH.');}
  }
  const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.json':'application/json; charset=utf-8','.txt':'text/plain; charset=utf-8'};
  const csp=fs.readFileSync(path.join(root,'_headers'),'utf8').split('\n').find(line=>line.includes('Content-Security-Policy:')).split('Content-Security-Policy:')[1].trim();
  const basePath=process.env.MODEL_ATLAS_TEST_BASE_PATH||'';
  assert(basePath===''||/^\/[a-zA-Z0-9_-]+$/.test(basePath),'Invalid test base path');
  const server=http.createServer((req,res)=>{
    const pathname=new URL(req.url,'http://localhost').pathname;
    if(!pathname.startsWith(basePath+'/')){res.writeHead(404);return res.end('Outside project site');}
    const relative=pathname.slice(basePath.length);
    const name=relative==='/'?'index.html':relative.slice(1);
    if(!expected.has(name)){res.writeHead(404);return res.end('Not found');}
    res.writeHead(200,{'Content-Type':mime[path.extname(name)]||'text/plain','Content-Security-Policy':csp});
    res.end(fs.readFileSync(path.join(root,name)));
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url=`http://127.0.0.1:${server.address().port}${basePath}`;
  let browser;
  try{
    browser=await playwright.chromium.launch({headless:true,...(process.env.MODEL_ATLAS_BROWSER_CHANNEL?{channel:process.env.MODEL_ATLAS_BROWSER_CHANNEL}:{})});
    const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'}),errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
    page.on('response',response=>{if(response.url().startsWith(url)&&response.status()>=400)errors.push(response.url());});
    for(const route of ['overview','architecture','architecture-compare','mechanisms','parameters','spectrum','lineage','deployment','sources']){
      await page.goto(`${url}/#${route}?model=ds-v3`);await page.waitForSelector('#main h1');
      assert((await page.locator('#main').innerText()).length>100,'Empty deployed route '+route);
    }
    for(const model of sandbox.window.ATLAS.models){
      await page.goto(`${url}/#parameters?model=${model.id}`);
      await page.waitForSelector('.parameter-scope');
      const format=n=>n.toLocaleString('en-US',{maximumFractionDigits:1});
      assert((await page.locator('.metric-grid .metric').nth(0).innerText()).includes(format(model.total)),model.id+' total not displayed');
      assert((await page.locator('.metric-grid .metric').nth(1).innerText()).includes(format(model.active)),model.id+' active not displayed');
      assert(await page.locator(`.parameter-scope[data-parameter-basis="${model.parameterBasis}"]`).count()>0,model.id+' source basis missing');
      await page.locator('.parameter-scope summary').first().click();
      assert((await page.locator('.parameter-scope').first().innerText()).includes(model.parameterNote),model.id+' scope missing');
      if(!model.moe){
        assert((await page.locator('.parameter-scope').first().innerText()).includes('100%'),model.id+' Dense convention missing');
        assert(!(await page.locator('.part-description strong').innerText()).includes('MoE'),model.id+' nonexistent expert selected');
      }
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),model.id+' parameter page overflows');
    }
    await page.goto(`${url}/#lineage?model=glm4`);
    for(const [id,number] of [['chatglm2','6.2'],['glm4','9.4']]){
      const card=page.locator(`[data-lineage-node="${id}"]`);
      assert((await card.locator('.lineage-scale').innerText()).includes(number+'B'),id+' lineage precision missing');
      assert((await card.locator('.parameter-scope summary').innerText()).includes('Dense 总量 = 激活量'),id+' lineage convention missing');
    }
    await page.setViewportSize({width:390,height:844});
    await page.goto(`${url}/#parameters?model=glm4`);await page.waitForSelector('.parameter-scope');
    await page.locator('.parameter-scope summary').first().click();
    assert((await page.locator('.metric-grid').innerText()).includes('8K'),'GLM-4 base context not corrected');
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'GLM-4 mobile parameters overflow');
    await page.setViewportSize({width:1440,height:1000});
    await page.goto(`${url}/#mechanisms?model=ds-v3`);
    assert(await page.locator('[data-mech-row]').count()===15,'Published mechanism table incomplete');
    await page.locator('[data-mech-preset="linear"]').click();
    assert((await page.locator('.mech-compare-cards').innerText()).includes('Lightning'),'Published mechanism selection failed');
    for(const id of ['mla','dsa','csa2'])await page.locator(`.mech-selection [data-mech-toggle="${id}"]`).click();
    assert(await page.locator('[data-mech-compared]').count()===6,'Published six-mechanism comparison failed');
    assert(await page.locator('.mech-compare-card').count()===0,'Published comparison did not switch to table');
    await page.reload();await page.waitForSelector('.mech-wide-table');
    assert(await page.locator('[data-mech-compared]').count()===6,'Published six picks not restored');
    await page.setViewportSize({width:390,height:844});
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Published comparison overflows mobile viewport');
    assert(await page.locator('.mech-wide-wrap').evaluate(e=>e.scrollWidth>e.clientWidth),'Published wide comparison not scrollable');
    await page.setViewportSize({width:1440,height:1000});
    await page.locator('[data-mech-number="context"]').fill('16384');
    assert(await page.evaluate(()=>window.MECHANISM_ENGINE.calculate(window.MECHANISMS.state.lab).memory.state===window.MECHANISM_ENGINE.calculate().memory.state),'Published state formula failed');
    await page.goto(`${url}/#deployment?deployModel=k31&hardware=b300`);
    await page.waitForSelector('.v5-hero');
    assert(await page.locator('.decision-reasons').count()===1,'Deployment reasons missing');
    assert(await page.locator('.decision-pd').count()===1,'PD decision comparison missing');
    await page.locator('[data-theory-stability]').click();
    await page.waitForSelector('#decision-stability-result tbody tr',{timeout:60000});
    assert(await page.locator('#decision-stability-result tbody tr').count()===7,'Single-factor stability incomplete');
    await page.locator('[data-theory-map]').click();
    await page.waitForSelector('.v5-map',{timeout:60000});
    assert(await page.locator('[data-theory-cell]').count()===21,'Production worker map incomplete');
    const calculationDownload=page.waitForEvent('download');
    await page.locator('[data-theory-bundle]').click();
    const bundle=await calculationDownload;
    assert(bundle.suggestedFilename()==='model-atlas-calculation-v5.zip','Production calculation bundle missing');
    await page.goto(`${url}/#deployment?deployModel=ds1017&hardware=b300`);
    await page.locator('.decision-path').evaluate(el=>el.open=true);
    assert((await page.locator('.decision-path').innerText()).includes('重放'),'CED replay path missing');
    const record=await page.evaluate(()=>window.DEPLOYMENT.record());
    assert(record.theoryModelVersion===3,'Exported model version stale');
    assert(record.devicePlacement.flatMap(n=>n.devices).length===record.theory.winner.cards,'Exported topology loses cards');
    assert(record.devicePlacement.every(n=>n.devices.length<=n.capacity),'Exported topology exceeds node capacity');
    assert(record.parallelDeviceGroups.some(g=>g.axis==='EP'),'Exported expert groups missing');
    const shots=path.resolve(__dirname,'../model-atlas-deployment-v6-review');fs.mkdirSync(shots,{recursive:true});
    await page.screenshot({path:path.join(shots,'decision-desktop.png'),fullPage:true});
    await page.setViewportSize({width:390,height:900});
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'V6 decision mobile overflow');
    await page.screenshot({path:path.join(shots,'decision-mobile.png'),fullPage:true});
    await page.setViewportSize({width:1440,height:1000});
    await page.goto(`${url}/#overview?model=qwen4`);
    assert(await page.locator('[data-evo-stop="qwen4"]').count()===1,'Qwen4 absent from primary evolution map');
    assert(await page.locator('[data-evo-stop="glm54"]').count()===1,'GLM-5.4 absent from primary evolution map');
    await page.goto(`${url}/#architecture?model=glm54&term=loop&dimension=execution`);
    await page.waitForSelector('#arch-term-loop[open]');
    assert((await page.locator('#arch-term-loop').innerText()).includes('106'),'Loop execution depth missing');
    const loopImage=page.locator('#arch-term-loop .term-original-figure img');await loopImage.scrollIntoViewIfNeeded();await loopImage.evaluate(img=>img.decode());assert(await loopImage.evaluate(img=>img.naturalWidth>0),'GLM official architecture image broken');
    await page.goto(`${url}/#deployment?deployModel=glm54&hardware=b300`);
    await page.waitForSelector('.v5-no-plan');
    assert((await page.locator('.v5-no-plan').innerText()).includes('模型已发布'),'Released GLM-5.4 misclassified as unreleased');
    assert(await page.locator('.v5-hero').count()===0,'Loop deployment reused invalid recommendation');
    for(const [model,term] of [['glm54','indexshare'],['glm53flash','index-pooling'],['ds-v41','candidate-pool']]){
      await page.goto(`${url}/#lineage?model=${model}`);await page.waitForSelector(`[data-lineage-node="${model}"]`);
      const node=page.locator(`[data-lineage-node="${model}"]`);
      assert(await node.locator(`[data-lineage-indexing="${term}"]`).count()===1,model+' indexing annotation missing');
      await node.locator(`[data-lineage-indexing="${term}"] [data-lineage-term="${term}"]`).click();
      await page.waitForSelector(`#arch-term-${term}[open]`);
      const img=page.locator(`#arch-term-${term} img`).first();await img.scrollIntoViewIfNeeded();await img.evaluate(x=>x.decode());
      assert(await img.evaluate(x=>x.naturalWidth>0),term+' indexing figure broken');
      await page.reload();await page.waitForSelector(`#arch-term-${term}[open]`);
      await page.locator('[data-lineage-return]').click();await page.waitForSelector(`[data-lineage-node="${model}"]`);
    }
    await page.goto(`${url}/#lineage?model=glm53flash`);await page.waitForSelector('[data-lineage-node="glm53flash"]');
    assert(await page.locator('[data-lineage-node="glm53flash"] [data-lineage-indexing="indexshare"]').count()===0,'Flash incorrectly labeled as cross-layer IndexShare');
    for(const [id,search,family] of [['qwen4','Qwen4','qwen'],['glm54','GLM-5.4','glm'],['minimaxm4','MiniMax M4','minimax']]){
      await page.goto(`${url}/#overview?model=${id}`);await page.waitForSelector('#main h1');
      assert(await page.locator(`[data-evo-stop="${id}"]`).count()===1,id+' key evolution missing');
      await page.locator('[data-evo-scope="full"]').click();
      assert(await page.locator(`[data-evo-stop="${id}"]`).count()===1,id+' full evolution missing');
      await page.goto(`${url}/#lineage?model=${id}`);await page.waitForSelector('#main h1');
      assert(await page.locator(`[data-lineage-node="${id}"]`).count()===1,id+' lineage missing');
      await page.goto(`${url}/#spectrum?model=${id}`);await page.waitForSelector('#scatter-table');
      assert(await page.locator(`#scatter-table tr[data-scatter-model="${id}"]`).count()===1,id+' scale spectrum missing');
      await page.goto(`${url}/#sources?model=${id}`);await page.waitForSelector('#main h1');
      assert((await page.locator('.sources-grid').innerText()).includes(search),id+' source entry missing');
      await page.locator('#global-search').fill(search);
      assert(await page.locator(`.search-result[data-model="${id}"]`).count()===1,id+' search entry missing');
      await page.goto(`${url}/#mechanisms?model=${id}&journey=${family}`);await page.waitForSelector('.mech-journey');
      assert(await page.locator(`.mech-journey [data-mech-architecture^="${id}|"]`).count()===1,id+' mechanism family route missing');
    }
    await page.goto(`${url}/#lineage?model=kimi-k3`);
    await page.locator('[data-lineage-node="kimi-k3"] [data-lineage-term="stable-latent-moe"]').click();
    await page.waitForSelector('#arch-term-stable-latent-moe[open]');
    await page.reload();await page.waitForSelector('#arch-term-stable-latent-moe[open]');
    await page.locator('[data-lineage-return]').click();await page.waitForSelector('[data-lineage-node="kimi-k3"]');
    await page.goto(`${url}/#overview?model=ds-v3`);
    await page.locator('#global-search').fill('DeepSeek V3');
    assert(await page.locator('.search-result').count()>0,'Deployed search failed');
    await page.locator('.search-result').first().click();await page.waitForSelector('dialog[open]');
    await page.keyboard.press('Escape');
    for(const route of ['overview','architecture','mechanisms','parameters','spectrum','lineage','deployment']){
      await page.setViewportSize({width:390,height:844});await page.goto(`${url}/#${route}?model=kimi-k3`);
      await page.waitForSelector('#main h1');
      assert(!(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)),'Mobile overflow '+route);
    }
    await page.locator('#theme-toggle').click();
    assert(await page.locator('html').getAttribute('data-theme')==='dark','Deployed theme failed');
    assert(!errors.length,'Deployment browser errors: '+errors.join('; '));
    console.log('PASS: standalone published assets under production CSP; nine routes, V6 mechanism selection/resource formula, V5 worker map/calculation ZIP, search, detail, terminology navigation/reload/return, mobile layouts and dark mode.');
  }finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
}
main().catch(error=>{console.error(error.stack);process.exitCode=1;});
