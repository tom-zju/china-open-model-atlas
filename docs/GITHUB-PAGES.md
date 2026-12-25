# GitHub Pages 免费发布

本仓库是公开静态网站，可使用 GitHub Pages 托管。自动发布配置已放在 `.github/workflows/pages.yml`，只发布构建后的 `dist`，不发布证据目录或开发文件。

## 首次启用

1. 打开 [仓库 Pages 设置](https://github.com/tom-zju/china-open-model-atlas/settings/pages)。
2. 在 **Build and deployment → Source** 中选择 **GitHub Actions**。无需选择 `main / docs`，也无需再新建工作流。
3. 打开 [Deploy website to GitHub Pages 工作流](https://github.com/tom-zju/china-open-model-atlas/actions/workflows/pages.yml)，点击 **Run workflow**，分支保持 `main`，再次点击 **Run workflow**。
4. 等待 `build` 和 `deploy` 成功。若出现环境审批，按仓库设置批准发布。最终地址以部署输出为准，默认是 [tom-zju.github.io/china-open-model-atlas](https://tom-zju.github.io/china-open-model-atlas/)。

以后 `main` 的新提交会自动构建并发布。旧 Netlify 网址仍指向 Netlify，不会自动跳转；分享新网站时使用 Pages 地址。

如果第一次推送配置时 Pages 还未启用，部署可能提示 Pages 未配置。完成上述设置后重新运行工作流即可。代码推送成功不等于网站已经发布成功。

## 路径与统计

构建命令为 `node build.mjs --site-url=https://tom-zju.github.io/china-open-model-atlas/ --analytics=off`。网页资源、后台 worker 使用相对路径；canonical、sitemap、404 页面均适配项目目录。

当前 Cloudflare 站点 token 绑定原 Netlify 域名，Pages 首次发布不启用该统计。若需要统计 Pages 访客，应在 Cloudflare 添加新站点并配置对应 token 和 hostname，再调整发布命令。原 Netlify 构建和统计配置保持原来的行为。

GitHub Pages 不解析 Netlify 的 `_headers` 文件；不能把该文件视作 Pages 的响应头配置。网站只提供静态页面及浏览器内计算，无服务端模型调用。
