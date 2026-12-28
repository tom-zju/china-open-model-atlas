# 索引、选择与复用

模型谱系在「注意力与缓存」下增加子层，分别说明索引计算、跨层选择共享、池化与搜索域限制。基础注意力名称仍保留，避免把这些技术当成互斥的注意力种类。

| 已收录模型 | 谱系标注 | 明确边界 |
| --- | --- | --- |
| GLM-5.3 Flash | 索引键池化 / 压缩 ×4，尾部保留 | 此配置的 indexer_types 全为 full；不标作主干跨层 IndexShare |
| GLM-5.4 | 21 个 full / 57 个 shared 独立主干层；Loop 第二遍 KV / Top-K 复用 | 跨层与跨遍复用分别解释；106 层执行不等于 106 层独立索引器 |
| DeepSeek-V4.1 | Full / Reindex / Reuse；分层候选池 | 候选池用于后续搜索，最终 Top-K 可重新选择，不是池化键或直接复用旧 Top-K |

## 名称与版本依据

原始论文为 **IndexCache: Accelerating Sparse Attention via Cross-Layer Index Reuse**（arXiv:2603.12201）。[GLM 官方 README 的 GLM-5.2 说明](https://github.com/zai-org/GLM-5#glm-52)将采用方案称为 **IndexShare**。原论文用 Full / Shared 的分支保留或复用 Top-K；主体 attention 与 FFN 在分支外，仍逐层计算。

网页原图采用原始论文 Figure 2，并标明原始名与 GLM 采用名。GLM-5.4 的层安排来自自身 [config](https://huggingface.co/zai-org/GLM-5.4/blob/main/config.json)与官方 Loop 图，不能将每四层共享的安排默认施加于 GLM-5 原始权重、Flash 分支或任意其他模型。GLM-5.2 尚未作为独立历史节点收录，采用依据明确在文字中引用，不声称 GLM-5.4 首创。

## 索引池化

[GLM-5.3 Flash 配置](https://huggingface.co/zai-org/GLM-5.3-Flash/blob/main/config.json)给出 `index_kpool=4`、压缩及尾部保留。SGLang 的 `dsa_indexer_kpool.py` 与 `kpool_fp8_index.py`实现使用学习门控、池内位置项和 Softmax 压缩索引键，再从选池转为主体 token 地址。网页用独立中文图解释这一数据流，未声称存在官方名为“IndexPool”的独立论文。

索引键与主体 KV 是两个对象，少存索引键不等于同等减少主体缓存。`index_share_for_mtp_iteration=true`描述 MTP 相关迭代共享，不能代替主干 Full / Shared 层配置。

## 候选池

V4.1 报告 Figure 5 / §2.3.2 中，CED 解码器首个 Full 扫描完整可见历史，以块最大分数选最多 2048 块，每块 8 位置，形成最多 16384 位置的候选搜索域。后续 Reindex 在池内选自己的 Top-512；Reuse 不重选。首层全范围扫描、后续池内评分和主体最终读取分别预算。

## 验证

谱系卡片提供图解与官方依据链接；跳转后保留模型与注意力维度，支持刷新、返回谱系与移动横向查看。架构全景、演进技术筛选和全局搜索也能关联新术语。GLM-5 原始节点及 GLM-5.3 Flash 不被错误标为采用相同 IndexShare。

本轮仅完善架构表达与来源，未重新推算部署性能。来源指纹及配置摘要见 [indexing-lineage-review.json](../evidence/indexing-lineage-review.json)。论文实验速度不作为网站通用加速倍数。
