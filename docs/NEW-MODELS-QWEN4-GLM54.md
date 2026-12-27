# Qwen4 与 GLM-5.4 补充

本轮复核截至 2026-12-25。

## Qwen4

官方目前发布 Qwen4-35B-A3B 和同架构 FP8 变体。已有 35B-A3B 节点保留，补入演进首页的关键主线及机制阅读。没有增加重复的量化节点，也没有把 Qwen4-Max 的未披露规模写成开放权重参数。

[官方 GitHub](https://github.com/QwenLM/Qwen4) News 给出 2026-12-04 发布；[模型卡](https://huggingface.co/Qwen/Qwen4-35B-A3B)给出 35B 主模型、3B 激活、20B N-gram、2B MTP，辅助容量不并入主干分母。GDN + QSA、门控残差和记忆沿 Qwen3.8-Flash-Next 路线延续。

## GLM-5.4

官方公开名称为 GLM-5.4。官方目录未找到 GLM-5.4 Flash，经用户确认以官方名称加入，GLM-5.3 Flash 继续保留为另一架构分支。

[官方模型表](https://github.com/zai-org/GLM-5)给出 744B-A40B，主干为 Loop Transformer。配置 26 层 Prelude、28 层 Loop 两遍、24 层 Coda：78 层独立权重，106 层逻辑执行。第二遍复用第一遍 latent KV 和 Top-K，同时读取本遍 128-token SWA。

[官方结构图](https://github.com/zai-org/GLM-5/blob/main/resources/model_54.png)直接展示，并配中文读图步骤。参数形状核算、附加预测层及视觉模块见 [专项核查](PARAMETER-REVIEW.md#glm54)，所有结果保留来源指纹与抽样边界。

## 网页入口

演进首页、模型谱系、架构全景、规模分布、参数透视、搜索与对比均可找到两个节点。Loop 是新架构术语，支持原图、公式与来源。

部署页可以选择 GLM-5.4 并看到已发布与配置说明。当前引擎尚未完整建模循环两遍、第二遍缓存及索引复用，不输出借用 GLM-5.3 Flash 的数值方案；既有 Flash 的理论计算继续可用。

数据更新前保存了源码版本；本轮增加 1 个独立模型节点，总计 36 个代表节点和 40 个术语。
