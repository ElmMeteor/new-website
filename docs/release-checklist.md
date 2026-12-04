# 回归测试及发布前验收（第九阶段）

## 自动化范围

- 单元测试：npm test，包含公司资料、翻译完整性及复用、路由、页面组件、表单验证及请求生命周期、语言偏好、资源引用检查。
- 浏览器测试：Chromium 1280×800、390×844，两种视口 × 三语 × 七页面，共 42 个主要页面组合；覆盖实际页脚跳转、首页导航、移动菜单、前进后退、公司资料、图片、三语切换与刷新、表单草稿、模拟发送成功/失败/网络错误、重复发送阻止、发送期间禁止切换语言、加载失败/路由失败恢复。
- 截图保存在 GitHub Actions artifact（14 天），供人工审核；不是与旧版的像素级比较。
- 外部网络隔离：Google Maps、Google Fonts、真实 Formspree 均不访问，因此自动测试不能证明其实际服务可用或邮件送达。
- CI 在 refactor/site-architecture 与 main 推送以及针对 main 的 PR 时执行，不包含部署步骤。可手动运行。安全审计输出需检查实际报告，不仅看步骤成功。

## 合并及发布前人工确认

- [ ] 日语文案、首页区域顺序、公司名称/地址/电话/资本金与现有批准内容一致。
- [ ] 中文和英文正式译文、公司及合作方正式名称、代表人及招聘联系人姓名核实。
- [ ] 真实 PC 和手机（特别是窄屏、横屏、Safari）验证布局、Logo、文字换行、滚动和导航。
- [ ] 地图位置准确，外部字体/地图可用；联系表单发送一次经授权的真实测试邮件，确认收件与内容。
- [ ] 招聘条件及隐私政策由公司负责人员最终确认。
- [ ] 全部自动化测试及依赖审计通过，检查截图，不存在意外的源码、个人资料或密钥。
- [ ] 确认旧图片 URL 的删除不影响外部引用。
- [ ] 保存发布前 main 与 gh-pages 的提交 SHA，确认工作区干净且已获发布授权。

## 分支管理及发布顺序

1. refactor/site-architecture 先由维护者审阅，通过 PR 合入 main（按现有习惯 Squash merge）。
2. 在 main 对合并后提交重新运行 npm ci、npm test、npm run build，预览 dist。
3. 确认 GitHub Pages 仍使用预期的 gh-pages 根目录。由授权维护者执行现有 npm run deploy，或将验证通过的 dist 发布至 gh-pages。不能把 src 直接作为发布产物。
4. 检查 Pages 构建/部署结果，在正式 URL 上复核页面、语言、资源及缓存。不要仅以 git push 成功作为发布成功的证据。
5. 如果新版本有问题，使用发布前记录的 gh-pages 提交恢复其静态产物（推荐产生新的恢复提交以保留历史）；必要时通过 revert 恢复 main 的合并提交。源码恢复和线上产物恢复需分别确认，不使用盲目强制推送。

发布参考：[GitHub Pages 发布源](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)；[Playwright 测试建议](https://playwright.dev/docs/best-practices)。

## 当前限制

现有 hash 路由没有每种语言独立 SEO URL；联系草稿仅在语言切换中临时保留；日本电话格式仍沿用原规则；版权年份仍是公司数据中的既有值。默认日语及所有原有公开页面 hash 保留。中英文译文待核实，不将自动测试通过视作正式翻译验收。
