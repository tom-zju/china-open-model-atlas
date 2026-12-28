// Targeted teaching visuals. Original paper assets are never rewritten here.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const ink='#20392e',muted='#52695d',green='#21634a',gold='#ae6725',blue='#315a89',line='#d9e3da';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const txt=(x,y,t,size=23,color=ink,anchor='start')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="${anchor}">${esc(t)}</text>`;
const rect=(x,y,w,h,fill='#fff',stroke=line)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
const arr=(x,y,x2,y2,color=green,dash=false)=>`<path d="M${x},${y} L${x2},${y2}" fill="none" stroke="${color}" stroke-width="3" ${dash?'stroke-dasharray="7 6"':''} marker-end="url(#arrow)"/>`;
const route=(d,color=green)=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="3" marker-end="url(#arrow)"/>`;
const box=(x,y,w,h,title,lines=[],fill='#fff',stroke=line)=>rect(x,y,w,h,fill,stroke)+txt(x+18,y+35,title,24)+lines.map((s,i)=>txt(x+18,y+70+i*29,s,20,muted)).join('');
const heading=(t,sub)=>txt(60,100,t,32)+txt(60,143,sub,20,muted);
const footer=(lines)=>`<path d="M60 690 H1140" stroke="${line}"/>`+lines.map((s,i)=>txt(60,728+i*30,s,19,muted)).join('');
const charts={};
function mask(id){
 let s=heading(id==='global'?'全局可见范围 ≠ 必须全量读取':'先确定可见范围，再选择稀疏连接','行 = 当前查询位置；列 = 历史位置。示例矩阵大小不代表模型上下文。');
 const n=8,z=46,x=80,y=224;
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){
  const causal=j<=i,kept=causal&&(id==='global'||j===0||j===i||j===i-1);
  s+=rect(x+j*z,y+i*z,40,40,kept?'#21634a':causal?'#d5dfd6':'#fff',line);
 }
 s+=txt(80,204,'历史位置 1 → 8',21)+txt(80,628,'绿色：可读 / 选中　灰：可见但未读',19);
 s+=box(530,220,575,125,'① 可见性（通常是因果）',['Jvisible(t) = {1, …, t}','未来位置不可参与当前读取']);
 s+=box(530,365,575,125,id==='global'?'② 全局范围可结合不同机制':'② 稀疏规则给出保留集合 J',['窗口 / token 索引 / 块选择均可使用','头组织、KV 压缩与选择轴分开描述']);
 s+=box(530,510,575,130,'③ 在实际集合中重新归一化',['o = Σ softmaxJ(score) × V','少读连接不自动减少全部历史 KV']);
 return s+footer(['全局是范围；稀疏是连接选择；MHA / GQA 是头组织；MLA 是表示压缩。','这是机制类别示例；具体模型的掩码、索引、压缩与存储要分别查配置。']);
}
charts.global=mask('global');charts.sparse=mask('sparse');
charts.csa=heading('CSA：重叠压缩 → 索引选址 → 主体读取','依据 DeepSeek-V4 §2.3.1；两类查询、两类缓存与局部窗口必须分开。')+
 box(60,196,1080,75,'历史 token → 两路投影 Cᵃ / Cᵇ + 学习到的压缩权重')+
 arr(320,275,320,308)+arr(880,275,880,308,blue)+
 box(60,315,500,130,'主体 KV 重叠压缩',['每项利用 2m 源条目；步长约 m','按通道 Softmax 权重 + 位置偏置'],'#eef5ee',green)+
 box(660,315,480,130,'独立索引键压缩',['Indexer K 与当前 Indexer Q 打分','Top-K 仅输出压缩条目的地址'],'#eef2f8',blue)+
 arr(900,450,900,486,blue)+box(660,492,480,93,'Top-K 地址 → 选中主体压缩 KV')+
 route('M565 390 H600 V649 H565')+route('M900 587 V625 H565',blue)+
 box(60,614,500,59,'主体 Q 重新计算权重 → 输出')+
 box(60,484,500,102,'局部 SWA：近期未压缩 KV',['绕过序列压缩，补充局部细节'],'#fff4e7',gold)+
 arr(450,589,450,609,gold)+footer(['输出条目数约 N/m，利用 2m 源条目不等于最终压缩比 2m；不是平均池化。','主体与索引状态、未完成压缩尾部和 SWA 都有成本；m 不是整体加速倍数。']);
charts.hca=heading('HCA：更强的非重叠压缩，全部读取','依据 DeepSeek-V4 §2.3.2；压缩比 m′ ≫ m，没有 Indexer 或 Top-K Selector。')+
 box(70,210,465,108,'历史 token / 投影 KV',['连续非重叠片段，因果可见'])+
 arr(306,323,306,371)+box(70,380,465,130,'可学习序列压缩',['每 m′ 个位置形成一个条目','可见条目数量约 N / m′'],'#eef5ee',green)+
 box(665,210,465,108,'近期局部 SWA KV',['保留未压缩细节'],'#fff4e7',gold)+
 box(665,380,465,130,'当前主体 Q',['全读压缩历史 + 读取局部窗口','压缩历史中没有第二次 Top-K'])+
 arr(540,447,655,447)+arr(900,322,900,371,gold)+arr(900,515,900,573)+
 box(665,580,465,75,'注意力权重与输出')+
 txt(70,585,'核心区别',26,green)+txt(70,623,'CSA：压缩后再选择',23)+txt(70,659,'HCA：强压缩后全量读',23)+
 footer(['HCA 的主体读取仍是稠密的；压缩条目减少不等于固定维递归状态。','SWA、压缩尾部与每层状态单列；此处不给压缩设置推定性能收益。']);
charts.csa2=(()=>{
 let s=heading('CSA2：三种模式的数据所有权','依据 V4.1-Flash Figure 4；绿色 = 本层新算，蓝色 = 复用，灰色 = 不计算。');
 const widths=[246,270,270,294],xs=[60,306,576,846],rh=66,y=208;
 const rows=[['对象','Full','Reindex','Reuse'],['Main Q','本层新算','本层新算','本层新算'],['Main KV','本层新建','复用最近 Full','复用最近 Full'],['Indexer K','由 Main KV 新投影','复用最近 Full','不使用 / 不重算'],['Indexer Q / 评分','本层新算','本层新算','不计算'],['Top-K 地址','新选择','重新选择','复用最近兼容选择'],['局部 SWA KV','本层新算','本层新算','本层新算']];
 rows.forEach((r,i)=>r.forEach((t,j)=>{const fill=i===0?'#dcebdc':j===0?'#f4f5ef':t.includes('复用')?'#eaf1fa':t.includes('不计算')||t.includes('不使用')||t.includes('无需')?'#f0f0ed':'#eef6ee';s+=rect(xs[j],y+i*rh,widths[j]-4,rh-4,fill)+txt(xs[j]+14,y+i*rh+39,t,20);}));
 return s+footer(['解码器 Full 先建候选池；后续 Reindex 仅在池内重选，不能复原被排除的历史位置。','CSA2 取消 V4 的重叠压缩和绝对位置项，允许压缩比 1；局部 SWA 不被全局共享取代。']);
})();
charts.ced=heading('CED：提示批量处理与逐 token 生成分开看','依据 V4.1-Flash §2.2；解码器全局 KV 来自最终编码器状态，局部状态另行建立。')+
 txt(60,206,'PREFILL · 提示批量处理',26,green)+
 box(60,231,300,130,'20 层因果编码器',['输入提示 → 最终 Henc','没有未来 token 可见性'])+
 arr(365,297,401,297)+box(408,231,325,130,'全局 KV 建立 / 共享',['层相关投影 → CSA2','不是天然全层同一矩阵'])+
 arr(740,297,773,297)+box(780,231,360,130,'SWA Bounded Replay',['提示末尾有限窗口重放','建立逐解码层局部状态'],'#fff4e7',gold)+
 txt(60,418,'DECODE · 每次生成一个 token',26,blue)+
 box(60,446,300,136,'当前 token → 编码器',['更新最终编码器表示','形成新全局 KV 来源'])+
 arr(365,510,401,510)+box(408,446,325,136,'20 层解码器',['读取共享全局 KV','更新各层局部 SWA KV'])+
 arr(740,510,773,510)+box(780,446,360,136,'输出 / 下一步状态',['两部分都执行','报告阶段激活：8B / 16B'])+
 txt(60,647,'网络结构 CED ≠ 服务器的 P/D 分离；可结合部署，但不能互相代替。',24,green)+
 footer(['不能声称 prefill 完全跳过上半部所有计算；局部窗口重建是必要的执行路径。','报告术语为 CED（Causal Encoder-Decoder）；目前无独立 CED2 定义依据。']);
charts['dense-ffn']=heading('Dense FFN：以 SwiGLU 为例拆开两条扩展支路','这是常见前馈形式的教学示意；原 Transformer ReLU FFN 与此不同。')+
 box(60,280,210,116,'输入 x',['主干宽度 d'])+
 route('M275 340 H330 V242 H368')+route('M330 340 V439 H368')+
 box(375,192,300,119,'Gate 分支',['Wgate x → SiLU'])+
 box(375,389,300,119,'Value 分支',['Wup x'])+
 arr(680,253,729,333)+arr(680,447,729,369)+
 box(735,294,160,116,'逐元素乘',['中间宽度 m'])+
 arr(900,351,935,351)+box(942,294,198,116,'下投影',['Wdown → d'])+
 box(60,564,1080,95,'参数形状与参与方式',['无偏置 SwiGLU 约 3dm 参数；所有 token 用同一组权重，不经专家 Router'])+
 footer(['Dense 描述这一前馈模块；模型的 Attention 或其他层仍可稀疏。','真实 d / m、偏置与激活函数读配置，不能把示意默认成所有 Dense 模型。']);
charts.softmax=heading('Softmax：在当前候选集合中重新分配权重','手填示例：三个因果可见候选，标量 V；不是某个真实模型的学习结果。')+
 box(60,205,325,127,'① 分数 + 掩码',['z = [1, 2, 0]','未来项用 −∞ 排除'])+
 arr(392,270,420,270)+box(428,205,330,127,'② 减去最大值',['z − max(z) = [−1, 0, −2]','保持数学结果，提升数值稳定性'])+
 arr(765,270,794,270)+box(803,205,337,127,'③ 指数 / 归一化',['a ≈ [0.245, 0.665, 0.090]','a ≥ 0，Σ a = 1'])+
 box(60,401,1080,131,'④ 加权读取 V = [2, 4, 6]',['o = 0.245 × 2 + 0.665 × 4 + 0.090 × 6 ≈ 3.69','改变稀疏候选集合后，必须在新集合内重新归一化'])+
 txt(60,604,'头组织 / KV 表示 / 候选选择',25,green)+txt(60,646,'与 Softmax 归一化是不同维度；FlashAttention 改变执行组织而保留这条关系。',22)+
 footer(['实际分数来自 QKᵀ / √dk，可叠加位置项；此图只拆解归一化与加权读出。','权重和为 1 针对同一次查询，不表示所有 token、所有头或所有层共用权重。']);
charts['qk-norm']=heading('QK-Norm：在注意力打分前调节 Q / K 数值','Qwen3 的 RMSNorm 路径示意；省略 ε 和可学习尺度，不等同于 L2 单位长度化。')+
 box(60,216,300,110,'Q / K 头投影',['每个头的向量'])+
 arr(366,270,399,270)+box(406,216,346,110,'RMSNorm',['x / √mean(x²) × γ'])+
 arr(758,270,793,270)+box(800,216,340,110,'位置编码 → 分数',['Q̂K̂ᵀ / √dk → Softmax'])+
 box(60,410,1080,124,'数值例子：x = [3, 4]，γ = 1，忽略 ε',['RMS = √((9 + 16) / 2) = √12.5；输出 ≈ [0.849, 1.131]','L2Norm 输出则为 [0.6, 0.8]；两者分母不同'])+
 txt(60,615,'没有改变 KV 共享头数、历史可见范围或缓存精度。',25,green)+
 footer(['模型可能使用不同归一化定义、位置编码顺序与可学习尺度，必须绑定实现。','RMSNorm 调节的是均方尺度；这里没有把 Q/K 统一叫作单位长度向量。']);
charts['kv-cache']=heading('KV Cache：保存的是每个请求的历史，不是模型权重','普通 GQA 的容量示例；MLA、滑窗、跨层共享与线性状态必须改用各自表示。')+
 box(60,204,320,132,'当前 token',['本层投影生成新 K / V','追加到请求的历史缓存'])+
 arr(386,270,421,270)+box(428,204,335,132,'历史 K / V',['token 1 … token t','表示与精度依机制而定'],'#eef5ee',green)+
 arr(769,270,797,270)+box(804,204,336,132,'查询读取',['按因果 / 稀疏集合取历史','形成本次注意力输出'])+
 box(60,410,1080,153,'普通 KV 容量（未计页表、碎片、工作区）',['B × L × N × Hkv × (dk + dv) × bytes_per_element','示例：1 × 32 × 4096 × 8 × (128 + 128) × 2 = 512 MiB','并发翻倍，历史容量也翻倍；模型权重不因请求数翻倍'])+
 txt(60,636,'滑窗淘汰 / 前缀复用 / 分片复制 / 共享与状态检查点需另列。',24,green)+
 footer(['512 MiB 是手填形状预算；不代表任何特定模型运行时的完整峰值显存。','权重、请求历史、临时激活与执行工作区是不同对象，不能互相替代。']);
charts.moonvit=heading('MoonViT：视觉编码器与语言主干分别核算','依据 Kimi 模型卡的视觉入口；patch 数量、分辨率与 projector 由版本决定。')+
 box(60,225,250,142,'图像预处理',['分辨率 / 切分策略','产生 patch / 视觉输入'])+
 arr(316,292,341,292)+box(348,225,245,142,'MoonViT',['视觉 Transformer','图像特征编码'])+
 arr(599,292,624,292)+box(631,225,235,142,'Projector',['对齐语言主干维度','视觉 token 表示'])+
 arr(872,292,899,292)+box(906,225,234,142,'语言主干',['视觉 + 文本输入','后续注意力 / 专家'])+
 box(60,464,1080,120,'容量与计算分开看',['K2.5 约 400M 视觉编码器，不含完整语言主干，也不是每张图的 FLOPs','K3 的 MoonViT-V2 是后续变体，不自动沿用 K2.5 的预处理或参数'])+
 footer(['没有把 patch 数、位置编码、池化或连接层默认成某一未经核验的具体实现。','视觉 token 数影响后续上下文和 KV 预算；图像入口的计算不能只看语言激活参数。']);
charts['gated-mla']=heading('Gated MLA：潜在读取与输出门控分两条路径','依据 Kimi K3；NoPE / 全秩逐通道 sigmoid gate 是该版本的设计。')+
 box(60,285,240,120,'输入 x',['当前 token 隐藏状态'])+
 route('M305 345 H360 V241 H398')+route('M360 345 V439 H398')+
 box(405,192,330,112,'MLA 主体读出',['潜在 KV → 全局注意力'])+
 box(405,389,330,112,'输入相关 Gate',['全秩 Wg x → sigmoid'])+
 arr(741,249,800,337)+arr(741,445,800,374,gold)+
 box(807,288,333,124,'逐通道相乘 → Wo',['y = Wo [g(x) ⊙ oMLA]'])+
 box(60,567,1080,85,'门控不选历史地址，不替代 MLA 缓存压缩，也不是 KDA 的状态遗忘')+
 footer(['K3 NoPE 路径不能直接套用 V2 解耦 RoPE 键的缓存项。','图只展开输出门控；其他层的 KDA、AttnRes 与 LatentMoE 是独立模块。']);
charts['stable-latent-moe']=heading('Stable LatentMoE：路由支路压窄，共享支路保留','Kimi K3 示例；7168 → 3584 只描述路由专家路径，不是整模型减半。')+
 box(60,293,200,116,'输入 x',['主干 7168 维'])+
 route('M265 350 H314 V240 H350')+route('M314 350 V511 H350')+
 box(357,186,272,120,'路由潜在投影',['7168 → 3584','896 选 16 专家'])+
 arr(635,246,670,246)+box(677,186,290,120,'专家计算 / 汇总',['潜在空间内执行','Norm → 回投影'])+
 box(357,454,610,113,'独立共享分支',['2 个共享专家；主干宽度参与计算'],'#fff4e7',gold)+
 route('M972 244 H1042 V350')+route('M972 512 H1042 V409',gold)+
 box(980,357,160,69,'合并输出')+
 txt(357,366,'Stable：归一化、SiTU-GLU、Quantile Balancing 等训练设计',20,green)+
 footer(['路由权重、共享权重、投影、Attention 与主干其他模块都仍需计入容量和计算。','该图保留报告的路径关系，省略融合内核与详细归一化的执行顺序。']);
charts['gated-residual']=heading('Gated Residual：从多流读取，再把新结果写回','Qwen3.8 示例；read gate 按元素，write gate 按分支标量，两者粒度不同。')+
 box(60,206,305,150,'多路旧残差 X₁ … Xb',['保留旁路状态','不是历史 token KV'])+
 arr(371,274,410,274)+box(417,206,330,150,'读取门控',['r = Σ gread,b(X) ⊙ Xb','按元素调节来源'])+
 arr(753,274,793,274)+box(800,206,340,150,'子层 F(r)',['Attention 或 MoE','产生待写回特征'])+
 route('M975 362 V472 H754')+box(417,417,330,147,'分支写门控',['ub = gwrite,b(X) × F(r)','每分支一个标量'])+
 route('M583 569 V617 H802')+box(810,580,330,84,'新流 X′b = Xb + ub')+
 route('M206 363 V620 H800',gold)+txt(60,565,'旧流旁路直接保留',22,gold)+
 footer(['图示省略门控投影、归一化与融合细节；不默认所有模型采用相同分支数。','它控制主干残差读写；与 SDPA 输出 gate、递归状态遗忘是不同位置。']);
charts.ngram=heading('N-gram Embedding：短片段索引容量表，再融合主干','Qwen3.8 示例；索引确定要访问的行，不是将整张额外表乘进每一个 token。')+
 box(60,205,330,135,'token 短片段',['Bigram：[t−1, t]','Trigram：[t−2, t−1, t]'])+
 arr(396,274,426,274)+box(433,205,325,135,'索引 / 查表',['按该版本规则定位表行','碰撞处理需读实现'])+
 arr(764,274,794,274)+box(801,205,339,135,'片段嵌入',['取出被访问的表示','与动态主干融合'])+
 box(60,445,1080,126,'报告实例（不是通用定义）',['第 2 层注入；20,000,000 条索引；额外 51B 参数单列','确定性片段索引允许提前取回；主机存储和带宽仍有成本'])+
 txt(60,635,'查表容量 ≠ 每 token 激活 FLOPs；N-gram 路线 ≠ 完整 Engram 模块。',25,green)+
 footer(['图不虚构索引算法、table 碰撞规则与融合公式；这些按报告与代码核验。','额外嵌入表是模型权重；请求 KV、临时状态与表缓存分别预算。']);
charts.mflashkv=heading('MFlashKV：提前选块，让搬运有机会离开关键路径','相关依据：MSA2 Figure 4 + M4 系统说明。调度示意不是实测时间线。')+
 box(60,207,323,134,'① 提前两层的索引',['由 pre-MoE 状态选块','尽早确定逻辑块地址'])+
 arr(389,277,424,277)+box(431,207,330,134,'② 外部长期 KV',['SSD / 主机存完整逻辑历史','缺失块需要取回'])+
 arr(767,277,795,277)+box(802,207,338,134,'③ HBM 驻留缓冲',['命中块 + 预取到的块','主体注意力消费就绪 KV'])+
 txt(60,405,'前序计算',24)+rect(265,372,550,58,'#e5edf7')+txt(283,408,'Attention(n−2) → MoE → Attention(n−1)',21)+
 txt(60,491,'并行索引 / 搬运',24)+rect(265,455,430,59,'#e7f2e7')+txt(283,492,'选择 n 层块 → 外部 KV 取回',21)+
 arr(700,486,847,486)+box(854,439,286,89,'n 层 Attention',['未就绪则仍需等待'])+
 txt(60,626,'减少 HBM 驻留量不等于删除完整逻辑 KV；命中率、带宽和并发决定等待。',22,green)+
 footer(['提前量可隐藏部分传输，但不能保证任意 SSD 上无延迟；这不是 M4 完整拓扑图。','M4 模型权重发布状态与后端支持单独核验；本图只解释机制和必要条件。']);
charts['index-pooling']=heading('索引池化：压缩索引键，保留独立主体 KV','GLM-5.3 Flash 配置 r = 4；学习门控与池内位置项示意，不称作官方 IndexPool 论文方法。')+
 box(60,205,320,135,'历史索引 K',['连续 4 个位置形成一个池','主干每个稀疏层独立索引'])+
 arr(385,270,418,270)+box(425,205,335,135,'学习到的索引压缩',['gate + 池内位置项 → Softmax','按通道加权形成 pooled K'])+
 arr(765,270,795,270)+box(802,205,338,135,'当前索引 Q 评分 / 选池',['选择压缩索引条目','展开成主体 token 地址'])+
 box(60,437,700,124,'原始主体 KV · 另一条历史数据路径',['索引压缩不直接替代主体 KV；历史缓存仍需单列','未完成的近期尾部按照配置保留'])+
 route('M970 345 V421 H986')+box(802,437,338,124,'主体注意力重新计算',['读取选中池内 token + 尾部','本层 Q / 权重 / 输出独立'])+
 arr(765,500,795,500)+
 txt(60,628,'索引键池化 ≠ 跨层 Top-K 共享 ≠ 候选池内重新索引',25,green)+
 footer(['配置：index_kpool=4，compress=true，always_select_tail=true；indexer_types 全为 full。','MTP 迭代共享开关不等于主干跨层 IndexShare。粒度、尾部与池内权重按版本核验。']);
for(const [id,body] of Object.entries(charts)){
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800" role="img" aria-labelledby="title desc"><title id="title">${esc(id)} 中文机制解读</title><desc id="desc">依据论文或模型卡绘制，区分数据生成、读取、复用与适用范围。示例不替代模型配置。</desc><defs><marker id="arrow" markerWidth="7" markerHeight="7" refX="9" refY="5" viewBox="0 0 10 10" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="${green}"/></marker></defs><rect width="1200" height="800" fill="#fcfcf8"/><g font-family="Microsoft YaHei,PingFang SC,Arial,sans-serif">${txt(60,49,'MODEL ATLAS / '+id.toUpperCase()+' / 独立教学图',16,green)}${body}</g></svg>`;
 fs.writeFileSync(path.join(root,`term-${id}.svg`),svg+'\n');
}
console.log(`Generated ${Object.keys(charts).length} targeted teaching diagrams.`);
