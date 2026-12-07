# 中国开源模型演进地图

**[在线体验 → https://earnest-pavlova-9c3930.netlify.app/](https://earnest-pavlova-9c3930.netlify.app/)**

以代表模型和核心架构变迁为线索，理解 DeepSeek、Kimi、GLM、Qwen、MiniMax 与小米 MiMo 的发展历程。

当前版本：V6.2。历史模型数据核验快照为 2026-12-06；部署证据另有 2026-12-07 快照；[全模型参数专项核查](docs/PARAMETER-REVIEW.md)完成于 2026-12-07，概要区分官方披露与配置核算。

## 演进全景预览

**先看六个家族的关键转折，再沿一条路线查看各代模块的变化。** 以下图片直接截取自 V6.2 网站，点击图片可打开原尺寸。

### 六家族 · 关键里程碑

沿每条轨道从左向右阅读版本、日期和关键变化；训练与模态分支另行标注。此视图显示 25 个主线节点，网站共收录 35 个代表版本与技术节点。各轨道按时间先后排列，间距不代表时间跨度或能力高低。

[![中国开源模型演进全景：DeepSeek、Kimi、GLM、Qwen、MiniMax、MiMo 六条路线的关键里程碑](docs/images/evolution-panorama.png)](docs/images/evolution-panorama.png)

### DeepSeek · 从注意力到专家、残差与记忆

横向看版本，纵向看五类模块：注意力与缓存、前馈与专家、残差连接、计算路径、辅助与记忆。彩色边框突出相对于技术前节点的变化，训练与尺寸分支保留在同组中。

[![DeepSeek 核心架构演进矩阵，覆盖 LLM、DeepSeekMoE、V2、V3、V3.2、V4 与 V4.1](docs/images/deepseek-architecture.png)](docs/images/deepseek-architecture.png)

<details>
<summary><strong>展开 Qwen 架构全景：Dense / MoE、GDN、QSA 与辅助记忆</strong></summary>

同类架构采用代表版本，保留 Dense / MoE 尺寸分支；图中分别标注注意力、专家、残差及辅助模块的变化和延续。

[![Qwen 核心架构演进矩阵，覆盖 Qwen、Qwen2.5、Qwen3、Next、Qwen3.5、Qwen3.8 与 Qwen4](docs/images/qwen-architecture.png)](docs/images/qwen-architecture.png)

</details>

<details>
<summary><strong>展开 Kimi 架构全景：MLA、KDA、Stable LatentMoE 与 AttnRes</strong></summary>

从 Moonlight、K2 到 Linear、K2.5 和 K3，分别观察全局读取、递归状态、专家组织、残差与模态模块，而不是把全部变化归结为注意力名称。

[![Kimi 核心架构演进矩阵，覆盖 Moonlight、K2、Linear、K2.5 与 K3](docs/images/kimi-architecture.png)](docs/images/kimi-architecture.png)

</details>

<details>
<summary><strong>展开 GLM 架构全景：从 Dense、MQA / GQA 到 MoE 与混合注意力</strong></summary>

从 GLM-130B、ChatGLM2、GLM-4 到 GLM-4.5、GLM-5 和 GLM-5.3-Flash，分别查看注意力、专家和残差等模块。最新节点未披露的注意力命名保留类别说明。

[![GLM 核心架构演进矩阵，覆盖 GLM-130B、ChatGLM2、GLM-4、GLM-4.5、GLM-5 与 GLM-5.3-Flash](docs/images/glm-architecture.png)](docs/images/glm-architecture.png)

</details>

<details>
<summary><strong>展开 MiniMax 架构全景：Lightning、GQA、MSA / MSA2 与存储协同</strong></summary>

从 Text-01 / M1 到 M2、M3 和 M4，查看线性与全局混合、GQA、稀疏读取和缓存系统的变化。M4 在当前快照中是技术报告节点，图中明确保留“权重待发布”及未披露信息。

[![MiniMax 核心架构演进矩阵，覆盖 Text-01、M1、M2、M3 与报告节点 M4](docs/images/minimax-architecture.png)](docs/images/minimax-architecture.png)

</details>

<details>
<summary><strong>展开小米 MiMo 架构全景：从 7B Dense 到 MoE、滑动窗口与全局读取</strong></summary>

当前历史快照收录 MiMo-7B 和 MiMo-V2-Flash 两个代表节点。窗口层、全局层及专家组织分别展示；这里的路线不替代部署页单独整理的最新权重资料。

[![小米 MiMo 核心架构演进矩阵，覆盖 MiMo-7B 与 MiMo-V2-Flash](docs/images/mimo-architecture.png)](docs/images/mimo-architecture.png)

</details>

图中“结构示意”“待核验”“权重待发布”保留各自含义，不构成已确认实现或性能排名。静态图片用于导览，网页可点击模块查看详细原理与来源。

## 核心内容

- 演进全景与模型谱系：35 个代表版本和技术节点，区分架构、训练、模态和延续关系。
- 架构解释：全景矩阵、术语原理、两代模型对比，以及重要模块的变化。
- 核心机制对比：15 个机制，按 KV 表示、上下文压缩/稀疏读取和线性/递归状态组织；支持最多 6 项。1–3 项为卡片，4–6 项为横向对照表。
- 参数透视：有来源的总量、激活规模、模块拆分和专家激活比例；区分型号档位、官方披露与配置核算，说明 Dense 的整模型激活口径。
- 部署理论规划：在给定硬件、负载、效率假设和候选范围下，比较卡数、并行方式、PD 组合、容量及瓶颈；支持导出可复算结果。
- 手机阅读、深色模式、链接状态恢复和资料来源。

网站是静态应用。没有在线模型推理、数据库、账号系统或模型 API 密钥需求。

## 本地运行

安装 Node.js 22 或更新版本后：

```sh
npm ci
npm run build
npm test
```

日常访问请使用顶部的 **[在线体验](https://earnest-pavlova-9c3930.netlify.app/)**。下面是开发者在自己的电脑上启动源码的方式，不是公开网站入口。

为避免与原版服务占用的 4173 端口混淆，新版本地预览示例使用 4180。请在本仓库目录中运行：

Windows PowerShell：

```powershell
$env:MODEL_ATLAS_PORT = '4180'
npm start
```

macOS / Linux：

```sh
MODEL_ATLAS_PORT=4180 npm start
```

启动成功后打开 `http://127.0.0.1:4180/`。`127.0.0.1` 只指向当前电脑，地址本身不决定版本；请以当前启动服务输出的地址为准。未设置端口时 `npm start` 默认使用 4173，若已有旧服务占用，应更换端口。本地预览只提供 `dist` 中的公开网站文件，不暴露研究资料。

浏览器检查：

```sh
npx playwright install chromium
npm run test:browser
```

Windows 如已安装 Edge，也可设置 `MODEL_ATLAS_BROWSER_CHANNEL=msedge` 后运行浏览器检查。

更新 README 截图：构建完成后运行 `node docs/generate-previews.cjs`，从实际页面重新生成七张图片（总览及六家族架构全景）。截图脚本会检查六条轨道及各架构矩阵列数，确保内容完整显示；输出仅用于仓库文档，不加入网站发布包。

## Netlify 自动发布

在自己的 Netlify 账号中导入此 GitHub 仓库：

| 配置 | 值 |
| --- | --- |
| 生产分支 | `main` |
| 构建命令 | `node build.mjs` |
| 发布目录 | `dist` |
| Node | `22` |

这些配置已写入 `netlify.toml`。不提交 `dist`；Netlify 从源码重新构建。连接成功后，同一项目可随 `main` 分支更新自动发布；平台网址以实际部署结果为准。

有正式域名后，可使用 `node build.mjs --site-url=https://your-domain.example` 生成 canonical、分享信息和 sitemap；请把示例域名换成真实 HTTPS 根域名。

## 数据、证据与贡献

网站显示的官方来源链接保存在 `data.js`、`deployment-data.js` 和 `deployment-theory-data.js` 中。`evidence/` 包含参数核算记录、公开配置快照及来源目录；不包含模型权重、整页抓取内容和技术报告全文。

方法说明：

- [机制对比与教学计算](docs/MECHANISM-METHODOLOGY.md)
- [部署数据与容量口径](docs/DEPLOYMENT-METHODOLOGY.md)
- [部署理论计算](docs/DEPLOYMENT-THEORY-METHODOLOGY.md)
- [部署决策与算子预算](docs/DEPLOYMENT-V5-METHODOLOGY.md)
- [证据目录](evidence/README.md)

新增模型或修改参数时，请附官方来源、核验日期、统计口径及计算过程。不要将预测、训练分支、技术报告节点和已发布权重混为一谈。MiniMax M4 在当前快照中明确标为权重待发布，不虚构完整配置。

参数量不等于计算量、显存或实际性能。理论部署建议不代表硬件实测最优、框架已支持或 P99 保证。教学资源实验使用明确的手填结构，不代替命名模型的真实缓存核算。

许可证尚未指定；公开可见不等于授予任意再分发或商业使用授权。第三方模型、名称、配置与来源资料遵循各自权利声明，详见 [权利说明](RIGHTS.md)。
