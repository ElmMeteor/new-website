# 平台独立部署与工程交付（No.16）

## 1. 运行环境与构建

- 开发及重新构建：Node.js 22.12+（22.x）、npm，按 package-lock.json 执行 npm ci。
- 正式服务器：标准 HTTP/HTTPS 静态服务器，无需 Node.js、数据库、后端框架或代码托管平台账号。
- Windows PowerShell 若阻止 npm.ps1，将本文 npm 换成 npm.cmd，不需要修改系统执行策略。

```sh
npm ci
npm run dev
npm test
npm run build
npm run preview
```

本地开发默认 http://localhost:8888/。build 输出 dist；开发服务器及 preview 仅用于本地开发/检查，不建议作为生产服务器。

## 2. 同一份构建产物可迁移

默认 Vite base 为 ./。运行时根据入口文档的实际 URL 计算资源目录、JSON 和站内导航根路径，hash 路由无需服务器重写。以下均可使用同一份 dist：

| 部署方式 | 入口示例 |
|---|---|
| 域名根目录 | https://example.com/ |
| 任意子目录 | https://example.com/company/site/ |
| 直接入口 | https://example.com/company/site/index.html |

将 dist 内所有文件（包括 assets/、data/）原样上传目标目录。目录访问必须以 / 结尾，服务器应正常提供 index.html 及目录重定向。设置 JS/CSS/JSON 等文件的正确 MIME 类型。不要从 file:// 打开网站：浏览器对 JSON fetch 存在协议限制。

如特殊部署必须固定绝对路径，可使用 npm run build -- --base=/company/site/，此产物只适用于指定路径，不再是默认的通用相对构建。

## 3. 交付给其他维护者

执行 npm run handover，将重新进行默认构建并生成独立目录：

```text
handover/release-*/
  source/     可安装、开发、测试及重新构建的源码
  dist/       可直接部署的静态站点
```

每次生成唯一版本目录，不覆盖旧交付。source 通过明确白名单复制，不包括 .git、.github、.vscode、node_modules、旧 dist、test-results 或个人环境文件。接手者可以使用任何编辑器和版本管理方式，无需原作者账号。交付前先 npm test，并按验收清单检查内容及实际页面；交付命令本身不执行浏览器测试，也不会上传任何文件。

## 4. 通用浏览器测试

```sh
npm run build
npm install --no-save --package-lock=false playwright@1.51.1
npx playwright install chromium
npm run test:browser
```

Linux 缺少系统依赖时按需执行 npx playwright install --with-deps chromium。测试脚本使用 Vite preview 的 Node API，在根目录及两种子目录依次加载同一份 dist，自动关闭预览。4173 端口需空闲。PC/手机端及三语功能测试均与代码托管平台无关。测试截图在 test-results/screenshots/ 对应目录。测试完成后可 npm ci 恢复锁定依赖。

## 5. 迁移外部服务

独立部署不等于离线运行：当前联系表单仍依赖 Formspree（src/config/contact.ts），地图依赖公司资料中的 Google Maps 地址，日文字体通过外部字体服务加载。迁移时确认表单由公司可控制的账号管理、目标域名允许提交、收件人正确，并测试真实邮件送达。若更换服务，修改配置或发送服务实现；不要在前端源码存放密钥。其他外部链接同样需要核实。

## 6. 发布及回滚

网站本身不提供特定平台的上传命令，也不会自动发布。维护者可使用目标环境允许的文件传输方式或 CI 流程部署 dist。保留旧版 dist 及对应源码，故障时整体恢复旧版并检查线上地址。交付源码与静态产物独立保存。
