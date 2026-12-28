(() => {
  'use strict';
  const {models,families,updated}=window.ATLAS,P=window.PARAMETER_DISPLAY;
  const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const find=id=>models.find(m=>m.id===id);
  const fmt=n=>Number(n).toLocaleString('en-US',{maximumFractionDigits:1});
  const param=n=>n>=1000?`${fmt(n/1000)}T`:`${fmt(n)}B`;
  const pending=m=>m.releaseStatus==='weights-pending';
  const badge=m=>pending(m)?'<span class="badge gold release-badge">权重待发布</span>':'';
  const dimensions=[
    {id:'attention',label:'注意力与缓存',hint:'怎样读取上下文',color:'#6177b5'},
    {id:'experts',label:'前馈与专家',hint:'哪些参数参与计算',color:'#3e7e69'},
    {id:'residual',label:'残差连接',hint:'层间信息怎样传递',color:'#ab7891'},
    {id:'execution',label:'计算路径',hint:'输入与生成怎样执行',color:'#b18d5b'},
    {id:'auxiliary',label:'辅助与记忆',hint:'主干之外增加了什么',color:'#748248'}
  ];
  const layout={
    deepseek:[['ds-llm'],['ds-moe'],['ds-v2'],['ds-v3','ds-r1'],['ds-v32'],['ds-v4','ds-v4-pro'],['ds-v41']],
    kimi:[['moonlight'],['kimi-k2'],['kimi-linear'],['kimi-k25'],['kimi-k3']],
    glm:[['glm130'],['chatglm2'],['glm4'],['glm45'],['glm5'],['glm53flash'],['glm54']],
    qwen:[['qwen7'],['qwen25'],['qwen3','qwen3-8b'],['qwen-next'],['qwen35'],['qwen38next'],['qwen4']],
    minimax:[['minimax01','minimaxm1'],['minimaxm2'],['minimaxm3'],['minimaxm4']],
    mimo:[['mimo7'],['mimoflash']]
  };
  const residual={
    'ds-v4':'mHC','ds-v4-pro':'mHC','ds-v41':'mHC','glm53flash':'mHC',
    'kimi-k3':'AttnRes','qwen38next':'Gated Residual','qwen4':'Gated Residual'
  };
  const auxiliary={
    'ds-v3':['MTP','辅助预测约 14B，单列于主干之外。'],
    'ds-r1':['未单列','R1 的辅助模块尚未单列核验，不能直接沿用 V3 发布权重中的 MTP 参数量。'],
    'ds-v32':['MTP','DSA 改变注意力读取；辅助预测路线延续，参数不与主干混算。'],
    'ds-v4':['MTP','配置披露附加预测层；未在本页构造单独参数量。'],
    'ds-v4-pro':['MTP','与 Flash 同属 V4 架构系列，尺寸分支分别保留。'],
    'kimi-linear':['线性状态 + 全局 KV','KDA 状态与 MLA 缓存共同影响长上下文的资源需求。'],
    'kimi-k25':['MoonViT','视觉编码器约 0.4B；与语言主干分别记录。'],
    'kimi-k3':['原生多模态','视觉编码器与 LatentMoE 主干分别统计。'],
    'minimax01':['Lightning 状态 / KV','线性注意力状态与 Softmax KV 缓存并存。'],
    'minimaxm1':['Lightning 状态 / KV','混合注意力与缓存路线延续 Text-01；强化学习训练变化单独标为训练分支。'],
    'minimaxm3':['原生多模态','文本、图像与视频能力沿原生多模态路线扩展。'],
    'minimaxm4':['MFlashKV','与 MSA2 协同，将运行时 KV 缓存直接卸载至 SSD。'],
    'qwen-next':['MTP','辅助预测与混合注意力状态按具体配置记录。'],
    'qwen35':['原生多模态','在混合注意力主干上扩展视觉语言预训练。'],
    'mimo7':['MTP','Base / SFT / RL 属于训练分支；MTP 单列。'],
    'mimoflash':['Dense MTP','MoE 主干之外的附加预测模块使用 Dense FFN。']
  };
  const shortName=m=>m.name.replace(/^DeepSeek /,'').replace(/^MiniMax /,'').replace(/^Kimi /,'');
  function groups(familyId){return (layout[familyId]||[]).map(ids=>ids.map(find).filter(Boolean)).filter(ms=>ms.length);}
  function cell(m,id){
    if(m.kind==='训练'&&id!=='auxiliary')m=sharedModel(m);
    if(id==='attention'){
      const attentionTitle=m.id==='ds-v41'?'CSA2':m.attention;
      const descriptions={
        'MHA':'独立注意力头读取上下文；作为早期注意力基线。',
        'GQA':'多个查询头共享 KV 头，减少缓存与 KV 投影开销。',
        'MQA':'查询头共享一组 KV，压缩 KV 缓存。',
        'MLA':'将 KV 联合压缩到低秩表示，降低缓存需求。',
        'MLA + DSA':'在 MLA 基础上用轻量索引选择相关上下文 token。',
        'CSA + HCA':'以不同压缩机制处理长上下文，兼顾计算与缓存效率。',
        'CSA2':'跨层共享缓存和索引；它与计算路径中的 CED 协同，但属于注意力机制。',
        'KDA + MLA':'门控线性状态与全局注意力结合，支持长序列。',
        'KDA + Gated MLA':'结合 KDA 与门控 MLA，延续混合注意力路线。',
        'GDN + Gated Attention':'线性状态与门控全局注意力共同处理上下文。',
        'GDN + QSA':'结合 Gated DeltaNet 与 Qwen Sparse Attention。',
        'MSA':'MiniMax Sparse Attention 选择性读取上下文。',
        'MSA2':'稀疏注意力与 MFlashKV 协同，面向计算与 HBM 约束。',
        'Lightning + Softmax':'线性注意力与 Softmax 全局注意力混合。',
        'SWA + Global':'局部滑动窗口与全局注意力交替。'
      };
      const indexing=window.ARCHITECTURE_INDEXING?.forModel(m)||[];
      return {title:attentionTitle,sub:(m.layers?`${m.layers} 层主干`:'机制已披露')+(indexing.length?' · '+indexing.map(x=>x.short).join(' / '):''),why:(descriptions[attentionTitle]||m.change)+(indexing.length?' '+indexing.map(x=>x.copy).join(' '):''),indexing};
    }
    if(id==='experts'){
      const title=!m.moe?'Dense FFN':m.id==='kimi-k3'?'Stable LatentMoE':m.family==='deepseek'?'细粒度 MoE':'MoE';
      const sub=!m.moe?'稠密前馈网络':m.experts?`${m.experts} 路由专家 · 激活 ${m.topK??'待核验'}${m.shared?` · ${m.shared} 共享`:''}`:'专家数尚未核验';
      return {title,sub,why:m.moe?'通过路由选择部分专家参与每个 token 的计算；全部专家容量与激活规模需要分别看。':'稠密前馈网络参与计算；同系列的 Dense 与 MoE 分支拥有不同的参数组织。'};
    }
    if(id==='residual'){
      const title=residual[m.id];
      if(!title)return {title:'常规残差',sub:'通用结构示意',why:'这里展示常规 Transformer 的残差传递概念；此节点的具体残差实现尚未专项核验。',illustrative:true};
      return {title,sub:'残差组织变化',why:title==='mHC'?'通过受约束的多通道混合组织残差信息，改善扩展后的传递稳定性。':title==='AttnRes'?'以注意力方式组织层间残差信息，改变各层贡献的聚合。':'以门控方式调节残差路径的信息传递。'};
    }
    if(id==='execution'){
      if(m.loop)return {title:'Loop Transformer',sub:`${m.layers}层权重 / ${m.loop.executionLayers}层执行`,why:`${m.loop.prelude}层Prelude → ${m.loop.region}层Loop × ${m.loop.cycles} → ${m.loop.coda}层Coda；第二遍复用权重、latent KV与Top-K并读取本遍局部窗口。权重数量与计算深度分开统计。`};
      if(m.id==='ds-v41')return {title:'CED · 编码 / 解码',sub:'预填充 8B / 生成 16B',why:'20 层因果编码器与 20 层解码器分阶段执行，输入和生成采用不同激活规模。'};
      return {title:m.id==='glm130'?'GLM 主干':'单主干语言输出',sub:'通用执行示意',why:'这里表示常规输入处理与逐 token 语言输出的执行概念，不替代该模型的真实逐层实现。',illustrative:true};
    }
    if(m.loop)return {title:'MTP',sub:`附加预测层 ${param(m.aux)} / 视觉 ${param(m.visionB)}`,why:'按完整权重名字与文件头核算，附加预测层和视觉编码器不计入主干。循环层的第二次计算不是新增权重。'};
    if(m.memory)return {title:m.memoryName,sub:`额外记忆 ${param(m.memory)}${m.aux?` · ${m.auxName} ${param(m.aux)}`:''}`,why:'条件记忆单列在主干之外；总量、激活计算与记忆查询采用不同统计边界。'};
    const item=auxiliary[m.id];
    return item?{title:item[0],sub:item[0]==='未单列'?'不代表不存在':m.aux?`附加 ${param(m.aux)}`:m.multimodal?'模态 / 系统扩展':'辅助机制单列',why:item[1],unknown:item[0]==='未单列'}:{title:'未单列',sub:'不代表不存在',why:'本节点资料尚未单列辅助模块或条件记忆；不把未核验信息填成零。',unknown:true};
  }
  const signature=(c,id)=>c.title+(id==='experts'?'|'+c.sub:'')+(id==='attention'?'|'+(c.indexing||[]).map(x=>x.id).join(','):'');
  const sharedModel=m=>m.kind==='训练'&&m.parent?find(m.parent)||m:m;
  function changeFor(m,id){
    if(m.kind==='训练')return false;
    const previous=find(m.parent);
    return previous&&signature(cell(m,id),id)!==signature(cell(previous,id),id);
  }
  function render({familyId,selectedId,dimension='attention',openTerms=[],highlightedTerm=''}){
    const family=families.find(f=>f.id===familyId)||families[0],stages=groups(family.id);
    const members=stages.flat(),selected=members.find(m=>m.id===selectedId)||members[0];
    const currentDimension=dimensions.find(d=>d.id===dimension)||dimensions[0];
    const currentCell=cell(selected,currentDimension.id),previous=find(selected.parent);
    const familyTerms=window.ARCHITECTURE_TERMS.forFamily(members);
    const selectedTerms=window.ARCHITECTURE_TERMS.forModule(selected,currentDimension.id).map(id=>familyTerms.find(term=>term.id===id)).filter(Boolean);
    const selectedStage=stages.find(ms=>ms.some(m=>m.id===selected.id));
    const stageModel=ms=>ms.find(m=>m.id===selected.id)||ms[0];
    const headers=stages.map((ms,i)=>{
      const m=stageModel(ms),base=ms[0],relation=ms.length>1?(ms.some(n=>n.kind==='训练')?'同主干 · 训练分支':ms.some(n=>n.moe!==base.moe)?'同系列 · Dense / MoE':'同架构 · 规模分支'):base.kind;
      return `<th scope="col" class="arch-stage-header ${ms===selectedStage?'is-selected':''}" data-arch-stage="${base.id}">
        <div class="arch-stage-date"><span>${base.date.slice(0,7)}</span><span>${String(i+1).padStart(2,'0')}</span></div>
        <button class="arch-stage-title" data-arch-model="${base.id}" aria-pressed="${m.id===base.id}">${esc(shortName(base))}</button>
        <p class="arch-stage-headline">${esc(base.headline)}</p>
        <span class="arch-stage-relation">${relation}${pending(base)?' · 技术报告':''}</span>${badge(m)}
        ${ms.length>1?`<div class="arch-variants">${ms.map(n=>`<button data-arch-model="${n.id}" aria-pressed="${n.id===m.id}">${esc(shortName(n))}${n.kind==='训练'?' · 训练':''}</button>`).join('')}</div>`:''}
        <div class="arch-stage-scale"><span>总 / 主干 <strong>${param(m.total)}${P.marker(m)}</strong></span><span>激活 <strong>${m.activePrefill?`${m.activePrefill} / ${m.active}B`:param(m.active)}${P.marker(m)}</strong></span></div>
        ${P.scope(m,true)}
      </th>`;
    }).join('');
    const rows=dimensions.map(d=>`<tr><th scope="row" class="arch-dimension" style="--dimension-color:${d.color}"><span>${d.label}</span><small>${d.hint}</small></th>${stages.map(ms=>{
      const m=stageModel(ms),c=cell(m,d.id),changed=changeFor(m,d.id),active=m.id===selected.id&&d.id===currentDimension.id;
      const termIds=window.ARCHITECTURE_TERMS.forModule(m,d.id);
      return `<td class="arch-module-slot ${ms===selectedStage?'is-selected-column':''}"><button class="arch-module ${changed?'is-changed':''} ${active?'is-active':''} ${c.unknown?'is-unknown':''} ${highlightedTerm&&termIds.includes(highlightedTerm)?'is-glossary-related':''}" style="--dimension-color:${d.color}" data-arch-model="${m.id}" data-arch-dimension="${d.id}" data-arch-terms="${termIds.join(' ')}" aria-pressed="${active}" aria-label="${esc(m.name)}，${d.label}，${esc(c.title)}${changed?'，与技术前节点不同':''}" title="${esc(c.why)}"><span class="arch-module-state">${c.illustrative?'结构示意':c.unknown?'待核验':!find(sharedModel(m).parent)?'路线起点':changed?'变化':'延续'}</span><strong>${esc(c.title)}</strong><small>${esc(c.sub)}</small></button></td>`;
    }).join('')}</tr>`).join('');
    const familyButtons=families.map(f=>`<button class="filter-button" data-arch-family="${f.id}" aria-pressed="${f.id===family.id}" style="--family-color:${f.color}"><span class="family-dot"></span>${f.name}</button>`).join('');
    const source=(url,label)=>url?`<a class="source-link" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`:'';
    return `<div class="view-heading"><div><div class="overline">ARCHITECTURE / EVOLUTION</div><h1>沿着一条路线，看懂每一代。</h1><p>横向看版本，纵向看模块。突出架构变化，保留训练与规模分支。</p></div><button class="secondary-button" data-architecture-compare="${selected.id}">打开架构对比 ↗</button></div>
      <div class="toolbar"><div class="family-filters" aria-label="选择架构家族">${familyButtons}</div><span class="eyebrow">${members.length} 个代表版本 · ${stages.length} 组架构节点</span></div>
      <section class="surface architecture-panorama" aria-label="${family.name} 架构演进全景">
        <div class="row-between arch-map-heading"><div><h2>${family.name} / 核心架构演进</h2><p>点击模块，查看它解决的问题与这一代的变化。</p></div><div class="arch-map-legend"><span><i class="arch-legend-changed"></i>变化</span><span><i></i>延续</span><span>示意 / 待核验单独标注</span></div></div>
        <div class="arch-scroll-guide"><span>按时间排列；列间距不代表时间跨度，箭头不表示权重继承。</span><div class="row"><button class="icon-button" data-arch-scroll="-1" aria-label="向前查看架构节点">←</button><button class="icon-button" data-arch-scroll="1" aria-label="向后查看架构节点">→</button></div></div>
        <div class="architecture-scroll" tabindex="0" role="region" aria-label="${family.name} 全景图，可横向滚动"><table class="architecture-map" style="--arch-columns:${stages.length}"><caption class="sr-only">${family.name} 按模型版本与架构维度展开的演进矩阵</caption><thead><tr><th class="arch-axis-corner" scope="col">版本 →<small>架构维度 ↓</small></th>${headers}</tr></thead><tbody>${rows}</tbody></table></div>
        <div class="arch-map-footnote">变化相对于该模型的技术前节点判断；训练分支复用主体架构。残差与常规执行中标为“结构示意”的内容尚未专项核验。参数依据逐模型标注；Dense 按整模型口径总量等于激活量，星号是待专项复核的系列参考值。<div class="arch-glossary-links"><span>术语速查</span>${window.ARCHITECTURE_TERMS.links(familyTerms)}</div></div>
      </section>
      <section class="surface arch-inspector" aria-label="选中架构模块的说明"><div class="row-between"><div><div class="overline">${currentDimension.label} / ${selected.kind==='训练'?'训练分支':'选中模块'}</div><h2>${selected.name} · ${esc(currentCell.title)} ${badge(selected)}</h2>${selectedTerms.length?`<div class="arch-inspector-terms"><span>缩写释义</span>${window.ARCHITECTURE_TERMS.links(selectedTerms)}</div>`:''}</div><button class="secondary-button small-button" data-model="${selected.id}">查看模型资料 ↗</button></div>
        <div class="arch-inspector-grid"><div><h3>这个模块解决什么问题</h3><p>${esc(currentCell.why)}</p>${selected.kind==='训练'?`<div class="note section-space">主体架构延续 ${find(selected.parent)?.name||'前一节点'}；当前分支的重点是训练与能力变化。</div>`:''}</div><div><h3>这一代的变化</h3><p>${esc(selected.change)}</p><p class="muted">${esc(selected.impact)}</p></div></div>
        <div class="arch-inspector-footer"><div class="row">${source(selected.cardSource,'官方模型资料')}${source(selected.configSource,'权重配置')}${source(selected.reportSource,'技术报告')}${selected.source!==selected.cardSource?source(selected.source,'技术来源'):''}</div>${previous?`<button class="text-action" data-architecture-compare="${selected.id}" data-compare-against="${previous.id}">与 ${previous.name} 对比 →</button>`:'<span class="eyebrow">已收录路线的起点</span>'}</div>
        ${pending(selected)?`<div class="note section-space">技术报告已公开 / 权重待发布 · ${updated} 资料快照。当前列不代表已发布权重。</div>`:''}
      </section>${window.ARCHITECTURE_TERMS.render(family,members,{openTerms,highlightedTerm})}`;
  }
  window.ARCHITECTURE={dimensions,groups,cell,render};
})();
