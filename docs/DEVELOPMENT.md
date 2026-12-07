# 开发说明

## 运行与端口

需要 Node.js 22+，在仓库目录执行 `npm ci` 和 `npm run build`。

`npm start` 默认监听 `http://127.0.0.1:4173/`。需要换端口时设置 `MODEL_ATLAS_PORT`：

Windows PowerShell：

```powershell
$env:MODEL_ATLAS_PORT = '4180'
npm start
```

macOS / Linux：

```sh
MODEL_ATLAS_PORT=4180 npm start
```

以服务输出的地址为准；本地版本由启动服务所在的仓库及其构建结果决定。预览服务只提供 `dist` 中的网站文件。

## 检查

数据与发布检查：

```sh
npm test
```

浏览器检查：

```sh
npx playwright install chromium
npm run test:browser
```

Windows 已安装 Edge 时，可使用：

```powershell
$env:MODEL_ATLAS_BROWSER_CHANNEL = 'msedge'
npm run test:browser
```

## README 截图

构建后运行：

```sh
node docs/generate-previews.cjs
```

脚本从实际页面生成总览及六家族架构全景，并检查轨道与矩阵列数。图片仅用于仓库文档。

## 发布与域名

Netlify 配置见根目录 `netlify.toml`，生产分支选择 `main`。仓库不提交 `dist`，由 Netlify 从源码构建。

绑定正式域名后，将示例替换为实际 HTTPS 根域名：

```sh
node build.mjs --site-url=https://your-domain.example
```

该参数用于生成 canonical、分享信息与 sitemap。
