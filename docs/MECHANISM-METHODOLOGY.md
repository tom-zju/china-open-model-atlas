# V6 核心机制对比：分类、来源与教学计算

本页首期覆盖 15 个注意力相关机制：MHA、MQA、GQA、MLA、DSA、CSA、HCA、CSA2、QSA、MSA、MSA2、Lightning Attention、GDN、KDA、SWA。

## 分类与比较口径

三种分类是观察视角，不是互斥算法集合：

- KV 表示与压缩：每个历史 token 保存什么，是否共享头或压缩特征。
- 上下文选择与压缩：哪些历史连接参与计算，如何压缩或复用历史。
- 线性与递归状态：如何将历史聚合到状态并更新、读出。

MLA 本身不定义稀疏连接，可与 DSA 组合；HCA 不直接等同于稀疏索引；CSA2 的跨层复用与 CED 的分阶段执行分开。GDN/KDA 的状态门控与 Qwen Gated Attention 的输出门控分别解释。Lightning Attention 名称统一，不使用 Lighting。

总览表比较历史表示、读取范围、P/D成本趋势、缓存增长、收益/代价、代表与证据。工程表增加选择器/附加计算、共享与复用、分片、PD与前缀状态。未逐项披露的 MSA/MSA2 选择细节、缓存布局与压缩比保留未知，不推定某一算法或具体数值。

## 来源与版本边界

`mechanism-data.js` 复用 `architecture-terms.js` 的名称、定义、代表版本与 `architecture-principles.js` 的已整理原理。来源链接指向对应代表的官方模型卡、技术报告、配置及已有实现参考；本轮没有引入实测性能。

现有 `sources/` 已保存上述代表的模型卡/配置和研究资料，例如：

- `moonshotai__Kimi-Linear-48B-A3B-Instruct__README.md`：KDA 是 Gated DeltaNet 的细粒度门控改进，模型混合 MLA。
- `Qwen__Qwen3-Next-80B-A3B-Instruct__README.md`：Gated DeltaNet 与 Gated Attention 混合。
- `MiniMaxAI__MiniMax-Text-01__README.md`：Lightning、Softmax 与 MoE 混合；不是纯线性主干。

六条演进路线复用历史图谱已有模型 ID，仅挑选机制变化代表，不替代完整发布清单或声称技术路线单调升级。GLM-5.3 Flash 未明确命名的线性/稀疏机制保持类别，不强行标为 GDN/KDA/QSA。

MiniMax M4 仍为报告公开、权重待发布；没有完整配置时不提供配置示例，也不填入 SSD 命中率、吞吐或延迟。历史图谱资料快照为 2026-12-06。部署页使用独立最新权重证据，不能将历史版本的层比例或教学参数直接套入部署页。

## 教学实验的输入与公式

所有数值由用户可改的统一结构产生，默认值不来自某个命名模型：N=8192、并发B=4、查询/状态头H=32、GQA头Hkv=4、dk=dv=128、latent=512、位置项=64、K=1024、总层L=32、混合线性层24。KV默认2bytes，矩阵状态默认4bytes，精度独立设置。

`GQA KV bytes = B × L × N × Hkv × (dk+dv) × KV_bytes`

MHA 取 Hkv=H，MQA 取 Hkv=1。MLA采用含位置项的教学布局；NoPE示意可将位置项设为0：

`MLA bytes = B × L × N × (latent+RoPE) × KV_bytes`

`递归矩阵 bytes = B × L × H × dk × dv × state_bytes`

`混合 bytes = B × [L_global×N×Hkv×(dk+dv)×KV_bytes + L_linear×H×dk×dv×state_bytes]`

Lightning、GDN和KDA的实际头数、状态形状、卷积及更新方法不同；统一矩阵式仅用于理解维度和序列数对载荷的影响。混合示意中的全局层采用GQA，不默认等同于某个模型的MLA/QSA层。此计算只计历史表示标量字节，不含权重、索引、压缩器、卷积、尺度、跨层共享、工作区或前缀状态检查点，不预测整模型显存、FLOPs、速度或卡数。

主体连接数量按单层、B个序列、H个查询头计数。因果全量Prefill为`B×H×N(N+1)/2`；选择上限K后为`B×H×Σ_i min(i,K)`，闭式表达：

`q=min(N,K); connections=B×H×[q(q+1)/2+(N−q)q]`

单步Decode全量为`B×H×N`，选择预算为`B×H×min(N,K)`。K为教学token连接预算，不是QSA的实际微块选择数，不代表DSA/MSA的官方设置。选择器、索引扫描、压缩及投影成本未含在连接数中，连接比不能当作实测加速比或整体复杂度。

趋势图固定1K、8K、32K、128K四档上下文，横轴档位等距、纵轴统一线性容量尺度，表格提供完整数值。GB/MB均采用十进制字节。输入范围、GQA整除、层比例和整数精度被检查；超出JavaScript安全整数计数范围的组合拒绝计算。

## 交互、链接与验证

选择1–6机制对比，默认MLA/DSA/KDA三项。1–3项采用卡片，4–6项采用横向表格，维度列和机制表头固定；横纵滚动位置在页内刷新时保留。V6.1 将候选按 KV表示、上下文压缩/稀疏读取、线性/递归状态分别列出；组内代表预设为 MHA/GQA/MLA、DSA/CSA2/QSA、Lightning/GDN/KDA，另提供 MLA/DSA/KDA 跨类组合。分类切换仅筛选候选与对照表，不清空已选项；点击代表预设明确替换当前组合。已选机制独立显示并可取消，结果区始终统一呈现。分类、选择、表格模式、演进家族、原理展开与结构条件保存在URL中。进入全景术语再返回时保留这些条件，术语页也提供机制比较入口。

JSON导出包含所选机制、对应来源链接、完整结构条件、公式和结果。页面计算无模型API与外部资源请求。它是可复算的教学公式记录，不是工程执行配置。

`check-mechanisms.cjs` 检查15个机制、三个视角、六条路线、有限选择的因果计数、KV/状态/混合增长、精度独立、缺失与超大输入、716文件V5备份。`--browser` 检查筛选、六项选择限制、卡片与横向表格自动切换、工程表、M4来源边界、资源修改、导航/刷新/返回、JSON导出、固定名称列、五种宽度与深色模式。

V5保存于 `../model-atlas-versions/optimized-v5-before-mechanisms-2026-12-07/`，清单 `optimized-v5-before-mechanisms-manifest.json` 记录每个文件的长度及SHA-256；对照入口 `/v5/`。原 `data.js` 保持字节一致。V4、V3、V2与原版继续保留，

V6.2增加六项选择上限，保留筛选、预设、取消、链接/刷新/术语返回及JSON导出的既有语义。V6.1冻结于 `../model-atlas-versions/optimized-v6.1-before-six-comparison-2026-12-07/`，733文件逐项校验；对照入口 `/v6-1/`。机制定义、数据来源与计算引擎保持不变。

公开仓库说明：以上维护脚本和备份路径记录原开发过程。本仓库使用已整理的数据与 evidence 核算记录，构建不依赖外部历史备份。可运行 npm test 验证数据与公式，npm run test:browser 验证生产页面。
