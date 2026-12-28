(() => {
  'use strict';
  const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const definitions=[
    ['mha','MHA','Multi-Head Attention','多头注意力','注意力头组织','每个注意力头拥有独立的 Q、K、V 表示。','不同头分别将输入映射为查询 Q、键 K、值 V，计算注意力后合并输出。它是很多 Transformer 的基础注意力组织方式。','KV 缓存随上下文长度和 KV 头数增长；头组织方式与是否稀疏读取是不同维度。','ds-moe'],
    ['gqa','GQA','Grouped-Query Attention','分组查询注意力','注意力头组织','多个查询头共享一组 KV 头，减少缓存开销。','将查询头分组，每组共享键和值；KV 头数通常少于查询头数。','减少 KV 投影与缓存，但改变了头之间的共享关系；质量与速度需要结合具体模型和实现判断。','qwen25'],
    ['mqa','MQA','Multi-Query Attention','多查询注意力','注意力头组织','所有查询头共享一组键和值。','保留多个查询头，同时把 KV 头收缩到一组，以降低生成时读取 KV 的开销。','比常见 GQA 共享得更充分；不能仅凭共享程度推断模型能力。','chatglm2'],
    ['mla','MLA','Multi-head Latent Attention','多头潜在注意力','KV 压缩','把 KV 联合压缩到低秩表示，降低缓存需求。','将键和值的信息压缩到联合潜在表示中，配合专门的投影与位置编码处理；缓存组织与普通 GQA 不同。','需要适配投影与缓存实现。压缩 KV 不等于稀疏读取上下文；MLA 可以与 DSA 组合。','ds-v2'],
    ['dsa','DSA','DeepSeek Sparse Attention','DeepSeek 稀疏注意力','稀疏读取','用轻量索引选择相关上下文 token，减少注意力计算。','索引器先估计上下文相关性，再由主体注意力处理选中的 token。DeepSeek V3.2 在 MLA 主干上加入这一机制。','索引与选择本身也有成本；上下文稀疏和 MoE 的专家稀疏是两件事。','ds-v32'],
    ['csa','CSA','Compressed Sparse Attention','压缩稀疏注意力','压缩与稀疏读取','结合上下文压缩与稀疏读取，提高长上下文效率。','DeepSeek V4 将 CSA 与 HCA 组合成混合注意力架构，通过压缩与选择性读取处理长序列。','压缩和索引增加了实现复杂度；收益依赖序列长度、压缩设置和运行条件。','ds-v4'],
    ['hca','HCA','Heavily Compressed Attention','高度压缩注意力','上下文压缩','以更强的上下文压缩降低长序列的缓存与计算开销。','它与 CSA 一起构成 DeepSeek V4 的混合注意力路线；两种机制承担不同程度的上下文压缩。','压缩表示与直接保存完整历史不同，不能把缓存缩减比例直接当成能力提升。','ds-v4'],
    ['csa2','CSA2','Compressed Sparse Attention 2','第二代压缩稀疏注意力','压缩与稀疏读取','跨层共享缓存和索引，并复用稀疏读取结果。','DeepSeek V4.1 为注意力层分配 Full、Reindex、Reuse 三种模式，共享主 KV 与索引器 K，复用 Top-K 索引；解码器还使用分层稀疏索引器缩小候选范围。','缓存共享与索引复用需要专门的跨层管理。CSA2 是注意力机制；CED 是与它配合的执行架构。','ds-v41'],
    ['qsa','QSA','Qwen Sparse Attention','Qwen 稀疏注意力','稀疏读取','以微块为单位选择上下文，减少长序列读取成本。','Qwen3.8 Flash Next 将全局注意力部分改为 QSA；其选择粒度是 micro-block，而非逐个 token。','块粒度、索引开销和任务上下文共同影响收益；不能与 token 粒度的 DSA 直接等同。','qwen38next'],
    ['msa','MSA','MiniMax Sparse Attention','MiniMax 稀疏注意力','稀疏读取','选择性读取上下文，支持长序列与原生多模态。','MiniMax M3 以 MSA 处理长上下文；具体选择策略应以该版本的技术资料为准。','稀疏读取仍有索引和缓存管理成本，实际速度需要相同硬件与任务条件的测量。','minimaxm3'],
    ['msa2','MSA2','MiniMax Sparse Attention 2','第二代 MiniMax 稀疏注意力','稀疏读取','与 MFlashKV 配合，面向计算和 HBM 容量约束。','MiniMax M4 技术资料将 MSA2 与 MFlashKV 协同设计，使运行时 KV 缓存能够直接卸载到 SSD。','效果依赖加速器、存储与系统实现；M4 在当前资料快照中标为权重待发布。','minimaxm4'],
    ['swa','SWA','Sliding Window Attention','滑动窗口注意力','上下文范围','主要读取当前位置附近的一个局部窗口。','每层只访问指定范围的历史 token，减少长序列注意力与缓存开销；MiMo V2 Flash 将其与全局层交替使用。','局部窗口限制单层的直接读取范围，常需全局层或其他机制补充远距离信息。','mimoflash'],
    ['global','Global Attention','Global Attention','全局注意力','上下文范围','允许查询读取全局上下文，而非仅访问局部窗口。','在混合架构中，全局层补充局部或线性层的信息读取范围；具体是否压缩或稀疏取决于模型实现。','全局范围不自动等于全量稠密计算，应与具体头组织、压缩和稀疏机制一起理解。','mimoflash'],
    ['kda','KDA','Kimi Delta Attention','Kimi Delta 注意力','线性状态','用细粒度门控更新递归状态，处理长序列。','KDA 改进门控 delta 规则，利用有限状态递归记忆处理历史信息；Kimi Linear 将 KDA 与全局 MLA 组合。','递归状态与保存完整历史 KV 的表示方式不同；混合架构仍需管理全局注意力缓存。','kimi-linear'],
    ['gdn','GDN','Gated DeltaNet','门控 DeltaNet','线性状态','通过门控 delta 更新维护历史信息的递归状态。','用门控与 delta 规则更新状态矩阵，作为线性注意力路线；Qwen 的混合架构将其与全局或稀疏注意力搭配。','状态容量、更新规则和混合层比例影响效果；状态内存与全局 KV 缓存应分别核算。','qwen-next'],
    ['lightning','Lightning Attention','Lightning Attention','Lightning 线性注意力','线性状态','通过线性注意力路线降低长上下文处理开销。','MiniMax Text-01 与 M1 将 Lightning Attention 和 Softmax Attention 混合，以结合线性状态与全局注意力。','线性层与全局层的缓存和计算特性不同，不能把整套混合模型视为纯线性注意力。','minimax01'],
    ['linear','线性注意力','Linear Attention','线性注意力','线性状态','通过状态或特征映射减少随历史长度增长的逐次读取。','这是一个机制类别，包含不同的状态更新和特征表示方式；不能仅凭类别名确定某个模型的完整实现。','线性表示通常改变历史信息的存储方式；具体状态容量、训练行为与效果由实现决定。','glm53flash'],
    ['sparse','稀疏注意力','Sparse Attention','稀疏注意力','稀疏读取','只处理选中的上下文连接，而非全部连接。','这是一个机制类别；局部窗口、块选择和动态索引都可能形成稀疏读取，具体规则由模型决定。','减少连接不意味着没有索引或选择成本；资料未披露具体机制时，不推定它属于 DSA、QSA 或其他命名方案。','glm53flash'],
    ['gated','Gated Attention','Gated Attention','门控注意力','注意力门控','用门控调节注意力输出的信息流。','将依赖输入的门控加入注意力路径，调节输出贡献；Qwen3 Next 将它与 Gated DeltaNet 组合。','门控位置和粒度因实现而异，不能与门控残差或 Gated MLA 混为同一组件。','qwen-next'],
    ['gated-mla','Gated MLA','Gated MLA','门控 MLA','注意力门控','在 MLA 路线上增加门控，调节信息流。','Kimi K3 结合 KDA 与 Gated MLA；这里的 MLA 仍属于潜在 KV 表示路线，门控是额外的组织机制。','需要同时理解潜在表示与门控实现；它不等同于 Qwen 的 Gated Attention。','kimi-k3'],
    ['softmax','Softmax Attention','Softmax Attention','Softmax 注意力','权重归一化','通过 Softmax 把注意力分数归一化为读取权重。','由查询和键计算分数，再经 Softmax 归一化并加权读取值。MiniMax 的早期混合路线把这类注意力与 Lightning Attention 搭配。','Softmax 描述归一化方式；实际复杂度还取决于读取范围、稀疏性和计算实现。','minimax01'],
    ['qk-norm','QK-Norm','Query-Key Normalization','查询与键归一化','注意力数值处理','归一化 Q 与 K，调节注意力分数的数值行为。','Qwen3 在注意力路径中加入 QK-Norm；它是查询与键的处理步骤，可以与 GQA 等组织方式组合。','它不是新的 KV 共享方式，也不直接说明缓存规模变小。','qwen3'],
    ['ced','CED','Causal Encoder-Decoder','因果编码器／解码器','计算路径','将因果编码与解码分开，输入和生成采用不同执行路径。','DeepSeek V4.1 使用 20 层因果编码器和 20 层解码器，解码器全局 KV 来自最终编码器状态；预填充激活 8B，生成激活 16B。','CED 是执行架构，不是注意力类型；阶段收益与输入输出比例相关，不能给所有阶段统一一个激活量。','ds-v41'],
    ['indexshare','IndexShare','IndexCache / Cross-Layer Index Reuse','跨层索引选择复用','索引与复用','部分层产生 Top-K，后续层复用地址。','IndexCache论文将层分成Full与Shared，后者复用最近Full的Top-K；GLM官方采用名称为IndexShare。','复用的是读取地址，主体权重与输出仍由本层计算；不同模型的共享层安排分别核验。','glm54'],
    ['index-pooling','索引池化','Index Key Pooling / Compression','索引键池化与压缩','索引与复用','沿历史位置压缩索引键，以池为单位选择。','GLM-5.3 Flash配置index_kpool=4并启用压缩与尾部保留；索引键与主体KV是不同对象。','不将IndexPool当作未经证实的官方方法名；池化不等于跨层Top-K共享或DeepSeek候选池。','glm53flash'],
    ['candidate-pool','候选池','Hierarchical Sparse Indexer Candidate Pool','分层稀疏索引候选池','索引与复用','先缩小搜索域，后续索引器仍可重新选择。','DeepSeek-V4.1首个Full建候选池，后续Reindex在池内选Top-K；Reuse继续复用选择。','候选池比最终Top-K集合更大；首个Full仍扫描完整可见历史；该安排不等于GLM索引池化。','ds-v41'],
    ['loop','Loop Transformer','Loop Transformer','循环复用主干','计算路径','循环执行一组共享权重，增加有效深度。','GLM-5.4按26层Prelude、28层Loop两遍、24层Coda执行；第二遍复用第一遍latent KV与Top-K，结合本遍局部窗口。','循环增加计算与状态，不增加同一组权重的存储参数；不能把两遍计算当作一遍部署。','glm54'],
    ['glm','GLM 主干','General Language Model','GLM 预训练与主干','预训练与主干','以自回归空白填充组织预训练任务。','早期 GLM 将可见上下文与待生成片段按任务要求组织，形成不同于单纯从左到右语言建模的训练与注意力安排。','GLM 描述主干与预训练路线，不能据此推定 MHA、MQA 或 GQA 的 KV 头组织。','glm130'],
    ['dense-ffn','Dense FFN','Dense Feed-Forward Network','稠密前馈网络','前馈与专家','使用固定的稠密网络变换每个 token 的特征。','前馈网络先扩展特征，再经过非线性或门控，最后投影回主干；具体激活函数与中间维度按版本配置。','MoE 模型也可能保留 Dense 层或 Dense MTP；不能仅凭整个模型标签判断每个子模块。','qwen3-8b'],
    ['moe','MoE','Mixture-of-Experts','混合专家','前馈与专家','路由选择部分专家参与计算，将总容量与激活容量分开。','专家是多个可被选择的前馈网络；Router 决定当前 token 的条件分支，专家输出按版本规则合并。','全部专家通常仍需存储；通信、负载不均与路由成本不能从激活参数中直接读出。','ds-v3'],
    ['routed-expert','路由专家','Routed Experts','路由专家','前馈与专家','根据当前 token 的评分被选择参与前馈计算。','路由专家按 token 条件激活；专家容量、激活个数与权重合并方式均由模型配置决定。','激活专家比例只覆盖路由部分，Attention、共享专家和输出映射等仍需计入整体口径。','ds-v3'],
    ['shared-expert','共享专家','Shared Experts','共享专家','前馈与专家','保留独立于同一 Top-K 路由选择的公共前馈分支。','共享专家处理公共特征，路由专家处理条件分支，两类结果再合并。','共享专家数与路由专家数应分别记录，其参数通常也参与每 token 计算。','ds-v3'],
    ['stable-latent-moe','Stable LatentMoE','Stable Latent Mixture-of-Experts','稳定潜在空间专家框架','前馈与专家','在较窄的潜在空间执行路由专家，并配合稳定性设计。','Kimi K3 披露 7168 维主干、3584 维潜在专家输入、896 个路由专家中激活 16 个；当前配置还启用了潜在专家归一化。','需要额外投影、归一化与共享分支合并；不能把潜在维度的缩减直接换算为整模型参数或 FLOPs 的同等缩减。','kimi-k3'],
    ['residual','常规残差','Residual Connection','常规残差连接','残差连接','保留输入信息，并与子层输出合并，作为通用理解基线。','常规概念示意为 x 与 F(x) 合并；不同模型在归一化、缩放和路径组织上仍可能不同。','图中标为“结构示意”的常规残差尚未逐版本专项核验，不据此断言真实执行顺序。','ds-v3'],
    ['attnres','AttnRes','Attention Residuals','注意力残差','残差连接','用可学习权重聚合来自不同层或块的残差信息。','它把网络深度上的来源表示作为聚合对象，并以注意力式评分控制各来源贡献。','关注的是层间聚合，不是上下文 token 读取；保存和读取来源表示也有成本。','kimi-k3'],
    ['mhc','mHC','Manifold-Constrained Hyper-Connections','流形约束超连接','残差连接','用受约束的混合组织多路残差信息，改善传递稳定性。','多路残差的读取、写回和流间混合采用受约束的组织；DeepSeek V4.1 还披露 Single-Pass mHC。','额外残差流与约束处理增加了实现和内存开销，具体代价需结合融合与并行方式测量。','ds-v4'],
    ['gated-residual','Gated Residual','Gated Residual','门控残差','残差连接','用读写门控调节扩展残差流中的信息贡献。','Qwen 的公开描述区分逐元素、依赖输入的 read gate 与每分支标量 write gate。','它与注意力输出门控的作用位置不同；收益不能仅由门控参数量推断。','qwen38next'],
    ['mtp','MTP','Multi-Token Prediction','多 token 预测','辅助预测','增加预测多个后续位置的辅助路径。','附加预测模块参与模型规定的训练目标，也可在支持的推理实现中提供推测候选。','MTP 参数按版本单列；训练收益与推测解码收益不同，推理仍需验证候选。','ds-v3'],
    ['engram','Engram','Engram Conditional Memory','Engram 条件记忆','条件记忆','按词元模式查询记忆条目，扩展主干之外的容量。','DeepSeek V4.1 披露 196B 条件记忆，通过基于 token 的查找稀疏访问，单列于 552B 主干之外。','查表、缓存与融合仍有成本；不能把额外记忆总量直接当作每 token 激活计算。','ds-v41'],
    ['ngram','N-gram Embedding','N-gram Embedding','N-gram 片段嵌入','条件记忆','按短词元片段查询额外嵌入表，再融合到主干。','Qwen 将短 n-gram 索引作为容量扩展的一条独立路径，额外参数与主体规模分别统计。','片段表示、查表带宽和存储层级影响成本；它不是 MoE 专家层。','qwen38next'],
    ['mflashkv','MFlashKV','MFlashKV','KV 缓存卸载机制','缓存与系统','与注意力执行协同，将运行时 KV 卸载到 SSD。','MiniMax M4 技术资料把 MSA2 与 MFlashKV 一起设计，以应对 HBM 容量约束。','当前快照中 M4 权重待发布；没有逐项核验预取调度和缓存命中策略，不推定所有硬件上都能保持同样延迟。','minimaxm4'],
    ['kv-cache','KV Cache','Key-Value Cache','键值缓存','缓存与系统','保存历史注意力信息，减少生成时的重复计算。','保存的可能是完整 K/V、共享 KV、潜在或压缩表示；具体内容取决于注意力机制。','运行时缓存与学习到的模型参数是不同对象，容量还随上下文、并发和精度变化。','ds-v2'],
    ['moonvit','MoonViT','MoonViT','Kimi 视觉编码器','视觉入口','将图像编码为可与语言主干一起处理的视觉特征。','Kimi K2.5 披露约 0.4B 视觉编码器；编码器、投影和语言主干分别承担处理步骤。','视觉参数与图像预处理开销不能仅按语言主干的每 token 激活规模估计。','kimi-k25']
  ].map(([id,label,fullName,chinese,category,summary,principle,tradeoff,sourceModel])=>({id,label,fullName,chinese,category,summary,principle,tradeoff,sourceModel}));
  for(const term of definitions){
    const sample=window.ARCHITECTURE_SAMPLES?.samples[term.id];
    if(sample)Object.assign(term,{summary:sample.summary,principle:sample.principle,tradeoff:sample.tradeoff});
    const catalog=window.ARCHITECTURE_CATALOG?.profiles[term.id];
    if(catalog)Object.assign(term,{summary:catalog.title,principle:catalog.principle,tradeoff:catalog.boundary});
  }
  const attentionTerms={
    'MHA':['mha'],'GQA':['gqa'],'MQA':['mqa'],'MLA':['mla'],'MLA + DSA':['mla','dsa'],
    'CSA + HCA':['csa','hca'],'CSA2 · CED':['csa2'],'CSA2':['csa2'],
    'KDA + MLA':['kda','mla'],'KDA + Gated MLA':['kda','gated-mla'],
    'GDN + Gated Attention':['gdn','gated'],'GDN + QSA':['gdn','qsa'],
    'MSA':['msa'],'MSA2':['msa2'],'Lightning + Softmax':['lightning','softmax'],
    'SWA + Global':['swa','global'],'GQA + QK-Norm':['gqa','qk-norm'],
    '线性 + 稀疏注意力':['linear','sparse'],'GLM 双向主干':['glm']
  };
  const normalized=Object.fromEntries(Object.entries(attentionTerms).map(([key,value])=>[key.replace(/\s/g,''),value]));
  const dimensionIds=['attention','experts','residual','execution','auxiliary'];
  function forModule(m,dimension){
    if(dimension==='attention'){const ids=normalized[m.attention.replace(/\s/g,'')]||[];const result=ids.some(id=>!['linear','sparse','glm'].includes(id))?[...ids,'kv-cache']:ids;return [...new Set([...result,...(window.ARCHITECTURE_INDEXING?.terms(m)||[])])];}
    if(dimension==='execution')return m.loop?['loop']:m.id==='ds-v41'?['ced']:[];
    const c=window.ARCHITECTURE.cell(m,dimension);
    if(dimension==='experts'){
      if(c.title==='Dense FFN')return ['dense-ffn'];
      const ids=['moe','routed-expert'];if(m.shared>0||m.breakdown?.parts.some(p=>p.key==='shared'&&p.total>0))ids.push('shared-expert');if(c.title==='Stable LatentMoE')ids.push('stable-latent-moe');return ids;
    }
    if(dimension==='residual')return {'常规残差':['residual'],'mHC':['mhc'],'AttnRes':['attnres'],'Gated Residual':['gated-residual']}[c.title]||[];
    if(dimension==='auxiliary')return {'MTP':['mtp'],'Dense MTP':['mtp','dense-ffn'],'Engram':['engram'],'N-gram':['ngram'],'MFlashKV':['mflashkv'],'MoonViT':['moonvit'],'线性状态 + 全局 KV':['kv-cache'],'Lightning 状态 / KV':['kv-cache']}[c.title]||[];
    return [];
  }
  const forModel=m=>dimensionIds.flatMap(id=>forModule(m,id));
  function forFamily(models){const ids=new Set(models.flatMap(forModel));return definitions.filter(term=>ids.has(term.id));}
  function links(terms){return terms.map(term=>`<button class="arch-term-link" data-arch-term="${term.id}" aria-controls="arch-term-${term.id}" title="${esc(term.fullName+' · '+term.chinese)}">${esc(term.label)} ↓</button>`).join('');}
  function render(family,models,{openTerms=[],highlightedTerm=''}={}){
    const terms=forFamily(models);
    return `<section class="surface arch-glossary" data-glossary-family="${family.id}" aria-labelledby="arch-glossary-title"><div class="row-between"><div><div class="overline">GLOSSARY / ${family.name}</div><h2 id="arch-glossary-title">架构术语速查</h2><p class="arch-glossary-intro">覆盖当前家族的注意力、专家、残差、计算路径与辅助记忆。不同机制可以组合使用。</p></div><span class="eyebrow">${terms.length} 个术语 · 展开看过程、变化与收益</span></div>
      <nav class="term-sample-paths" aria-label="五个完整术语样板"><span>结构图解样板</span>${[['gqa','ds-llm','GQA'],['mla','ds-v2','MLA'],['dsa','ds-v32','DSA'],['gdn','qwen-next','GDN'],['kda','kimi-linear','KDA']].map(([id,model,label])=>`<a class="secondary-button small-button" href="#architecture?model=${model}&term=${id}&dimension=attention">${label} →</a>`).join('')}</nav>
      <div class="arch-term-list">${terms.map(term=>{
        const m=models.find(m=>forModel(m).includes(term.id))||window.ATLAS.models.find(m=>m.id===term.sourceModel),url=m?.cardSource||m?.source;
        const hasPaperReading=Boolean(window.ARCHITECTURE_SAMPLES?.samples[term.id]||window.ARCHITECTURE_CATALOG?.profiles[term.id]?.figure);
        const detail=window.ARCHITECTURE_PRINCIPLES[term.id],example=window.ATLAS.models.find(m=>m.id===term.sourceModel);
        return `<details class="arch-term ${term.id===highlightedTerm?'is-highlighted':''}" id="arch-term-${term.id}" data-term-id="${term.id}" ${openTerms.includes(term.id)?'open':''}><summary class="arch-term-summary"><span class="arch-term-name"><strong>${esc(term.label)}</strong><small>${esc(term.fullName)}</small><small>${esc(term.chinese)}</small></span><span class="arch-term-category">${term.category}</span><span class="arch-term-definition">${esc(term.summary)}<span class="arch-term-expand">${(window.ARCHITECTURE_SAMPLES?.samples[term.id]||window.ARCHITECTURE_CATALOG?.profiles[term.id])?'结构图 / 公式 / 论文依据':'计算过程 / 取舍'} <span aria-hidden="true">⌄</span></span></span></summary><div class="arch-term-body">
        ${window.ARCHITECTURE_SAMPLES?.render(term.id)||window.ARCHITECTURE_CATALOG?.render(term.id)||''}
        <div class="arch-term-computation"><h3>计算过程</h3><p>${esc(term.principle)}</p>${(window.ARCHITECTURE_SAMPLES?.samples[term.id]||window.ARCHITECTURE_CATALOG?.profiles[term.id])?'':`<div class="arch-flow-caption">简化数据流 · 版本细节以对应实现为准</div><ol class="arch-term-flow">${detail.flow.map(label=>`<li>${esc(label)}</li>`).join('')}</ol>`}${hasPaperReading?'':`<ol class="arch-process-steps">${detail.steps.map(step=>`<li>${esc(step)}</li>`).join('')}</ol>`}</div>
        <div class="arch-term-change"><h3>关键变化</h3><p>${esc(detail.change)}</p></div><div class="arch-term-benefit"><h3>收益来源</h3><p>${esc(detail.benefit)}</p></div><div class="arch-term-tradeoff"><h3>代价与阅读边界</h3><p>${esc(term.tradeoff)}</p>${detail.caution&&detail.caution!==term.tradeoff?`<p class="arch-example-note">${esc(detail.caution)}</p>`:''}</div><div class="arch-term-footer"><div class="arch-term-sources">${url?`<a class="source-link" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(m.name)} · 模型应用资料 ↗</a>`:''}${detail.config&&example?.configSource?`<a class="source-link" href="${esc(example.configSource)}" target="_blank" rel="noopener noreferrer">${esc(example.name)} · 配置示例 ↗</a>`:''}${detail.implementation?`<a class="source-link" href="${esc(detail.implementation)}" target="_blank" rel="noopener noreferrer">SGLang · 实现参考 ↗</a>`:''}</div>${window.MECHANISMS?window.MECHANISMS.termLink(term.id,m.id):''}<button class="text-action" data-arch-term-back="${term.id}">返回全景图，高亮相关模块 ↑</button></div></div></details>`;
      }).join('')}</div><p class="arch-glossary-note">术语分类用于理解机制层次；与某个模型的实际配置、性能和统计口径一起阅读。模型资料快照：${window.ATLAS.updated}。</p></section>`;
  }
  window.ARCHITECTURE_TERMS={definitions,forModule,forFamily,links,render};
})();
