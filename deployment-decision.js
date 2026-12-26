(() => {
 'use strict';
 const E=window.DEPLOYMENT_THEORY_ENGINE;
 const f=(x,d=1)=>Number.isFinite(x)?x.toLocaleString('zh-CN',{maximumFractionDigits:d}):'—';
 const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const mode=w=>w.mode==='pd'?'PD 分离':'P+D 合设';
 const topology=z=>`TP${z.TP} / Attention DP${z.DP} / CP${z.CP} / EP${z.EP} × 专家复制${z.EDP||1} / PP${z.PP}`;
 function reasons(r,s){
  const w=r.winner;if(!w)return '';const a=r.assumptions,v=E.margins(w,s,a),other=w.mode==='pd'?r.bestUnified:r.bestPD;
  const biggest=[...w.d.blocks.map(b=>({name:b.label,ms:b.timeMs*w.d.bubble})),{name:'未隐藏通信',ms:w.d.exposedCommMs*w.d.bubble},{name:'层/分块固定开销',ms:w.d.fixedMs}].sort((a,b)=>b.ms-a.ms)[0];
  const rows=[['为什么需要这些卡',`最重分片还有 ${f(v.memoryGB)} GB 容量余量；请求容量 ${f(w.reqCapacity,2)} req/s，当前需要 ${f(s.rate,2)} req/s。`,`容量与服务约束一起筛选，不能只按总权重除以单卡容量。`],
   ['为什么采用这组并行',`D：${topology(w.d)}。当前主要时间项是 ${biggest.name}（${f(biggest.ms)} ms）。`,`专家分片降低驻留权重；复制可能提高复用，但增加权重与重分布。已在当前候选范围比较。`],
   [w.mode==='pd'?'为什么拆开 P / D':'为什么合设 P / D',other?`同条件下，${mode(other)} 需要 ${other.cards} 卡，TTFT ${f(other.ttftMs)} ms，峰值服务 ${f(other.tpotMs)} ms。`:'当前约束下另一种部署模式没有可行候选。',`按当前${s.goal==='cards'?'少用卡':s.goal==='latency'?'低逐 token 服务时间':'请求容量/卡'}目标选择，其他目标可能选择另一套方案。`],
   ['距离约束还有多远',`首 token 余量 ${f(v.ttftMs)} ms；逐 token 服务余量 ${f(v.tpotMs)} ms；请求容量余量 ${f(v.capacityReqs,2)} req/s。`,`这是当前方案的预算余量，不是可保证的实际尾延迟。`]];
  return `<section class="surface section-space decision-reasons"><div class="eyebrow">WHY THIS PLAN</div><h3>四句话，看懂为什么这样部署</h3><div class="decision-grid">${rows.map(([t,b,n],i)=>`<article><span class="decision-number">0${i+1}</span><h4>${t}</h4><p>${b}</p><small>${n}</small></article>`).join('')}</div><p class="note">${w.cards===1?'当前已达到单卡下限。':`想少用卡？可在下面验证 ${w.cards-1} 卡预算，查看具体排除原因。`}</p></section>`;
 }
 function pd(r,s){
  if(!r.winner)return '';const w=r.bestPD,u=r.bestUnified,a=r.assumptions;
  const table=[u,w].filter(Boolean).map(x=>{const v=E.margins(x,s,a);return `<tr><th>${mode(x)}</th><td>${x.cards} / ${x.nodes} / ${x.installedCards}</td><td>${f(x.ttftMs)} / ${f(x.tpotMs)} ms</td><td>${x.mode==='pd'?`${x.np}:${x.nd} 实例；${x.pCards}:${x.dCards} 卡`:'同组分时，权重共享'}</td><td>${x.mode==='pd'?`${f(x.transferGB,3)} GB/请求；${f(x.transferMs)} ms`:'无跨实例 KV 传输'}</td><td>${f(v.memoryGB)} GB</td></tr>`;}).join('');
  return `<section class="surface section-space decision-pd"><div class="eyebrow">COLOCATED OR DISAGGREGATED</div><h3>合设还是 PD？先比较收益与代价</h3><div class="deploy-table-wrap"><table><thead><tr><th>模式</th><th>占用卡 / 节点 / 装机卡</th><th>首 token / 峰值服务</th><th>P:D 配比</th><th>状态搬运</th><th>最重卡余量</th></tr></thead><tbody>${table}</tbody></table></div>${!w?'<p class="deploy-inline-note">当前没有可行 PD 候选。可调整网络、输入长度、延迟预算或卡数上限后重新计算。</p>':(()=>{const v=E.margins(w,s,a);return `<div class="decision-grid"><article><h4>P:D 怎么算</h4><p>P 单组 ${f(w.p.mu,2)} req/s；D 单组 ${f(w.d.mu,2)} req/s。按 ${f(a.util)}% 容量利用率分别向上取整，得到 ${w.np} 个 P、${w.nd} 个 D。</p><small>实例数比与卡数比同时展示；不按输入输出 token 比直接猜配比。</small></article><article><h4>网络至少需要多少</h4><p>均值流量下界 ${f(v.pdMeanMinGBps,2)} GB/s；TTFT 传输预算下界 ${f(v.pdLatencyMinGBps,2)} GB/s。当前池预算 ${f(v.linkGBps)} GB/s。</p><small>两项取更严格者；完整状态与重排均为预算代理，不预测突发排队。</small></article></div>`;})()}<p class="note">长输入可能放大 P 工作与合设干扰；长输出可能扩大 D 池。前缀命中、推测解码和网络队列未纳入，不能只凭长度判定 PD 更优。</p></section>`;
 }
 function execution(r,s){
  const w=r.winner;if(!w)return '';const c=r.architecture,p=w.p.phaseDetail;
  return `<details class="surface section-space decision-path"><summary>模型架构如何进入计算：执行路径与状态</summary>${c.ced?`<div class="decision-grid"><article><h4>Prefill：编码器 + 尾部重放</h4><p>${p.encoderLayers} 层编码器处理完整输入；${p.decoderLayers} 层解码器重放末尾 ${Math.min(s.input,c.window)} tokens。每组 ${f(p.encoderTokens,0)} 个编码器 tokens、${f(p.replayTokens,0)} 个重放 tokens。</p><small>层相关全局 KV 投影另外保留，不再给整个 P 阶段统一乘 0.5。</small></article><article><h4>Decode：两半主干 + CSA2</h4><p>全部 ${c.layers} 层执行；${c.ced.encoderIndexLayers} 个编码器 Full，解码器首个 Full 扫描历史，${c.ced.decoderReindexLayers} 个 Reindex 仅扫描最多 ${f(c.ced.candidatePositions,0)} 个候选位置。</p><small>KV 共享不等于所有层没有注意力读取；SWA 每层独立更新。</small></article></div>`:`<p>${c.linearLayers?`${c.linearLayers} 个递归层的 FP32 矩阵状态与短卷积缓存单列；${c.fullLayers} 个全局层 KV 随上下文增长。`:`${c.fullLayers||0} 个全局层与 ${c.swaLayers||0} 个窗口层分别计算读取与缓存。`}</p>`}<div class="deploy-table-wrap"><table><thead><tr><th>每序列状态</th><th>未加容量余量的预算</th><th>含义</th></tr></thead><tbody><tr><th>全局 KV</th><td>${f(w.d.cache.full*(s.input+s.output)/1e9,4)} GB</td><td>按模型表示；latent 不默认可按全部 TP 分片</td></tr><tr><th>索引状态</th><td>${f(w.d.cache.index*(s.input+s.output)/1e9,4)} GB</td><td>索引器独立预算；与主体读取地址不同</td></tr><tr><th>递归 / 卷积</th><td>${f(w.d.cache.fixed/1e9,4)} GB</td><td>按序列与头维度；不随历史逐 token 线性增长</td></tr><tr><th>局部 SWA</th><td>${f(w.d.cache.swa/1e9,4)} GB</td><td>按窗口，依赖运行时实际淘汰</td></tr></tbody></table></div><p class="note">${esc(p.scope)}。条件记忆及其他原生剩余载荷仍完整保留，未假设 CPU / SSD 卸载。表中形状代理不是全部运行时精确状态。</p></details>`;
 }
 function stability(r){
  if(!r.winner)return '';return `<section class="surface section-space decision-stability"><div class="row-between"><div><div class="eyebrow">HOW STABLE IS THE RECOMMENDATION?</div><h3>哪个条件改变，就需要换方案？</h3></div><button class="secondary-button" data-theory-stability>计算单因素情景</button></div><p class="note">分别降低计算效率、HBM与跨机带宽，增加专家不均、请求率和长度。后台重新枚举，不把情景当成统计置信区间。</p><div id="decision-stability-result">点击后查看卡数、模式与并行组合是否改变。</div>${r.sameCost.length?`<details><summary>还有 ${r.sameCost.length} 个同卡数的相近候选</summary><div class="deploy-table-wrap"><table><thead><tr><th>模式</th><th>D 并行组合</th><th>峰值服务</th><th>首 token</th></tr></thead><tbody>${r.sameCost.map(x=>`<tr><td>${mode(x)} / ${x.cards} 卡</td><td>${topology(x.d)}</td><td>${f(x.tpotMs)} ms</td><td>${f(x.ttftMs)} ms</td></tr>`).join('')}</tbody></table></div><p class="note">筛选口径：同卡数、峰值服务差异不超过 5%，首 token 不超过基准 10%。这是候选展示阈值，不是误差区间；需要运行验证才能区分细小差异。</p></details>`:''}</section>`;
 }
 window.DEPLOYMENT_DECISION={reasons,pd,execution,stability};
})();
