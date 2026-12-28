# 权利与来源说明

本仓库暂未指定开源许可证。GitHub 仓库公开可见与授权使用、修改、再分发是不同事项；后续由仓库所有者决定项目许可证。

模型名称、商标、第三方配置和原始技术资料的权利归各自所有者。网站中的比较、说明及核算记录提供对应资料来源，不表示获得第三方授权或官方背书。

本仓库不提供模型权重，不重新发布报告全文或整页抓取文件。配置元数据和核算记录用于说明参数与部署预算的来源，不能替代模型本身的许可证。

`paper-gqa-heads.png` 是 GQA 论文（Joshua Ainslie 等，arXiv:2305.13245v3）的未修改 Figure 2，原图来源为 [arXiv HTML](https://arxiv.org/html/2305.13245v3#S2.F2)，按论文标注的 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 使用。页面附作者、版本、图号、原文及许可链接。其他中文结构图为本项目独立绘制的教学说明，注明论文依据和简化边界。

本轮新增 MLA、DSA、GDN、KDA 的少量原理图引用，用于对照和解释对应机制。MLA 来自 DeepSeek-V2 Figure 3；DSA 来自 DeepSeek-V3.2 Figure 2，原图权利归 DeepSeek-AI，未声明额外再利用许可。GDN 来自 arXiv:2412.06464v1 Figure 1（CC BY 4.0）；KDA 来自 arXiv:2510.26692v1 Figure 3（CC BY-NC-ND 4.0）。PDF 图仅截取完整图形与图注，未改写图中内容；网页的中文解释单独呈现。来源、字节与校验记录见 `evidence/term-figure-sources.json`。引用不代表向使用者授予第三方原图的再利用权利。

`term-*.svg` 是本项目依据所列原理资料独立绘制的教学说明，包含简化范围和来源入口；不是论文原图。原论文／报告内容与本项目绘制内容在页面中明确区分。

`paper-*-review.png` 引用少量与术语直接相关的论文图，包括 DeepSeek-V4 / V4.1、Qwen3.8、MSA / MSA2、Kimi K3、mHC、Engram、Attention Residuals、MiniMax-01、原始 GLM、DeepSeek-V3 与 Mistral 7B 的图示。图内文字与结构未改写；PDF 图保留完整图形与图注，中文说明在图外单列。整体图中的局部模块及相关系统时序均标明范围，不声称是另一个术语的完整官方架构图。

这些原图的权利归原论文作者与相应权利人，本项目未据此向使用者授予额外再利用许可。需要单独使用原图时应查阅原文许可。来源、图号、尺寸、文件及源文档校验记录见 [图示来源记录](evidence/term-figure-sources.json)，逐术语的选图与解读范围见 [图示质量核查](docs/ARCHITECTURE-FIGURE-QUALITY.md)。

`paper-glm54-loop.png` 是 Z.AI 在 GLM-5 官方仓库与 GLM-5.4 模型卡公布的 Loop Architecture 原图，来源为 [model_54.png](https://github.com/zai-org/GLM-5/blob/main/resources/model_54.png)。用于解释循环执行和缓存复用，内容未改写，权利归原作者。它是官方模型结构图，未标作独立论文图。

`paper-indexshare-review.png` 引用 IndexCache 论文（Yushi Bai 等，arXiv:2603.12201v1）的完整 Figure 2 与图注，原图内容未改写；用于解释 GLM 官方称为 IndexShare 的采用关系。原论文和采用名称分别标注，中文读图说明单列；原图权利归论文作者及相关权利人。
