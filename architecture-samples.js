(() => {
  'use strict';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const samples = {
    gqa: {
      title: '查询头独立，键和值按组共享。', axis: '头组织 / KV 表示',
      summary: 'Hq 个查询头分组共享 Hkv 个键头和值头；查询头仍独立计算权重。',
      principle: '通常将 Hq 个查询头均匀分成 Hkv 组，每组 Hq / Hkv 个查询头共享同一键头和同一值头。每个查询头仍以自己的 Q 计算分数、Softmax 权重和输出。Hkv = Hq 是 MHA，Hkv = 1 是 MQA；中间的 KV 头数形成常用的 GQA 配置。',
      steps: ['输入投影产生 Hq 个 Q 头和 Hkv 个 K/V 头；通常要求 Hq 能被 Hkv 整除。', '每个 Q 头与所属组的历史 K 匹配，独立计算注意力权重，再加权读取该组的 V。', '拼接各查询头的输出并做输出投影。历史缓存保存的是 Hkv 份 K 和 Hkv 份 V，而不是为每个 Q 头重复存储。'],
      change: '缩减 KV 头数，保留查询头数。在可见范围不变时，查询头与历史位置的注意力连接数量没有因此减少。',
      benefit: '固定其他维度时，KV 标量载荷和 K/V 投影参数随 Hkv 减少；合适的实现能复用共享 KV，缓解生成阶段的访存压力。',
      tradeoff: '更强的 KV 共享会改变表达空间，质量需由训练和评测判断。实际带宽收益依赖内核复用、batch 和设备分片，缓存比例不是吞吐加速倍数。',
      formulas: ['KV bytes = B × L × N × Hkv × (dk + dv) × b', '相对 MHA 的 KV 载荷比 = Hkv / Hq'],
      symbols: 'B：并发序列；L：层数；N：保存的历史长度；Hq / Hkv：查询 / KV 头数；dk / dv：键 / 值维度；b：每个 KV 标量的字节数。',
      formulaNote: '仅计未分片的 K/V 标量载荷；不含量化尺度、页表、碎片、工作区和复制。共享 K/V 不等于共享查询权重。',
      example: '统一教学条件：Hq = 32，Hkv = 8，其他条件固定，KV 载荷为 MHA 的 25%。图中的 8 头图只演示连接关系，不是某个模型的配置。',
      question: '为什么缓存变小，主体注意力却仍可能读取全部历史？',
      answer: '变少的是每个位置保存的 KV 头数。每个 Q 头仍能对所有可见位置分别计算分数；是否限制历史范围由另外的机制决定。',
      paper: {name:'GQA: Training Generalized Multi-Query Transformer Models from Multi-Head Checkpoints', author:'Joshua Ainslie 等', version:'arXiv:2305.13245v3', url:'https://arxiv.org/html/2305.13245v3', section:'#S2', figure:'#S2.F2', figureLabel:'Figure 2 · MHA / GQA / MQA', figureNote:'对比查询头与 K/V 头的共享关系。', image:'paper-gqa-heads.png', license:'CC BY 4.0', licenseUrl:'https://creativecommons.org/licenses/by/4.0/'},
      application: {name:'Qwen2.5-72B-Instruct', url:'https://huggingface.co/Qwen/Qwen2.5-72B-Instruct/blob/495f39366efef23836d0cfae4fbe635880d2be31/config.json', note:'模型采用的查询头与 KV 头数量应读取对应配置；本页教学例子不代入该模型。'}
    },
    mla: {
      title: '保存联合潜在向量，位置分支另列。', axis: 'KV 低秩表示 / 位置编码',
      summary: '联合低秩表示压缩内容 K/V；DeepSeek-V2 另存解耦的 RoPE 键。',
      principle: 'DeepSeek-V2 的 MLA 将内容键和值联合编码为潜在向量 cKV，通过各自的上投影得到各头的内容 K 和 V。为避免位置旋转阻碍投影吸收，另设解耦的 RoPE 查询与共享位置键。优化的生成路径持久保存 cKV 与位置键，不必缓存每个头完整的内容 K/V。',
      steps: ['隐藏状态 h 经下投影产生联合潜在向量 cKV；另一条路径产生共享的位置键 kR。', '查询分别形成内容项和位置项。匹配时同时使用内容相似度与 RoPE 位置相似度。', '注意力权重聚合历史信息；利用投影等价变换可在潜在空间完成主要匹配和聚合，再得到输出。图中分支是概念关系，不是要求先展开全部历史 K/V。'],
      change: '改变每个历史位置的缓存表示，而不仅是减少 KV 头数。查询压缩与联合 KV 压缩用途不同，不能把查询潜在向量也计入持久历史 KV。',
      benefit: '优化的 latent-cache 路径以较小的 cKV 和位置键替代逐头内容 K/V，降低持久缓存载荷；基础 MLA 仍可读取全部可见历史。',
      tradeoff: '投影吸收、位置项和内核模式需一起适配。某些 prefill 或展开 KV 的路径可能临时使用更大表示；latent-cache 公式不能覆盖所有工作区。',
      formulas: ['cKV = W_DKV h；kC = W_UK cKV；vC = W_UV cKV', '持久 KV bytes = B × L × N × (dc + dR) × b'],
      symbols: 'dc：联合 KV 潜在维度；dR：共享位置键维度。B / L / N / b 与 GQA 相同；上式针对保存 latent 与解耦位置键的路径。',
      formulaNote: '不含权重、索引器、临时展开表示、量化元数据、分片与复制。MLA 的 KV 表示压缩与 DSA 的连接选择是两个可组合的维度。',
      example: 'DeepSeek-V2 官方配置：dc = 512、dR = 64。该路径每层、每个历史位置保存 576 个标量；按 BF16 为 1,152 bytes。仅是 KV 标量载荷，不是模型总显存。',
      question: 'MLA 的 latent KV 是否意味着只读少数 token？', answer: '不意味着。latent 描述每个位置怎样表示；基础 MLA 可以对全部可见位置计算注意力。DSA 才另外决定选哪些位置。',
      paper: {name:'DeepSeek-V2: A Strong, Economical, and Efficient Mixture-of-Experts Language Model', author:'DeepSeek-AI', version:'arXiv:2405.04434v5', url:'https://arxiv.org/html/2405.04434v5', section:'#S2.SS1', figure:'#S2.F3', figureLabel:'Figure 3 · MLA 与头共享方法', figureNote:'配合 §2.1.2、§2.1.3 与 Table 1 阅读联合压缩、位置分支及缓存口径。'},
      application: {name:'DeepSeek-V2', url:'https://huggingface.co/deepseek-ai/DeepSeek-V2/blob/4461458f186c35188585855f28f77af5661ad489/config.json', note:'kv_lora_rank = 512，qk_rope_head_dim = 64；此数值例子明确绑定 DeepSeek-V2。'}
    },
    dsa: {
      title: '索引器先选位置，MLA 再精细读取。', axis: '上下文连接选择',
      summary: 'Lightning Indexer 评分并选择 token 级 Top-K，再由 MLA 主体注意力读取。',
      principle: 'DeepSeek-V3.2 的 DSA 由轻量 Lightning Indexer 与 token 级选择组成。索引器用自己的查询、键和头权重计算可见历史的相关分数，选出 Top-K 位置；主体 MLA 仅在这些位置上重新计算注意力权重并聚合值。索引分数不是主体注意力的 Softmax 权重。',
      steps: ['索引器对因果可见位置计算 I(t,s)；索引器的历史键与主体 latent KV 是不同数据。', '以 token 为粒度选择至多 K 个位置。每个查询的候选集合可不同，不能把某次未选中的历史当作永久无用。', '主体 MLA 在选中集合内计算自己的分数、Softmax 和输出。报告的稀疏训练阶段每个查询选择 2,048 个 KV token；这不是所有模型通用的 K。'],
      change: '将低成本选择与主体精细读取分开。DeepSeek-V3.2 在 MLA 的共享 latent 执行模式上实现 DSA，不把它等同于普通 MQA 头组织。',
      benefit: '固定 K 时，主体注意力的连接数由全因果历史减少为每个查询至多 K 项。它优化主体读取规模，完整阶段还包含索引、选择和缓存管理。',
      tradeoff: 'Lightning Indexer 仍对可见历史评分，长序列 prefill 的索引计算仍有二次增长项；不能把 O(NK) 的主体项当作完整 DSA 复杂度。动态选择通常仍需保留未来可能访问的主体 KV 和索引键。',
      formulas: ['I(t,s) = Σj wI(t,j) × ReLU(qI(t,j) · kI(s))', 'St = Top-K 可见位置；ut = MLA(ht, {cKV(s) | s ∈ St})', '主体连接数 = Σt min(t, K)；完整成本另加索引与 Top-K'],
      symbols: 't：当前查询；s：历史位置；j：索引器头；I：索引评分；St：选中位置集合；K：主体候选上限。点积、缩放与位置处理按报告和实现。',
      formulaNote: '连接计数只描述主体因果注意力；不预测耗时或加速比。演示使用固定手填分数，不模拟模型学出的相关性。',
      example: '教学例子：当前有 8 个可见位置、K = 2 时，主体读取 2 项；索引仍查看 8 项，历史缓存也不因此永久只保留 2 项。',
      question: '未选中的位置可以立即从 KV 缓存删掉吗？', answer: '通常不可以。未来查询可能选择它们。删除需要额外的窗口、压缩或缓存淘汰规则，不能由某一次 Top-K 自动推出。',
      paper: {name:'DeepSeek-V3.2: Pushing the Frontier of Open Large Language Models', author:'DeepSeek-AI', version:'arXiv:2512.02556v1', url:'https://arxiv.org/html/2512.02556v1', section:'#S2.SS1', figure:'#S2.F2', figureLabel:'Figure 2 · MLA 上的 DSA', figureNote:'绿色路径是索引与选择，主体在选中 KV 上计算。§2.1 给出索引公式与训练阶段。'},
      application: {name:'DeepSeek-V3.2 官方实现', url:'https://huggingface.co/deepseek-ai/DeepSeek-V3.2-Exp/tree/194c67e12b1b0d6df0ef373ddcf215bc84027409/inference', note:'报告直接引用的开放实现入口；模型应用与机制公式分别核对。'}
    },
    gdn: {
      title: '先整体衰减，再沿当前键修正记忆。', axis: '递归矩阵状态 / 标量遗忘门控',
      summary: '每头的标量 α 衰减旧状态，β 控制沿当前键的 Delta 修正。',
      principle: 'Gated DeltaNet 将遗忘门控和 Delta 更新组合：先以每个头的标量 α 衰减旧矩阵状态，再比较当前值与衰减状态对当前键的预测，用 β 控制写入修正。当前查询从新状态读出。它维护有限维关联记忆，不逐 token 保存完整历史 KV。',
      steps: ['由输入产生 q、k、v，以及每头的遗忘标量 α 与写入系数 β；短卷积、归一化等位于外围路径。', '得到衰减状态 S̄ = αSprev，按当前键读出旧预测 S̄ᵀk，再计算误差 e = v − S̄ᵀk。', '更新 S = S̄ + βkeᵀ，再用 o = Sᵀq 读出。这里把状态统一记为 dk × dv；原 GDN 论文采用转置的 dv × dk 记法，二者等价。'],
      change: '相对简单累加，Delta 规则修正键方向的已有预测；相对不带遗忘的 DeltaNet，α 允许每个头整体衰减旧状态。',
      benefit: '固定维度时，基本递归矩阵状态不随历史 token 数线性扩大，每步更新与读出由状态维度主导。prefill 可使用等价的分块并行算法。',
      tradeoff: '有限状态会改变历史表示和检索能力，不能等同于完整 KV。短卷积、检查点、工作区和混合全局层另占资源；“线性”指长度方向的结构性质，不保证所有负载更快。',
      formulas: ['S̄t = αt S(t−1)；et = vt − S̄tᵀkt', 'St = S̄t + βt kt etᵀ；ot = Stᵀqt', '基本状态 bytes = B × Llinear × Hstate × dk × dv × bs'],
      symbols: 'S：dk × dv 状态；q / k：dk 维；v / o：dv 维；α：每头遗忘标量；β：写入系数；Hstate：实际状态头数；bs：状态标量字节数。',
      formulaNote: '公式省略外围投影、短卷积、归一化及输出门控。Hstate 应按真实状态实例数核对，不能自动用 KV 头数代替。',
      example: 'Qwen3-Next-80B-A3B 配置给出每 4 层一层全局注意力；其余采用线性路径。模型的递归状态与全局层 KV 必须分别预算，不把整模型称作固定缓存。',
      question: '既然是递归更新，长输入只能一个 token 接一个 token 算吗？', answer: '不是。逐步递归是定义状态的方式；报告另推导等价的分块并行训练算法。实际 prefill 不能只用串行递归解释其性能。',
      paper: {name:'Gated Delta Networks: Improving Mamba2 with Delta Rule', author:'Songlin Yang、Jan Kautz、Ali Hatamizadeh', version:'arXiv:2412.06464v1', url:'https://arxiv.org/html/2412.06464v1', section:'#S3.SS1', figure:'#S3.F1', figureLabel:'Figure 1 · GDN 模块与混合结构', figureNote:'§3.1 是门控 Delta 规则，§3.2 是分块并行；本文状态记法与网页互为转置。'},
      application: {name:'Qwen3-Next-80B-A3B-Instruct', url:'https://huggingface.co/Qwen/Qwen3-Next-80B-A3B-Instruct/blob/9c7f2fbe84465e40164a94cc16cd30b6999b0cc7/config.json', note:'full_attention_interval = 4；线性头数、状态维度与卷积字段分别读取。'}
    },
    kda: {
      title: '把整体遗忘细化到键通道。', axis: '递归矩阵状态 / 逐通道遗忘门控',
      summary: '以 dk 维门控向量逐键通道衰减状态，再执行 Delta 修正。',
      principle: 'Kimi Delta Attention 将 GDN 的每头标量遗忘拓展为键维度上的向量 α。对 dk × dv 状态，Diag(α) 左乘旧状态，使不同键通道具有不同保留程度；随后沿当前键进行 Delta 修正。β 仍控制修正强度，不能把逐通道遗忘与输出门控混为一项。',
      steps: ['生成 q、k、v、写入系数 β 和每头 dk 维的遗忘向量 α；与 GDN 的单个遗忘标量区分。', '先计算 S̄ = Diag(α)Sprev，逐键通道衰减。再按当前键计算预测误差 e = v − S̄ᵀk。', '按 S = S̄ + βkeᵀ 修正状态并读出 o = Sᵀq。等价式为 (I − βkkᵀ)Diag(α)Sprev + βkvᵀ；两个矩阵的顺序通常不可交换。'],
      change: '改变遗忘的粒度与状态转移结构，不只是多加一个门控名称。细粒度衰减与键方向 Delta 修正共同组织关联记忆。',
      benefit: '在有限维状态内更细地控制信息保留；报告为这种状态转移设计硬件友好的分块算法。基本状态仍由头数和 dk × dv 决定。',
      tradeoff: '更细门控增加生成和执行细节；状态维度、数值精度与分块算法影响成本。Kimi Linear 混合 MLA 层仍保存全局 KV，其公开权重配置也不能直接套用论文实验的层数比例。',
      formulas: ['S̄t = Diag(αt) S(t−1)；et = vt − S̄tᵀkt', 'St = S̄t + βt kt etᵀ；ot = Stᵀqt', 'St = (I − βt kt ktᵀ) Diag(αt) S(t−1) + βt kt vtᵀ'],
      symbols: 'S / q / k / v / β 与 GDN 相同；α：每头 dk 维向量；Diag(α)：沿键通道的对角衰减。输出门控位于外围，未写进该核心递推。',
      formulaNote: '图中每行对应一个键通道，是 dk × dv 的统一记法。仅表达核心递推，不展示全部投影、卷积、归一化、输出门控与内核调度。',
      example: '公开 Kimi-Linear-48B-A3B-Instruct 配置为 27 层：20 层 KDA、7 层全局层；配置的 KDA 头数为 32、头维度为 128。论文 Figure 3 的 3:1 示意应与发布配置分别阅读。',
      question: 'KDA 比 GDN 更细的门控，是不是意味着状态矩阵更大？', answer: '固定头数、dk、dv 时，基本矩阵状态形状相同。额外门控和执行成本需要另计，能力与速度也不能仅由门控粒度推断。',
      paper: {name:'Kimi Linear: An Expressive, Efficient Attention Architecture', author:'Kimi Team', version:'arXiv:2510.26692v1', url:'https://arxiv.org/html/2510.26692v1', section:'#S3', figure:'#S3.F3', figureLabel:'Figure 3 · KDA / MLA 混合模型', figureNote:'核心门控递推见 §3，Figure 3 与 §4 描述模型组合；图示实验比例不替代发布配置。'},
      application: {name:'Kimi-Linear-48B-A3B-Instruct', url:'https://huggingface.co/moonshotai/Kimi-Linear-48B-A3B-Instruct/blob/e1df551a447157d4658b573f9a695d57658590e9/config.json', note:'linear_attn_config 分列 kda_layers 与 full_attn_layers；27 层发布配置中实际为 20 / 7。'}
    }
  };
  for (const [id, s] of Object.entries(samples)) Object.assign(window.ARCHITECTURE_PRINCIPLES[id], {
    steps:s.steps, change:s.change, benefit:s.benefit, caution:s.formulaNote
  });

  function gqaDiagram(groups = 2) {
    const names = {8:'MHA',2:'GQA',1:'MQA'};
    const lines = Array.from({length:8}, (_, i) => {
      const from=42+i*91, group=Math.floor(i/(8/groups)), to=42+(group+.5)*(728/groups)-45.5;
      return `<line x1="${from}" y1="79" x2="${to}" y2="131"/><rect x="${from-28}" y="38" width="56" height="40" rx="6"/><text x="${from}" y="63">Q${i+1}</text>`;
    }).join('');
    const kv = Array.from({length:groups}, (_, i) => {
      const x=42+(i+.5)*(728/groups)-45.5;
      return `<rect class="term-kv" x="${x-33}" y="131" width="66" height="45" rx="6"/><text x="${x}" y="159">KV${i+1}</text>`;
    }).join('');
    return `<div class="term-diagram-controls" role="group" aria-label="切换头共享方式">${[8,2,1].map(n=>`<button type="button" data-term-gqa="${n}" aria-pressed="${n===groups}">${names[n]} · ${n} 组 KV</button>`).join('')}</div><div data-term-gqa-result><div class="term-head-scroll" tabindex="0" role="region" aria-label="8 个查询头的共享关系，可横向滚动"><svg class="term-head-svg" viewBox="0 0 728 204" role="img" aria-label="8 个独立查询头共享 ${groups} 组键和值"><title>8 个查询头，${groups} 组 KV</title>${lines}${kv}</svg></div><span class="term-head-scroll-hint">左右滑动查看全部 8 个查询头 →</span><p class="term-diagram-reading">${names[groups]}：8 个 Q 头，各自计算读取权重；缓存保存 ${groups} 组 K/V。线条表示共享关系，不表示本次选中了哪些 token。</p></div>`;
  }
  const scores = [.2,.8,.1,.7,.4,.9,.3,.6];
  function dsaDiagram(k = 2) {
    const picks = scores.map((score,i)=>({score,i})).sort((a,b)=>b.score-a.score).slice(0,k).map(x=>x.i);
    return `<div class="term-diagram-controls" role="group" aria-label="调整主体读取候选数">${[2,4,8].map(n=>`<button type="button" data-term-dsa="${n}" aria-pressed="${n===k}">K = ${n}</button>`).join('')}</div><div data-term-dsa-result><div class="term-token-caption">① 索引器对全部 8 个可见位置评分 · 手填教学分数</div><div class="term-token-row">${scores.map((s,i)=>`<div class="term-token ${picks.includes(i)?'is-picked':''}"><strong>${i+1}</strong><small>${s.toFixed(1)}</small><span>${picks.includes(i)?'选中':'候选'}</span></div>`).join('')}</div><div class="term-token-caption">② 主体 MLA：只对选中 ${k} 项重新计算注意力权重 → 输出</div><div class="term-cache-strip"><strong>③ 历史缓存</strong><span>8 项主体 KV + 索引键仍保留；未来查询可以重新选择。</span></div></div>`;
  }
  function box(title, text, extra='') { return `<div class="term-node ${extra}"><strong>${title}</strong><span>${text}</span></div>`; }
  function mlaDiagram() {
    return `<div class="term-mla-branches">${box('隐藏状态 h','当前 token 的主干表示')}<div class="term-branch-stack">${box('内容分支 → cKV','联合低秩下投影；历史保存 dc 个标量','term-node-saved')}${box('位置分支 → kR','解耦 RoPE 键；历史保存 dR 个标量','term-node-saved')}</div>${box('内容匹配 + 位置匹配','各查询头独立计算权重 → 聚合输出')}</div><div class="term-cache-strip"><strong>持久缓存：cKV + kR</strong><span>内容 K/V 由上投影定义；优化生成可吸收投影，不要求缓存完整逐头 K/V。</span></div>`;
  }
  function gateGrid(vector) {
    const gates=vector?[.9,.2,.7,.4]:[.7,.7,.7,.7];
    return `<div class="term-gate-matrix" role="img" aria-label="${vector?'四个键通道分别保留九成、二成、七成和四成':'所有键通道统一保留七成'}"><div class="term-gate-axis">键通道 ↓ / 值维度 →</div>${gates.map((g,i)=>`<div class="term-gate-row"><span>α${vector?i+1:''} = ${g}</span>${[0,1,2,3].map(()=>`<i style="--retention:${g}"></i>`).join('')}</div>`).join('')}</div>`;
  }
  function stateDiagram(id) {
    return `<div class="term-gate-comparison"><div class="${id==='gdn'?'is-current':''}"><h4>GDN · 每头一个遗忘标量</h4>${gateGrid(false)}</div><div class="${id==='kda'?'is-current':''}"><h4>KDA · 每头一个键维度向量</h4>${gateGrid(true)}</div></div><p class="term-diagram-reading">色块深浅只演示旧状态保留比例，数字为手填例子，不是学习到的模型门控。</p><div class="term-state-flow">${box('衰减旧状态 S̄','GDN：αSprev；KDA：Diag(α)Sprev')}${box('预测误差 e','当前值 v − 旧预测 S̄ᵀk')}${box('Delta 修正','S = S̄ + βkeᵀ')}${box('查询读出','o = Sᵀq')}</div>`;
  }
  const figureMeta={
    gqa:{file:'paper-gqa-heads.png',width:1848,height:608,license:'CC BY 4.0',licenseUrl:'https://creativecommons.org/licenses/by/4.0/'},
    mla:{file:'paper-mla-original.png',width:1957,height:529,license:'权利归 DeepSeek-AI；用于解释 MLA 的图示引用'},
    dsa:{file:'paper-dsa-original.png',width:1200,height:773,license:'权利归 DeepSeek-AI；用于解释 DSA 的图示引用'},
    gdn:{file:'paper-gdn-original.png',width:1618,height:1090,license:'CC BY 4.0',licenseUrl:'https://creativecommons.org/licenses/by/4.0/'},
    kda:{file:'paper-kda-original.png',width:1892,height:1624,license:'CC BY-NC-ND 4.0',licenseUrl:'https://creativecommons.org/licenses/by-nc-nd/4.0/'}
  };
  function originalFigure(id){
    const s=samples[id],m=figureMeta[id],p=s.paper;
    return `<figure class="term-original-figure"><div class="term-original-heading"><h4>论文原图 · ${esc(p.figureLabel)}</h4><a href="${m.file}" target="_blank" rel="noopener noreferrer">打开高清原图 ↗</a></div><div class="term-paper-scroll" tabindex="0" role="region" aria-label="${id.toUpperCase()} 论文图，可横向滚动"><a class="term-figure-link" href="${m.file}" target="_blank" rel="noopener noreferrer" aria-label="查看 ${id.toUpperCase()} 论文高清图"><img src="${m.file}" width="${m.width}" height="${m.height}" loading="lazy" alt="${esc(id.toUpperCase()+' · '+p.figureLabel+'。'+p.figureNote)}"></a></div><figcaption>${esc(p.figureNote)}<br>原图内容未改写 · ${esc(p.author)} · <a href="${p.url+p.figure}" target="_blank" rel="noopener noreferrer">${esc(p.version)} · ${esc(p.figureLabel)} ↗</a><br>${m.licenseUrl?`<a href="${m.licenseUrl}" target="_blank" rel="noopener noreferrer">${esc(m.license)}</a>`:esc(m.license)}</figcaption></figure>`;
  }
  function render(id) {
    const s=samples[id]; if(!s) return '';
    const p=s.paper;
    const diagram=id==='gqa'?gqaDiagram():id==='mla'?mlaDiagram():id==='dsa'?dsaDiagram():stateDiagram(id);
    return `<div class="term-sample" data-term-sample="${id}"><div class="term-sample-heading"><span class="eyebrow">结构图解 / ${esc(s.axis)}</span><h3>${esc(s.title)}</h3></div>${originalFigure(id)}<div class="term-reading"><h4>怎么读这张图</h4><p>${esc(p.figureNote)}</p><ol>${s.steps.map(step=>`<li>${esc(step)}</li>`).join('')}</ol></div><figure class="term-visual">${diagram}<figcaption>中文教学示意 · 结合原图理解数据流，数字示例不替代真实模型配置。</figcaption></figure><details class="term-formula"><summary>展开公式、符号与核算口径</summary><div class="term-formula-lines">${s.formulas.map(f=>`<code>${esc(f)}</code>`).join('')}</div><p>${esc(s.symbols)}</p><p>${esc(s.formulaNote)}</p></details><div class="term-example"><span class="eyebrow">具体例子 / 条件与结果一起读</span><p>${esc(s.example)}</p></div><details class="term-paper"><summary>论文与模型证据 · ${esc(p.figureLabel)}</summary><div class="term-evidence"><h4>${esc(p.name)}</h4><p>${esc(p.author)} · ${esc(p.version)}</p><div class="row"><a href="${p.url+p.section}" target="_blank" rel="noopener noreferrer">机制原理 ↗</a><a href="${p.url+p.figure}" target="_blank" rel="noopener noreferrer">原论文 ${esc(p.figureLabel)} ↗</a></div><p>${esc(p.figureNote)}</p><h4>模型应用与配置</h4><a href="${s.application.url}" target="_blank" rel="noopener noreferrer">${esc(s.application.name)} ↗</a><p>${esc(s.application.note)}</p></div></details><details class="term-misreading"><summary>${esc(s.question)}</summary><p>${esc(s.answer)}</p></details></div>`;
  }
  document.addEventListener('click', event => {
    const b=event.target.closest('[data-term-gqa], [data-term-dsa]'); if(!b) return;
    const visual=b.closest('.term-visual'); if(!visual) return;
    const kind=b.hasAttribute('data-term-gqa')?'gqa':'dsa', value=Number(b.dataset[kind==='gqa'?'termGqa':'termDsa']);
    const caption=visual.querySelector('figcaption').outerHTML;
    visual.innerHTML=(kind==='gqa'?gqaDiagram(value):dsaDiagram(value))+caption;
    visual.querySelector(`[data-term-${kind}="${value}"]`).focus({preventScroll:true});
  });
  window.ARCHITECTURE_SAMPLES={samples,figureMeta,render};
})();
