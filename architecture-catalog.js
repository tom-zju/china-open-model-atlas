(() => {
  'use strict';
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const sources={
    indexshare:{name:'IndexCache论文 / GLM IndexShare采用说明',url:'https://arxiv.org/abs/2603.12201',location:'Figure 2 / §3 · Full产生与Shared复用；GLM官方GLM-5.2说明采用'},
    indexpool:{name:'GLM-5.3-Flash公开配置与SGLang索引器',url:'https://huggingface.co/zai-org/GLM-5.3-Flash/blob/main/config.json',location:'index_kpool=4、压缩与尾部保留；主体KV与索引键分开'},
    glm54:{name:'GLM-5.4官方模型卡与配置',url:'https://huggingface.co/zai-org/GLM-5.4',location:'Loop Architecture / text_config · 独立权重与循环执行'},
    transformer:{name:'Attention Is All You Need',url:'https://arxiv.org/abs/1706.03762',location:'§3.2 / §3.3 · 多头注意力与前馈网络'},
    gqa:{name:'GQA',url:'https://arxiv.org/html/2305.13245v3#S2.F2',location:'Figure 2 · MHA / GQA / MQA 头组织'},
    v4:{name:'DeepSeek-V4 技术报告',url:'https://arxiv.org/html/2606.19348v1',location:'§2.3 · CSA / HCA；Figures 3–4'},
    v41:{name:'DeepSeek-V4.1-Flash 技术报告',url:'https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash/blob/314113f8a7dadb388215396ba5fbee2c610a04d6/DeepSeek_V41_Tech_Report.pdf',location:'§2.2–2.4 · CED、CSA2、Single-Pass mHC 与 Engram'},
    qwen38:{name:'Qwen3.8-Flash-Next 技术报告',url:'https://github.com/QwenLM/Qwen3.8-Flash-Next/blob/main/tech_report.pdf',location:'§2.1.2 / §2.2 / §2.3 · QSA、Gated Residual、N-gram'},
    msa:{name:'MiniMax Sparse Attention',url:'https://github.com/MiniMax-AI/MSA/blob/main/docs/MiniMaxSparseAttention.pdf',location:'§3.1 · 分组索引、块最大值和主体注意力；Figure 1'},
    msa2:{name:'MiniMax Sparse Attention 2',url:'https://github.com/MiniMax-AI/MSA/blob/main/docs/MiniMax_Sparse_Attention_v2.pdf',location:'§3.1–3.4 · Shared-KV、分块索引、提前两层与索引键压缩；Figure 1'},
    m4:{name:'MiniMax-M4 技术报告',url:'https://github.com/MiniMax-AI/MiniMax-M4/blob/main/docs/MiniMax_M4_Technical_Report.pdf',location:'MSA2 / MFlashKV · 模型与存储协同；权重状态以模型卡为准'},
    mimo:{name:'MiMo-V2-Flash 官方模型卡',url:'https://huggingface.co/XiaomiMiMo/MiMo-V2-Flash/blob/main/README.md',location:'§4 · 5 层 SWA + 1 层 Global、128-token 窗口与 MTP'},
    lightning:{name:'MiniMax-01: Scaling Foundation Models with Lightning Attention',url:'https://arxiv.org/html/2501.08313v1',location:'§2 · Lightning / Softmax 混合；Figures 3、5'},
    gdn:{name:'Gated Delta Networks',url:'https://arxiv.org/html/2412.06464v1#S3.SS1',location:'§3.1 · 递归矩阵与 Delta 更新'},
    gated:{name:'Gated Attention for Large Language Models',url:'https://arxiv.org/html/2505.06708v1',location:'Figure 1 / §2 · SDPA 后的门控与其他位置对照'},
    k3:{name:'Kimi K3 技术报告',url:'https://github.com/MoonshotAI/Kimi-K3/blob/main/k3_tech_report.pdf',location:'§2.1–2.3 · Gated MLA、AttnRes 与 Stable LatentMoE；Figure 2'},
    qwen3:{name:'Qwen3 技术报告',url:'https://arxiv.org/abs/2505.09388',location:'模型架构 · QK-Norm 与 GQA'},
    glm:{name:'GLM: General Language Model Pretraining with Autoregressive Blank Infilling',url:'https://arxiv.org/abs/2103.10360',location:'§2 · 自回归空白填充、位置编码与注意力掩码'},
    moe:{name:'DeepSeekMoE',url:'https://arxiv.org/abs/2401.06066',location:'细粒度专家分割与共享专家隔离'},
    v3:{name:'DeepSeek-V3 技术报告',url:'https://arxiv.org/html/2412.19437v1',location:'§2 · MoE、路由与 Multi-Token Prediction'},
    mhc:{name:'mHC: Manifold-Constrained Hyper-Connections',url:'https://arxiv.org/html/2512.24880v1',location:'Figure 1 · 三类残差连接；约束读写与残差混合'},
    attnres:{name:'Attention Residuals 技术报告',url:'https://arxiv.org/pdf/2603.15031v1',location:'Figure 1 / §2 · Full / Block AttnRes 与深度来源聚合'},
    engram:{name:'Conditional Memory via Scalable Lookup',url:'https://arxiv.org/html/2601.07372v1#S1.F1',location:'Figure 1 / §2 · N-gram 查表、上下文门控与记忆融合'},
    k25:{name:'Kimi K2.5 官方模型卡',url:'https://huggingface.co/moonshotai/Kimi-K2.5/blob/94b44e57fb4797fde1c1872bed70aef3c93a07f6/README.md',location:'Model Summary · MoonViT 与 400M 视觉参数'}
  };
  const profiles={};
  function add(id,title,kind,source,principle,formula,reading,boundary,nodes){
    profiles[id]={id,title,kind,source,principle,formulas:Array.isArray(formula)?formula:[formula],reading,boundary,nodes,image:`term-${id}.svg`};
  }
  add('mha','每个查询头都有独立的键和值。','heads','gqa',
    'MHA 对输入做多组 Q、K、V 投影，每个头独立计算缩放点积、因果掩码、Softmax 与值聚合，最后拼接并投影。它定义头组织，不限定历史范围是否全局或稀疏。',
    ['head_i = Softmax(Qi Kiᵀ / √dk + mask) Vi','KV bytes = B × L × N × Hq × (dk + dv) × b'],
    '图中每个 Q 对应自己的一组 KV。不同头可以学习不同关系；共享同一可见上下文不等于共享 K/V 投影。',
    '头数、头维度、batch 和缓存精度必须一起固定才能比较载荷。MHA 不意味着每层都必须读取全历史。',[]);
  add('mqa','查询仍多头，历史 KV 只保存一组。','heads','gqa',
    'MQA 保留多头查询，为所有查询头共享一个键头和一个值头。每头仍独立计算注意力权重并形成输出；相对 MHA，缩减的是 K/V 表示与投影。',
    ['Hkv = 1；每个 Qi 独立读取共享 K / V','KV bytes = B × L × N × (dk + dv) × b'],
    '图中各条查询分支汇到同一 KV 组，分别计算权重，输出仍按查询头拼接。',
    '共享程度不能直接作为能力排名。历史长度不因单组 KV 而固定；后端也可能复制共享缓存。',[]);
  add('csa','先压缩历史位置，再选压缩条目；局部窗口另读。','compress','v4',
    'CSA 在序列维度将多 token 的历史合并为压缩 KV 条目，再用 DSA 选择相关的压缩条目；主体同时读取选中的压缩 KV 与近期未压缩窗口。这不同于 MLA 在每个 token 的特征维度做低秩表示。',
    ['历史 N 个位置 → 约 N / m 个压缩 KV 条目','读取集合 = Top-K 压缩条目 ∪ 近期窗口'],
    '压缩后的方块代表多个历史 token，不是一个原始 token；窗口保留局部细节。图里的 4 合 1 是教学示意。',
    '压缩器、索引和窗口都要计成本；缓存还可能包括未完成压缩块。不能把压缩比当作整体加速倍数。',[]);
  add('hca','更强压缩后全量读压缩历史，再补局部窗口。','compress','v4',
    'HCA 采用比 CSA 更大的序列压缩比 m′，将更长片段合并为一个 KV 条目；对压缩条目保持稠密读取，并同时引入近期窗口。它不是“压缩得更多的 DSA Top-K”。',
    ['m′ ≫ m；历史 N → 约 N / m′ 个条目','读取集合 = 全部可见压缩条目 ∪ 近期窗口'],
    'CSA 在压缩历史上进一步选择；HCA 主要依靠更强压缩减少条目，仍读全部压缩条目。',
    '压缩历史的细节保留方式改变，收益取决于压缩设置、任务和窗口；不能说 HCA 缓存一定固定。',[]);
  add('csa2','共享的是全局 KV，索引可以重算或复用。','reuse','v41',
    'CSA2 为层静态指定 Full、Reindex、Reuse 模式。Full 建立全局主 KV 和索引键并选 Top-K；Reindex 共享前层全局 KV，用自己的索引查询重新选择；Reuse 共享全局 KV 和已有 Top-K。每层仍有自己的查询及 SWA KV。解码器分层索引还在先前建立的候选池内选择。',
    ['Full：生成 KV + 索引键 + Top-K','Reindex：共享 KV / 索引键，重新 Top-K','Reuse：共享 KV / 索引键 / Top-K'],
    '三种模式是跨层数据依赖，不是三种量化精度。共享全局数据不能抹掉每层的查询和局部窗口。',
    '890 bytes/token 是报告的全局缓存口径，包含特定精度与共享安排；不是整个模型每 token 全部状态。',[]);
  add('qsa','先池化索引键，再按微块选择主体上下文。','blocks','qwen38',
    'QSA 的轻量索引器采用多查询头和一个共享键头，将连续 token 的索引键先平均池化为微块，再归一化并加块级位置编码。索引选出的块展开成 token 掩码，主体在保留的 token 上计算稀疏 Softmax 注意力。',
    ['k̂_block = Norm(AvgPool(k_token))；再施加块位置 RoPE','Top-K 块索引 → 展开 token 掩码 → 主体注意力'],
    '池化对象是索引键；选中块后读取的主体 KV 不等于这个均值向量。块选择与主体 KV 存储是两个问题。',
    'Qwen3.8 模型卡预算为 512 块 / 2,048 token。块宽、预算和边界处理属于该版本配置，不能泛化到所有 QSA。',[]);
  add('msa','按 GQA 组打分，选历史块并保留最近块。','blocks','msa',
    'MSA 在 GQA 主体旁增加轻量 Index Branch。每个 GQA 组有自己的索引查询，索引键跨组共享；对可见 token 打分后按块取最大值，选择 Top-K 块。同组查询头共享块索引，主体仅在选中块的因果可见 token 上计算注意力，最近块被强制保留。',
    ['score(i,group,block) = max_{j∈block, j≤i} qidx · kidx(j) / √didx','同一 GQA 组共享选块；主体 token 预算至多 K × block_size'],
    '最大值池化选择整块，不是平均 token 的主体值。不同 GQA 组可以选择不同块；各查询头仍有独立主体权重。',
    '索引分支仍有全历史评分成本。论文的速度数字绑定特定实现和条件，不能直接写成所有设备的加速比。',[]);
  add('msa2','共享 KV、细块选择和提前两层索引协同。','lookahead','msa2',
    'MSA2 主体让所有查询头共享一份 KV 表示；多头索引器用学到的 Softmax Pool 压缩索引键，再以各头与压缩键的最大 logit 给块打分。第 n 层索引提前读取第 n−2 层注意力后、MoE 前的状态，使索引和 KV 预取与前面计算重叠；最前两层使用本层输入。',
    ['压缩索引键 = Σ softmax(learned_probe · key) × key','块分数 = max_{索引头, 块内压缩键} logit','第 n 层索引输入 ← 第 n−2 层 pre-MoE 状态'],
    '报告示例用 16-token 主体块和 4-token 索引压缩窗，两个粒度不能混同；提前两层不等于无限跨层复用。',
    '这是 MSA2 论文与 M4 报告描述的方案。M4 权重状态仍按模型卡标注；不凭论文推定所有后端已支持 SSD 取回和相同延迟。',[]);
  add('swa','单层直接读取范围由窗口限定。','mask','mimo',
    '因果 SWA 对位置 t 只保留最近 W 个可见 token 的连接，再对这些位置计算注意力。多层可逐步传递窗口外信息；混合模型用全局层提供远程读取。MiMo-V2-Flash 示例每 5 个 SWA 层搭配 1 个全局层，窗口 128 token。',
    ['可见集合 Jt = {s | max(1,t−W+1) ≤ s ≤ t}','局部 KV 载荷 ∝ B × Llocal × min(N,W)'],
    '矩阵带状区域是单层连接；窗口固定时局部层每步读取受 W 限定，全局层另外计算。',
    '只有后端按滑动窗口淘汰时局部缓存才可按 W 预算。多层感受野、额外 sink 和全局层不能从图中省略后当作不存在。',[]);
  add('global','全局可见范围与计算方法分开描述。','mask','transformer',
    'Global Attention 表示允许跨完整任务上下文建立读取关系。自回归生成仍受因果掩码约束；全局范围可以结合 GQA、MLA、压缩或稀疏选择，因此不单独指定所有连接都参与计算。',
    '因果全局可见集合：{s | 1 ≤ s ≤ t}；是否再选择由具体机制决定',
    '全因果三角形只展示可见范围，不代表某模型一定采用未压缩 MHA。',
    '不要把“全局”自动翻译为稠密复杂度，或把线性 / SWA 混合模型的全局层漏出缓存预算。',[]);
  add('lightning','以状态累积历史贡献，混合 Softmax 层另列。','state','lightning',
    'MiniMax-01 的 Lightning Attention 路线用线性化的键值状态累积历史贡献，当前查询读取该状态；训练用分块并行组织。模型还保留 Softmax 层处理全局检索。Lightning 家族各代的位置、衰减和内核细节不同。',
    ['基础线性示意：St = λt S(t−1) + kt vtᵀ；ot = Stᵀ qt','固定状态维度时，递归载荷不随 N 逐 token 增长'],
    '公式是带衰减的线性状态教学式，不是逐行复制 MiniMax 所有 Lightning 版本。Text-01 模型卡采用 7 个 Lightning 层后接 1 个 Softmax 层。',
    '线性层的状态与 Softmax 层的 KV 分别计量；不能把 Lightning Indexer（DSA 索引器）误认为 Lightning Attention。',[]);
  add('linear','历史通过特征聚合或递归状态表示。','state','gdn',
    '线性注意力是一类机制。典型核化形式用 φ(k) 与 v 的外积累积状态，由 φ(q) 读出；带归一化的形式还保存分母状态。GDN / KDA 采用更复杂的门控与 Delta 转移，不能从类别名直接推出具体公式。',
    ['St = Σ φ(kt) vtᵀ；zt = Σ φ(kt)','ot = Stᵀφ(qt) / (ztᵀφ(qt))（归一化核示意）'],
    '聚合消除了显式保存全部历史 KV 的需要，但有限状态改变了历史表示。归一化核形式不等价于原始 Softmax 的全部行为。',
    '线性说的是固定维度下长度方向的增长；门控、状态维度、并发、短卷积和混合全局层仍影响实际成本。',[]);
  add('sparse','只对保留的连接计算主体注意力。','mask','msa',
    '稀疏注意力在因果或任务可见范围中，用固定窗口、块规则或动态索引保留部分连接。主体注意力再对这些连接独立计算权重。它描述连接选择，不唯一指定 KV 表示、选择器或系统存储。',
    'ot = Σ_{s∈Jt} Softmax_{Jt}(score(t,s)) × vs',
    '稀疏矩阵的保留位置可固定也可随查询变化。专家稀疏是 FFN 的路由，和上下文连接稀疏属于不同维度。',
    '减少读取连接不自动意味着减少全部 KV 存储。动态评分、Top-K、压缩和数据搬运必须计入完整成本。',[]);
  add('gated','门控作用于注意力输出，不是历史选块。','gate','gated',
    'Gated Attention 在基础注意力得到输出后，用输入相关的 sigmoid 门控按头或通道调节输出，再做输出投影。Qwen3-Next 使用这条路线；研究还比较了其他门控位置。输出门控与 GDN 的状态遗忘门控、残差读写门控不同。',
    'y = Wo [ sigmoid(Wg x) ⊙ SDPA(q,k,v) ]（输出门控示意）',
    '门控决定已经读出特征通过多少，不决定历史 KV 哪些位置入选。门控粒度、顺序应以具体实现为准。',
    '门控稀疏性不自动带来可跳过计算的稀疏内核，也不缩减 KV 缓存。',[]);
  add('gated-mla','MLA 全局读出后做逐通道输出门控。','gate','k3',
    'Kimi K3 的 Gated MLA 在 MLA 主体输出后加入输入相关、逐通道的全秩 sigmoid gate，再经输出投影。报告的全局 MLA 采用 NoPE，不能照搬 DeepSeek-V2 的解耦 RoPE 键缓存项。',
    'yt = Wo [ Sigmoid(Wg xt) ⊙ õMLA,t ]',
    'MLA 负责潜在历史表示与全局读取；gate 控制读出通道。它与 KDA 遗忘门控的位置和作用不同。',
    'NoPE、全秩 gate 与 K3 的训练实现明确绑定该版本，不代表所有 Gated MLA 都有同样的位置编码和参数化。',[]);
  add('softmax','在本次候选集合中归一化权重。','softmax','transformer',
    '缩放点积分数先应用可见性掩码，再由 Softmax 归一化成非负且和为 1 的权重，随后加权求和值。候选集合可以是完整因果历史、窗口或稀疏选择结果。',
    ['a_s = exp(z_s − max z) / Σ_{j∈J} exp(z_j − max z)','o = Σ_{s∈J} a_s vs'],
    '权重和为 1 针对同一次查询的候选集合，不代表所有 token 或所有层共用一组权重。',
    'Softmax 定义归一化，不指定 MHA / GQA / MLA 头组织；FlashAttention 改变计算组织，不改变这条数学读取关系。',[]);
  add('qk-norm','先规范 Q/K 数值，再形成注意力分数。','norm','qwen3',
    'Qwen3 在 Q、K 的头维度施加 RMSNorm 后进入位置编码与注意力打分路径。它调节查询与键的数值尺度；后续仍进行缩放点积和 Softmax，不改变 KV 共享数量。',
    'Q̂ = RMSNorm(Q)；K̂ = RMSNorm(K)；score = Q̂K̂ᵀ / √dk',
    '图中的归一化位于分数计算前。L2Norm 与 RMSNorm 的定义不同，不能把所有 QK-Norm 都称作单位长度向量。',
    '公式省略位置编码、可学习尺度和 epsilon；具体顺序按 Qwen3 模型实现。它不直接减少 KV 载荷。',[]);
  add('ced','因果编码器与解码器分阶段形成和读取表示。','ced','v41',
    'DeepSeek-V4.1-Flash 将主干组织为 20 层因果编码器与 20 层解码器。解码器全局 KV 从最终编码器隐藏状态投影，不由每层解码器独立形成完整全局 KV；层内局部路径另列。公开口径分别给出 prefill 8B、decode 16B 激活规模。',
    ['输入 → 因果编码器 → 共享全局 KV → 解码器','Prefill / Decode 激活参数应按阶段分别记录'],
    '“因果”编码器不能任意读取未来 token。CED 改变主干执行与全局 KV 来源，CSA2 管理注意力中的共享与选择。',
    '它不是推理服务器的 P/D 分离；不能把网络结构与硬件阶段拆分混为同一机制。',[]);
  add('glm','可见上下文和待填空白采用不同可见性。','glm','glm',
    '原始 GLM 通过自回归空白填充预训练：未遮蔽上下文可双向读取；待生成片段读取上下文和因果允许的已生成片段，并用两维位置编码区分原文位置与片段内位置。不同 GLM 后续版本不一定沿用完全相同目标。',
    '可见上下文 → 双向编码；待填片段 → 按任务掩码自回归生成',
    '两块区域体现任务掩码差异，不等于网络一定拆成独立 Encoder / Decoder。',
    'GLM 是训练目标和模型谱系名称，不能凭名称推定 MHA / MQA / GQA 头组织或现代 GLM 的真实掩码。',[]);
  add('dense-ffn','所有 token 使用同一组前馈权重。','ffn','transformer',
    'Dense FFN 对每个 token 独立做特征变换，权重跨位置共享。原 Transformer 使用两次线性映射和非线性；现代 SwiGLU 使用两条扩展分支相乘再下投影。Dense FFN 不包含按 token 选择专家的 Router。',
    ['基础：FFN(x) = Wdown activation(Wup x)','SwiGLU 示例：Wdown [ SiLU(Wgate x) ⊙ Wup x ]'],
    '“Dense”描述前馈权重参与方式，并不否定同模型注意力或其他模块的稀疏性。',
    '隐藏维度、中间维度、门控和偏置决定参数量；MoE 模型也可保留 Dense 层或 Dense MTP。',[]);
  add('moe','路由只执行部分专家，容量仍属于全部专家。','experts','moe',
    'MoE 将前馈网络拆为多组专家，Router 根据每个 token 选择专家并给出合并权重。共享专家若存在，按定义在路由之外参与。不同版本的 Top-K、组限制、归一化与负载均衡不能用同一公式覆盖。',
    'y = Σ_{e∈TopK(router(x))} we Expert_e(x) + Shared(x)（若存在）',
    '图中选中 2 / 6 只演示路由，未选专家权重仍属于模型并需要存储。',
    '专家激活比例 K/E 不等于整模型激活比例；Attention、Router、共享与输出等也需计入。EP 通信和负载不均另算。',[]);
  add('routed-expert','专家选择随 token 条件变化。','experts','v3',
    'Router 对当前 token 产生专家评分，按版本的 Top-K、分组限制与偏置校正选择专家，再将 token 分发计算并加权合并。用于平衡的选择偏置未必是最终合并权重的一部分。',
    'token → 专家评分 → 版本定义的选择 → dispatch → 加权合并',
    '不同 token 可以选择不同专家，候选集合不包含独立共享专家。',
    'DeepSeek-V3 的组限制、sigmoid 评分和偏置校正属于该版本设计；不要把所有 Router 简写成 Softmax Top-K。',[]);
  add('shared-expert','共享分支独立于路由专家 Top-K。','shared','moe',
    '共享专家为 token 提供公共前馈分支，和按条件选择的路由专家分别计算并合并。共享分支是否门控、如何加权及配置数量均由版本定义。',
    '输出 = 路由专家加权结果 + 共享分支结果（示意）',
    '共享专家不占同一个路由 Top-K 名额，但其权重和计算通常应计入激活口径。',
    '“共享”不能直接推断其学到了什么语义，也不能默认所有版本都无门控或权重恒为 1。',[]);
  add('stable-latent-moe','专家在潜在空间计算，稳定性设计另外列出。','latent-experts','k3',
    'Kimi K3 将路由专家的输入压到潜在维度，在该空间执行专家并汇总，经归一化和回投影后与主干维度的共享分支合并。稳定框架还包含 SiTU-GLU、Quantile Balancing 等训练设计，不能把 Stable 归结为一个归一化开关。',
    ['x → 低维投影 → 路由专家 → 汇总 / 归一化 → 回投影','K3 示例：7168 → 3584；16 / 896 路由专家，2 共享专家另列'],
    '潜在维度减少的是路由专家路径的特征宽度。共享分支、投影与主干其他模块不因此同步减半。',
    '归一化与共享合并顺序按具体实现核查；训练稳定性的整体效果不能仅由参数形状推断。',[]);
  add('residual','旧表示通过旁路与子层新结果合并。','residual','transformer',
    '常规残差为子层保留输入旁路，将旧表示与子层输出相加。PreNorm 常写作 x + F(Norm(x))，PostNorm 常写作 Norm(x + F(x))；二者归一化位置不同。',
    ['基础：y = x + F(x)','PreNorm：y = x + F(Norm(x))（示意）'],
    '旁路线条保存原输入，不是把每层的历史 token KV 加在一起。',
    '图是通用基线；缩放、归一化和各模型真实执行顺序需另外核验。',[]);
  add('attnres','从层深度上的来源选择信息，权重按 token 内容变化。','depth','attnres',
    'AttnRes 保留先前层或块的表示，用每个聚合点的可学习 pseudo-query 与归一化来源打分，沿深度来源做 Softmax 并加权求和。Block AttnRes 在块内继续累积，将候选压到完成块与当前部分块，减少来源保存与读取。',
    ['score_i = w_layerᵀ RMSNorm(source_i)','α = Softmax_{深度来源}(score)；h = Σ αi source_i'],
    'pseudo-query 是层级学习参数，来源依赖当前 token，因此读权重仍可以随内容变化。选择轴是层深度，不是历史 token。',
    '块大小、候选来源和归一化位置是实现细节；Full / Block 不能省略区分。',[]);
  add('mhc','约束残差混合矩阵，读写系数分别处理。','matrix','mhc',
    'mHC 将残差扩成多路流：读取映射汇成子层输入，写回映射把新结果分配到各流，残差混合映射传递旧流。Sinkhorn 对混合矩阵交替归一化行列，使其趋近双随机矩阵；读取与写回采用各自约束。',
    ['Xnext = Hres X + Hpost F(Hpre X)（省略归一化）','Hres 非负且行和、列和约为 1'],
    '约束针对旧残差流的混合，不意味着所有门控权重和必须为 1；有限 Sinkhorn 迭代得到数值近似。',
    '多流、系数预测与约束迭代增加计算和访存。Single-Pass mHC 是版本扩展，不能当作原始 mHC 的统一实现。',[]);
  add('gated-residual','读门控选择流中内容，写门控控制新分支贡献。','residual-gate','qwen38',
    'Qwen3.8 的 Gated Residual 将主干扩成多条残差流，用依赖输入的逐元素 read gate 读取，再经子层变换；per-branch 标量 write gate 控制新结果写回各分支。读写粒度不同。',
    ['read = Σbranch read_gate(x) ⊙ stream_branch','stream′_b = stream_b + write_gate_b(x) × F(read)（示意）'],
    '图明确标出读取前与写回后的门控位置；它不等同于 SDPA 后的输出门控。',
    '四分支和训练稳定性结论绑定该报告；公式省略其归一化、投影和融合细节。',[]);
  add('mtp','多个后续位置提供训练目标，推理候选仍需验证。','predict','v3',
    'MTP 在主干下一 token 预测外加入辅助路径，以模型定义的前序表示和 token 信息预测更后的位置。DeepSeek-V3 按顺序组织附加模块；支持的推理后端可用它产生推测候选，由目标模型验证。',
    ['主干表示 → 辅助模块 1 → 辅助模块 2 → 后续位置目标','辅助训练损失 ≠ 不经验证的多 token 生成'],
    '图中的目标偏移表示训练任务；推理时候选 token 可能被接受或拒绝，吞吐还取决于接受长度。',
    'MTP 参数、训练损失与推测收益分别统计；MiMo 的 Dense MTP 结构不能直接套用 V3 MoE 模块。',[]);
  add('engram','确定性片段检索与上下文门控共同形成记忆。','memory','engram',
    'Engram 根据规范化 token 的短 N-gram 模式通过多头哈希查表，得到静态记忆表示；再由动态隐藏状态与记忆构造上下文门控，经局部融合注入指定主干层。确定性地址也支持提前取回，但不是免费访存。',
    ['N-gram → 多头哈希 / 记忆表 → 静态表示','动态隐藏状态 + 记忆 → 上下文门控 / 融合'],
    '静态记忆表是模型权重，KV cache 是请求历史状态，二者不是同一容量。图是原理，V4.1 的实例规模另列。',
    '哈希碰撞、查表、缓存层级和融合成本需一起评估；196B 是 V4.1 额外记忆容量，不是每 token 全部激活计算。',[]);
  add('ngram','短片段索引额外嵌入表，主体网络仍独立计算。','memory','qwen38',
    'Qwen3.8 在指定层引入短片段嵌入：以 bigram / trigram 索引额外表，取出片段表示并与主干融合。模型卡给出第 2 层、20,000,000 条索引规模及额外 51B 参数；表可从主机提前取回。',
    'token 片段 → bigram / trigram 索引 → Embedding 查表 → 主干融合',
    '额外表条目按模式稀疏访问，不是将 51B 参数每个 token 全部做矩阵乘。它与 Engram 同属查表容量路线但完整模块不同。',
    '索引规则、碰撞处理与融合按该报告；不把相似的查表概念写成两个模型的同一实现。',[]);
  add('mflashkv','逻辑 KV 与 HBM 驻留量分开预算。','storage','m4',
    'MFlashKV 与 MSA2 及提前索引协同，把长期 KV 存到 SSD / 外部层级，依据未来需要的块提前取回设备缓冲，主体稀疏注意力消费已就绪数据。选块、预取、等待和计算可部分重叠，但仍受存储带宽与命中率约束。',
    ['早期索引 → 所需块地址 → SSD / 主机 → HBM 预取缓冲 → 注意力','访存等待由命中、带宽、并发与隐藏程度共同决定'],
    '卸载减少设备驻留量，不删除完整逻辑 KV；提前索引让搬运有机会与前面计算重叠。',
    '报告中的低延迟依赖实际系统，不能据模块名称保证任意 SSD 或硬件无性能损失。权重待发布的边界保留。',[]);
  add('kv-cache','缓存是请求历史，表示由注意力决定。','cache','gqa',
    '自回归推理保存历史 K/V 或 latent / 压缩替代表示，使后续查询无需重新处理全部历史。MQA / GQA 共享、MLA 压缩、SWA 淘汰、跨层共享和状态型层决定具体缓存对象。',
    ['普通 KV bytes = B × L × N × Hkv × (dk + dv) × b','模型权重 ≠ 每请求历史缓存 ≠ 执行工作区'],
    '新 token 追加相应历史表示，查询按可见集合读取；图中的 append 不适用于所有滚动窗口或跨层共享实现。',
    'Prefill / Decode、前缀复用、分片 / 复制、页表、尺度、碎片和状态检查点均需按运行配置核算。',[]);
  add('moonvit','图像先编码和投影，再进入语言主干。','vision','k25',
    'MoonViT 是 Kimi 的视觉编码器名称。图像经版本定义的切分 / patch 表示、视觉 Transformer 和连接投影，转为语言主干可使用的视觉 token。K2.5 模型卡列出约 400M 视觉编码器；K3 的 MoonViT-V2 是后续变体。',
    '图像 / patch → MoonViT → projector → 视觉 token + 文本 → 主干',
    '视觉编码器参数、连接投影和语言主干分别列出；图像 token 数由分辨率和处理策略影响。',
    'MoonViT 名称不决定 MHA / GQA 等头组织，400M 也不是每张图的计算量。K2.5 与 K3 的视觉实现不能混同。',[]);

  Object.assign(profiles.csa,{
    principle:'DeepSeek-V4 的 CSA 在序列方向用重叠的可学习压缩器形成约 N/m 个 KV 条目：每项结合两路投影中的 2m 个源条目，权重按通道经 Softmax 与位置偏置生成，不是简单 m-token 平均池化。独立压缩的索引键与当前索引查询产生 DSA Top-K 地址；主体用自己的查询读取被选压缩 KV 与近期未压缩 SWA 窗口。',
    formulas:['有效条目数 ≈ N / m；重叠压缩每项利用 2m 个源条目','压缩通道 c：Σ softmax(learned_weight + position_bias) × projected_value','主体读取集合 = Top-K 压缩 KV ∪ 局部 SWA KV'],
    reading:'底部是历史输入；压缩后的主体 KV 与独立索引 K 分开形成。索引只给地址，主体重新计算读取权重；局部窗口绕过序列压缩。',
    boundary:'上述重叠结构绑定 V4 CSA。序列压缩与 MLA 的特征维低秩表示不是同一机制。压缩器、索引缓存、尾部未完成块、SWA 与主体均需计量，不能用 m 直接当加速倍数。'
  });
  Object.assign(profiles.hca,{
    principle:'V4 HCA 以 m′ ≫ m 的比例对历史做非重叠的可学习序列压缩。主体查询对全部因果可见压缩 KV 稠密读取，并同时读取近期未压缩 SWA 窗口；它没有 CSA 的稀疏索引器或 Top-K 分支。',
    reading:'原图从底部压缩到上方全部读取；没有 Indexer / Selector。历史条目数量减少与读取连接稀疏是两个问题。'
  });
  Object.assign(profiles.csa2,{
    principle:'CSA2 静态分配 Full / Reindex / Reuse。Full 形成 Main KV，并从 Main KV 投影 Indexer K；本层 Indexer Q 评分产生 Top-K。Reindex 复用最近 Full 的 Main KV / Indexer K，用自己的 Indexer Q 重选。Reuse 复用 Main KV 与最近兼容 Top-K，不生成 Indexer Q 或重新评分。所有模式都有本层 Main Q / SWA KV。CSA2 取消 V4 CSA 的重叠压缩与绝对位置项，允许压缩比为 1；解码器 Full 先建立候选池，后续 Reindex 仅在池内评分。',
    formulas:['Full：新 Main KV → 新 Indexer K；新 Indexer Q → 新 Top-K','Reindex：共享 Main KV / Indexer K；新 Indexer Q → 新 Top-K','Reuse：共享 Main KV / Top-K；不计算 Indexer Q / 分数','三模式共同项：本层 Main Q + 本层 SWA KV'],
    reading:'黄色表示最近 Full 形成的全局数据，绿色是本层新计算，红色为复用 Top-K；先区分所有权，再看读取集合。',
    boundary:'全局 KV 共享、Top-K 复用与候选池限制分别核算。报告的 890 bytes/token 是特定共享与精度下的全局缓存口径，不包含所有逐层局部状态。压缩比 1 也可使用 CSA2。'
  });
  Object.assign(profiles.ced,{
    principle:'CED 将 V4.1-Flash 分成 20 层因果编码器和 20 层解码器。解码器全局 KV 从最终编码器隐藏状态通过层相关投影生成，再按 CSA2 安排共享。批量 prefill 减少上半部全局解码器工作，仍以 SWA Bounded Replay 重放提示尾部来建立逐层局部窗口状态；逐 token decode 执行两部分。报告分别披露 prefill 8B / decode 16B 激活口径。',
    formulas:['Hencoder → layer-dependent global KV projection → CSA2 sharing','Prefill：因果编码器 + 提示尾部 SWA Bounded Replay','Decode：因果编码器 + 解码器；阶段激活分别记录'],
    reading:'先区分提示批量处理与生成路径，再追踪最终编码器状态如何形成解码器的全局 KV。逐层局部 SWA 不由这条全局共享路径取代。',
    boundary:'CED 是模型结构，服务 P/D 分离是硬件与调度安排。不能声称 prefill 完全跳过所有解码器工作，也不能把层相关投影说成天然同一份 KV。报告名称为 CED；没有独立 CED2 依据。'
  });
  add('loop','Loop Transformer：78层权重，106层执行。','loop','glm54','GLM-5.4将26层Prelude、28层Loop和24层Coda组织为两遍共享Loop执行。第二遍复用第一遍latent KV与Top-K，使用本遍查询和128-token SWA窗口；Damp Gate融合循环前后表示。',['独立主干权重层 = 26 + 28 + 24 = 78','逻辑执行层 = 26 + 28 × 2 + 24 = 106'],'沿图中Prelude → Pass1 → Pass2 → Coda读取；绿色是第一遍缓存复用，黑色是隐藏状态路径。','GLM-5.4为官方名称；未找到GLM-5.4 Flash。两遍计算不增加共享权重参数，仍增加计算和局部状态。',[]);
  add('indexshare','IndexShare：复用地址，主体读取仍独立。','indexshare','indexshare','IndexCache将层分为Full与Shared：Full运行自己的索引器，保存Top-K；Shared复用最近Full的选择。GLM官方在GLM-5.2中将采用方案称为IndexShare。GLM-5.4配置分列21个full与57个shared独立主干层；Loop第二遍复用属于另一个执行轴。',['Full：I_l = Indexer_l(x)；T_l = TopK(I_l)','Shared：T_l = T_cache；主体o_l = Attention_l(Q_l,K_l,V_l; T_l)'],'左侧标准DSA每层重选；右侧F分支产生并覆盖索引，S分支直接复用；主体Attention和FFN仍逐层执行。','原始论文名称为IndexCache，GLM采用名为IndexShare。GLM-5.2每四层共享的安排不倒推给GLM-5原始权重或GLM-5.3 Flash；论文速度数字绑定实验，不作为固定加速倍数。',[]);
  add('index-pooling','索引池化：压缩的是索引键，主体KV另读。','index-pooling','indexpool','GLM-5.3 Flash将连续历史位置按index_kpool=4组织为池，启用学习门控与池内位置项的索引键压缩，并保留近期尾部。查询对压缩索引键评分、选池，再展开为主体token地址；主体仍在所选token KV上计算注意力。',['索引池宽r=4：k_pool = Σ softmax(gate+pool_position) ⊙ k_index（简化）','选池 → 展开token地址 / 保留尾部 → 主体注意力'],'先看历史索引K进入压缩池，主体KV走另一条保存与读取路径；池中选择不直接复用另一层的Top-K。','这不是官方命名为IndexPool的独立论文方法。细节以公开配置和实现为准；当前Flash的indexer_types全为full，index_share_for_mtp_iteration不等于主干跨层共享。不同模型池化公式和粒度不能混用。',[]);
  add('candidate-pool','候选池：先限制搜索域，再让后续层重选。','candidate-pool','v41','DeepSeek-V4.1 CED解码器首个Full对完整可见主KV位置评分，同时选出自己的Top-512。按块最大索引分数选择最多2048块，每块8位置，构成最多16384位置的候选池。后续Reindex只在该池评分并选自己的Top-512，Reuse不再评分。',['候选池C = 2048块 × 8位置 ≤ 16384位置','后续T_l = Top512(score_l(C))；T_l ⊆ C'],'绿色方格为最终选中位置，蓝色块表示候选范围；不同Reindex可以在相同池内选出不同Top-K。','该分层候选池用于V4.1解码器，首个Full仍扫全历史。16384是搜索域上限，不是主体最终读取量；它不等于GLM索引键池化或直接跨层复用Top-K。',[]);
  const preciseSteps={
    csa:['以两路投影、可学习通道权重与位置偏置做重叠压缩；每项利用 2m 个源条目，条目总数约 N/m。','独立索引 K / Q 在压缩条目上评分和 Top-K，输出地址；主体以自身查询重新计算注意力权重。','主体同时读取近期未压缩窗口。压缩 KV、索引状态、尾部压缩缓冲与局部窗口都贡献成本。'],
    hca:['以更大的 m′ 做非重叠的可学习压缩，形成较少的历史 KV 条目。','主体对所有因果可见压缩条目执行稠密注意力，没有独立索引器或 Top-K。','将压缩历史与近期未压缩 SWA 一起读取；缓存仍随压缩条目增长，不能说是固定状态。'],
    csa2:['Full 层生成全局 KV、索引键并选 Top-K；Reindex 层共用前层全局数据但重算选择。','Reuse 层还复用已有 Top-K；每层仍保留独立查询和 SWA 局部状态。','解码器分层索引在已构造候选池内选择，缓存共享和候选复用分别计量。'],
    qsa:['对索引键按微块先平均池化，再归一化并施加块级位置编码，避免混合不同旋转相位。','轻量索引器评分并选 Top-K 块，将块索引展开为因果可见的 token 掩码。','主体在选中 token 的 KV 上执行稀疏注意力，再做输出门控与投影。池化的是索引键，而不是替代主体 V。'],
    msa:['为每个 GQA 组生成索引查询，索引键跨组共享；先形成可见 token 的轻量分数。','按块取最大分数，选 Top-K 并保留最近块；同组查询头共享选中块集合。','主体用各自查询在选中块的因果可见 token 上计算 Softmax 注意力；索引与主体的权重独立。'],
    msa2:['第 n 层索引器读取第 n−2 层 attention 后、MoE 前的状态；前两层使用自身输入。','索引键经 learned Softmax Pool 压缩，在头和块内压缩键上取最大 logit，选择主体块。','主体所有查询头共享 KV；提前索引让预取能与前面计算重叠。报告的 16-token 主体块和 4-token 索引窗分别核对。'],
    'gated-mla':['沿 K3 的 NoPE MLA 路径形成全局读出，不套用 V2 的解耦 RoPE 缓存项。','由当前输入经全秩投影生成逐通道 sigmoid gate，调节已读出的 MLA 特征。','经过输出投影进入主干；KDA 的状态遗忘门控是另一机制，不能合并理解。'],
    'stable-latent-moe':['将 K3 主干路由路径由 7168 维投到 3584 维，路由 896 个专家中的 16 个；共享专家独立计算。','在潜在空间执行路由专家并汇总，结合归一化回投影；主干宽度的共享分支另行合并。','稳定性同时涉及归一化、SiTU-GLU、Quantile Balancing 等训练设计，不能据维度比声称整模型开销减半。']
  };
  for(const p of Object.values(profiles)){
    p.figure=window.ARCHITECTURE_FIGURES?.registry[p.id];
    const current=window.ARCHITECTURE_PRINCIPLES[p.id];
    if(current)Object.assign(current,{change:p.reading,caution:p.boundary});
    if(preciseSteps[p.id])current.steps=preciseSteps[p.id];
    if(p.figure)current.steps=p.figure.steps;
  }
  function teaching(p){
    return `<figure class="term-visual term-image-visual"><div class="term-original-heading"><h4>中文教学图 · ${esc(p.id.toUpperCase())}</h4><a href="${p.image}" target="_blank" rel="noopener noreferrer">打开高清教学图 ↗</a></div><div class="term-paper-scroll" tabindex="0" role="region" aria-label="中文教学图，可横向滚动"><a class="term-figure-link" href="${p.image}" target="_blank" rel="noopener noreferrer"><img src="${p.image}" width="1200" height="800" loading="lazy" alt="${esc(p.title+' '+p.reading)}"></a></div><figcaption>本项目独立绘制，原理依据见下方；示例数量与简化部分不替代发布配置。</figcaption></figure>`;
  }
  function render(id){
    const p=profiles[id];if(!p)return '';
    const s=sources[p.source],f=p.figure,figures=window.ARCHITECTURE_FIGURES;
    const primary=f?figures.renderFigure(f,id)+figures.reading(f):teaching(p)+`<div class="term-reading"><h4>怎么读这张图</h4><p>${esc(p.reading)}</p></div>`;
    const extra=f?.teaching?`<details class="term-teaching"><summary>展开中文教学图 · 拆解关键路径</summary>${teaching(p)}</details>`:'';
    const secondary=f?.secondary?`<details class="term-teaching"><summary>展开论文补充图 · ${esc(f.secondary.label)}</summary>${figures.renderFigure(f.secondary,id+'-secondary')}</details>`:'';
    return `<div class="term-sample term-catalog" data-term-catalog="${id}"><div class="term-sample-heading"><span class="eyebrow">${f?'论文图解':'中文结构图'} / ${esc(id.toUpperCase())}</span><h3>${esc(p.title)}</h3></div>${primary}${extra}${secondary}<details class="term-formula"><summary>公式与适用边界</summary><div class="term-formula-lines">${p.formulas.map(f=>`<code>${esc(f)}</code>`).join('')}</div><p>${esc(p.boundary)}</p></details><div class="term-evidence"><h4>原理依据 · ${esc(s.name)}</h4><a href="${s.url}" target="_blank" rel="noopener noreferrer">${esc(s.location)} ↗</a><p>${f?'图用于解释所标注论文版本；整体架构图与单个模块的关系见读图说明。':'教学图省略外围参数与执行细节。'}模型应用资料在下方单列。</p></div></div>`;
  }
  window.ARCHITECTURE_CATALOG={profiles,sources,render};
})();
