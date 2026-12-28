import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';

const root=path.dirname(fileURLToPath(import.meta.url));
const out=path.join(root,'dist');
const assets=['index.html','styles.css','architecture-samples.css','favicon.svg','paper-gqa-heads.png','paper-mla-original.png','paper-dsa-original.png','paper-gdn-original.png','paper-kda-original.png','data.js','parameter-display.js','architecture-principles.js','architecture-samples.js','architecture-catalog.js','architecture-indexing.js','architecture-terms.js','architecture.js','lineage.js','evolution-data.js','evolution.js','evolution.css','deployment-data.js','deployment-engine.js','deployment-theory-data.js','deployment-theory-engine.js','deployment-decision.js','deployment-v5.js','deployment-worker.js','deployment.js','deployment.css','mechanism-data.js','mechanism-engine.js','mechanisms.js','mechanisms.css','app.js','analytics.js'];
assets.push(...fs.readdirSync(root).filter(name=>/^term-[a-z0-9-]+\.svg$/.test(name)).sort());
assets.push('paper-glm54-loop.png','architecture-figures.js',...fs.readdirSync(root).filter(name=>/^paper-[a-z0-9-]+-review\.png$/.test(name)).sort());
const generated=['_headers','robots.txt','404.html','release-manifest.json'];
const siteArg=process.argv.find(arg=>arg.startsWith('--site-url='));
let siteUrl=null;
if(siteArg){
  const url=new URL(siteArg.slice('--site-url='.length));
  if(url.protocol!=='https:'||url.username||url.password||url.search||url.hash||!/^\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]*$/.test(url.pathname))throw Error('网站地址请使用 HTTPS 地址，可带项目目录，例如 https://your-site.netlify.app/ 或 https://user.github.io/project/');
  siteUrl=url.origin+url.pathname.replace(/\/$/,'');
  generated.push('sitemap.xml');
}
const analyticsPath=path.join(root,'analytics.config.json');
const analyticsConfig=fs.existsSync(analyticsPath)?JSON.parse(fs.readFileSync(analyticsPath,'utf8')):{};
const analyticsToken=String(process.env.CLOUDFLARE_WEB_ANALYTICS_TOKEN||analyticsConfig.token||'').trim();
const analyticsHostname=String(process.env.CLOUDFLARE_WEB_ANALYTICS_HOSTNAME||analyticsConfig.hostname||(siteUrl?new URL(siteUrl).hostname:'earnest-pavlova-9c3930.netlify.app')).trim().toLowerCase();
const analyticsEnabled=!!analyticsToken&&!process.argv.includes('--analytics=off');
if(analyticsEnabled){
  if(!/^(?:[a-f0-9]{32}|[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12})$/i.test(analyticsToken))throw Error('Cloudflare 站点 token 格式无效，请使用 Web Analytics 统计代码中的 token。');
  if(!/^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(analyticsHostname))throw Error('统计 hostname 请只填写域名，不含协议、路径或端口。');
}
fs.mkdirSync(out,{recursive:true});
// Only known site assets are eligible for publication. Research snapshots stay in source.
const allowed=new Set([...assets,...generated,'sitemap.xml']);
for(const name of fs.readdirSync(out)){
  if(name==='deployment-theory.js'){fs.unlinkSync(path.join(out,name));continue;} // Retired V4 generated asset, preserved in the frozen V4 source.
  if(!allowed.has(name))throw Error(`dist 中存在非发布资源 ${name}，请先移出此文件再构建。`);
}
for(const name of assets)fs.copyFileSync(path.join(root,name),path.join(out,name));
let index=fs.readFileSync(path.join(out,'index.html'),'utf8');
if(siteUrl){
  const metadata=`  <link rel="canonical" href="${siteUrl}/">\n  <meta property="og:title" content="模型图谱 · 中国开源模型演进网站">\n  <meta property="og:description" content="探索六个国内开源模型家族的发展史、核心架构、参数组成与部署策略。">\n  <meta property="og:type" content="website">\n  <meta property="og:url" content="${siteUrl}/">\n`;
  index=index.replace('</head>',metadata+'</head>');
  fs.writeFileSync(path.join(out,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${siteUrl}/</loc></url></urlset>\n`);
}else if(fs.existsSync(path.join(out,'sitemap.xml')))fs.unlinkSync(path.join(out,'sitemap.xml'));
if(analyticsEnabled)index=index.replace('</body>',`  <script defer src="analytics.js" data-token="${analyticsToken}" data-hostname="${analyticsHostname}"></script>\n</body>`);
fs.writeFileSync(path.join(out,'index.html'),index);
fs.writeFileSync(path.join(out,'robots.txt'),`User-agent: *\nAllow: /\n${siteUrl?`Sitemap: ${siteUrl}/sitemap.xml\n`:''}`);
fs.writeFileSync(path.join(out,'_headers'),`/*
  Cache-Control: public, max-age=0, must-revalidate
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Content-Security-Policy: default-src 'self'; script-src 'self'${analyticsEnabled?' https://static.cloudflareinsights.com':''}; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'${analyticsEnabled?' https://cloudflareinsights.com':''}; object-src 'none'; base-uri 'self'; frame-ancestors 'none'
`);
const homePath=siteUrl?new URL(siteUrl+'/').pathname:'/';
fs.writeFileSync(path.join(out,'404.html'),`<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>页面未找到 · 模型图谱</title><link rel="stylesheet" href="${homePath}styles.css"></head><body><main style="max-width:640px;margin:15vh auto;padding:24px"><div class="overline">MODEL ATLAS / 404</div><h1 style="margin:16px 0">这个页面暂时没有找到。</h1><p>从模型图谱首页继续探索模型发展史、架构与参数。</p><p style="margin-top:24px"><a class="primary-button" href="${homePath}">返回模型图谱 →</a></p></main></body></html>\n`);
const entries=[...assets,...generated.filter(name=>name!=='release-manifest.json')].map(name=>{
  const body=fs.readFileSync(path.join(out,name));
  return {name,bytes:body.length,sha256:createHash('sha256').update(body).digest('hex')};
});
fs.writeFileSync(path.join(out,'release-manifest.json'),JSON.stringify({project:'model-atlas',builtAt:new Date().toISOString(),siteUrl,analytics:{enabled:analyticsEnabled,provider:analyticsEnabled?'cloudflare':null,hostname:analyticsEnabled?analyticsHostname:null},files:entries},null,2)+'\n');
console.log(`发布包已生成：${out}\n${entries.length} 个网页资源，共 ${(entries.reduce((sum,file)=>sum+file.bytes,0)/1024).toFixed(1)} KB。`);
console.log(analyticsEnabled?`Cloudflare 访问统计已配置：${analyticsHostname}`:process.argv.includes('--analytics=off')?'本次发布已关闭 Cloudflare 访问统计。':'Cloudflare 访问统计未启用：尚未配置站点 token。');
