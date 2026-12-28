const fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),out=path.resolve(root,'../model-atlas-architecture-research/quality-review/rendered');
async function main(){
 fs.mkdirSync(out,{recursive:true});const browser=await chromium.launch({channel:'msedge',headless:true});
 try {
  const page=await browser.newPage({viewport:{width:1200,height:800},deviceScaleFactor:1});const problems=[];
  const names=fs.readdirSync(root).filter(n=>/^term-(?:csa|hca|csa2|ced|global|sparse|dense-ffn|softmax|qk-norm|kv-cache|moonvit|gated-mla|stable-latent-moe|gated-residual|ngram|mflashkv|index-pooling)\.svg$/.test(n));
  for(const name of names){
   await page.setContent('<style>body{margin:0}</style>'+fs.readFileSync(path.join(root,name),'utf8'));
   await page.evaluate(()=>document.fonts.ready);
   const bad=await page.evaluate(()=>{
    const rects=[...document.querySelectorAll('rect')].map(el=>el.getBBox()).filter(b=>b.width<1199);
    return [...document.querySelectorAll('text')].flatMap(el=>{
     const b=el.getBBox(),midY=b.y+b.height/2;
     if(b.x<0||b.x+b.width>1201||b.y+b.height>800)return [{text:el.textContent,problem:'canvas',bounds:{x:b.x,y:b.y,width:b.width,height:b.height}}];
     const r=rects.find(r=>b.x>=r.x&&b.x<r.x+r.width&&midY>r.y&&midY<r.y+r.height);
     if(r&&b.x+b.width>r.x+r.width-4)return [{text:el.textContent,problem:'card',overflow:Math.round(b.x+b.width-r.x-r.width)}];
     return [];
    });
   });
   if(bad.length)problems.push({file:name,issues:bad});
   await page.screenshot({path:path.join(out,name.replace('.svg','.png'))});
  }
  console.log(JSON.stringify({figures:names.length,problems},null,2));if(problems.length)process.exitCode=1;
 } finally{await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
