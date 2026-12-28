const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),http=require('node:http'),crypto=require('node:crypto');
const root=__dirname,c={window:{},document:{addEventListener(){}}};
for(const f of ['data.js','architecture-principles.js','architecture-samples.js','architecture-figures.js','architecture-catalog.js','architecture-indexing.js','architecture-terms.js','parameter-display.js','architecture.js'])vm.runInNewContext(fs.readFileSync(path.join(root,f),'utf8'),c);
const terms=c.window.ARCHITECTURE_TERMS.definitions,samples=c.window.ARCHITECTURE_SAMPLES,catalog=c.window.ARCHITECTURE_CATALOG;
assert.equal(terms.length,43);assert.equal(Object.keys(catalog.profiles).length,38);
for(const term of terms){
 const s=samples.samples[term.id],p=catalog.profiles[term.id];assert(s||p,'Missing visual '+term.id);
 if(p){assert.equal(term.principle,p.principle);assert.equal(term.tradeoff,p.boundary);assert(p.formulas.length);assert(catalog.sources[p.source]);
  const html=catalog.render(term.id);assert(html.includes('怎么读这张图'));
  if(p.figure){assert(html.includes('src="'+p.figure.file+'"'));assert(p.figure.steps.length>=3);assert(html.includes(p.figure.source));}
  if(!p.figure||p.figure.teaching){const svg=fs.readFileSync(path.join(root,p.image),'utf8');assert(svg.includes('<title'));assert(svg.includes('<desc'));assert(!svg.includes('<script'));assert(html.includes('src="'+p.image+'"'));}
 }
 if(s){const html=samples.render(term.id);assert(html.includes('term-original-figure'));assert(html.includes(samples.figureMeta[term.id].file));}
}
const evidence=JSON.parse(fs.readFileSync(path.join(root,'evidence/term-figure-sources.json'),'utf8'));
for(const fig of evidence.figures){const body=fs.readFileSync(path.join(root,fig.file));assert.equal(crypto.createHash('sha256').update(body).digest('hex'),fig.sha256);assert.equal(body.readUInt32BE(16),fig.dimensions[0]);assert.equal(body.readUInt32BE(20),fig.dimensions[1]);}
const review=JSON.parse(fs.readFileSync(path.join(root,'evidence/glossary-source-review.json'),'utf8'));assert(review.sources.every(s=>s.status===200));
assert(catalog.profiles.hca.principle.includes('稠密'));assert(catalog.profiles.hca.principle.includes('非重叠'));assert(catalog.profiles.csa.principle.includes('2m'));assert(catalog.profiles.csa.principle.includes('Softmax'));assert(catalog.profiles.qsa.principle.includes('平均池化'));assert(catalog.profiles.msa.principle.includes('最大值'));assert(catalog.profiles.msa2.principle.includes('n−2'));assert(catalog.profiles.csa2.principle.includes('SWA'));assert(catalog.profiles.csa2.principle.includes('不生成 Indexer Q'));assert(catalog.profiles.ced.principle.includes('Bounded Replay'));assert(catalog.profiles.ced.principle.includes('层相关投影'));assert(catalog.profiles['gated-mla'].principle.includes('NoPE'));
assert.equal(Object.values(catalog.profiles).filter(p=>p.figure).length,31);
console.log('PASS glossary: 43 terms, 36 source-figure primary visuals, seven targeted teaching visuals, source hashes and data ownership distinctions.');

async function main(){
 const dist=path.join(root,'dist'),manifest=JSON.parse(fs.readFileSync(path.join(dist,'release-manifest.json'),'utf8'));
 const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.json':'application/json'};
 const server=http.createServer((req,res)=>{const pathname=new URL(req.url,'http://local').pathname;if(!pathname.startsWith('/china-open-model-atlas/')){res.writeHead(404);return res.end();}const name=pathname.slice('/china-open-model-atlas/'.length)||'index.html';if(!manifest.files.some(f=>f.name===name)){res.writeHead(404);return res.end();}res.writeHead(200,{'Content-Type':mime[path.extname(name)]||'text/plain'});res.end(fs.readFileSync(path.join(dist,name)));});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const {chromium}=require('playwright');let browser;const shots=path.resolve(root,'../model-atlas-glossary-review');fs.mkdirSync(shots,{recursive:true});
 try{
  browser=await chromium.launch({channel:'msedge',headless:true});const page=await browser.newPage({viewport:{width:1440,height:1100},reducedMotion:'reduce'}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});const base='http://127.0.0.1:'+server.address().port+'/china-open-model-atlas/';
  const pairs=[];for(const term of terms){let model;for(const m of c.window.ATLAS.models){try{if(c.window.ARCHITECTURE_TERMS.forFamily(c.window.ARCHITECTURE.groups(m.family).flat()).some(t=>t.id===term.id)){model=m;break}}catch{}}assert(model,'Term not reachable '+term.id);pairs.push([term.id,model.id]);}
  for(const [id,model] of pairs){
   await page.goto(base+`#architecture?model=${model}&term=${id}`);await page.waitForSelector(`#arch-term-${id}[open]`);
   const term=page.locator('#arch-term-'+id);await term.scrollIntoViewIfNeeded();
   const images=term.locator('.term-original-figure img,.term-image-visual img');assert(await images.count()>=1,id+' image count');
   const image=images.first();await image.scrollIntoViewIfNeeded();await image.evaluate(img=>img.decode());assert(await image.evaluate(img=>img.naturalWidth>0),id+' image broken');
   for(const details of await term.locator('details.term-teaching').all())await details.evaluate(el=>el.open=true);
   for(const img of await images.all()){await img.scrollIntoViewIfNeeded();await img.evaluate(img=>img.decode());assert(await img.evaluate(img=>img.naturalWidth>0),id+' supplemental image broken');}
   if(['mla','dsa','msa2','csa','hca','ced','csa2','engram','attnres','qsa','mflashkv','indexshare','index-pooling','candidate-pool'].includes(id))await term.screenshot({path:path.join(shots,id+'-desktop.png')});
  }
  for(const width of [390,768]){await page.setViewportSize({width,height:900});for(const [id,model] of pairs){await page.goto(base+`#architecture?model=${model}&term=${id}`);await page.waitForSelector(`#arch-term-${id}[open]`);const term=page.locator('#arch-term-'+id);for(const details of await term.locator('details.term-teaching').all())await details.evaluate(el=>el.open=true);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+' overflow '+width);if(width===390&&['dsa','msa2','engram','csa','hca','csa2','ced'].includes(id))await term.screenshot({path:path.join(shots,id+'-mobile.png')});}}
  await page.setViewportSize({width:1440,height:1100});await page.goto(base+'#architecture?model=ds-v32&term=dsa');await page.waitForSelector('#arch-term-dsa[open]');await page.locator('[data-term-dsa="4"]').click();assert.equal(await page.locator('#arch-term-dsa .term-token.is-picked').count(),4);assert.equal(await page.locator('#arch-term-dsa .term-original-figure img').count(),1);await page.reload();await page.waitForSelector('#arch-term-dsa[open]');
  await page.locator('#theme-toggle').click();await page.locator('#arch-term-dsa').screenshot({path:path.join(shots,'dsa-dark.png')});assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');assert.deepEqual(errors,[]);
  console.log('PASS glossary browser: all 43 routes and images, local project path, 390/768/1440 layouts, original figure visible without extra disclosure, controls, reload and dark mode.');
 }finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
}
if(process.argv.includes('--browser'))main().catch(e=>{console.error(e.stack);process.exitCode=1;});
