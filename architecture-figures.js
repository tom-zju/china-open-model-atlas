(() => {
  'use strict';
  // Original figures are reproduced separately from the project's Chinese explanation.
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const registry={};
  function add(id,file,source,label,author,focus,steps,extra={}) {
    registry[id]={file,source,label,author,focus,steps,...extra};
  }
  const gqa='https://arxiv.org/html/2305.13245v3#S2.F2';
  const v4='https://arxiv.org/html/2606.19348v1';
  const v41='https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash/blob/314113f8a7dadb388215396ba5fbee2c610a04d6/DeepSeek_V41_Tech_Report.pdf';
  const qwen='https://github.com/QwenLM/Qwen3.8-Flash-Next/blob/main/tech_report.pdf';
  const msa='https://github.com/MiniMax-AI/MSA/blob/main/docs/MiniMaxSparseAttention.pdf';
  const msa2='https://github.com/MiniMax-AI/MSA/blob/main/docs/MiniMax_Sparse_Attention_v2.pdf';
  const k3='https://github.com/MoonshotAI/Kimi-K3/blob/main/k3_tech_report.pdf';
  const moe='https://arxiv.org/html/2412.19437v1#S2.F2';
  const mhc='https://arxiv.org/html/2512.24880v1#S0.F1';
  const lightning='https://arxiv.org/html/2501.08313v1';
  add('mha','paper-gqa-heads.png',gqa,'Figure 2 · 左侧 Multi-head','Joshua Ainslie 等',
    '沿左侧的查询头向下看：每个 Q 都有自己的 K/V。',[
      '查询头各自投影 Q、K、V，分别形成注意力权重与加权值。',
      '中间 GQA 与右侧 MQA 改变 K/V 共享数量，查询头数量可以不变。',
      '图只比较头组织；是否全局、窗口或稀疏读取，要另看可见性与选择规则。']);
  add('mqa','paper-gqa-heads.png',gqa,'Figure 2 · 右侧 Multi-query','Joshua Ainslie 等',
    '右侧多个查询头汇到一组 KV，但各头的读取权重仍独立。',[
      '所有查询头共享一个键头和一个值头，减少需要缓存的历史表示。',
      '同一组 K/V 被不同 Q 分别读取；共享 KV 不等于输出相同。',
      '历史长度仍随请求增长；图没有承诺某个模型的精度或后端加速幅度。']);
  add('csa','paper-csa-review.png',v4+'#S2.F3','Figure 3 · CSA','DeepSeek-AI',
    '从底部 KV tokens 往上读，左侧是主体数据，虚线框内是索引支路。',[
      'Token-Level Compressor 在序列方向压缩历史。V4 使用重叠的可学习压缩：每项利用两路投影中的 2m 个源条目，形成约 N/m 项，而非简单平均 m 个 token。',
      '索引支路独立形成压缩 Indexer K，与当前 Indexer Q 打分，Top-K Selector 选择压缩条目的地址。它不直接提供主体注意力的输出权重。',
      '主体查询读取选中的 Compressed KV，并加入近期未压缩 Sliding Window KV；图顶端的拼接表示合并读取集合。',
      '压缩改变存储条目，Top-K 改变本次读取集合，局部窗口保留细节。这三部分必须分别核算。'],{teaching:true});
  add('hca','paper-hca-review.png',v4+'#S2.F4','Figure 4 · HCA','DeepSeek-AI',
    '与 CSA 对照：这里没有虚线索引支路，也没有 Top-K Selector。',[
      '历史经更大的压缩比 m′ 合成少量 KV；V4 HCA 使用非重叠的可学习压缩，m′ 远大于 CSA 的 m。',
      '当前主体 Q 读取全部因果可见的压缩条目，不再做 DSA 选择。压缩后仍是稠密读取。',
      '近期 Sliding Window KV 与压缩历史共同进入主体注意力；局部状态与压缩状态都需保存。',
      '收益来自减少条目数量，不能推导为状态永远固定或与 CSA 相同的稀疏机制。'],{teaching:true});
  add('csa2','paper-csa2-review.png',v41+'#page=10','Figure 4 · PDF 第 10 页','DeepSeek-AI',
    '先看三个模式下方的黄色、绿色与红色块，再看上方共同的主体路径。',[
      'Full：生成 Main KV，由 Main KV 投影出 Indexer K；用本层 Indexer Q 打分并产生 Top-K。',
      'Reindex：复用最近 Full 的 Main KV 和 Indexer K，生成自己的 Indexer Q，重新产生 Top-K。',
      'Reuse：复用 Main KV 和最近兼容的 Top-K；不生成 Indexer Q，也不重新评分。所有模式仍计算自己的 Main Q 和 SWA KV。',
      'CSA2 还取消 V4 CSA 的重叠压缩和绝对位置项，允许压缩比为 1；因此不只是给 CSA 加缓存共享。',
      '解码器首个 Full 建候选池，后续 Reindex 仅在池内评分；这是候选范围限制，和跨层 KV 共享是两项独立设计。'],{
      teaching:true,secondary:{file:'paper-csa2-index-review.png',source:v41+'#page=11',label:'Figure 5 · PDF 第 11 页',author:'DeepSeek-AI',focus:'绿色为选中位置；蓝色矩形为候选块。后续 Reindex 不再扫描整个历史。'}
    });
  add('ced','paper-ced-review.png',v41+'#page=7','Figure 3 · PDF 第 7 页','DeepSeek-AI',
    '左侧是 20 层因果编码器，右侧是 20 层解码器；长箭头标出全局 KV 来源。',[
      '编码器只读因果可见输入，形成最终编码器隐藏状态；图中还有视觉、Engram 等输入路径。',
      '解码器各层的全局 KV 从最终编码器状态通过层相关投影获得，随后按 CSA2 模式共享；不是所有层天然共用一份完全相同的投影结果。',
      '批量 prefill 减少上半部全局解码器工作，但需对提示尾部做 SWA Bounded Replay，建立各解码层的局部窗口状态。不能写成解码器完全不执行。',
      '逐 token decode 会执行编码器与解码器两部分。报告的 prefill 8B / decode 16B 是阶段口径，不能给两阶段套同一激活量。',
      'CED 是网络执行结构；服务部署中的 P/D 分离是硬件与调度方案，两者可结合但不相等。报告名称为 CED，未发现独立的 CED2 定义。'],{teaching:true});
  add('qsa','paper-qsa-review.png',qwen+'#page=5','Figure 3 · PDF 第 5 页','Qwen Team',
    '左侧 Compressed Lightweight Indexer 选微块，右侧 Sparse Core Attention 读取主体 KV。',[
      '索引 K 先 AvgPool，再 Norm 和块级 RoPE；不要将它看成主体 V 的平均池化。',
      'Top-K Selector 输出块索引，底部左图的压缩掩码展开成右图的 token 掩码。',
      '主体 Q/K/V 用自己的投影与注意力权重读取被保留的原始 token；右上输出还经过门控。',
      'Qwen3.8 的 512 块 / 2,048 token 是版本配置；减少主体读取不自动删除未选历史的 KV。']);
  add('msa','paper-msa-review.png',msa+'#page=1','Figure 1 · PDF 第 1 页','MiniMax',
    '左图比较 Index Branch 与 Main Branch，右图展示两个 GQA 组各自选择的块。',[
      '每个 GQA 组有自己的索引查询，索引键跨组共享；先生成轻量 token 分数。',
      'Block Max Pooling 按块取最大值，Top-K Block 选整块，并强制保留最近块；不同组可以选不同的块。',
      '同组查询头共享块掩码，仍各自计算主体注意力权重；主体读的是选中块里的 token KV。',
      '图注的 KL loss 描述训练索引器的方法，不是推理时必须多算一次完整主体注意力。']);
  add('msa2','paper-msa2-review.png',msa2+'#page=1','Figure 1 · PDF 第 1 页','MiniMax',
    '左侧看提前两层的连接，中间看压缩索引，右侧看 Shared-KV 主体。',[
      '第 n 层 Index Branch 读取 n−2 层的 pre-MoE 状态；最前两层使用本层输入。这给索引和搬运留出提前量。',
      '索引键由可学习 Softmax Pool 压缩；跨索引头和块内压缩键取最大 logit，选出主体块。',
      '主体使用所有查询头共享的 KV 表示，而非 MSA 的每 GQA 组一套主体 KV。',
      '报告中的主体块宽 16 token，索引压缩窗 4 token。提前两层、块粒度与 KV 共享是不同的设计轴。'],{
      secondary:{file:'paper-msa2-timeline-review.png',source:msa2+'#page=15',label:'Figure 4 · PDF 第 15 页',author:'MiniMax',focus:'上图索引与搬运在关键路径上；下图用两层提前量与前序计算重叠。'}
    });
  add('swa','paper-swa-review.png','https://arxiv.org/html/2310.06825v1#S2.F1','Figure 1 · Mistral 7B 的窗口示例','Albert Q. Jiang 等',
    '左图是因果全连接，中图是单层滑窗，右图是多层逐步扩大的有效感受野。',[
      '窗口限制一个注意力层直接读取的最近位置，图中空白未来区域一直不可见。',
      '叠加多层可以间接传播窗口之外的信息；这不等于单层拥有无限直接检索范围。',
      '局部缓存按窗口预算还依赖后端真正淘汰过期条目。MiMo 混合全局层需另算，此图不是 MiMo 配置图。']);
  add('lightning','paper-lightning-review.png',lightning+'#S2.F3','Figure 3 · MiniMax-Text-01','MiniMax',
    '左侧显示 Lightning / Softmax 交替，右下展开 Lightning 的 Q/K/V 与输出 gate。',[
      'Lightning 层用递归状态聚合历史贡献；固定头维度下，每步不需要对全部历史逐项重新读取。',
      '右下的输出 gate 调节读出特征，不能与 GDN/KDA 对旧状态的遗忘门控混为一项。',
      'Text-01 每 7 个 Lightning 层后接 1 个 Softmax 层；全局层的历史 KV 仍按长度增长。',
      '线性化并不保留 Softmax 的完整两两权重矩阵；训练分块算法、状态与混合全局缓存应分开理解。'],{
      secondary:{file:'paper-linear-review.png',source:lightning+'#S2.F5',label:'Figure 5 · 乘法组织对比',author:'MiniMax',focus:'左侧先形成 N×N 关系，右侧先聚合 d×d 状态；图是乘法组织说明，未展开归一化与所有门控。'}
    });
  add('linear','paper-linear-review.png',lightning+'#S2.F5','Figure 5 · 线性注意力示例','MiniMax',
    '看括号中的乘法顺序：先聚合 KᵀV，再由 Q 读出，避免显式构造 N×N 矩阵。',[
      '右侧状态的尺寸由头维度决定。因果生成对应逐步累积状态，训练可用等价的分块组织。',
      '该图只解释一种基础线性化组织，不是所有线性注意力的统一实现；带归一化的核式还需要分母状态。',
      'GDN 与 KDA 引入 Delta 修正与遗忘；有限状态表示、精确 Softmax 和混合全局层的 KV 必须分别说明。']);
  add('sparse','paper-msa-review.png',msa+'#page=1','Figure 1 · 动态块稀疏示例','MiniMax',
    '右侧块掩码给出稀疏连接的一个例子；这一类别还包括固定窗口和 token 级动态选择。',[
      '先确定因果或任务可见范围，再按窗口、块规则或索引保留集合 J。',
      '主体在 J 内重新计算分数和 Softmax 权重；被选择的地址与最终输出权重是两个对象。',
      'MSA 展示动态块选择，不代表所有稀疏注意力都有该索引器或 GQA 分组。',
      '少读连接不能推出全部历史缓存更少；索引、取块与通信成本也要计入。'],{teaching:true});
  add('gated','paper-gated-review.png','https://arxiv.org/html/2505.06708v1#S1.F1','Figure 1 · 门控位置与实验','Zihan Qiu、Zekun Wang、Bo Zheng 等',
    '重点看左侧 G₁：它位于 SDPA 之后、输出映射 Wₒ 之前。',[
      '输入经独立投影产生 sigmoid gate；按头或通道调节已读出的注意力特征。',
      'G₂–G₅ 是论文对照的其他门控位置，不代表实际模型同时启用所有位置。',
      '右侧图表是论文特定配置的实验结果，不能作为任意模型的固定收益。',
      '输出门控不直接选历史地址，也不自动减少 KV 缓存或跳过被抑制通道的计算。']);
  add('gated-mla','paper-k3-architecture-review.png',k3+'#page=3','Figure 2 · Kimi K3 架构示例','Kimi Team',
    '看左上 Gated MLA 区域：潜在注意力读出与 sigmoid 输出 gate 是两条路径。',[
      'K3 全局 MLA 使用 NoPE 的潜在表示与读取；不能套用 DeepSeek-V2 解耦 RoPE 的缓存公式。',
      '输入经全秩投影产生逐通道 gate，调节 MLA 输出后再做输出投影。',
      '同页还展示 KDA、AttnRes 与 LatentMoE；这些是独立模块，不能把其门控称为同一机制。'],{teaching:true});
  add('glm','paper-glm-review.png','https://arxiv.org/html/2103.10360v2#S1.F2','Figure 2 · 原始 GLM 空白填充','Zhengxiao Du 等',
    '从 (a) 遮蔽原文，读到 (b) 拆成 A/B 两部分，再看 (c) 两维位置与 (d) 掩码。',[
      'A 是未遮蔽上下文，可双向读取；B 是待填片段，按任务顺序自回归生成。',
      '第一维定位原文位置，第二维区分空白片段内的生成位置。',
      '右侧矩阵显示 A/B 的可见性差异，这是任务掩码，不是两套独立编码器与解码器。',
      '图解释原始 GLM 预训练；不能推定 ChatGLM 或后续 GLM 都采用相同掩码与头组织。']);
  for(const id of ['moe','routed-expert','shared-expert']) add(id,'paper-moe-review.png',moe,'Figure 2 · DeepSeek-V3 的专家示例','DeepSeek-AI',
    id==='shared-expert'?'重点看右上绿色 Shared Expert：它独立于蓝色路由专家的 Top-K。':'重点看右上 DeepSeekMoE：Router 选择蓝色专家，绿色共享专家另行计算。',[
      'Router 根据当前 token 形成专家选择；未选中的专家仍是需要存储的模型权重。',
      '路由专家按版本规则加权合并，共享分支在同一 Top-K 之外参与并加入输出。',
      '图中 N 个候选 / K 个激活是结构符号；真实数量和权重规则要读模型配置。',
      'K/N 只描述路由专家激活比例；Attention、Router、共享分支、输出头等仍计入整模型激活量。']);
  add('stable-latent-moe','paper-k3-architecture-review.png',k3+'#page=3','Figure 2 · 右侧 Stable LatentMoE','Kimi Team',
    '沿右侧压窄的路由分支读取，和保留主干宽度的共享分支对照。',[
      'K3 路由路径由主干 7168 维投到 3584 维；在潜在空间执行 896 个专家中选出的 16 个。',
      '路由结果汇总、归一化并回投影，与主干宽度的 2 个共享专家分支合并。',
      'Stable 还包含 SiTU-GLU、Quantile Balancing 等稳定训练设计；不能把它缩写为一个 Norm。',
      '专家宽度缩减不意味着整模型 FLOPs 或参数减半；投影、共享与其他层仍需计算。'],{teaching:true});
  add('residual','paper-mhc-review.png',mhc,'Figure 1 · 左侧常规残差基线','DeepSeek-AI',
    '只看左侧 (a)：旧流经旁路直接加入子层新结果；中、右两图是后续扩展。',[
      '最基本形式为 x + F(x)，旁路保存的是同一位置的隐藏表示。',
      'PreNorm 与 PostNorm 的归一化位置不同；图用于基线比较，不证明某个模型的具体顺序。',
      '它沿网络深度传递特征，与保存历史 token 的 KV Cache 不是同一条路径。']);
  add('attnres','paper-attnres-review.png','https://arxiv.org/pdf/2603.15031v1#page=1','Figure 1 · PDF 第 1 页','Kimi Team',
    '从左到右对照固定相加、逐来源注意力、分块来源注意力。',[
      'Full AttnRes 保留先前层表示，以可学习 pseudo-query 对归一化来源打分，沿深度做 Softmax 聚合。',
      '来源内容属于当前 token，所以来源权重可以随输入变化；聚合轴是层深度，不是历史位置。',
      'Block AttnRes 在块内累积，并保留完成块和当前部分块的表示，减少来源数量。',
      '图注的存储阶数依赖相应维度定义与分块设定；Full / Block 的来源保存和通信需分开核算。']);
  add('mhc','paper-mhc-review.png',mhc,'Figure 1 · 右侧 mHC','DeepSeek-AI',
    '右图的 Pre / Post / Res Mapping 分别负责读取、写回和旧残差流混合。',[
      '多路残差流经 Hpre 读成子层输入；子层结果通过 Hpost 写入各流。',
      '旧流经 Hres 混合，并与写回的新结果合并，不是仅给 F(x) 加一个 gate。',
      'Sinkhorn 约束的是 Hres 的非负性与行列和；Hpre / Hpost 不套同一个双随机约束。',
      'Single-Pass mHC 是后续模型的扩展，不可把该图当作所有版本的统一执行顺序。']);
  add('gated-residual','paper-gated-residual-review.png',qwen+'#page=2','Figure 1 · 右侧 Gated Residual','Qwen Team',
    '重点放大右侧上下两个残差层：先看 read gate，再看 write gate。',[
      '逐元素、依赖输入的 read gate 从多路旧残差流读取，作为 Attention 或 MoE 的输入。',
      '子层输出由每分支标量 write gate 调节，写入各残差分支；读写门控粒度不同。',
      '图中的全局层、线性层、MTP 与 N-gram 是该模型整体配置，不是门控残差的必要定义。',
      '它发生在主干残差读写处，区别于注意力输出 gate 与递归状态遗忘。'],{teaching:true});
  add('mtp','paper-mtp-review.png','https://arxiv.org/html/2412.19437v1#S2.F3','Figure 3 · DeepSeek-V3 的 MTP','DeepSeek-AI',
    '左侧是主干，右侧依次是 MTP Module 1 / 2；读顶部目标位置与底部输入对齐。',[
      '主干预测下一 token；附加模块融合前序隐藏状态和对应 token 嵌入，预测更远的目标。',
      '各路径有训练损失，顺序依赖不等于一次无条件生成多个正确 token。',
      '推理后端可以用模块产生推测候选，再由目标模型验证接受长度；收益取决于接受率和实现。',
      '图是 V3 的结构示例，不替代 MiMo 或其他版本的 Dense MTP 配置。']);
  add('engram','paper-engram-review.png','https://arxiv.org/html/2601.07372v1#S1.F1','Figure 1 · Engram','DeepSeek-AI',
    '从底部短词元片段往上读：Hash / Embedding 是查表，右上是动态门控融合。',[
      '规范化 token 的 N-gram 经多头哈希定位静态记忆表行，取出片段嵌入并拼接。',
      '静态嵌入和当前隐藏状态分别投影，形成上下文相关 gate 与待融合值；局部卷积补充邻近融合。',
      '记忆表是模型权重；只访问部分行，和每请求增长的 KV cache 是不同存储对象。',
      '确定性地址允许提前取回，但哈希碰撞、主机带宽与融合成本仍存在。V4.1 的 196B 是额外表容量口径。'],{
      secondary:{file:'paper-engram-system-review.png',source:'https://arxiv.org/html/2601.07372v1#S2.F2',label:'Figure 2 · 训练 / 推理存储组织',author:'DeepSeek-AI',focus:'右侧将长期记忆表放在主机，设备侧保留主干；查表权重卸载不能等同于请求 KV 卸载。'}
    });
  add('ngram','paper-gated-residual-review.png',qwen+'#page=2','Figure 1 · 第 2 层 N-gram 路径','Qwen Team',
    '看左侧底部第 2 层附近的 N-gram Embedding Layer；右侧展开的是残差，别混读。',[
      'Bigram / trigram 对短 token 片段建立索引，查询额外嵌入表并注入指定层。',
      'Qwen3.8 报告给出第 2 层、20,000,000 条索引及额外 51B 参数；容量不代表每 token 全部激活。',
      '查表可以提前从主机取回；索引、碰撞处理和融合以该报告为准。',
      '这是片段查表路线，与 Engram 概念相近但完整模块不同，也不是 MoE 的 Top-K 专家。'],{teaching:true});
  add('mflashkv','paper-msa2-timeline-review.png',msa2+'#page=15','Figure 4 · 相关的 MSA2 KV 卸载时序','MiniMax',
    '这是 MFlashKV 所依赖的提前索引思路的论文图，不是 M4 完整系统拓扑。',[
      '上图中索引、KV transfer、Attention 串在关键路径，等待搬运会阻塞后续计算。',
      '下图提前两层确定稀疏块，让取回 KV 有机会与前序 Attention / MoE 重叠。',
      'M4 的 MFlashKV 在长期 SSD / 外部存储与设备缓冲之间组织所需块；仍需缓存命中、带宽、并发和调度配合。',
      '保留完整逻辑 KV 与减少 HBM 驻留是两项口径；不能据时序图保证任意 SSD 上零性能损失。'],{teaching:true});
  add('loop','paper-glm54-loop.png','https://github.com/zai-org/GLM-5/blob/main/resources/model_54.png','官方模型卡 · Loop Architecture','Z.AI / GLM团队','从左下Prelude向上，跨到右下Pass2，再到右上Coda。绿色箭头标注缓存复用。',['26层Prelude后进入第一遍28层Loop，保存各层latent KV与Top-K。','Damp Gate 1融合输入和第一遍结果，再执行同一组28层权重的第二遍。','第二遍不重算独立索引器；Two-Bank Sparse MLA读取第一遍前缀与本遍128-token窗口。','24层Coda、最终Norm和LM Head产生输出；78层独立权重，106层逻辑执行。','共享权重不等于计算免费，缓存复用也不取消本遍局部状态。']);
  add('indexshare','paper-indexshare-review.png','https://arxiv.org/pdf/2603.12201v1#page=3','Figure 2 · IndexCache论文第3页','Yushi Bai、Qian Dong、Ting Jiang 等','左侧每层重算索引，右侧在F/S分支中生成或复用Top-K；主注意力与FFN在分支外。',['Full层运行自身Indexer并产生新Top-K，写入当前索引缓冲。','Shared层读取最近Full的Top-K地址，不重新评分；下一Full覆盖旧选择。','所有层仍用自身主体Q/K/V计算注意力权重和输出。共享地址不等于共享主体KV。','IndexCache是原始论文名；GLM官方在GLM-5.2中称采用方案为IndexShare。4层共享属于该版本安排。','GLM-5.4配置的Full/Shared与Loop第二遍复用分开核验；不把GLM-5原始模型或5.3 Flash默认标为采用同一共享配置。']);
  add('candidate-pool','paper-csa2-index-review.png','https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash/blob/314113f8a7dadb388215396ba5fbee2c610a04d6/DeepSeek_V41_Tech_Report.pdf#page=11','Figure 5 · V4.1技术报告第11页','DeepSeek-AI','从左到右：首个Full形成较大的蓝色候选块集合，后续Reindex在其中选择绿色Top-K位置。',['首个Full对完整因果可见历史评分，为自身选择Top-512。','同时按块最大索引分数选最多2048块×8位置，建立最多16384位置的候选池。','后续Reindex只在池内评分，并产生自己的Top-512；各层可以选不同位置。','Reuse层不再评分，继续使用最近兼容的Top-K；候选域、最终地址、主体权重是三个对象。','该分层索引用于CED解码器。首层仍扫历史，候选池不等于GLM索引键池化或直接共享Top-K。']);
  function renderFigure(f,id){
    return `<figure class="term-original-figure" data-paper-figure="${esc(id)}"><div class="term-original-heading"><h4>${id.startsWith('loop')?'官方结构图':'论文原图'} · ${esc(f.label)}</h4><a href="${esc(f.file)}" target="_blank" rel="noopener noreferrer">打开高清原图 ↗</a></div><div class="term-paper-scroll" tabindex="0" role="region" aria-label="${esc(id)} 论文图，可横向滚动"><a class="term-figure-link" href="${esc(f.file)}" target="_blank" rel="noopener noreferrer"><img src="${esc(f.file)}" ${f.dimensions?`width="${f.dimensions[0]}" height="${f.dimensions[1]}"`:''} loading="lazy" alt="${esc(f.label+'。'+f.focus)}"></a></div><figcaption>${esc(f.focus)}<br>${esc(f.author)} · <a href="${esc(f.source)}" target="_blank" rel="noopener noreferrer">${esc(f.label)} · 查看原文 ↗</a><br>原图内容未改写；中文解读另列，第三方图示权利归原作者。</figcaption></figure>`;
  }
  function reading(f){return `<div class="term-reading"><h4>怎么读这张图</h4><ol>${f.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol></div>`;}
  // DIMENSIONS_START
  const dimensions={"paper-attnres-review.png":[1420,880],"paper-ced-review.png":[1406,1014],"paper-csa-review.png":[1600,786],"paper-csa2-index-review.png":[1408,866],"paper-csa2-review.png":[1408,692],"paper-dsa-original.png":[1200,773],"paper-engram-review.png":[1600,958],"paper-engram-system-review.png":[1600,977],"paper-gated-residual-review.png":[1394,1280],"paper-gated-review.png":[1600,640],"paper-gdn-original.png":[1618,1090],"paper-glm-review.png":[1600,508],"paper-glm54-loop.png":[1280,960],"paper-gqa-heads.png":[1848,608],"paper-hca-review.png":[1600,971],"paper-indexshare-review.png":[1234,692],"paper-k3-architecture-review.png":[1418,1326],"paper-kda-original.png":[1892,1624],"paper-lightning-review.png":[740,924],"paper-linear-review.png":[1600,539],"paper-mhc-review.png":[1600,838],"paper-mla-original.png":[1957,529],"paper-moe-review.png":[1600,1288],"paper-msa-review.png":[1420,910],"paper-msa2-review.png":[1416,792],"paper-msa2-timeline-review.png":[1420,806],"paper-mtp-review.png":[1600,713],"paper-qsa-review.png":[1396,880],"paper-swa-review.png":[1600,597]};
  // DIMENSIONS_END
  for(const f of Object.values(registry)){f.dimensions=dimensions[f.file];if(f.secondary)f.secondary.dimensions=dimensions[f.secondary.file];}
  window.ARCHITECTURE_FIGURES={registry,renderFigure,reading};
})();
