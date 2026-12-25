# 五个架构术语样板

入口仍为「懂架构 → 架构术语速查」。GQA、MLA、DSA、GDN、KDA 均直接展示论文原图和中文图解；其余 34 个术语由 `architecture-catalog.js` 提供详细说明、独立结构图、公式、边界和来源。共覆盖 39 个术语。

每个样板提供：独立绘制的中文结构图、精确定义、逐步过程、可展开公式与符号、条件明确的例子、收益和代价、机制论文、模型应用与配置、常见误读。结构图采用 HTML / SVG，不依赖额外绘图库或远程图片服务。

## 论文与图号

| 机制 | 固定论文版本 | 原理与原图 |
| --- | --- | --- |
| GQA | [2305.13245v3](https://arxiv.org/html/2305.13245v3) | §2；Figure 2 |
| MLA | [2405.04434v5](https://arxiv.org/html/2405.04434v5) | §2.1.2–2.1.4；Figure 3；Table 1 |
| DSA | [2512.02556v1](https://arxiv.org/html/2512.02556v1) | §2.1；Figure 2 |
| GDN | [2412.06464v1](https://arxiv.org/html/2412.06464v1) | §3.1–3.2；Figure 1 |
| KDA | [2510.26692v1](https://arxiv.org/html/2510.26692v1) | §3–4；Figure 3 |

五张原理图在展开术语后直接显示，提供高清入口、作者、图号、来源与权利信息；不再隐藏在二级证据折叠中。MLA / DSA 是少量解释性图示引用，GDN / KDA 的 PDF 截图保留完整图形与图注。中文教学图独立绘制，不标成论文原图。原图信息见 `evidence/term-figure-sources.json`，21 组机制来源访问记录见 `evidence/glossary-source-review.json`。

## 描述与数学边界

- GQA 固定其他条件时 KV 标量比为 Hkv / Hq；查询头和全历史连接数量不因此减少。8 头连接图与 32 / 8 容量例子都标为教学条件。
- MLA 的缓存公式只对应保存联合 latent 和解耦 RoPE 键的路径，不覆盖临时展开 KV、量化尺度、分片或复制。DeepSeek-V2 配置 `kv_lora_rank=512`、`qk_rope_head_dim=64`，576 标量在 BF16 下为 1,152 bytes / 层 / token。
- DSA 的 O(NK) 只描述固定 K 的主体连接项；Lightning Indexer 对可见历史的评分仍有长输入二次项。每次 Top-K 不构成历史 KV 淘汰规则。2,048 来自 V3.2 报告的稀疏训练阶段，交互图使用独立的手填分数。
- GDN / KDA 统一用 dk × dv 状态书写。GDN 原论文采用 dv × dk 的转置记法，已注明等价关系。先衰减，再根据衰减状态计算预测误差，最后做 Delta 修正。
- GDN 以标量 α 衰减；KDA 以键通道向量 α 衰减。KDA 的 `(I−βkkᵀ)Diag(α)` 一般不能交换乘法次序。读出使用 `Sᵀq`，核心公式省略外围归一化、短卷积与输出门控。
- Kimi Linear 论文的 3:1 示意和公开 27 层权重配置分开阅读；实际配置的 `kda_layers` 为 20 层，`full_attn_layers` 为 7 层。Qwen3-Next 的递归层与全局层分开预算。

## 实现与验证

`architecture-samples.js` 集中保存五个样板和图解，复用到术语定义与计算过程；`architecture-samples.css` 适配手机和深色模式。GQA 可切换 MHA / GQA / MQA，DSA 可切换 K，操作只改变教学图，保留当前术语、展开状态和 URL。

`node check-architecture-samples.cjs` 核查来源、模型应用、状态递推的转置等价及矩阵顺序、缓存公式边界、原图出处与发布资源。加 `--browser` 检查五个深链接、交互、展开、刷新、家族导航、移动端、深色模式和论文图片，并保存截图。

`node scripts/generate-term-diagrams.cjs` 重新生成 34 张中文 SVG。`node check-glossary.cjs --browser` 检查所有 39 个术语的可达性、原图和 SVG 加载、GitHub Pages 子路径、手机与桌面布局、交互与主题。
