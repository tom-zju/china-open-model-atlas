const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto'),path=require('node:path');
const c={window:{},document:{addEventListener(){}}};
for(const file of ['data.js','architecture-principles.js','architecture-samples.js','architecture-figures.js','architecture-catalog.js','architecture-terms.js','mechanism-data.js'])vm.runInNewContext(fs.readFileSync(path.join(__dirname,file),'utf8'),c);
const A=c.window.ATLAS,near=(a,b)=>assert(Math.abs(a-b)<1e-5,`${a} != ${b}`);
assert.equal(A.models.length,36);assert.equal(A.families.length,6);
const released=A.models.filter(m=>m.releaseStatus!=='weights-pending');assert.equal(released.length,35);
for(const m of released){const b=m.breakdown;assert(b?.complete,m.id);near(b.parts.reduce((s,p)=>s+p.total,0),b.total);for(const p of b.parts){assert(Number.isFinite(p.total)&&p.total>=0,m.id);assert(Number.isFinite(p.active)&&p.active>=0&&p.active<=p.total,m.id);}if(b.activationComplete!==false)near(b.parts.reduce((s,p)=>s+p.active,0),b.active);}
assert.equal(A.models.find(m=>m.id==='minimaxm4').releaseStatus,'weights-pending');assert(!A.models.find(m=>m.id==='minimaxm4').breakdown);
const glm54=A.models.find(m=>m.id==='glm54');assert.equal(glm54.total,744);assert.equal(glm54.active,40);assert.equal(glm54.layers,78);assert.equal(glm54.loop.prelude+glm54.loop.region*glm54.loop.cycles+glm54.loop.coda,106);assert.equal(glm54.breakdown.activationComplete,false);assert.equal(glm54.parent,'glm5');assert.equal(A.models.filter(m=>m.id==='qwen4').length,1);
const catalog=JSON.parse(fs.readFileSync(path.join(__dirname,'evidence/catalog.json'),'utf8'));
for(const item of catalog.files){const body=fs.readFileSync(path.join(__dirname,item.path));assert.equal(body.length,item.bytes);assert.equal(crypto.createHash('sha256').update(body).digest('hex'),item.sha256);}
console.log('PASS data: 36 representative nodes, six families, 35 published parameter breakdowns, pending-weight boundary and evidence hashes.');
