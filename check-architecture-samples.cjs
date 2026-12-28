const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),http=require('node:http');
const root=__dirname, ctx={window:{},document:{addEventListener(){}}};
for(const file of ['data.js','architecture-principles.js','architecture-samples.js','architecture-figures.js','architecture-catalog.js','architecture-indexing.js','architecture-terms.js','parameter-display.js','architecture.js'])vm.runInNewContext(fs.readFileSync(path.join(root,file),'utf8'),ctx);
const {samples,render}=ctx.window.ARCHITECTURE_SAMPLES;
const ids=['gqa','mla','dsa','gdn','kda'];
assert.deepEqual(Object.keys(samples),ids);
const sourceReview=JSON.parse(fs.readFileSync(path.join(root,'evidence/architecture-samples.json'),'utf8'));
for(const id of ids){
 const s=samples[id],t=ctx.window.ARCHITECTURE_TERMS.definitions.find(t=>t.id===id);
 assert.equal(t.summary,s.summary);assert.equal(t.principle,s.principle);
 assert.equal(ctx.window.ARCHITECTURE_PRINCIPLES[id].change,s.change);
 assert(s.paper.url.includes(s.paper.version.split(':')[1]));
 const model=sourceReview.models.find(m=>m.term===id);
 assert(/^[a-f0-9]{40}$/.test(model.revision));assert(s.application.url.includes(model.revision));
 const html=render(id);assert(html.includes('term-visual'));assert(html.includes('term-formula'));assert(html.includes(s.paper.url+s.paper.figure));
 assert(html.includes('模型应用与配置'));assert(html.includes('常见')||html.includes('term-misreading'));
}
const v2=sourceReview.models.find(x=>x.term==='mla').fields;
assert.equal(v2.kv_lora_rank,512);assert.equal(v2.qk_rope_head_dim,64);
assert.equal((v2.kv_lora_rank+v2.qk_rope_head_dim)*2,1152);
const kimi=sourceReview.models.find(x=>x.term==='kda').fields;
assert.equal(kimi.linear_attn_config.kda_layers.length,20);assert.equal(kimi.linear_attn_config.full_attn_layers.length,7);
assert.equal(kimi.num_hidden_layers,27);
assert(samples.dsa.tradeoff.includes('二次'));assert(samples.dsa.answer.includes('未来'));
assert(samples.gqa.change.includes('连接数量'));assert(samples.mla.formulaNote.includes('分片'));
// A numerical reference checks core recurrence orientation and operation order, independent of the display renderer.
const prev=[[1,2],[3,5]],k=[.6,.8],v=[2,-1],beta=.4,scalar=.7,vector=[.9,.2];
const mul=(a,b)=>a.map(row=>b[0].map((_,j)=>row.reduce((sum,x,n)=>sum+x*b[n][j],0)));
const transpose=a=>a[0].map((_,j)=>a.map(r=>r[j]));
function errorUpdate(gates){const decayed=prev.map((row,i)=>row.map(x=>x*gates[i]));const prediction=decayed[0].map((_,j)=>k.reduce((sum,x,i)=>sum+x*decayed[i][j],0));return decayed.map((row,i)=>row.map((x,j)=>x+beta*k[i]*(v[j]-prediction[j])));}
const delta=k.map((x,i)=>k.map((y,j)=>(i===j?1:0)-beta*x*y));
function factored(gates,reverse=false){const diag=gates.map((g,i)=>gates.map((_,j)=>i===j?g:0));const left=reverse?mul(diag,delta):mul(delta,diag);return mul(left,prev).map((row,i)=>row.map((x,j)=>x+beta*k[i]*v[j]));}
function near(a,b){a.forEach((row,i)=>row.forEach((x,j)=>assert(Math.abs(x-b[i][j])<1e-12)));}
near(errorUpdate([scalar,scalar]),factored([scalar,scalar]));near(errorUpdate(vector),factored(vector));
assert(Math.abs(factored(vector)[0][0]-factored(vector,true)[0][0])>1e-3,'KDA matrix order must not be swapped');
// Original GDN paper uses dv x dk, so its right-side update must transpose to our common dk x dv form.
const original=mul(transpose(prev),delta.map(row=>row.map(x=>scalar*x))).map((row,i)=>row.map((x,j)=>x+beta*v[i]*k[j]));
near(transpose(original),errorUpdate([scalar,scalar]));
const png=fs.readFileSync(path.join(root,'paper-gqa-heads.png'));assert.equal(png.readUInt32BE(16),1848);assert.equal(png.readUInt32BE(20),608);
assert(fs.readFileSync(path.join(root,'RIGHTS.md'),'utf8').includes('CC BY 4.0'));
console.log('PASS architecture samples: five sourced profiles, pinned model revisions, KV example, published layer counts, GDN transpose equivalence, KDA matrix order and original figure attribution.');

async function browserCheck(){
 const {chromium}=require('playwright'),dist=path.join(root,'dist');
 const manifest=JSON.parse(fs.readFileSync(path.join(dist,'release-manifest.json'),'utf8'));
 for(const name of ['architecture-samples.js','architecture-samples.css','paper-gqa-heads.png'])assert(manifest.files.some(f=>f.name===name));
 const csp=fs.readFileSync(path.join(dist,'_headers'),'utf8').split('\n').find(x=>x.includes('Content-Security-Policy:')).split('Content-Security-Policy:')[1].trim();
 const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.svg':'image/svg+xml','.json':'application/json'};
 const server=http.createServer((req,res)=>{const name=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html';if(!manifest.files.some(f=>f.name===name)&&name!=='release-manifest.json'){res.writeHead(404);return res.end();}res.writeHead(200,{'Content-Type':mime[path.extname(name)]||'text/plain','Content-Security-Policy':csp});res.end(fs.readFileSync(path.join(dist,name)));});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const base='http://127.0.0.1:'+server.address().port;
 const shots=path.resolve(process.env.MODEL_ATLAS_SAMPLE_SHOTS||path.join(root,'../model-atlas-architecture-review/screenshots'));fs.mkdirSync(shots,{recursive:true});
 let browser;
 try{
  browser=await chromium.launch({channel:'msedge',headless:true});const page=await browser.newPage({viewport:{width:1440,height:1080},reducedMotion:'reduce'});const errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  page.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)errors.push(r.url());});
  // Review only our built site; external analytics is disabled by the production-hostname guard.
  const pairs=[['gqa','ds-llm'],['mla','ds-v2'],['dsa','ds-v32'],['gdn','qwen-next'],['kda','kimi-linear']];
  for(const [id,model] of pairs){
   await page.goto(`${base}/#architecture?model=${model}&term=${id}&dimension=attention&from=lineage`);
   const term=page.locator(`#arch-term-${id}`);await page.waitForSelector(`#arch-term-${id}[open]`);
   assert.equal(await term.locator('[data-term-sample]').count(),1);assert(await page.locator('[data-lineage-return]').count());
   await term.locator('.term-formula summary').click();assert((await term.locator('.term-formula').innerText()).includes(samples[id].formulas[0]));
   await term.locator('.term-paper summary').click();assert(await term.locator(`a[href="${samples[id].paper.url+samples[id].paper.figure}"]`).count());
   if(id==='gqa'){await term.locator('.term-original-figure img').scrollIntoViewIfNeeded();await term.locator('.term-original-figure img').evaluate(img=>img.decode());assert.equal(await term.locator('img').evaluate(img=>img.naturalWidth),1848);}
   await term.locator('.term-paper summary').click();await term.locator('.term-formula summary').click();
   await term.locator('.term-sample').screenshot({path:path.join(shots,id+'-desktop.png')});
   await page.reload();await page.waitForSelector(`#arch-term-${id}[open]`);
  }
  await page.goto(`${base}/#architecture?model=ds-llm&term=gqa`);await page.waitForSelector('#arch-term-gqa[open]');
  for(const n of [8,1,2]){await page.locator(`[data-term-gqa="${n}"]`).click();assert.equal(await page.locator('.term-head-svg .term-kv').count(),n);assert.equal(await page.locator('.term-head-svg text').count(),8+n);assert((await page.locator('[data-term-gqa-result]').innerText()).includes(`${n} 组 K/V`));assert((await page.url()).includes('term=gqa'));}
  await page.keyboard.press('Tab');assert(await page.locator('#arch-term-gqa').getAttribute('open')!==null);
  await page.goto(`${base}/#architecture?model=ds-v32&term=dsa`);await page.waitForSelector('#arch-term-dsa[open]');
  for(const n of [4,8,2]){await page.locator(`[data-term-dsa="${n}"]`).click();assert.equal(await page.locator('.term-token.is-picked').count(),n);assert.equal(await page.locator('.term-token').count(),8);assert((await page.locator('#arch-term-dsa .term-cache-strip').innerText()).includes('8 项主体 KV'));}
  await page.locator('.term-sample-paths a').filter({hasText:'KDA'}).click();await page.waitForSelector('#arch-term-kda[open]');assert((await page.url()).includes('model=kimi-linear'));
  await page.locator('[data-arch-term-back="kda"]').click();assert.equal(await page.locator('.arch-module.is-glossary-related').count()>0,true);
  for(const width of [390,768]){
   await page.setViewportSize({width,height:900});
   for(const [id,model] of pairs){await page.goto(`${base}/#architecture?model=${model}&term=${id}`);await page.waitForSelector(`#arch-term-${id}[open]`);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`${id} overflow at ${width}`);if(width===390)await page.locator(`#arch-term-${id} .term-sample`).screenshot({path:path.join(shots,id+'-mobile.png')});}
  }
  await page.setViewportSize({width:1440,height:1080});await page.locator('#theme-toggle').click();assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');await page.locator('#arch-term-kda .term-sample').screenshot({path:path.join(shots,'kda-dark.png')});
  await page.goto(`${base}/#architecture?model=ds-v3&term=moe`);await page.waitForSelector('#arch-term-moe[open]');assert.equal(await page.locator('#arch-term-moe [data-term-catalog]').count(),1);
  assert.deepEqual(errors,[]);console.log('PASS sample browser: production CSP, five deep links, original PNG, GQA/DSA controls, refresh, cross-family links, return highlighting, existing terms, 390/768/1440 layouts and dark mode. Screenshots: '+shots);
 }finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
}
if(process.argv.includes('--browser'))browserCheck().catch(e=>{console.error(e.stack);process.exitCode=1;});
