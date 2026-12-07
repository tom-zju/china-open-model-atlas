# 中国开源模型演进地图

以代表模型和核心架构变迁为线索，理解 DeepSeek、Kimi、GLM、Qwen、MiniMax 与小米 MiMo 的发展历程。

当前版本：V6.2。历史模型数据核验快照为 2026-12-06；部署证据另有 2026-12-07 快照。尚未提供已上线的正式网址。

## 核心内容

- 演进全景与模型谱系：35 个代表版本和技术节点，区分架构、训练、模态和延续关系。
- 架构解释：全景矩阵、术语原理、两代模型对比，以及重要模块的变化。
- 核心机制对比：15 个机制，按 KV 表示、上下文压缩/稀疏读取和线性/递归状态组织；支持最多 6 项。1–3 项为卡片，4–6 项为横向对照表。
- 参数透视：官方总量、激活规模、模块拆分和专家激活比例，保留未披露与核算边界。
- 部署理论规划：在给定硬件、负载、效率假设和候选范围下，比较卡数、并行方式、PD 组合、容量及瓶颈；支持导出可复算结果。
- 手机阅读、深色模式、链接状态恢复和资料来源。

网站是静态应用。没有在线模型推理、数据库、账号系统或模型 API 密钥需求。

## 本地运行

安装 Node.js 22 或更新版本后：

```sh
npm ci
npm run build
npm test
npm start
```

打开 http://127.0.0.1:4173/ 。本地预览只提供 `dist` 中的公开网站文件，不暴露研究资料。

浏览器检查：

```sh
npx playwright install chromium
npm run test:browser
```

Windows 如已安装 Edge，也可设置 `MODEL_ATLAS_BROWSER_CHANNEL=msedge` 后运行浏览器检查。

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
