# Cloudflare 访问统计

使用免费的 Cloudflare Web Analytics，网站继续托管在 Netlify，无需更改 DNS。

## 获取站点 token

1. 登录 [Cloudflare Web Analytics](https://dash.cloudflare.com/?to=/:account/web-analytics)。
2. 选择 **Add a site**，填写 `earnest-pavlova-9c3930.netlify.app`。
3. 在 **Manage site** 复制 JS snippet 中的 `token`。

这是嵌入公开网页的站点标识，不是 Cloudflare API 密钥。不要把账号密码、API 密钥或其他私密凭据放入网站配置。

## 配置与发布

在仓库根目录创建 `analytics.config.json`，使用实际站点 token：

```json
{
  "token": "这里替换为统计代码中的真实 token",
  "hostname": "earnest-pavlova-9c3930.netlify.app"
}
```

也可通过构建环境变量 `CLOUDFLARE_WEB_ANALYTICS_TOKEN` 和 `CLOUDFLARE_WEB_ANALYTICS_HOSTNAME` 配置；环境变量优先。

运行 `npm run build` 后，将 `dist` 发布到原 Netlify 项目。若已连接 GitHub 自动发布，则由 Netlify 根据源码重新构建。仅上传源码或在本地构建，不会更新已部署的网站。

缺少 token 时，构建结果不加载统计脚本。token 格式或域名格式无效时构建失败，避免发布错误配置。

## 统计范围

- 统计正式域名的页面访问量、访客指标、来源及 Cloudflare 提供的设备、地区和性能数据。
- 本地运行、预览域名以及开启 Do Not Track / Global Privacy Control 的浏览器不加载本站统计脚本。
- 本站配置 `spa: false`，栏目切换、筛选和计算器参数变化不算新的页面访问。热门栏目与模型点击不属于这一版的统计范围。
- 构建同步放行 Cloudflare 的脚本域名和数据接收域名；配置文件不复制到发布包，公开 token 仅出现在网页加载配置中。

上线后在 Cloudflare Web Analytics 查看数据，官方说明数据可能需要几分钟才显示。前端统计从接入上线后开始，无法补记此前没有采集的访问；广告拦截、访客隐私偏好及网络失败也可能影响统计覆盖。

## 官方资料

- [Web Analytics 简介](https://developers.cloudflare.com/web-analytics/about/)
- [非 Cloudflare 托管站点的接入方式](https://developers.cloudflare.com/web-analytics/get-started/)
- [SPA 统计设置](https://developers.cloudflare.com/web-analytics/get-started/web-analytics-spa/)
