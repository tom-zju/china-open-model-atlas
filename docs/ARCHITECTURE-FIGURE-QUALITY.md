# 架构术语图示质量核查

覆盖 43 个术语：36 个使用论文或官方结构图作为主图，7 个使用专门的中文教学图。共引用 29 个不同原始图文件，并为 17 个机制绘制针对性的中文图。

## 选图原则

优先论文与技术报告原图，保留图内文字与结构；从 PDF 引用时同时保留完整图注，中文逐步解读在图外单列。概念类术语没有统一“官方架构图”时，用明确注明简化范围的教学图。整体架构图用于局部模块时，标明应阅读的区域与版本，不冒充该术语的完整独立结构图。没有采用来源不清或仅有漂亮装饰的网络二手图。

## 本次重点修正

- CSA：补出 V4 的两路投影、重叠可学习压缩、独立索引与局部窗口；每条目利用 2m 源条目，有效条目数约 N/m。
- HCA：明确非重叠强压缩后稠密读取全部压缩历史，没有 DSA / Top-K。
- CSA2：原图 Figure 4 与分层索引 Figure 5；中文表逐项区分 Main Q、Main KV、Indexer K / Q、Top-K 和 SWA KV 的生成、复用与不计算。
- CED：原图 Figure 3；明确层相关全局 KV 投影、prefill 的 SWA Bounded Replay 和两阶段执行。报告名称为 CED，没有独立 CED2 依据。
- MFlashKV：使用相关 MSA2 卸载时序，明确它并非 M4 完整系统拓扑；独立中文图解释逻辑 KV、HBM 缓冲、提前索引和等待条件。
- GDN / KDA：从已有原始 PDF 重新以更高分辨率截取完整图与图注。
- 所有图：提供来源、图号 / 页码、中文读图说明、高清入口和移动端横向查看。

## 逐项记录

| 术语 | 网页主图 | 解读重点 / 处理 |
| --- | --- | --- |
| MHA | [Figure 2 · 左侧 Multi-head](https://arxiv.org/html/2305.13245v3#S2.F2) | 沿左侧的查询头向下看：每个 Q 都有自己的 K/V。 |
| GQA | [Figure 2 · MHA / GQA / MQA](https://arxiv.org/html/2305.13245v3#S2.F2) | 对比查询头与 K/V 头的共享关系。 |
| MQA | [Figure 2 · 右侧 Multi-query](https://arxiv.org/html/2305.13245v3#S2.F2) | 右侧多个查询头汇到一组 KV，但各头的读取权重仍独立。 |
| MLA | [Figure 3 · MLA 与头共享方法](https://arxiv.org/html/2405.04434v5#S2.F3) | 配合 §2.1.2、§2.1.3 与 Table 1 阅读联合压缩、位置分支及缓存口径。 |
| DSA | [Figure 2 · MLA 上的 DSA](https://arxiv.org/html/2512.02556v1#S2.F2) | 绿色路径是索引与选择，主体在选中 KV 上计算。§2.1 给出索引公式与训练阶段。 |
| CSA | [Figure 3 · CSA](https://arxiv.org/html/2606.19348v1#S2.F3) | 从底部 KV tokens 往上读，左侧是主体数据，虚线框内是索引支路。 |
| HCA | [Figure 4 · HCA](https://arxiv.org/html/2606.19348v1#S2.F4) | 与 CSA 对照：这里没有虚线索引支路，也没有 Top-K Selector。 |
| CSA2 | [Figure 4 · PDF 第 10 页](https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash/blob/314113f8a7dadb388215396ba5fbee2c610a04d6/DeepSeek_V41_Tech_Report.pdf#page=10) | 先看三个模式下方的黄色、绿色与红色块，再看上方共同的主体路径。 |
| QSA | [Figure 3 · PDF 第 5 页](https://github.com/QwenLM/Qwen3.8-Flash-Next/blob/main/tech_report.pdf#page=5) | 左侧 Compressed Lightweight Indexer 选微块，右侧 Sparse Core Attention 读取主体 KV。 |
| MSA | [Figure 1 · PDF 第 1 页](https://github.com/MiniMax-AI/MSA/blob/main/docs/MiniMaxSparseAttention.pdf#page=1) | 左图比较 Index Branch 与 Main Branch，右图展示两个 GQA 组各自选择的块。 |
| MSA2 | [Figure 1 · PDF 第 1 页](https://github.com/MiniMax-AI/MSA/blob/main/docs/MiniMax_Sparse_Attention_v2.pdf#page=1) | 左侧看提前两层的连接，中间看压缩索引，右侧看 Shared-KV 主体。 |
| SWA | [Figure 1 · Mistral 7B 的窗口示例](https://arxiv.org/html/2310.06825v1#S2.F1) | 左图是因果全连接，中图是单层滑窗，右图是多层逐步扩大的有效感受野。 |
| Global Attention | 独立中文教学图 | 全因果三角形只展示可见范围，不代表某模型一定采用未压缩 MHA。 |
| KDA | [Figure 3 · KDA / MLA 混合模型](https://arxiv.org/html/2510.26692v1#S3.F3) | 核心门控递推见 §3，Figure 3 与 §4 描述模型组合；图示实验比例不替代发布配置。 |
| GDN | [Figure 1 · GDN 模块与混合结构](https://arxiv.org/html/2412.06464v1#S3.F1) | §3.1 是门控 Delta 规则，§3.2 是分块并行；本文状态记法与网页互为转置。 |
| Lightning Attention | [Figure 3 · MiniMax-Text-01](https://arxiv.org/html/2501.08313v1#S2.F3) | 左侧显示 Lightning / Softmax 交替，右下展开 Lightning 的 Q/K/V 与输出 gate。 |
| 线性注意力 | [Figure 5 · 线性注意力示例](https://arxiv.org/html/2501.08313v1#S2.F5) | 看括号中的乘法顺序：先聚合 KᵀV，再由 Q 读出，避免显式构造 N×N 矩阵。 |
| 稀疏注意力 | [Figure 1 · 动态块稀疏示例](https://github.com/MiniMax-AI/MSA/blob/main/docs/MiniMaxSparseAttention.pdf#page=1) | 右侧块掩码给出稀疏连接的一个例子；这一类别还包括固定窗口和 token 级动态选择。 |
| Gated Attention | [Figure 1 · 门控位置与实验](https://arxiv.org/html/2505.06708v1#S1.F1) | 重点看左侧 G₁：它位于 SDPA 之后、输出映射 Wₒ 之前。 |
| Gated MLA | [Figure 2 · Kimi K3 架构示例](https://github.com/MoonshotAI/Kimi-K3/blob/main/k3_tech_report.pdf#page=3) | 看左上 Gated MLA 区域：潜在注意力读出与 sigmoid 输出 gate 是两条路径。 |
| Softmax Attention | 独立中文教学图 | 权重和为 1 针对同一次查询的候选集合，不代表所有 token 或所有层共用一组权重。 |
| QK-Norm | 独立中文教学图 | 图中的归一化位于分数计算前。L2Norm 与 RMSNorm 的定义不同，不能把所有 QK-Norm 都称作单位长度向量。 |
| CED | [Figure 3 · PDF 第 7 页](https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash/blob/314113f8a7dadb388215396ba5fbee2c610a04d6/DeepSeek_V41_Tech_Report.pdf#page=7) | 左侧是 20 层因果编码器，右侧是 20 层解码器；长箭头标出全局 KV 来源。 |
| IndexShare | [Figure 2 · IndexCache论文第3页](https://arxiv.org/pdf/2603.12201v1#page=3) | 左侧每层重算索引，右侧在F/S分支中生成或复用Top-K；主注意力与FFN在分支外。 |
| 索引池化 | 独立中文教学图 | 先看历史索引K进入压缩池，主体KV走另一条保存与读取路径；池中选择不直接复用另一层的Top-K。 |
| 候选池 | [Figure 5 · V4.1技术报告第11页](https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash/blob/314113f8a7dadb388215396ba5fbee2c610a04d6/DeepSeek_V41_Tech_Report.pdf#page=11) | 从左到右：首个Full形成较大的蓝色候选块集合，后续Reindex在其中选择绿色Top-K位置。 |
| Loop Transformer | [官方模型卡 · Loop Architecture](https://github.com/zai-org/GLM-5/blob/main/resources/model_54.png) | 从左下Prelude向上，跨到右下Pass2，再到右上Coda。绿色箭头标注缓存复用。 |
| GLM 主干 | [Figure 2 · 原始 GLM 空白填充](https://arxiv.org/html/2103.10360v2#S1.F2) | 从 (a) 遮蔽原文，读到 (b) 拆成 A/B 两部分，再看 (c) 两维位置与 (d) 掩码。 |
| Dense FFN | 独立中文教学图 | “Dense”描述前馈权重参与方式，并不否定同模型注意力或其他模块的稀疏性。 |
| MoE | [Figure 2 · DeepSeek-V3 的专家示例](https://arxiv.org/html/2412.19437v1#S2.F2) | 重点看右上 DeepSeekMoE：Router 选择蓝色专家，绿色共享专家另行计算。 |
| 路由专家 | [Figure 2 · DeepSeek-V3 的专家示例](https://arxiv.org/html/2412.19437v1#S2.F2) | 重点看右上 DeepSeekMoE：Router 选择蓝色专家，绿色共享专家另行计算。 |
| 共享专家 | [Figure 2 · DeepSeek-V3 的专家示例](https://arxiv.org/html/2412.19437v1#S2.F2) | 重点看右上绿色 Shared Expert：它独立于蓝色路由专家的 Top-K。 |
| Stable LatentMoE | [Figure 2 · 右侧 Stable LatentMoE](https://github.com/MoonshotAI/Kimi-K3/blob/main/k3_tech_report.pdf#page=3) | 沿右侧压窄的路由分支读取，和保留主干宽度的共享分支对照。 |
| 常规残差 | [Figure 1 · 左侧常规残差基线](https://arxiv.org/html/2512.24880v1#S0.F1) | 只看左侧 (a)：旧流经旁路直接加入子层新结果；中、右两图是后续扩展。 |
| AttnRes | [Figure 1 · PDF 第 1 页](https://arxiv.org/pdf/2603.15031v1#page=1) | 从左到右对照固定相加、逐来源注意力、分块来源注意力。 |
| mHC | [Figure 1 · 右侧 mHC](https://arxiv.org/html/2512.24880v1#S0.F1) | 右图的 Pre / Post / Res Mapping 分别负责读取、写回和旧残差流混合。 |
| Gated Residual | [Figure 1 · 右侧 Gated Residual](https://github.com/QwenLM/Qwen3.8-Flash-Next/blob/main/tech_report.pdf#page=2) | 重点放大右侧上下两个残差层：先看 read gate，再看 write gate。 |
| MTP | [Figure 3 · DeepSeek-V3 的 MTP](https://arxiv.org/html/2412.19437v1#S2.F3) | 左侧是主干，右侧依次是 MTP Module 1 / 2；读顶部目标位置与底部输入对齐。 |
| Engram | [Figure 1 · Engram](https://arxiv.org/html/2601.07372v1#S1.F1) | 从底部短词元片段往上读：Hash / Embedding 是查表，右上是动态门控融合。 |
| N-gram Embedding | [Figure 1 · 第 2 层 N-gram 路径](https://github.com/QwenLM/Qwen3.8-Flash-Next/blob/main/tech_report.pdf#page=2) | 看左侧底部第 2 层附近的 N-gram Embedding Layer；右侧展开的是残差，别混读。 |
| MFlashKV | [Figure 4 · 相关的 MSA2 KV 卸载时序](https://github.com/MiniMax-AI/MSA/blob/main/docs/MiniMax_Sparse_Attention_v2.pdf#page=15) | 这是 MFlashKV 所依赖的提前索引思路的论文图，不是 M4 完整系统拓扑。 |
| KV Cache | 独立中文教学图 | 新 token 追加相应历史表示，查询按可见集合读取；图中的 append 不适用于所有滚动窗口或跨层共享实现。 |
| MoonViT | 独立中文教学图 | 视觉编码器参数、连接投影和语言主干分别列出；图像 token 数由分辨率和处理策略影响。 |

## 验证范围

逐图检查论文截图的完整性、标题与图注、中文字与连线；检查全部 43 个网页术语入口、主图与补充图加载、390 / 768 / 1440 像素布局、深色主题与已有交互。针对 17 张独立 SVG 检查文字边界并查看渲染后的图。技术断言覆盖 CSA 重叠压缩、HCA 非重叠且无选择器、CSA2 所有权与 CED 局部窗口重放。

本记录不证明理论加速幅度、模型能力排名或所有推理后端均实现这些模块。论文图不改写，教学简化与具体模型配置分别标注。原图字节、尺寸、哈希及下载源文档哈希见 [term-figure-sources.json](../evidence/term-figure-sources.json)。
