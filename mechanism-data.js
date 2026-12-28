(()=>{
 'use strict';
 // Qualitative distinctions reuse the site's sourced glossary. No performance measurements.
 const groups=[{id:'representation',name:'KV 表示与压缩',short:'KV表示',question:'每个历史 token 保存什么？',mark:'01',color:'blue'},{id:'selection',name:'上下文压缩与稀疏读取',short:'压缩/稀疏',question:'本次读取哪些历史信息？',mark:'02',color:'gold'},{id:'state',name:'线性与递归状态',short:'线性状态',question:'如何把历史写进状态？',mark:'03',color:'green'}];
 const rows=[
 ['mha','representation','每个查询头独立保存 K、V','因果范围内的全部历史','主注意力连接随 N² 增长','每步读取随 N 增长','KV 随 N、KV头数、层数与并发增长','头间表示独立；缓存与读取量较大','无动态选择器；投影与 QK/AV 分开核算','不同头的 KV 不共享','按头分片，受头数与后端限制','完整历史 KV 的迁移及前缀命中需核验'],
 ['mqa','representation','所有查询头共用一组 K、V','全部可见历史，查询头仍各自读取','连接数量仍随 N² 增长','历史读取仍随 N 增长','KV 仅一组头，但仍随 N 增长','减少 KV 容量；共享改变表达与分片空间','无动态选择器；查询头数未随 KV 头减少','查询头共享同一组 KV','KV 头只有一组，TP 不会自动等比缩小缓存','完整 KV 迁移；头共享不等于跨层共享'],
 ['gqa','representation','每组查询头共用一组 K、V','全部可见历史','连接数量仍随 N² 增长','读取量仍随历史长度增长','KV 随 N 与 KV组数增长','在 MHA 与 MQA 的共享程度间取舍','无动态选择器；索引开销不适用','查询头按组共享 KV','KV 分片受 KV头数约束，DP 分序列','依据具体 KV布局进行迁移与前缀缓存'],
 ['mla','representation','联合低秩潜在 KV；位置项依版本','基础 MLA 可读取全部可见历史','压缩表示不改变全连接的 N² 趋势','基础全局读取仍随 N 增长','每token特征较小，缓存仍随 N 增长','降低 KV容量；需要投影、位置项和专门后端','没有因 MLA 名称而自动获得稀疏选择','压缩 K/V 表示；不默认跨层共享','latent 在部分实现中于 TP组复制，不能直接除以 TP','传输 latent / 位置项；可叠加 DSA，布局须核验'],
 ['dsa','selection','MLA 主缓存，加索引器相关表示','轻量索引选择相关 token，再作主体注意力','主体连接由选择预算限制；索引另算','选中 KV读取 + 索引扫描','选择少量 token 不代表只存这些 token','降低主体读取；索引、Top-K及访存仍有成本','索引扫描与选择不可忽略，尤其长序列','在 MLA 主干上增加选择器','索引与 latent 的分片均需单独检查','迁移完整所需状态，不仅是当前选中的 token'],
 ['csa','selection','压缩上下文表示及稀疏读取所需缓存','对压缩表示进行选择性读取','压缩、选择与主体注意力分别计成本','取决于压缩规模、选择预算与实现','随压缩设置、窗口和具体缓存组织变化','兼顾压缩与稀疏读取；增加管理与选择路径','压缩和选择都有成本，不直接宣称整体 O(NK)','与 HCA 组合；两者不是同一缩写','必须核验压缩表示和各层布局','缓存迁移需覆盖压缩与选择状态，不能套 MLA 公式'],
 ['hca','selection','更强压缩的上下文表示','读取高度压缩的历史信息','压缩构建与实际注意力路径分别计算','取决于压缩后规模，而非原始 N 单独决定','压缩历史与窗口/元数据依版本','减少历史表示；细节保留方式发生变化','具体压缩规则以版本资料为准','与 CSA 分工；压缩程度并非性能排名','压缩前后张量与后端支持须匹配','需要核验压缩历史、滚动窗口及增量更新状态'],
 ['csa2','selection','共享主 KV与索引器K，复用索引结果','Full / Reindex / Reuse，配合分层索引','缓存生成、重索引和复用路径分别计算','复用成本依层模式与分层候选规模','跨层复用减少重复保存，比例依版本','减少重复缓存/索引；引入跨层依赖','复用不是零成本；重索引层与复用层须区分','跨层共享与索引复用；CED 属于执行架构','按共享组核算缓存，不能每层重复计或一概除以层数','迁移共享 KV/索引状态；与 CED执行路径共同核验'],
 ['qsa','selection','全局注意力部分的 KV与选择器状态','以 micro-block 为粒度选择上下文','主体连接、微块构建和选择分别计算','按选中微块读取，成本依粒度与数量','稀疏读取不直接证明 KV容量固定','降低全局读取；块内无关信息也可能被读取','块选择不等于 DSA 的逐token选择','Qwen 与 GDN混合，不把两者合成同一机制','分别核算全局 KV和 GDN状态的分片','PD需同时考虑递归状态和全局/稀疏KV'],
 ['msa','selection','MiniMax稀疏注意力的版本定义缓存','选择性读取上下文；规则以该代资料为准','索引、选择和主体注意力需分别核验','不能仅由 MSA 名称确定每步开销','缺少布局时不推定容量与压缩比例','面向长上下文；选择策略和模态处理有代价','不将名称自动解释成特定token或块算法','MiniMax M3 的注意力路线','先核验具体布局、分片与多模态状态','完整缓存范围和多模态相关状态需单独验证'],
 ['msa2','selection','与 MFlashKV协同的运行时 KV存储','稀疏执行与缓存取回协同','注意力计算及外部存储调度都要计入','HBM命中、SSD取回和重叠影响延迟','HBM驻留量≠完整 KV逻辑量','缓解HBM容量约束；收益依赖存储和调度','读取、卸载、取回并非免费；缺少完整配置不填数','MFlashKV属于存储系统，非注意力公式','设备/存储协同及具体后端尚需核验','M4权重待发布；不生成已验证缓存或启动配置'],
 ['lightning','state','线性注意力的历史聚合/状态表示','当前查询读取聚合历史；另有Softmax层','线性层随序列长度的趋势为线性，维度另计','线性层读取与更新状态，不逐步扫完整历史','状态型层与全局 KV须分别核算','降低线性层的长历史开销；不能代表整个混合模型','分块、并行累积与具体版本算法有关','MiniMax Text-01 / M1 与 Softmax混合','按状态维度和并行策略核算，不能套 KV头公式','迁移状态+全局KV；前缀检查点会增加状态存储'],
 ['gdn','state','通过门控 delta更新维护矩阵状态','由当前查询读取状态，控制遗忘和新写入','固定维度下，线性层随 N线性增长','读写矩阵状态；开销还随头数和 dk×dv增长','基本递归状态不随 N增长，随序列数和维度增长','显式状态更新；历史表示与完整KV不同','短卷积、门控、delta更新及分块算法另算','与全局/门控注意力或 QSA混合','状态按头分片；分片方式与头数/后端相关','迁移递归与卷积状态；前缀命中需状态检查点'],
 ['kda','state','带细粒度门控的 delta矩阵状态','控制状态各部分，再更新和读取历史','固定维度下，线性层随 N线性增长','状态读写与细粒度门控，不等于零历史成本','递归矩阵按序列增长；MLA层另存全局KV','更细粒度的信息保持与更新；需要专门计算路径','门控、delta更新、卷积与分块实现另计','Kimi Linear/K3 与 MLA或Gated MLA混合','头级状态与全局latent采用不同分片预算','迁移矩阵/卷积状态及MLA缓存，检查点不自动可用'],
 ['swa','selection','窗口内滚动 KV，混合模型另有全局 KV','局部窗口内的历史位置','固定窗口 W时，主体连接为 O(NW)','局部读取受 W约束；全局层另计','局部层受窗口限制，混合全局层仍随 N增长','限制局部缓存与读取；需要全局层补充远程信息','通常不需要动态Top-K索引，窗口边界管理另算','MiMo V2 Flash 与 Global Attention混合','窗口KV与全局KV按层类型分别核算','迁移窗口内容及全局KV；前缀缓存需窗口语义']
 ];
 const definitions=window.ARCHITECTURE_TERMS.definitions;
 const mechanisms=rows.map(([id,group,storage,read,prefill,decode,growth,tradeoff,index,reuse,parallel,pd])=>({...definitions.find(t=>t.id===id),group,storage,read,prefill,decode,growth,tradeoff,index,reuse,parallel,pd}));
 const journeys=[
 {family:'deepseek',models:['ds-v2','ds-v32','ds-v4','ds-v41'],changes:['压缩每token KV表示','在MLA上增加稀疏选择','转向CSA与HCA混合压缩','共享缓存/索引与候选池内重选，配合CED'],note:'压缩特征、选择历史、跨层复用和分阶段执行是不同层次。'},
 {family:'kimi',models:['kimi-k2','kimi-linear','kimi-k3'],changes:['MLA全局注意力','加入KDA递归层，与MLA混合','KDA + Gated MLA，其他模块另列'],note:'线性状态与全局latent KV共存，不能按纯线性模型估算整套缓存。'},
 {family:'qwen',models:['qwen7','qwen25','qwen-next','qwen38next','qwen4'],changes:['MHA独立KV头','GQA分组共享KV','GDN + Gated Attention','GDN保留，全局部分采用QSA','紧凑35B-A3B延续GDN + QSA，门控残差与N-gram单列'],note:'GDN控制递归更新；Gated Attention调节注意力输出，门控作用位置不同。Qwen4为已发布的紧凑架构代表，FP8是同尺寸量化变体。'},
 {family:'minimax',models:['minimax01','minimaxm2','minimaxm3','minimaxm4'],changes:['Lightning + Softmax混合','转向GQA路线','采用MSA稀疏读取','MSA2与MFlashKV存储协同'],note:'技术路线会切换，并非所有后代都沿用线性注意力。M4权重待发布。'},
 {family:'glm',models:['chatglm2','glm45','glm5','glm53flash','glm54'],changes:['MQA共享KV','GQA分组共享','MLA + DSA','线性 + 稀疏分支；索引池化×4','Loop复用28层权重；跨层Top-K共享与第二遍KV/索引复用分别标注'],note:'GLM-5.4是Loop旗舰，GLM-5.3 Flash为另一架构分支；78层独立权重与106层执行分别统计。未明确披露命名时保留类别，不把“线性/稀疏”自动标成GDN、KDA或QSA。'},
 {family:'mimo',models:['mimo7','mimoflash'],changes:['GQA','SWA + Global混合'],note:'窗口层与全局层分别核算。本路线基于原历史图谱快照，不替代部署页的最新权重取证。'}
 ];
 window.MECHANISM_DATA={groups,mechanisms,journeys,version:1,verifiedOn:window.ATLAS.updated};
})();
