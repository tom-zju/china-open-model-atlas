(() => {
  'use strict';
  const chapters=[
    {id:'foundations',number:'01',title:'Dense 起点',question:'模型最初怎样组织计算？',summary:'从早期开放模型建立基线，看普通前馈网络、注意力头和对话训练的组织。',spotlight:'ds-llm',terms:['mha','gqa','mqa','dense-ffn']},
    {id:'experts',number:'02',title:'专家与容量',question:'参数变大，为什么单次计算仍然有限？',summary:'通过路由激活部分专家，分别理解总容量、激活规模与专家选择比例。',spotlight:'ds-v2',terms:['moe','routed-expert','shared-expert','stable-latent-moe']},
    {id:'context',number:'03',title:'长上下文',question:'怎样降低缓存与历史信息读取的开销？',summary:'KV 压缩、滑动窗口和稀疏读取从不同方向处理长序列成本。',spotlight:'ds-v32',terms:['mla','dsa','csa','hca','csa2','swa','msa','msa2']},
    {id:'hybrid',number:'04',title:'混合注意力',question:'为什么把不同注意力放进同一主干？',summary:'线性状态与全局读取组合使用；门控调节信息流，具体配比与实现因模型而异。',spotlight:'kimi-linear',terms:['kda','gdn','lightning','gated','gated-mla','qsa','linear']},
    {id:'systems',number:'05',title:'残差与记忆',question:'创新如何扩展到层间传递、执行路径与存储？',summary:'观察 mHC、AttnRes、CED、Loop、索引复用、条件记忆和缓存卸载。它们作用于不同层次，可以协同组合。',spotlight:'ds-v41',terms:['mhc','attnres','gated-residual','ced','loop','indexshare','index-pooling','candidate-pool','engram','ngram','mflashkv']}
  ];
  const critical={
    deepseek:['ds-llm','ds-v2','ds-v3','ds-v32','ds-v4','ds-v41'],
    kimi:['moonlight','kimi-k2','kimi-linear','kimi-k3'],
    glm:['glm130','chatglm2','glm45','glm5','glm54'],
    qwen:['qwen7','qwen25','qwen3','qwen-next','qwen38next','qwen4'],
    minimax:['minimax01','minimaxm2','minimaxm3','minimaxm4'],
    mimo:['mimo7','mimoflash']
  };
  const lanes={deepseek:'从稠密主干到压缩、稀疏与条件记忆',kimi:'从专家容量到混合注意力和层间聚合',glm:'从早期 GLM 到专家与稀疏读取',qwen:'从多尺寸主干到混合、门控与记忆',minimax:'从线性混合到稀疏注意力与存储协同',mimo:'从小型推理模型到混合窗口专家主干'};
  const mobileLanes={deepseek:'压缩 · 稀疏 · 条件记忆',kimi:'潜在专家 · KDA · 残差',glm:'Dense → MoE → 稀疏',qwen:'混合注意力 · 门控 · 记忆',minimax:'混合 · 稀疏 · SSD 协同',mimo:'推理训练 · 混合窗口'};
  const captions={
    'ds-llm':'稠密主干起点','ds-moe':'细粒度专家探索','ds-v2':'压缩 KV · 细粒度专家','ds-v3':'专家扩容 · 辅助预测','ds-r1':'推理后训练','ds-v32':'按需选择上下文','ds-v4':'压缩注意力 · mHC','ds-v4-pro':'同系列大规模分支','ds-v41':'分阶段计算 · 条件记忆',
    'moonlight':'小型 MoE · 优化器探索','kimi-k2':'扩展万亿级专家容量','kimi-linear':'线性状态 + 全局读取','kimi-k25':'视觉与文本继续预训练','kimi-k3':'潜在专家 · 注意力残差',
    'glm130':'早期 GLM 主干','chatglm2':'共享 KV · 小型对话','glm4':'Dense 路线延续','glm45':'从 Dense 扩展到 MoE','glm5':'扩容专家 · 稀疏索引','glm53flash':'混合注意力 · mHC','glm54':'循环权重 · KV与索引复用',
    'qwen7':'早期 Dense 代表','qwen25':'GQA · 成熟 Dense 代表','qwen3':'Dense / MoE 双路线','qwen3-8b':'同系列 Dense 分支','qwen-next':'门控混合 · 超稀疏专家','qwen35':'扩展视觉语言主干','qwen38next':'稀疏读取 · 门控 · 记忆','qwen4':'紧凑主干 · 独立记忆',
    'minimax01':'线性与全局注意力组合','minimaxm1':'长上下文推理训练','minimaxm2':'紧凑激活的专家路线','minimaxm3':'原生多模态 · 稀疏读取','minimaxm4':'稀疏注意力与 SSD 协同',
    'mimo7':'7B 推理训练起点','mimoflash':'局部窗口 + 全局读取'
  };
  // Only documented training / series relations produce branches. Timeline order is separate.
  const relations=[
    {from:'ds-v3',to:'ds-r1',kind:'training',label:'R1 · 推理后训练',source:'https://github.com/deepseek-ai/DeepSeek-R1',explanation:'R1 延续 V3 主体架构，重点是推理后训练。'},
    {from:'ds-v4',to:'ds-v4-pro',kind:'scale',label:'Pro · 规模分支',source:'https://huggingface.co/deepseek-ai/DeepSeek-V4-Pro',explanation:'Flash 与 Pro 同属 V4 系列，具体主干和专家规模分别保留。'},
    {from:'kimi-k2',to:'kimi-k25',kind:'modality',label:'K2.5 · 多模态',source:'https://huggingface.co/moonshotai/Kimi-K2.5/blob/main/README.md',explanation:'K2.5 在 K2-Base 上继续视觉与文本混合预训练。'},
    {from:'qwen3',to:'qwen3-8b',kind:'scale',label:'8B · Dense 分支',source:'https://huggingface.co/Qwen/Qwen3-8B/blob/main/README.md',explanation:'属于 Qwen3 同系列，Dense 与 MoE 的参数组织不同。'},
    {from:'minimax01',to:'minimaxm1',kind:'training',label:'M1 · 推理训练',source:'https://huggingface.co/MiniMaxAI/MiniMax-M1-80k/blob/main/README.md',explanation:'M1 延续 Text-01 的混合注意力路线，强化推理训练。'}
  ];
  const narratives={
    glm54:{problem:'扩展有效计算深度时，独立权重容量与缓存开销会增加。',mechanism:'Loop Transformer将中间28层执行两遍，第二遍复用第一遍的latent KV与Top-K，结合本遍128-token窗口。',effect:'26+28+24=78层独立权重；26+28×2+24=106层逻辑执行。官方744B-A40B与形状核算口径分别保留。',cost:'权重复用不等于计算免费；两遍局部缓存、索引共享及融合gate需按实际路径预算。'},
    qwen4:{problem:'将混合注意力与记忆容量路线扩展到紧凑模型。',mechanism:'GDN + QSA、四分支Gated Residual、N-gram与MTP沿Qwen3.8-Flash-Next架构路线延续。',effect:'官方35B主模型、3B激活，另有20B N-gram和2B MTP；30个线性层与10个全局层按配置分列。',cost:'额外记忆和MTP不进入主干分母；缓存、查表、残差与路由通信仍需分别预算。'},
    'ds-v2':{problem:'专家容量与长上下文缓存都会增加部署压力。',mechanism:'将 KV 联合压缩为潜在表示，并使用细粒度路由专家与共享专家。',effect:'缓存表示与专家计算分别优化；容量和每 token 激活需要分开看。',cost:'需要适配潜在投影、缓存布局及专家路由，不能由参数量直接推出速度。'},
    'ds-v3':{problem:'扩大模型容量时，需要控制单次专家计算，并兼顾训练与推理组织。',mechanism:'延续 MLA 与细粒度 MoE，扩大专家容量；辅助预测模块单列。',effect:'总容量与激活规模不同步增长，注意力路线仍然延续 MLA。',cost:'全部专家权重仍需要存储；MTP 与主干的参数统计边界不同。'},
    'ds-v32':{problem:'长序列中的历史信息读取与注意力计算开销增加。',mechanism:'在 MLA 基础上加入 DSA，用轻量索引选择相关上下文。',effect:'上下文选择变得稀疏；它与 MoE 的专家选择属于不同维度。',cost:'索引器和稀疏读取需要额外实现，收益取决于序列长度与运行条件。'},
    'ds-v41':{problem:'输入处理、生成、跨层缓存与额外记忆具有不同的资源需求。',mechanism:'CSA2 共享缓存与索引；CED 分开计算路径，Engram 条件记忆单列。',effect:'官方披露预填充 8B、生成 16B；552B 主干之外另有 196B Engram。',cost:'阶段激活不能合并为一个数；记忆查询、缓存复用和残差传递仍有成本。'},
    'kimi-linear':{problem:'长上下文中，递归状态与精确的全局读取需要兼顾。',mechanism:'将 KDA 与 MLA 组合，采用门控有限状态记忆与全局注意力。',effect:'线性状态池和全局 KV 池并存，改变长序列的资源组织。',cost:'状态和 KV 两类缓存需要共同管理，不能只按全局 KV 估算显存。'},
    'kimi-k3':{problem:'扩大专家容量的同时，需要组织潜在计算与深层信息聚合。',mechanism:'KDA + Gated MLA、Stable LatentMoE 与 AttnRes 在不同模块协同。',effect:'专家在较窄的潜在空间计算，残差信息沿网络深度学习聚合。',cost:'增加潜在投影、归一化和来源表示读写；各部分收益不能简单相加。'},
    'qwen-next':{problem:'专家容量、长上下文状态与全局信息流需要一起考虑。',mechanism:'组合 Gated DeltaNet、Gated Attention 与超稀疏 MoE。',effect:'线性状态和全局读取互补，注意力门控调节输出贡献。',cost:'门控、状态缓存与专家通信具有不同开销，需要结合具体配置。'},
    'qwen38next':{problem:'长序列读取、层间信息传递与记忆容量都有扩展需求。',mechanism:'GDN + QSA、Gated Residual 与 N-gram 条件记忆组合使用。',effect:'125B 主模型之外另有 51B N-gram 记忆，主干与记忆分别统计。',cost:'注意力门控与残差门控不同；记忆容量不能直接当成每 token 计算。'},
    'minimaxm4':{problem:'计算能力与 HBM 容量限制了大模型和长上下文的扩展。',mechanism:'技术报告将 MSA2 与 MFlashKV 协同设计，将运行时 KV 卸载到 SSD。',effect:'披露 2.74T 总参数、66B 激活、1M 上下文；面向计算与存储协同扩展。',cost:'效果依赖硬件、存储与系统策略；本快照中权重待发布，模块拆分未核算。'}
  };
  function terms(m){return window.ARCHITECTURE.dimensions.flatMap(d=>window.ARCHITECTURE_TERMS.forModule(m,d.id));}
  function chapterMatch(m,id){const chapter=chapters.find(c=>c.id===id);if(!chapter)return true;if(id==='foundations')return !m.moe;return terms(m).some(t=>chapter.terms.includes(t));}
  function narrative(m){return narratives[m.id]||{problem:m.moe?'在容量、单次激活与上下文资源之间作技术取舍。':'建立或扩展稠密主干、注意力与模型能力。',mechanism:m.change,effect:m.impact,cost:'资料中未统一给出可横向比较的实测成本。参数、机制与实际速度需要分别阅读。'};}
  window.EVOLUTION_DATA={chapters,critical,lanes,mobileLanes,captions,relations,chapterMatch,narrative,terms};
})();
