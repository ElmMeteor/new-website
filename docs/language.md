# 全站语言切换（第七阶段）

- `src/i18n/language.ts` 是唯一语言状态，支持 ja、zh、en；HTML lang 分别为 ja、zh-CN、en。
- 默认日语。只在用户主动切换并成功渲染后，将语言代码写入 localStorage 的 koki-website-language；无效值或存储异常不影响访问。
- `getLocalizedContent`、`commonText`、`getCompanyOverview` 默认使用当前语言，也支持显式指定语言用于测试。现有三语 JSON 在启动时加载，切换语言无需重新请求。
- 公共导航右侧提供一个原生 select，PC 与手机均可操作。语言名使用各语言自己的名称。品牌标志及原设计中的英文装饰小标题保持不变。
- 路由器通过 app 的 change 事件接收语言切换，重新装配当前页面，不修改 hash、不添加浏览历史。保存当前区域及区域内偏移，恢复表单输入和同意状态；草稿只在本次切换的内存中，不写入存储。
- 正在提交联系表单时暂不切换，避免中断发送。Formspree 的 _language 使用当前语言；服务端错误内容可能仍由第三方决定。
- `styles/i18n.css` 最后加载，提供语言控件及中文/英文排版覆盖。原日语标题的单行规则保留；非日语长标题必要时自然折行，避免裁切。正式译文仍需人工审核。
- 测试：`node --experimental-strip-types --test tests/*.test.mjs`；CI 的浏览器 smoke 测试在 Chromium 的 1280×800 与 390×844 视口验证三语、路由、刷新偏好及草稿。外部请求全部拦截，不向正式表单发送邮件。Playwright 可在任何支持的本地环境或 CI 中临时安装，通用命令 npm run test:browser 自动管理预览服务器。
- 当前 URL 不包含语言参数；分享同一个链接时，访问者使用自己的保存偏好或默认日语。未来若需要独立语言 SEO URL，可另行规划。

第九阶段扩展浏览器回归覆盖实际导航、模拟表单请求与路由异常，并提供截图。详见 [发布前验收](release-checklist.md)。
