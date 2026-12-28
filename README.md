# 中国开源模型演进地图

**[在线体验 → https://tom-zju.github.io/china-open-model-atlas/](https://tom-zju.github.io/china-open-model-atlas/)**

**[Netlify 镜像 → https://earnest-pavlova-9c3930.netlify.app/](https://earnest-pavlova-9c3930.netlify.app/)**

以代表模型和核心架构变迁为线索，理解 DeepSeek、Kimi、GLM、Qwen、MiniMax 与小米 MiMo 的发展历程。

## 演进全景预览

先看六个家族的关键转折，再查看各代架构模块。点击图片可查看原图。

### 六家族 · 关键里程碑

从左向右阅读版本与关键变化。图中展示 25 个主线节点，网站收录 36 个代表节点；间距不代表时间跨度或能力高低。

[![中国开源模型演进全景：DeepSeek、Kimi、GLM、Qwen、MiniMax、MiMo 六条路线的关键里程碑](docs/images/evolution-panorama.png)](docs/images/evolution-panorama.png)

### DeepSeek · 从注意力到专家、残差与记忆

横向看版本，纵向看注意力、专家、残差、计算路径与记忆；彩色边框标出模块变化。

[![DeepSeek 核心架构演进矩阵，覆盖 LLM、DeepSeekMoE、V2、V3、V3.2、V4 与 V4.1](docs/images/deepseek-architecture.png)](docs/images/deepseek-architecture.png)

<details>
<summary><strong>Qwen · Dense / MoE 与混合注意力</strong></summary>

选取代表版本，保留 Dense / MoE 尺寸分支。

[![Qwen 核心架构演进矩阵，覆盖 Qwen、Qwen2.5、Qwen3、Next、Qwen3.5、Qwen3.8 与 Qwen4](docs/images/qwen-architecture.png)](docs/images/qwen-architecture.png)

</details>

<details>
<summary><strong>Kimi · MLA、KDA、Stable LatentMoE 与 AttnRes</strong></summary>

追踪全局读取、递归状态、专家与残差的变化。

[![Kimi 核心架构演进矩阵，覆盖 Moonlight、K2、Linear、K2.5 与 K3](docs/images/kimi-architecture.png)](docs/images/kimi-architecture.png)

</details>

<details>
<summary><strong>GLM · 从 Dense 到 MoE 与混合注意力</strong></summary>

对照 Dense / MoE 转折及 MQA、GQA、MLA 等机制。

[![GLM 核心架构演进矩阵，覆盖 GLM-130B、ChatGLM2、GLM-4、GLM-4.5、GLM-5 与 GLM-5.3-Flash](docs/images/glm-architecture.png)](docs/images/glm-architecture.png)

</details>

<details>
<summary><strong>MiniMax · Lightning、GQA 与 MSA / MSA2</strong></summary>

追踪混合注意力、稀疏读取与缓存系统。M4 在当前数据中为权重待发布的报告节点。

[![MiniMax 核心架构演进矩阵，覆盖 Text-01、M1、M2、M3 与报告节点 M4](docs/images/minimax-architecture.png)](docs/images/minimax-architecture.png)

</details>

<details>
<summary><strong>小米 MiMo · Dense、MoE 与窗口 / 全局注意力</strong></summary>

历史图展示 MiMo-7B 与 MiMo-V2-Flash；最新权重资料见部署页。

[![小米 MiMo 核心架构演进矩阵，覆盖 MiMo-7B 与 MiMo-V2-Flash](docs/images/mimo-architecture.png)](docs/images/mimo-architecture.png)

</details>

网页可点击模块查看原理与来源；“待核验”“权重待发布”等状态按图中标注阅读。

## 核心内容

- **看演进**：六个家族、36 个代表节点，串联版本与技术路线。
- **懂架构**：架构全景、43 个术语与两代模型对比；论文原图配中文逐步解读，关键机制可展开教学图和公式。
- **比机制**：15 个注意力机制，最多同时对比 6 项。
- **查参数**：总量、激活规模、模块组成与专家激活比例。
- **做部署**：按硬件与负载推导卡数、并行组合和 PD 策略，解释选择理由与条件变化，导出设备分组和计算记录。

静态网站，无需模型 API 密钥，支持手机阅读和深色模式。

## 本地运行

需要 Node.js 22+。在本仓库目录执行：

```sh
npm ci
npm run build
```

Windows PowerShell：

```powershell
$env:MODEL_ATLAS_PORT = '4180'
npm start
```

macOS / Linux：

```sh
MODEL_ATLAS_PORT=4180 npm start
```

打开 `http://127.0.0.1:4180/`。测试与截图维护见 [开发说明](docs/DEVELOPMENT.md)。

访问量与访客统计使用 [Cloudflare Web Analytics](docs/ANALYTICS.md)，仅在正式域名启用。

## GitHub Pages 免费发布

自动发布配置已准备好。在 [Settings → Pages](https://github.com/tom-zju/china-open-model-atlas/settings/pages) 将 Source 设为 **GitHub Actions**，再运行 **Deploy website to GitHub Pages** 工作流。之后 `main` 更新即自动发布。首次开通与路径说明见 [发布指南](docs/GITHUB-PAGES.md)。

## Netlify 自动发布

在 Netlify 导入本仓库，生产分支选 `main`。构建命令 `node build.mjs`、发布目录 `dist` 和 Node 22 已配置在 [netlify.toml](netlify.toml) 中；连接后可随分支更新自动发布。

## 数据、证据与贡献

官方来源随网页数据标注，配置快照与核算记录见 [证据目录](evidence/README.md)。方法说明：

- [机制对比与教学计算](docs/MECHANISM-METHODOLOGY.md)
- [五个术语图解与论文依据](docs/ARCHITECTURE-SAMPLES.md)
- [43 个术语的选图与质量核查](docs/ARCHITECTURE-FIGURE-QUALITY.md)
- [索引共享、池化与候选池](docs/INDEXING-LINEAGE.md)
- [部署数据与容量口径](docs/DEPLOYMENT-METHODOLOGY.md)
- [部署理论计算](docs/DEPLOYMENT-THEORY-METHODOLOGY.md)
- [部署决策与算子预算](docs/DEPLOYMENT-V5-METHODOLOGY.md)
- [Qwen4 与 GLM-5.4 补充说明](docs/NEW-MODELS-QWEN4-GLM54.md)
- [部署决策 V6：选择理由、阶段路径与设备分组](docs/DEPLOYMENT-DECISION-V6.md)

新增模型或修正数据，请附官方来源、核验日期、统计口径与计算过程，并标明发布状态。

参数披露与配置核算分别标注；部署结果基于明确假设，属于理论参考，需验证框架适配与实际性能。

项目许可证尚未指定，使用与再分发请参阅 [权利说明](RIGHTS.md)。
