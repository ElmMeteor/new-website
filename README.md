# 弘毅インターナショナル 公司网站

使用 Vite + TypeScript + Tailwind CSS 的静态网站。没有新增 React/Vue、数据库或后端服务。默认日语，可切换简体中文及英语。正式网站地址：https://elmmeteor.github.io/new-website/

## 1. 开发与测试

推荐 Node.js 22.12 或更高的 22.x 版本，使用仓库锁文件安装依赖。Windows PowerShell 若禁止 npm.ps1，使用以下命令（不修改系统执行策略）。

```powershell
npm.cmd ci
npm.cmd run dev -- --open
```

浏览器访问 http://localhost:8888/new-website/ ，开发服务器必须保持运行。VS Code 运行菜单也可选择「🚀 Start Project」；它直接调用已安装的 Vite，等待服务器监听后打开浏览器。其他系统将 npm.cmd 换为 npm。

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

预览地址：http://127.0.0.1:4173/new-website/ 。在另一终端按需运行浏览器测试（临时安装依赖，不修改锁文件）：

```powershell
npm.cmd install --no-save --package-lock=false playwright@1.51.1
npx.cmd playwright install chromium
node tests/language-browser.mjs
node tests/site-regression-browser.mjs
```

浏览器测试仅访问本地预览，第三方接口使用模拟响应。CI 在 Ubuntu 24.04 安装 Chromium 所需系统依赖，并保存回归截图。测试完毕可重新执行 npm.cmd ci 恢复锁定依赖。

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
  services/        第三方联系表单服务
  styles/          分模块 CSS
  types/           数据模型
  utils/           公共布局、滚动、菜单、安全转义
  validators/      运行时数据及表单验证
  main.ts          启动入口
  style.css        CSS 导入入口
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
| 网站地址、菜单顺序 | src/router/routes.ts、navigation.ts |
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
- [语言切换](docs/language.md)
- [清理与依赖安全](docs/cleanup.md)
- [代码注释规范](docs/code-comments.md)
- [测试及发布前验收](docs/release-checklist.md)

## 5. 发布

开发分支仅用于验证，不直接发布。确认验收清单及中英文译文后，通过 PR 将重构分支合入 main，再由获授权的维护者构建并发布至 gh-pages。合并源码和部署产物是不同操作。具体步骤及回滚要求见发布前验收文档。
