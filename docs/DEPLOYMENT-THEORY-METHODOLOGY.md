# 部署策略 V4：可复算的理论推荐

> 本文保留 V4 的计算口径，供版本对照。当前实现与验证流程见 [V5 部署决策计算说明](DEPLOYMENT-V5-METHODOLOGY.md)；不要用本文的聚合反解与候选截断描述解释 V5。

核对日期 2026-12-07。该模块提供**有界候选与解析代理模型中的条件推荐**。没有 GPU/NPU 实测，没有用报告摘要填充伪造性能数据。V3 完整保存于 `../model-atlas-versions/optimized-v3-before-theory-2026-12-07/`，662 个文件的长度和 SHA-256 由检查脚本逐项验证。公开发布继续暂停。

## 用户看到什么

- 六个模型家族 × B300 / 昇腾 950DT 的理论推荐矩阵。
- 用卡数量、8 卡参考节点数、整机装卡预算、合设或 PD 分离。
- P/D 分别的 TP、attention DP、CP、EP、PP、处理批量、每卡预算与理论服务率。
- 四类负载重新计算的 P:D 实例比与卡数比。
- 合设 / PD 对照、效率情景分析、逐步公式与 JSON 导出。
- 原生容量下界、公开配置与实际测量输入继续独立展示，不混入理论性能。

## 来源与版本

硬件与原生 checkpoint 载荷的出处、日期、原始 / 镜像入口与 SHA-256 保留在 `deployment-data.js`。B300 规格来自 NVIDIA 官方指南、HGX 页面和 DGX B300 数据表。950DT 的 144 GB / 4 TB/s / FP8 1 PF / FP4 2 PF 来自 MiniMax M4 技术报告，**未注明稠密 / 稀疏口径，且不是华为官方数据表**。不把 950PR 与 950DT 混用。

`build-theory-data.cjs` 从已经保存的五份 config 快照提取理论所需字段，写入 `deployment-theory-data.js`，另保留来源与快照指纹。GLM 采用同代 Flash 分支。目录创建日期不替代发布日期。

DeepSeek 的 196B Engram、Qwen 的 20B N-gram 与约 2B MTP 在理论存储中单列。原生载荷已经包含相关张量，不能重复相加。模型逻辑参数与激活参数采用发布方口径及其舍入值，不能作为精确张量分解。

M4 仅有 2,740B / 激活 66B 的报告参数。权重与完整 config 尚未公开。页面明确允许用户填写**假设**隐藏维度、层数、专家数 / top-k、缓存系数和固定状态；另外使用 8 个全局层、64 头、128 维 K/V、top-token 2048 的注意力计算代理。这些不是 M4 已公开的架构，M4 结果是规划占位，未模拟 AFD、MFlashKV 或 SSD 卸载收益。

## 默认负载与效率

8192 输入 tokens、1024 输出 tokens、16 个规划活跃生成槽位、1 req/s。以最少占用卡数为默认目标，服务时间预算 TTFT≤3000 ms / TPOT≤50 ms；卡数上限 256。**服务时间不含形成批次、排队、尾延迟，因此不能证明 P99。**

专家 FP8 / 可选 FP4，非专家与附加表按 BF16。未验证目标模型在目标框架的量化质量与后端支持。计算效率 35%、HBM 效率 60%、通信重叠 50%、服务容量利用率 70%、每卡工作区 8 GB、名义容量预算 80%、权重附加预留 5%、缓存附加预留 25%、专家负载不均 15%、每层固定开销 150 μs。这些均为用户可改的规划假设。

B300 单卡稠密峰值：BF16 2.25 PF / FP8 4.5 PF / FP4 13.5 PF，HBM 带宽由整机 62 TB/s ÷ 8 = 7.75 TB/s 推导。B300 每卡名义 288 GB 与另一数据表整机 2.1 TB 的口径并列保留，不推断差异原因。

950DT 默认将报告峰值乘 50% 作为稠密计算代理，并假设 BF16 为 FP8 稠密代理的 50%；二者均可调，**不是官方 BF16 规格**。BF16 峰值不随专家位宽切换变化。

B300 同机有效通信默认 450 GB/s（官方 NVLink 1.8 TB/s 的 25%），跨机 50 GB/s。950DT 同机 200 GB/s、跨机 40 GB/s 完全属于假设，未取得官方互联参数。同机 / 跨机通信延迟系数默认 5 / 20 μs。

## 聚合参数代理与每卡存储

取总参数 T、D 激活参数 A、专家数 N、top-k K：

`q=K/N; R=(T−A)/(1−q); F=T−R`

R/F 只用于近似有效路由 / 非路由运算与存储，满足 `R+F=T; qR+F=A`。**它不是 Attention / Dense / MoE 的精确参数拆分。** q 不相容、F<0 时拒绝计算。P 的激活参数独立采用来源数据；DeepSeek P 使用 8B，P 层访问采用 0.5 代理，D 使用 16B。

定义 G 为每个 PP 层分组的设备数：

`G=TP×attention_DP×CP=EP; 每实例卡数=G×PP`

EP 与 attention 并行复用 G 个设备，不能把 TP 与 EP 重复相乘。专家完整分配到各 EP rank，最多专家分片按 `ceil(N/EP)/N` 计算。层份额取 `ceil(L/PP)/L`。非路由参数按 TP 分片，在 attention DP / CP 组复制；附加表保守驻留首阶段并按 TP 分片。加上权重附加预留、每个 rank 的缓存与工作区，分别检查是否小于名义 HBM 预算。

## 缓存与状态

模型运行时的精确压缩 / 缓存布局未完全公开，以下是依据公开维度构建的**预算代理**，不保证等同于运行峰值，也不声称严格容量上界。

- MLA：每全局层的 latent KV 用 `kv_lora_rank × 2 bytes`；NoPE 不另加 RoPE。
- GQA：每层 KV 用 `KV_heads × (K_dim+V_dim) × 2 bytes`。
- DSA / QSA：保存索引的维度、全局层数和压缩比例另计；decode 索引扫描按上下文长度建模。主注意力选中的 token 数使用公开 top-token 预算。
- KDA / GDN：固定状态用 `linear_layers × value_heads × key_dim × value_dim × 4 bytes`，再加 Q/K/V 短卷积状态。它随序列数增长，不随上下文长度线性增长。Qwen 的卷积头数按 `2×key_heads+value_heads`。
- SWA：状态容量只保留 `min(context, window)`，MiMo 的全局与 SWA 层分别计数。
- DeepSeek：890 bytes/token 仅继承公开 global KV 部分；另外用 BF16 索引源和 SWA 维度添加预算代理，不能把 890 当作完整缓存。

KV 分片不直接除以总卡数：MLA / compressed latent 默认在 TP 组复制；GQA 分片不超过 KV 头数；线性状态按头进行 TP 分片；attention DP 分序列，CP 分上下文，PP 分层。读取递归状态采用更保守的 latent 分片预算。PD 传输采用**完整每序列预算**，不只传主注意力选中的 tokens。

## 服务时间模型

参考 [Williams 等的 Roofline 原理（2009）](https://doi.org/10.1145/1498765.1498785)，计算 / 访存采用最大值，并增加未隐藏通信与固定开销：

`T_stage=[max(T_compute,T_memory)+(1−overlap)×T_comm]×PP_bubble + layers×layer_overhead`

主干计算用 `2×active_parameters×tokens` 代理，另加入 QK/AV、DSA/QSA 索引扫描、SWA 与线性递归运算。专家使用所选位宽对应峰值，非路由与注意力使用 BF16 峰值。专家运算增加负载不均余量。

同一微批访问专家的期望并集：

`u(B)=1−(1−K/N)^B`

假设均匀、独立路由，同微批内读取权重一次；**PP 各微批重新读取权重**，没有假设全部专家长期留在 L2。非路由参数也逐微批读取。状态读写、激活流量、附加表随机 lookup 代理单列。

TP 按每层两次环 all-reduce，EP 按 dispatch+combine×top-k，CP 计 KV / 递归边界状态，PP 计阶段边界激活传输。集体通信延迟用 `log₂(group_size)×latency_coefficient`；跨节点份额用 `max(0,1−8/G)` 代理。它不预测真实拓扑热点与拥塞。

PP 采用 `1+(PP−1)/microbatches` fill/drain 代理，最多 8 个微批。公开框架 CLI 的 TP/CP/EP 含义可能与本页抽象分组不同，本页**不生成已验证启动命令**。

## 合设与 PD

`μP=P_batch/T_P`

`μD=D_batch/(output_tokens×T_D_step)`

PD 下 `nP=ceil(λ/(u×μP))`，`nD=max(ceil(λ/(u×μD)),ceil(active_decode_slots/D_batch))`。独立 P/D 组不共享设备；小组允许占同一参考机箱的不同卡，连续设备组装箱，节点数 `ceil(total_cards/8)`。整机装卡预算与实际占用卡数分开展示。单节点 PD 使用同机链路，多节点 PD 使用跨机链路；同时检查完整状态流量是否满足共享链路预算。

合设下 P/D 缓存同时驻留；每请求工作近似为 `T_P/P_batch + O×T_D/D_batch`，据此扩容。D 服务时间按 P 工作占比减少可用时隙，再加入 prefill 分块阻塞代理。首 token 时间按 D 工作占比减少可用时隙。该模型未模拟真实调度与队列，不能预测尾延迟。

## 搜索范围与目标

G∈{1,2,4,…,128}，PP∈{1,2,4}，TP∈{1,2,4,8} 且整除 attention 头数，P 的 CP∈{1,2,4}，D 的 CP=1，attention DP≤32。P 批量∈{1,2,4,8}，D 批量∈{1,2,…,128}，均不超过规划生成槽位；实例规模与集群占用受卡数预算限制。

先剔除每 rank 容量和阶段服务时间不可行方案。PD 组合保留占用资源较少的前 120 个 P / 160 个 D 候选，再检验配比、TTFT、网络及总卡数。因此这是**明确限制范围内的候选推荐，不是全空间最优证明**。其他有效 EP tensor 分解、DP packing、调度方案、kernel、拓扑等可能更好。

最少用卡目标先按占用卡数，再按 D / 首 token 服务时间排序；低延迟目标在卡数预算内先按 D、首 token 服务时间、卡数排序；高吞吐/卡目标按含余量请求容量/占用卡数排序。效率情景同时乘 0.75 / 1 / 1.25，只是情景分析，不是置信区间。

## 可复算文件与验证

- `build-theory-data.cjs`：公开配置字段整理，来源与内容指纹。
- `deployment-theory-engine.js`：纯计算，可在 Node 中直接导入。
- `deployment-theory.js`：推荐、假设、逐步公式与情景 UI。
- JSON 导出包括全部输入、当前模型 / 硬件、原始来源、阶段候选、方案结果与公式模型版本。导出数字不转为实测。
- `check-theory.cjs`：12 组默认负载、每卡预算、设备复用、请求 / 状态网络约束、MLA复制、固定状态、PP微批读取、效率 / 长度方向、950DT峰值口径、缺失字段、非法输入与662文件备份。
- `check-theory.cjs --browser`：12组合、假设/位宽/速率修改、地址恢复、完整导出、非法输入、五种宽度、暗色主题与V3预览。
- 既有部署、历史导览、发布资源白名单和 CSP 检查继续执行。

尚未建模前缀命中、speculative decoding、异构请求、热专家、精确执行图、CPU/SSD卸载、真实P99与量化质量。所有“推荐”均需按这些限制阅读。

公开仓库说明：以上维护脚本和备份路径记录原开发过程。本仓库使用已整理的数据与 evidence 核算记录，构建不依赖外部历史备份。可运行 npm test 验证数据与公式，npm run test:browser 验证生产页面。
