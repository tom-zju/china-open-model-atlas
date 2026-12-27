# 全模型参数核查 · 2026-12-07

核查覆盖网站全部 **35 个历史代表模型**。读取官方模型卡、公开配置、相关官方报告，并对已有参数拆分做一致性检查；没有重新下载全部模型权重。所有数字以 B（10⁹ 个逻辑参数）为单位。

## 本次修改

| 模型 | 原概要（总 / 激活） | 修正后显示 | 依据 |
| --- | --- | --- | --- |
| DeepSeek LLM 67B | 67 / 67 | 67.4 / 67.4 | 官方披露 |
| ChatGLM2 6B | 6 / 6 | 6.2 / 6.2 | 配置 / 权重核算 |
| GLM-4-9B | 9 / 9 | 9.4 / 9.4 | 配置 / 权重核算 |
| Qwen 7B | 7 / 7 | 7.7 / 7.7 | 配置 / 权重核算 |
| Qwen2.5 72B | 72 / 72 | 72.7 / 72.7 | 官方披露 |
| Qwen3 8B | 8 / 8 | 8.2 / 8.2 | 官方披露 |
| MiMo 7B | 7 / 7 | 7.6 / 7.6 | 配置 / 权重核算 |

GLM-4-9B 条目是 **基座版 8K**，已修正误用 Chat 版 128K 的上下文。Qwen Next / 3.5 / 3.8 / 4 的共享专家改为 1；MiMo-7B 的约 0.2B MTP 与 Qwen3.8 的 4B MTP 在主干之外单列。型号名称保持原尺寸含义。

## 怎么读总量与激活量

Dense 没有 MoE 专家路由；按整模型参数口径，激活量与总量相同（100%）。词嵌入和输出头按完整矩阵计入，不是统计某 token 实际查到的词表行，也不等于 FLOPs 或显存。

MoE 的官方总量 / 激活量与本项目模块核算分开保存。核算包括完整词嵌入和独立输出头，路由专家按 Top-K 比例计入激活；不强迫核算合计等于官方披露值。官方值与核算值差异超过简单四舍五入时，只记录差异和边界，不虚构已经确认的逐项调和原因。条件记忆、MTP、视觉模块单列；分阶段模型的预填充 / 生成量不能由完整配置合计替代。

## ChatGLM2 与 GLM-4 的独立核算

设隐藏维度 h、层数 L、SwiGLU 中间维度 I、词表 V、查询头 Q、KV 组 G、head dimension d；两款配置均启用 QKV bias、RMSNorm、独立输出头，其他线性层无 bias。

```text
Attention = L × [h × (Qd + 2Gd) + h × Qd + (Qd + 2Gd)]
Dense FFN = L × 3hI
Embedding + Output = 2hV
RMSNorm = (2L + 1)h
Total = Attention + Dense FFN + Embedding/Output + RMSNorm
```

| 项目 | ChatGLM2-6B | GLM-4-9B 基座 |
| --- | --- | --- |
| h / I / Q / G / d | 4096 / 13696 / 32 / 2 / 128 | 相同 |
| L / V | 28 / 65024 | 40 / 151552 |
| 可学习参数精确合计 | 6,243,584,000 | 9,399,951,360 |
| 页面显示 / B | 6.2 | 9.4 |

GLM-4 官方模型 API 的 safetensors 总数为 9,399,951,392 个 BF16 元素，减去非学习的 32 个 `rotary_pos_emb.inv_freq` 缓冲元素，与上述合计一致；索引中 `total_size = 18,799,902,784` 字节也一致。ChatGLM2 本次没有取得同口径独立权重总数，所以标为配置核算。原始形状与计算记录见 [参数拆分证据](../evidence/parameter-weight-audit.json)，本次来源摘要、SHA-256 和核查结果见 [机器可读核查记录](../evidence/parameter-review-2026-12-07.json)。

## 全部代表模型

“核算激活”采用本项目完整矩阵口径；主干以外的参数不直接相加进每 token 激活。下表保留更多位数供核对，网页概要最多一位小数。

| 模型 | 概要总 / 激活（B） | 主干核算总 / 激活（B） | 概要依据 |
| --- | --- | --- | --- |
| [DeepSeek LLM 67B](#ds-llm) | 67.4 / 67.4 | 67.425 / 67.425 | 官方披露 |
| [DeepSeekMoE 16B](#ds-moe) | 16.4 / 2.8 | 16.3757 / 2.8287 | 官方披露 |
| [DeepSeek V2](#ds-v2) | 236 / 21 | 235.7414 / 21.3758 | 官方披露 |
| [DeepSeek V3](#ds-v3) | 671 / 37 | 671.0264 / 37.5523 | 官方披露 |
| [DeepSeek R1](#ds-r1) | 671 / 37 | 671.0264 / 37.5523 | 官方披露 |
| [DeepSeek V3.2](#ds-v32) | 671 / 37 | 671.8779 / 38.4038 | 系列标称 · 待专项复核 |
| [DeepSeek V4 Flash](#ds-v4) | 284 / 13 | 284.3346 / 13.802 | 官方披露 |
| [DeepSeek V4 Pro](#ds-v4-pro) | 1,600 / 49 | 1,572.9995 / 49.7814 | 官方披露 |
| [DeepSeek V4.1 Flash](#ds-v41) | 552 / 16（预填充 8） | 552.0514 / — | 官方披露 |
| [Moonlight 16B-A3B](#moonlight) | 16 / 3 | 15.9601 / 2.9148 | 官方披露 |
| [Kimi K2](#kimi-k2) | 1,000 / 32 | 1,026.4082 / 32.8615 | 官方披露 |
| [Kimi Linear 48B-A3B](#kimi-linear) | 48 / 3 | 49.1227 / 3.4845 | 官方披露 |
| [Kimi K2.5](#kimi-k25) | 1,000 / 32 | 1,026.4082 / 32.8615 | 官方披露 |
| [Kimi K3](#kimi-k3) | 2,800 / 104 | 2,779.4845 / 105.364 | 官方披露 |
| [GLM-130B](#glm130) | 130 / 130 | 128.6978 / 128.6978 | 官方披露 |
| [ChatGLM2 6B](#chatglm2) | 6.2436 / 6.2436 | 6.2436 / 6.2436 | 配置 / 权重核算 |
| [GLM-4-9B](#glm4) | 9.4 / 9.4 | 9.4 / 9.4 | 配置 / 权重核算 |
| [GLM-4.5](#glm45) | 355 / 32 | 352.7978 / 33.6323 | 官方披露 |
| [GLM-5](#glm5) | 744 / 40 | 743.9112 / 41.7847 | 官方披露 |
| [GLM-5.3 Flash](#glm53flash) | 320 / 18 | 313.3268 / 17.3767 | 官方披露 |
| [Qwen 7B](#qwen7) | 7.7213 / 7.7213 | 7.7213 / 7.7213 | 配置 / 权重核算 |
| [Qwen2.5 72B](#qwen25) | 72.7 / 72.7 | 72.7054 / 72.7054 | 官方披露 |
| [Qwen3 235B-A22B](#qwen3) | 235 / 22 | 235.0936 / 22.1908 | 官方披露 |
| [Qwen3 8B](#qwen3-8b) | 8.2 / 8.2 | 8.1907 / 8.1907 | 官方披露 |
| [Qwen3 Next 80B-A3B](#qwen-next) | 80 / 3 | 79.6744 / 3.8749 | 官方披露 |
| [Qwen3.5 397B-A17B](#qwen35) | 397 / 17 | 396.3464 / 17.349 | 官方披露 |
| [Qwen3.8 Flash Next](#qwen38next) | 125 / 6 | 125.7437 / 7.307 | 官方披露 |
| [Qwen4 35B-A3B](#qwen4) | 35 / 3 | 35.0376 / 3.832 | 官方披露 |
| [MiniMax Text-01](#minimax01) | 456 / 45.9 | 456.0897 / 48.4033 | 官方披露 |
| [MiniMax M1](#minimaxm1) | 456 / 45.9 | 456.0897 / 48.4033 | 官方披露 |
| [MiniMax M2](#minimaxm2) | 230 / 10 | 228.6893 / 11.0301 | 官方披露 |
| [MiniMax M3](#minimaxm3) | 428 / 23 | 426.1746 / 25.9625 | 官方披露 |
| [MiMo 7B](#mimo7) | 7.6226 / 7.6226 | 7.6226 / 7.6226 | 配置 / 权重核算 |
| [MiMo V2 Flash](#mimoflash) | 309 / 15 | 308.7788 / 15.4459 | 官方披露 |
| [MiniMax M4](#minimaxm4) | 2,740 / 66 | — / — | 官方披露 |

## 逐模型依据与边界

<a id="ds-llm"></a>

### DeepSeek LLM 67B

67B 为型号档位；官方 DeepSeekMoE 报告 Table 6 明确列出 Dense DeepSeek 67B 的总量与激活量均为 67.4B。配置核算约 67.4250B。

- [规模依据](https://arxiv.org/pdf/2401.06066.pdf#page=23)：# Total Params / # Activated Params: DeepSeek 67B (Dense) 67.4B / 67.4B (Table 6).
- [官方模型卡 / 发布资料](https://huggingface.co/deepseek-ai/deepseek-llm-67b-base/resolve/main/README.md)，本次读取状态 200；原内容 SHA-256 记录于核查 JSON。
- [官方配置](https://huggingface.co/deepseek-ai/deepseek-llm-67b-base/blob/main/config.json)与已保存配置内容一致；层数、隐藏维度和配置明确披露的专家字段已对照。

<a id="ds-moe"></a>

### DeepSeekMoE 16B

总量与每 token 激活量采用官方披露口径；模块合计按公开配置及权重形状另行核算，完整词嵌入、输出头、辅助模块边界可能与披露口径不同。两套数值不强行对齐。

- [规模依据](https://arxiv.org/pdf/2401.06066.pdf#page=15)：Under our configuration, DeepSeekMoE 16B has approximately 16.4B total parameters, with the number of activated parameters around 2.8B.
- [官方模型卡 / 发布资料](https://huggingface.co/deepseek-ai/deepseek-moe-16b-base/resolve/main/README.md)，本次读取状态 200；原内容 SHA-256 记录于核查 JSON。
- [官方配置](https://huggingface.co/deepseek-ai/deepseek-moe-16b-base/blob/main/config.json)与已保存配置内容一致；层数、隐藏维度和配置明确披露的专家字段已对照。

<a id="ds-v2"></a>

### DeepSeek V2

总量与每 token 激活量采用官方披露口径；模块合计按公开配置及权重形状另行核算，完整词嵌入、输出头、辅助模块边界可能与披露口径不同。两套数值不强行对齐。

- [规模依据](https://huggingface.co/deepseek-ai/DeepSeek-V2/blob/main/README.md)：It comprises 236B total parameters, of which 21B are activated for each token.
- [官方模型卡 / 发布资料](https://huggingface.co/deepseek-ai/DeepSeek-V2/resolve/main/README.md)，本次读取状态 200；原内容 SHA-256 记录于核查 JSON。
- [官方配置](https://huggingface.co/deepseek-ai/DeepSeek-V2/blob/main/config.json)与已保存配置内容一致；层数、隐藏维度和配置明确披露的专家字段已对照。

<a id="ds-v3"></a>

### DeepSeek V3

总量与每 token 激活量采用官方披露口径；模块合计按公开配置及权重形状另行核算，完整词嵌入、输出头、辅助模块边界可能与披露口径不同。两套数值不强行对齐。

- [规模依据](https://huggingface.co/deepseek-ai/DeepSeek-V3/blob/main/README.md)：671B total parameters with 37B activated for each token.
- [官方模型卡 / 发布资料](https://huggingface.co/deepseek-ai/DeepSeek-V3/resolve/main/README.md)，本次读取状态 200；原内容 SHA-256 记录于核查 JSON。
- [官方配置](https://huggingface.co/deepseek-ai/DeepSeek-V3/blob/main/config.json)与已保存配置内容一致；层数、隐藏维度和配置明确披露的专家字段已对照。

<a id="ds-r1"></a>

### DeepSeek R1

总量与每 token 激活量采用官方披露口径；模块合计按公开配置及权重形状另行核算，完整词嵌入、输出头、辅助模块边界可能与披露口径不同。两套数值不强行对齐。

- [规模依据](https://huggingface.co/deepseek-ai/DeepSeek-R1/blob/main/README.md)：DeepSeek-R1 | 671B | 37B | 128K (Model Downloads table).
- [官方模型卡 / 发布资料](https://huggingface.co/deepseek-ai/DeepSeek-R1/resolve/main/README.md)，本次读取状态 200；原内容 SHA-256 记录于核查 JSON。
- [官方配置](https://huggingface.co/deepseek-ai/DeepSeek-R1/blob/main/config.json)与已保存配置内容一致；层数、隐藏维度和配置明确披露的专家字段已对照。

<a id="ds-v32"></a>

### DeepSeek V3.2

671B / 37B 是沿用 V3 系列的标称参考规模。本次读取的 V3.2 模型卡与报告未重新单列这组总量 / 激活量；DSA 新增索引参数已计入本页主干核算（约 671.9B / 38.4B）。参考值不能当作已独立验证的精确官方数字。

- [规模依据](https://huggingface.co/deepseek-ai/DeepSeek-V3.2/blob/main/assets/paper.pdf)：DeepSeek-V3.2 uses exactly the same architecture as DeepSeek-V3.2-Exp. Compared with DeepSeek-V3.1-Terminus ... the only architectural modification ... is the introduction of DeepSeek Sparse Attention (DSA). No independent 671B / 37B disclosure located in the reviewed card/report.
- [官方模型卡 / 发布资料](https://huggingface.co/deepseek-ai/DeepSeek-V3.2/resolve/main/README.md)，本次读取状态 200；原内容 SHA-256 记录于核查 JSON。
- [官方配置](https://huggingface.co/deepseek-ai/DeepSeek-V3.2/blob/main/config.json)与已保存配置内容一致；层数、隐藏维度和配置明确披露的专家字段已对照。

<a id="ds-v4"></a>

### DeepSeek V4 Flash

总量与每 token 激活量采用官方披露口径；模块合计按公开配置及权重形状另行核算，完整词嵌入、输出头、辅助模块边界可能与披露口径不同。两套数值不强行对齐。

- [规模依据](https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash/blob/main/README.md)：DeepSeek-V4-Flash with 284B parameters (13B activated).
- [官方模型卡 / 发布资料](https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash/resolve/main/README.md)，本次读取状态 200；原内容 SHA-256 记录于核查 JSON。
- [官方配置](https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash/blob/main/config.json)与已保存配置内容一致；层数、隐藏维度和配置明确披露的专家字段已对照。

<a id="ds-v4-pro"></a>

### DeepSeek V4 Pro

总量与每 token 激活量采用官方披露口径；模块合计按公开配置及权重形状另行核算，完整词嵌入、输出头、辅助模块边界可能与披露口径不同。两套数值不强行对齐。

- [规模依据](https://huggingface.co/deepseek-ai/DeepSeek-V4-Pro/blob/main/README.md)：DeepSeek-V4-Pro with 1.6T parameters (49B activated).
- [官方模型卡 / 发布资料](https://huggingface.co/deepseek-ai/DeepSeek-V4-Pro/resolve/main/README.md)，本次读取状态 200；原内容 SHA-256 记录于核查 JSON。
- [官方配置](https://huggingface.co/deepseek-ai/DeepSeek-V4-Pro/blob/main/config.json)与已保存配置内容一致；层数、隐藏维度和配置明确披露的专家字段已对照。

<a id="ds-v41"></a>

### DeepSeek V4.1 Flash

官方披露 552B 主干；预填充 8B、生成 16B 分阶段记录。196B Engram 记忆在主干之外单列，不能把完整配置的专家路径合计当作分阶段实际激活量。

- [规模依据](https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash/blob/main/README.md)：552B backbone parameters; Engram conditional memory (196B parameters); # Activated Params: 8B / 16B.
- [官方模型卡 / 发布资料](https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash/resolve/main/README.md)，本次读取状态 200；原内容 SHA-256 记录于核查 JSON。
- [官方配置](https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash/blob/main/config.json)与已保存配置内容一致；层数、隐藏维度和配置明确披露的专家字段已对照。

<a id="moonlight"></a>

### Moonlight 16B-A3B

概要采用官方下载表的 16B / 3B；同一模型卡的评测表使用不含词嵌入的 15.29B / 2.24B，两张表口径不同。

- [规模依据](https://huggingface.co/moonshotai/Moonlight-16B-A3B/blob/main/README.md)：Moonlight-16B-A3B | 16B | 3B | 8K. The reported parameter counts [in evaluation tables] exclude the embedding parameters.
- [官方模型卡 / 发布资料](https://huggingface.co/moonshotai/Moonlight-16B-A3B/resolve/main/README.md)，本次读取状态 200；原内容 SHA-256 记录于核查 JSON。
- [官方配置](https://huggingface.co/moonshotai/Moonlight-16B-A3B/blob/main/config.json)与已保存配置内容一致；层数、隐藏维度和配置明确披露的专家字段已对照。

<a id="kimi-k2"></a>

### Kimi K2

总量与每 token 激活量采用官方披露口径；模块合计按公开配置及权重形状另行核算，完整词嵌入、输出头、辅助模块边界可能与披露口径不同。两套数值不强行对齐。

- [规模依据](https://huggingface.co/moonshotai/Kimi-K2-Instruct/blob/main/README.md)：Total Parameters: 1T; Activated Parameters: 32B.
- [官方模型卡 / 发布资料](https://huggingface.co/moonshotai/Kimi-K2-Instruct/resolve/main/README.md)，本次读取状态 200；原内容 SHA-256 记录于核查 JSON。
- [官方配置](https://huggingface.co/moonshotai/Kimi-K2-Instruct/blob/main/config.json)与已保存配置内容一致；层数、隐藏维度和配置明确披露的专家字段已对照。

<a id="kimi-linear"></a>

### Kimi Linear 48B-A3B

总量与每 token 激活量采用官方披露口径；模块合计按公开配置及权重形状另行核算，完整词嵌入、输出头、辅助模块边界可能与披露口径不同。两套数值不强行对齐。

- [规模依据](https://huggingface.co/moonshotai/Kimi-Linear-48B-A3B-Instruct/blob/main/README.md)：Kimi-Linear-Instruct | 48B | 3B | 1M.
- [官方模型卡 / 发布资料](https://huggingface.co/moonshotai/Kimi-Linear-48B-A3B-Instruct/resolve/main/README.md)，本次读取状态 200；原内容 SHA-256 记录于核查 JSON。
- [官方配置](https://huggingface.co/moonshotai/Kimi-Linear-48B-A3B-Instruct/blob/main/config.json)与已保存配置内容一致；层数、隐藏维度和配置明确披露的专家字段已对照。

<a id="kimi-k25"></a>

### Kimi K2.5

模型卡披露 1T / 32B；语言主干与 400M 视觉编码器分别统计，视觉参数不填入语言主干组成条。

- [规模依据](https://huggingface.co/moonshotai/Kimi-K2.5/blob/main/README.md)：Total Parameters: 1T; Activated Parameters: 32B; Parameters of Vision Encoder: 400M.
- [官方模型卡 / 发布资料](https://huggingface.co/moonshotai/Kimi-K2.5/resolve/main/README.md)，本次读取状态 200；原内容 SHA-256 记录于核查 JSON。
- [官方配置](https://huggingface.co/moonshotai/Kimi-K2.5/blob/main/config.json)与已保存配置内容一致；层数、隐藏维度和配置明确披露的专家字段已对照。

<a id="kimi-k3"></a>

### Kimi K3

模型卡披露 2.8T / 104B；Stable LatentMoE 按潜在专家维度核算，401M 视觉编码器在主干之外。报告披露规模与完整矩阵核算分别保留。

- [规模依据](https://huggingface.co/moonshotai/Kimi-K3/blob/main/README.md)：Total Parameters: 2.8T; Activated Parameters: 104B; Number of Shared Experts: 2; Parameters of Vision Encoder: 401M.
- [官方模型卡 / 发布资料](https://huggingface.co/moonshotai/Kimi-K3/resolve/main/README.md)，本次读取状态 200；原内容 SHA-256 记录于核查 JSON。
- [官方配置](https://huggingface.co/moonshotai/Kimi-K3/blob/main/config.json)与已保存配置内容一致；层数、隐藏维度和配置明确披露的专家字段已对照。

<a id="glm130"></a>

### GLM-130B

官方披露 130B Dense 规模；归一化官方配置估算约 128.7B，本次没有独立完整权重计数，不将估算值冒充更精确的官方总量。

- [规模依据](https://github.com/zai-org/GLM-130B)：GLM-130B is an open bilingual (English & Chinese) bidirectional dense model with 130 billion parameters.
- [官方模型卡 / 发布资料](https://raw.githubusercontent.com/zai-org/GLM-130B/main/README.md)，本次读取状态 200；原内容 SHA-256 记录于核查 JSON。

<a id="chatglm2"></a>

### ChatGLM2 6B

型号 6B 为命名档位；官方配置与实现核算为 6.243584B，页面显示 6.2B。28 层、4096 隐藏维度、65024 词表，词嵌入与输出头不共享。未获取独立 safetensors 总数，因此这里明确标为配置核算。

- [规模依据](https://huggingface.co/zai-org/chatglm2-6b/blob/main/config.json)：num_layers=28; hidden_size=4096; ffn_hidden_size=13696; padded_vocab_size=65024; multi_query_group_num=2; tie_word_embeddings=false (configuration).
- [官方模型卡 / 发布资料](https://huggingface.co/zai-org/chatglm2-6b/resolve/main/README.md)，本次读取状态 200；原内容 SHA-256 记录于核查 JSON。
- [官方配置](https://huggingface.co/zai-org/chatglm2-6b/blob/main/config.json)与已保存配置内容一致；层数、隐藏维度和配置明确披露的专家字段已对照。

<a id="glm4"></a>

### GLM-4-9B

这里收录 GLM-4-9B 基座模型。配置与权重形状核算为 9.39995136B，显示 9.4B；官方权重元数据计入的额外 32 个旋转频率缓冲元素不属于可学习参数。40 层、4096 隐藏维度、151552 词表，独立输出头。

- [规模依据](https://huggingface.co/zai-org/glm-4-9b/blob/main/model.safetensors.index.json)：本仓库是 GLM-4-9B 的基座版本，支持`8K`上下文长度。
- [官方模型卡 / 发布资料](https://huggingface.co/zai-org/glm-4-9b/resolve/main/README.md)，本次读取状态 200；原内容 SHA-256 记录于核查 JSON。
- [官方配置](https://huggingface.co/zai-org/glm-4-9b/blob/main/config.json)与已保存配置内容一致；层数、隐藏维度和配置明确披露的专家字段已对照。
- 上下文修正：131072 → 8192 tokens。

<a id="glm45"></a>

### GLM-4.5

总量与每 token 激活量采用官方披露口径；模块合计按公开配置及权重形状另行核算，完整词嵌入、输出头、辅助模块边界可能与披露口径不同。两套数值不强行对齐。

- [规模依据](https://huggingface.co/zai-org/GLM-4.5/blob/main/README.md)：GLM-4.5 has 355 billion total parameters with 32 billion active parameters.
- [官方模型卡 / 发布资料](https://huggingface.co/zai-org/GLM-4.5/resolve/main/README.md)，本次读取状态 200；原内容 SHA-256 记录于核查 JSON。
- [官方配置](https://huggingface.co/zai-org/GLM-4.5/blob/main/config.json)与已保存配置内容一致；层数、隐藏维度和配置明确披露的专家字段已对照。

<a id="glm5"></a>

### GLM-5

总量与每 token 激活量采用官方披露口径；模块合计按公开配置及权重形状另行核算，完整词嵌入、输出头、辅助模块边界可能与披露口径不同。两套数值不强行对齐。

- [规模依据](https://huggingface.co/zai-org/GLM-5/blob/main/README.md)：GLM-5 scales from 355B parameters (32B active) to 744B parameters (40B active).
- [官方模型卡 / 发布资料](https://huggingface.co/zai-org/GLM-5/resolve/main/README.md)，本次读取状态 200；原内容 SHA-256 记录于核查 JSON。
- [官方配置](https://huggingface.co/zai-org/GLM-5/blob/main/config.json)与已保存配置内容一致；层数、隐藏维度和配置明确披露的专家字段已对照。

<a id="glm53flash"></a>

### GLM-5.3 Flash

总量与每 token 激活量采用官方披露口径；模块合计按公开配置及权重形状另行核算，完整词嵌入、输出头、辅助模块边界可能与披露口径不同。两套数值不强行对齐。

- [规模依据](https://huggingface.co/zai-org/GLM-5.3-Flash/blob/main/README.md)：With 320B total parameters and just 18B active parameters.
- [官方模型卡 / 发布资料](https://huggingface.co/zai-org/GLM-5.3-Flash/resolve/main/README.md)，本次读取状态 200；原内容 SHA-256 记录于核查 JSON。
- [官方配置](https://huggingface.co/zai-org/GLM-5.3-Flash/blob/main/config.json)与已保存配置内容一致；层数、隐藏维度和配置明确披露的专家字段已对照。

<a id="qwen7"></a>

### Qwen 7B

7B 为型号档位；当前公开权重的完整可学习参数为 7.721324544B，显示 7.7B。词嵌入与独立输出头均计入，权重元数据与张量形状核算一致。

- [规模依据](https://huggingface.co/Qwen/Qwen-7B/blob/main/model.safetensors.index.json)：safetensors: parameters BF16=7721324544; total=7721324544 (official model API).
- [官方模型卡 / 发布资料](https://huggingface.co/Qwen/Qwen-7B/resolve/main/README.md)，本次读取状态 200；原内容 SHA-256 记录于核查 JSON。
- [官方配置](https://huggingface.co/Qwen/Qwen-7B/blob/main/config.json)与已保存配置内容一致；层数、隐藏维度和配置明确披露的专家字段已对照。

<a id="qwen25"></a>

### Qwen2.5 72B

型号 72B 为尺寸名称；本条目对应的 Qwen2.5-72B-Instruct 模型卡明确披露 72.7B 总参数（不含词嵌入口径为 70.0B）。概要采用 72.7B，模块核算约 72.7054B。

- [规模依据](https://huggingface.co/Qwen/Qwen2.5-72B-Instruct/blob/main/README.md)：Number of Parameters: 72.7B; Number of Paramaters (Non-Embedding): 70.0B.
- [官方模型卡 / 发布资料](https://huggingface.co/Qwen/Qwen2.5-72B-Instruct/resolve/main/README.md)，本次读取状态 200；原内容 SHA-256 记录于核查 JSON。
- [官方配置](https://huggingface.co/Qwen/Qwen2.5-72B-Instruct/blob/main/config.json)与已保存配置内容一致；层数、隐藏维度和配置明确披露的专家字段已对照。

<a id="qwen3"></a>

### Qwen3 235B-A22B

总量与每 token 激活量采用官方披露口径；模块合计按公开配置及权重形状另行核算，完整词嵌入、输出头、辅助模块边界可能与披露口径不同。两套数值不强行对齐。

- [规模依据](https://huggingface.co/Qwen/Qwen3-235B-A22B/blob/main/README.md)：Number of Parameters: 235B in total and 22B activated.
- [官方模型卡 / 发布资料](https://huggingface.co/Qwen/Qwen3-235B-A22B/resolve/main/README.md)，本次读取状态 200；原内容 SHA-256 记录于核查 JSON。
- [官方配置](https://huggingface.co/Qwen/Qwen3-235B-A22B/blob/main/config.json)与已保存配置内容一致；层数、隐藏维度和配置明确披露的专家字段已对照。

<a id="qwen3-8b"></a>

### Qwen3 8B

型号 8B 为尺寸名称；模型卡明确披露总参数 8.2B，不含词嵌入为 6.95B。概要采用 8.2B，完整主干矩阵核算约 8.1907B。

- [规模依据](https://huggingface.co/Qwen/Qwen3-8B/blob/main/README.md)：Number of Parameters: 8.2B; Number of Paramaters (Non-Embedding): 6.95B.
- [官方模型卡 / 发布资料](https://huggingface.co/Qwen/Qwen3-8B/resolve/main/README.md)，本次读取状态 200；原内容 SHA-256 记录于核查 JSON。
- [官方配置](https://huggingface.co/Qwen/Qwen3-8B/blob/main/config.json)与已保存配置内容一致；层数、隐藏维度和配置明确披露的专家字段已对照。

<a id="qwen-next"></a>

### Qwen3 Next 80B-A3B

总量与每 token 激活量采用官方披露口径；模块合计按公开配置及权重形状另行核算，完整词嵌入、输出头、辅助模块边界可能与披露口径不同。两套数值不强行对齐。

- [规模依据](https://huggingface.co/Qwen/Qwen3-Next-80B-A3B-Instruct/blob/main/README.md)：Number of Parameters: 80B in total and 3B activated; shared_expert_intermediate_size=512 (configuration).
- [官方模型卡 / 发布资料](https://huggingface.co/Qwen/Qwen3-Next-80B-A3B-Instruct/resolve/main/README.md)，本次读取状态 200；原内容 SHA-256 记录于核查 JSON。
- [官方配置](https://huggingface.co/Qwen/Qwen3-Next-80B-A3B-Instruct/blob/main/config.json)与已保存配置内容一致；层数、隐藏维度和配置明确披露的专家字段已对照。

<a id="qwen35"></a>

### Qwen3.5 397B-A17B

总量与每 token 激活量采用官方披露口径；模块合计按公开配置及权重形状另行核算，完整词嵌入、输出头、辅助模块边界可能与披露口径不同。两套数值不强行对齐。

- [规模依据](https://huggingface.co/Qwen/Qwen3.5-397B-A17B/blob/main/README.md)：Number of Parameters: 397B in total and 17B activated; Number of Activated Experts: 10 Routed + 1 Shared.
- [官方模型卡 / 发布资料](https://huggingface.co/Qwen/Qwen3.5-397B-A17B/resolve/main/README.md)，本次读取状态 200；原内容 SHA-256 记录于核查 JSON。
- [官方配置](https://huggingface.co/Qwen/Qwen3.5-397B-A17B/blob/main/config.json)与已保存配置内容一致；层数、隐藏维度和配置明确披露的专家字段已对照。

<a id="qwen38next"></a>

### Qwen3.8 Flash Next

官方披露主模型 125B / 激活 6B，另有 51B N-gram 与 4B MTP；主干、记忆和辅助预测分开统计。1 个共享专家由模型卡与配置的 shared_expert_intermediate_size 对照确认。

- [规模依据](https://huggingface.co/Qwen/Qwen3.8-Flash-Next/blob/main/README.md)：Number of Parameters: 125B with 6B activated, plus 51B n-gram embedding and 4B MTP; 10 Routed + 1 Shared.
- [官方模型卡 / 发布资料](https://huggingface.co/Qwen/Qwen3.8-Flash-Next/resolve/main/README.md)，本次读取状态 200；原内容 SHA-256 记录于核查 JSON。
- [官方配置](https://huggingface.co/Qwen/Qwen3.8-Flash-Next/blob/main/config.json)与已保存配置内容一致；层数、隐藏维度和配置明确披露的专家字段已对照。

<a id="qwen4"></a>

### Qwen4 35B-A3B

官方披露主模型 35B / 激活 3B，另有 20B N-gram 与 2B MTP。1 个共享专家单列；记忆与 MTP 不纳入主干参数分母。

- [规模依据](https://huggingface.co/Qwen/Qwen4-35B-A3B/blob/main/README.md)：Number of Parameters: 35B with 3B activated, plus 20B n-gram embedding and 2B MTP; 8 Routed + 1 Shared.
- [官方模型卡 / 发布资料](https://huggingface.co/Qwen/Qwen4-35B-A3B/resolve/main/README.md)，本次读取状态 200；原内容 SHA-256 记录于核查 JSON。
- [官方配置](https://huggingface.co/Qwen/Qwen4-35B-A3B/blob/main/config.json)与已保存配置内容一致；层数、隐藏维度和配置明确披露的专家字段已对照。

<a id="minimax01"></a>

### MiniMax Text-01

总量与每 token 激活量采用官方披露口径；模块合计按公开配置及权重形状另行核算，完整词嵌入、输出头、辅助模块边界可能与披露口径不同。两套数值不强行对齐。

- [规模依据](https://huggingface.co/MiniMaxAI/MiniMax-Text-01/blob/main/README.md)：Total Parameters: 456B; Activated Parameters per Token: 45.9B.
- [官方模型卡 / 发布资料](https://huggingface.co/MiniMaxAI/MiniMax-Text-01/resolve/main/README.md)，本次读取状态 200；原内容 SHA-256 记录于核查 JSON。
- [官方配置](https://huggingface.co/MiniMaxAI/MiniMax-Text-01/blob/main/config.json)与已保存配置内容一致；层数、隐藏维度和配置明确披露的专家字段已对照。

<a id="minimaxm1"></a>

### MiniMax M1

总量与每 token 激活量采用官方披露口径；模块合计按公开配置及权重形状另行核算，完整词嵌入、输出头、辅助模块边界可能与披露口径不同。两套数值不强行对齐。

- [规模依据](https://huggingface.co/MiniMaxAI/MiniMax-M1-80k/blob/main/README.md)：which contains a total of 456 billion parameters with 45.9 billion parameters activated.
- [官方模型卡 / 发布资料](https://huggingface.co/MiniMaxAI/MiniMax-M1-80k/resolve/main/README.md)，本次读取状态 200；原内容 SHA-256 记录于核查 JSON。
- [官方配置](https://huggingface.co/MiniMaxAI/MiniMax-M1-80k/blob/main/config.json)与已保存配置内容一致；层数、隐藏维度和配置明确披露的专家字段已对照。

<a id="minimaxm2"></a>

### MiniMax M2

总量与每 token 激活量采用官方披露口径；模块合计按公开配置及权重形状另行核算，完整词嵌入、输出头、辅助模块边界可能与披露口径不同。两套数值不强行对齐。

- [规模依据](https://huggingface.co/MiniMaxAI/MiniMax-M2/blob/main/README.md)：230 billion total parameters with 10 billion active parameters.
- [官方模型卡 / 发布资料](https://huggingface.co/MiniMaxAI/MiniMax-M2/resolve/main/README.md)，本次读取状态 200；原内容 SHA-256 记录于核查 JSON。
- [官方配置](https://huggingface.co/MiniMaxAI/MiniMax-M2/blob/main/config.json)与已保存配置内容一致；层数、隐藏维度和配置明确披露的专家字段已对照。

<a id="minimaxm3"></a>

### MiniMax M3

总量与每 token 激活量采用官方披露口径；模块合计按公开配置及权重形状另行核算，完整词嵌入、输出头、辅助模块边界可能与披露口径不同。两套数值不强行对齐。

- [规模依据](https://huggingface.co/MiniMaxAI/MiniMax-M3/blob/main/README.md)：It has ~428B parameters and ~23B activated parameters.
- [官方模型卡 / 发布资料](https://huggingface.co/MiniMaxAI/MiniMax-M3/resolve/main/README.md)，本次读取状态 200；原内容 SHA-256 记录于核查 JSON。
- [官方配置](https://huggingface.co/MiniMaxAI/MiniMax-M3/blob/main/config.json)与已保存配置内容一致；层数、隐藏维度和配置明确披露的专家字段已对照。

<a id="mimo7"></a>

### MiMo 7B

7B 为型号档位；当前 RL 权重的语言主干为 7.622619136B，显示 7.6B。另含 0.2107904B MTP；完整发布权重为 7.833409536B，主干与 MTP 分别列出。

- [规模依据](https://huggingface.co/XiaomiMiMo/MiMo-7B-RL/blob/main/model.safetensors.index.json)：Official model API: 7833409536 BF16 elements; weight shape audit excludes 210790400 MTP parameters to give 7622619136 main parameters.
- [官方模型卡 / 发布资料](https://huggingface.co/XiaomiMiMo/MiMo-7B-RL/resolve/main/README.md)，本次读取状态 200；原内容 SHA-256 记录于核查 JSON。
- [官方配置](https://huggingface.co/XiaomiMiMo/MiMo-7B-RL/blob/main/config.json)与已保存配置内容一致；层数、隐藏维度和配置明确披露的专家字段已对照。

<a id="mimoflash"></a>

### MiMo V2 Flash

总量与每 token 激活量采用官方披露口径；模块合计按公开配置及权重形状另行核算，完整词嵌入、输出头、辅助模块边界可能与披露口径不同。两套数值不强行对齐。

- [规模依据](https://huggingface.co/XiaomiMiMo/MiMo-V2-Flash/blob/main/README.md)：309B total parameters and 15B active parameters.
- [官方模型卡 / 发布资料](https://huggingface.co/XiaomiMiMo/MiMo-V2-Flash/resolve/main/README.md)，本次读取状态 200；原内容 SHA-256 记录于核查 JSON。
- [官方配置](https://huggingface.co/XiaomiMiMo/MiMo-V2-Flash/blob/main/config.json)与已保存配置内容一致；层数、隐藏维度和配置明确披露的专家字段已对照。

<a id="minimaxm4"></a>

### MiniMax M4

官方技术资料披露 2.74T / 66B；截至本次快照权重仍待发布，只能确认披露规模，不能完成独立配置或张量拆分核算。

- [规模依据](https://github.com/MiniMax-AI/MiniMax-M4)：2.74T total parameters, 66B active parameters per token, and a 1M-token context window.
- [官方模型卡 / 发布资料](https://raw.githubusercontent.com/MiniMax-AI/MiniMax-M4/main/README.md)，本次读取状态 200；原内容 SHA-256 记录于核查 JSON。

## 核查限制

这是来源与结构一致性核查，不是所有 checkpoint 的完整权重认证。GLM-130B 使用归一化配置估算；ChatGLM2 缺独立 safetensors 总数。V3.2 的系列标称仍待独立数字披露；MiniMax M4 无公开权重配置。其余已发布模型的拆分沿用已有的配置与抽样张量形状证据，并复核与当前配置一致；没有将抽样验证描述为全量张量验证。


<a id="glm54"></a>
### GLM-5.4（2026-12-25 补充核验）

官方名称为 GLM-5.4，未找到 GLM-5.4 Flash 的官方权重仓库。[官方模型表](https://github.com/zai-org/GLM-5/blob/main/README.md)披露 744B-A40B；[模型卡](https://huggingface.co/zai-org/GLM-5.4)说明 Loop Transformer。

78 个独立主干层分为 Prelude 26、Loop 28、Coda 24；Loop 两遍共享权重，逻辑执行深度为 106 层。第二遍使用第一遍的 latent KV 与 Top-K，并读取本遍的 128-token SWA。两遍执行不增加同一组权重的存储参数，但增加计算与状态。

按公开索引及 6 个抽样 safetensors 文件头的形状类核算，主干为 743.377012994B；另有约 0.655907840B 视觉模块与 9.952920320B 附加预测层。模型中第 78 号附加层不计入 0–77 主干；量化尺度和校正缓冲不算可学习参数。核算没有读取全部 282 个文件头，同类形状复用属于明确方法边界。

完整矩阵加 Top-K 的唯一权重激活估算为 41.250523394B，与官方 40B 分别展示。循环路径的实际 FLOPs 不能由这个数直接推导；激活组成条暂不作为完整阶段结果展示。

配置与来源：[config.json](https://huggingface.co/zai-org/GLM-5.4/blob/main/config.json)；[权重索引](https://huggingface.co/zai-org/GLM-5.4/blob/main/model.safetensors.index.json)；[核算记录](../evidence/glm54-parameter-review.json)。此前 35 个节点的核验日期保持原值，本节点独立记录本次核验。
