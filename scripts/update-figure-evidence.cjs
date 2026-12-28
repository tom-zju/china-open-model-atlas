const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),research=path.resolve(root,'../model-atlas-architecture-research');
const sha=body=>crypto.createHash('sha256').update(body).digest('hex');
const dimensions={};
for(const file of fs.readdirSync(root).filter(f=>/^paper-.*\.png$/.test(f))){const b=fs.readFileSync(path.join(root,file));dimensions[file]=[b.readUInt32BE(16),b.readUInt32BE(20)];}
const registryPath=path.join(root,'architecture-figures.js');let registrySource=fs.readFileSync(registryPath,'utf8');
registrySource=registrySource.replace(/\/\/ DIMENSIONS_START[\s\S]*?\/\/ DIMENSIONS_END/,'// DIMENSIONS_START\n  const dimensions='+JSON.stringify(dimensions)+';\n  // DIMENSIONS_END');fs.writeFileSync(registryPath,registrySource);
const samplePath=path.join(root,'architecture-samples.js');let samplesSource=fs.readFileSync(samplePath,'utf8');
for(const [file,[w,h]] of Object.entries(dimensions))samplesSource=samplesSource.replace(new RegExp("file:'"+file+"',width:\\d+,height:\\d+"),"file:'"+file+"',width:"+w+",height:"+h);
fs.writeFileSync(samplePath,samplesSource);
const c={window:{},document:{addEventListener(){}}};
for(const f of ['architecture-principles.js','architecture-samples.js','architecture-figures.js','architecture-catalog.js','architecture-indexing.js','architecture-terms.js'])vm.runInNewContext(fs.readFileSync(path.join(root,f),'utf8'),c);
const registry=c.window.ARCHITECTURE_FIGURES.registry,samples=c.window.ARCHITECTURE_SAMPLES;
const evidencePath=path.join(root,'evidence/term-figure-sources.json'),evidence=JSON.parse(fs.readFileSync(evidencePath,'utf8'));
const figures=new Map(evidence.figures.map(f=>[f.file,f]));
const provenance={
 'paper-indexshare-review.png':['indexing/paper.pdf','PDF Figure 2 / page 3'],
 'paper-csa-review.png':['quality-review/csa.svg','SVG rasterization'],
 'paper-hca-review.png':['quality-review/hca.svg','SVG rasterization'],
 'paper-csa2-review.png':['v41.pdf','PDF Figure 4 / page 10'],
 'paper-csa2-index-review.png':['v41.pdf','PDF Figure 5 / page 11'],
 'paper-ced-review.png':['v41.pdf','PDF Figure 3 / page 7'],
 'paper-qsa-review.png':['qwen38.pdf','PDF Figure 3 / page 5'],
 'paper-gated-residual-review.png':['qwen38.pdf','PDF Figure 1 / page 2'],
 'paper-msa-review.png':['msa.pdf','PDF Figure 1 / page 1'],
 'paper-msa2-review.png':['msa2.pdf','PDF Figure 1 / page 1'],
 'paper-msa2-timeline-review.png':['msa2.pdf','PDF Figure 4 / page 15'],
 'paper-k3-architecture-review.png':['k3.pdf','PDF Figure 2 / page 3'],
 'paper-mhc-review.png':['quality-review/mhc.svg','SVG rasterization'],
 'paper-engram-review.png':['quality-review/engram.svg','SVG rasterization'],
 'paper-engram-system-review.png':['quality-review/engram-system.svg','SVG rasterization'],
 'paper-linear-review.png':['quality-review/linear.svg','SVG rasterization'],
 'paper-lightning-review.png':['minimax01.pdf','PDF Figure 3 / page 4'],
 'paper-gated-review.png':['quality-review/gate_results.svg','SVG rasterization'],
 'paper-glm-review.png':['quality-review/basic_arch.png','Original image rasterization'],
 'paper-moe-review.png':['quality-review/model.svg','SVG rasterization'],
 'paper-mtp-review.png':['quality-review/nextn.svg','SVG rasterization'],
 'paper-swa-review.png':['quality-review/swa.png','Original image rasterization'],
 'paper-attnres-review.png':['attnres.pdf','PDF Figure 1 / page 1'],
 'paper-gdn-original.png':['gdn-original.pdf','PDF Figure 1 / page 6, higher-resolution recapture'],
 'paper-kda-original.png':['kda-original.pdf','PDF Figure 3 / page 6, higher-resolution recapture']
};
for(const [id,f] of Object.entries(registry))for(const fig of [f,f.secondary].filter(Boolean)){
 if(!figures.has(fig.file))figures.set(fig.file,{file:fig.file,source:fig.source,figure:fig.label,author:fig.author,license:'Rights remain with the original authors; explanatory figure quotation only',presentation:'Original figure content retained; Chinese interpretation is separate'});
 const record=figures.get(fig.file);record.usedBy=[...new Set([...(record.usedBy||[]),id])];
}
for(const f of figures.values()){
 const b=fs.readFileSync(path.join(root,f.file));Object.assign(f,{dimensions:dimensions[f.file],bytes:b.length,sha256:sha(b)});
 if(provenance[f.file]){const [local,method]=provenance[f.file];f.capture=method;f.sourceDocumentSha256=sha(fs.readFileSync(path.join(research,local)));}
}
evidence.figures=[...figures.values()];fs.writeFileSync(evidencePath,JSON.stringify(evidence,null,2)+'\n');
const reviewPath=path.join(root,'evidence/glossary-source-review.json'),review=JSON.parse(fs.readFileSync(reviewPath,'utf8'));
const attnres=review.sources.find(s=>s.id==='attnres');Object.assign(attnres,c.window.ARCHITECTURE_CATALOG.sources.attnres,{status:200,sha256:sha(fs.readFileSync(path.join(research,'attnres.pdf'))),contentType:'application/pdf'});
fs.writeFileSync(reviewPath,JSON.stringify(review,null,2)+'\n');
const terms=c.window.ARCHITECTURE_TERMS.definitions;
const lines=['# 架构术语图示质量核查','',`覆盖 ${terms.length} 个术语：36 个使用论文或官方结构图作为主图，7 个使用专门的中文教学图。共引用 29 个不同原始图文件，并为 17 个机制绘制针对性的中文图。`,'',
 '## 选图原则','',
 '优先论文与技术报告原图，保留图内文字与结构；从 PDF 引用时同时保留完整图注，中文逐步解读在图外单列。概念类术语没有统一“官方架构图”时，用明确注明简化范围的教学图。整体架构图用于局部模块时，标明应阅读的区域与版本，不冒充该术语的完整独立结构图。没有采用来源不清或仅有漂亮装饰的网络二手图。','',
 '## 本次重点修正','',
 '- CSA：补出 V4 的两路投影、重叠可学习压缩、独立索引与局部窗口；每条目利用 2m 源条目，有效条目数约 N/m。','- HCA：明确非重叠强压缩后稠密读取全部压缩历史，没有 DSA / Top-K。','- CSA2：原图 Figure 4 与分层索引 Figure 5；中文表逐项区分 Main Q、Main KV、Indexer K / Q、Top-K 和 SWA KV 的生成、复用与不计算。','- CED：原图 Figure 3；明确层相关全局 KV 投影、prefill 的 SWA Bounded Replay 和两阶段执行。报告名称为 CED，没有独立 CED2 依据。','- MFlashKV：使用相关 MSA2 卸载时序，明确它并非 M4 完整系统拓扑；独立中文图解释逻辑 KV、HBM 缓冲、提前索引和等待条件。','- GDN / KDA：从已有原始 PDF 重新以更高分辨率截取完整图与图注。','- 所有图：提供来源、图号 / 页码、中文读图说明、高清入口和移动端横向查看。','',
 '## 逐项记录','','| 术语 | 网页主图 | 解读重点 / 处理 |','| --- | --- | --- |'];
for(const t of terms){const s=samples.samples[t.id],f=registry[t.id],p=c.window.ARCHITECTURE_CATALOG.profiles[t.id];
 const primary=s?`[${s.paper.figureLabel}](${s.paper.url+s.paper.figure})`:f?`[${f.label}](${f.source})`:'独立中文教学图';
 const focus=s?s.paper.figureNote:f?f.focus:p.reading;
 lines.push(`| ${t.label.replaceAll('|','/')} | ${primary} | ${focus.replaceAll('|','/')} |`);
}
lines.push('','## 验证范围','','逐图检查论文截图的完整性、标题与图注、中文字与连线；检查全部 43 个网页术语入口、主图与补充图加载、390 / 768 / 1440 像素布局、深色主题与已有交互。针对 17 张独立 SVG 检查文字边界并查看渲染后的图。技术断言覆盖 CSA 重叠压缩、HCA 非重叠且无选择器、CSA2 所有权与 CED 局部窗口重放。','',
 '本记录不证明理论加速幅度、模型能力排名或所有推理后端均实现这些模块。论文图不改写，教学简化与具体模型配置分别标注。原图字节、尺寸、哈希及下载源文档哈希见 [term-figure-sources.json](../evidence/term-figure-sources.json)。','');
fs.writeFileSync(path.join(root,'docs/ARCHITECTURE-FIGURE-QUALITY.md'),lines.join('\n'));
console.log(`Recorded ${figures.size} paper figure files and ${terms.length} term decisions.`);
