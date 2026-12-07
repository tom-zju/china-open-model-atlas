const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(path.join(__dirname,'analytics.js'),'utf8');
const token='a'.repeat(32);
function run({hostname='atlas.example',config={hostname:'atlas.example',token},navigator={},repeat=1}={}){
  const scripts=[];
  const document={
    currentScript:config?{dataset:config}:null,
    querySelector:()=>scripts[0]||null,
    createElement:()=>({attributes:{},setAttribute(name,value){this.attributes[name]=value;}}),
    body:{appendChild:script=>scripts.push(script)}
  };
  const sandbox={document,location:{hostname},navigator,window:{}};
  for(let i=0;i<repeat;i++)vm.runInNewContext(source,sandbox);
  return scripts;
}
const [beacon]=run({repeat:2});
assert.equal(run({repeat:2}).length,1,'Repeated initialization must not double-count');
assert.equal(beacon.src,'https://static.cloudflareinsights.com/beacon.min.js');
assert.equal(beacon.type,'module','Use the module script supplied by Cloudflare');
assert.deepEqual(JSON.parse(beacon.attributes['data-cf-beacon']),{token,spa:false});
for(const hostname of ['localhost','127.0.0.1','preview-atlas.netlify.app'])assert.equal(run({hostname}).length,0,'Do not collect local or preview visits');
assert.equal(run({config:null}).length,0,'Do not collect without configuration');
assert.equal(run({config:{hostname:'atlas.example',token:'invalid'}}).length,0,'Do not load an invalid site token');
assert.equal(run({navigator:{doNotTrack:'1'}}).length,0,'Honor Do Not Track');
assert.equal(run({navigator:{globalPrivacyControl:true}}).length,0,'Honor Global Privacy Control');

const dist=path.join(__dirname,'dist');
const manifest=JSON.parse(fs.readFileSync(path.join(dist,'release-manifest.json'),'utf8'));
const html=fs.readFileSync(path.join(dist,'index.html'),'utf8');
const headers=fs.readFileSync(path.join(dist,'_headers'),'utf8');
const loaders=[...html.matchAll(/<script\b[^>]*src="analytics\.js"[^>]*>/g)];
assert.equal(loaders.length,manifest.analytics.enabled?1:0,'Tracking loader must match release configuration');
for(const origin of ['https://static.cloudflareinsights.com','https://cloudflareinsights.com'])assert.equal(headers.includes(origin),manifest.analytics.enabled,'CSP must match configured analytics');
if(manifest.analytics.enabled){
  assert.ok(loaders[0][0].includes(`data-hostname="${manifest.analytics.hostname}"`),'Production hostname must match the release manifest');
  assert.equal(manifest.analytics.provider,'cloudflare');
}
assert.ok(!fs.existsSync(path.join(dist,'analytics.config.json')),'Do not copy build configuration into the release');
console.log('PASS: Cloudflare loader, production hostname isolation, single initialization, privacy preferences, document-only visits and matching release CSP.');
