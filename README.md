# 弘毅インターナショナル 公司网站

使用 Vite + TypeScript + Tailwind CSS 的静态网站。没有新增 React/Vue、数据库或后端服务。默认日语，可切换简体中文及英语。网站不依赖任何代码托管平台、域名或仓库名称，可在标准 HTTP/HTTPS 静态服务器上独立部署。

## 1. 开发与测试

推荐 Node.js 22.12 或更高的 22.x 版本，使用项目锁文件安装依赖。Windows PowerShell 若禁止 npm.ps1，使用以下命令（不修改系统执行策略）。

```powershell
npm.cmd ci
npm.cmd run dev -- --open
```

浏览器访问 http://localhost:8888/ ，开发服务器必须保持运行。VS Code 运行菜单也可选择「🚀 Start Project」；它直接调用已安装的 Vite，等待服务器监听后打开浏览器。其他系统将 npm.cmd 换为 npm。

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

预览地址：http://127.0.0.1:4173/ 。关闭手动预览后，按需安装临时浏览器测试工具（不修改锁文件），由通用脚本自动启动和关闭预览：

```powershell
npm.cmd install --no-save --package-lock=false playwright@1.51.1
npx.cmd playwright install chromium
npm.cmd run test:browser
```

浏览器测试使用同一份 dist，验证根目录及两种子目录挂载；联系表单默认关闭，外部请求隔离，截图位于 test-results/screenshots/。Linux 如缺少 Chromium 系统依赖，可使用 npx playwright install --with-deps chromium。测试完毕可重新执行 npm.cmd ci 恢复锁定依赖。

## 2. 工程结构

```text
public/
  assets/          当前使用的图片
  data/            公司、公共文案、首页、业务、招聘、联系及隐私政策（三语）
src/
  config/          部署路径、端口、图片、表单契约、运行参数
  components/      公共导航、页脚、语言选择器、页面模板、错误画面
  data/            JSON 读取、公司视图、公共文案及启动提示
  data.*.ts        各业务资料的访问及组合
  i18n/            全站唯一语言状态及偏好
  pages/           七个页面的组装
  pages/home/      首页七个区域及专用交互
  repositories/    公司资料访问接口与 JSON 实现
  router/          路由、导航及滚动位置
  services/        公司后端联系表单 HTTP 接口
  styles/          分模块 CSS
  types/           数据模型
  utils/           公共布局、滚动、菜单、安全转义
  validators/      运行时数据及表单验证
  main.ts          启动入口
  style.css        CSS 导入入口
scripts/           跨平台浏览器测试与交付脚本
tests/             单元、结构及浏览器回归测试
docs/              中文维护说明
```

启动顺序：main → 加载并验证 JSON → router → 页面渲染函数 → 公共模板 → 初始化事件。切换页面时清理旧事件。切换语言时从已加载的三语数据中重新取值，不修改 hash。

## 3. 日常修改入口

| 要修改的内容 | 文件 |
|---|---|
| 公司名称、地址、资本金、代表人、电话 | public/data/company.json |
| 首页标语、理念、社长致辞 | public/data/home.json |
| 公共菜单与按钮 | public/data/common.json |
| 四个业务详情 | public/data/system.json 等对应文件 |
| 招聘条件 | public/data/recruitment.json |
| 隐私条款 | public/data/privacyPolicy.json |
| 联系表单文字 | public/data/contact.json |
| 图片及路径 | public/assets/、src/config/assets.ts；共用图片描述在 public/data/common.json |
| 页面路由及菜单顺序 | src/router/routes.ts、navigation.ts |
| 部署路径及本地端口 | src/config/deployment.ts（默认相对路径） |
| 表单接口 | src/config/contact.ts、src/services/contactService.ts |
| 页面样式 | src/styles/ 对应模块 |
| 未来公司 API / DB | src/repositories/（不得将数据库凭据放到前端） |

JSON 三语集中在同一字段，公共数据只维护一次。资本金按日元整数保存，显示转换不涉及汇率。修改文案时保留占位符。JSON 不允许注释，字段说明写入类型与文档。

## 4. 详细文档

- [公司资料维护](docs/company-data.md)
- [三语文案维护与完整数据契约](docs/content-data.md)
- [首页及 CSS 模块](docs/home-structure.md)
- [路由和导航](docs/routing.md)
- [公共组件](docs/page-components.md)
- [联系表单与配置](docs/contact-and-config.md)
- [联系表单后端接口规格](docs/contact-api.md)
- [语言切换](docs/language.md)
- [清理与依赖安全](docs/cleanup.md)
- [代码注释规范](docs/code-comments.md)
- [测试及发布前验收](docs/release-checklist.md)
- [通用服务器部署与工程交付](docs/deployment.md)

## 5. 发布

确认验收清单后执行 `npm run build`，将 dist 内的文件部署至目标静态服务器。默认相对路径构建支持域名根目录、任意子目录及直接访问 index.html，无需修改源码或重新构建。目录 URL 应以 / 结尾（由服务器提供目录重定向）。不要直接双击本地 HTML 文件使用 file:// 协议。

正式交付时执行：

```powershell
npm.cmd run handover
```

命令生成 handover/release-*/source（可继续维护的完整源码）和 handover/release-*/dist（静态网站）。交付目录不包含个人版本库、平台专用 CI、编辑器配置或 node_modules。接手者只需要 Node.js/npm（开发时）和普通静态服务器（上线时），不需要原作者的代码托管账号。联系表单默认未启用，正式发送需由公司接入后端；地图及外部字体仍需对应服务。具体步骤见 [通用部署与交付](docs/deployment.md)。
