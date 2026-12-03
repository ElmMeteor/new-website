# 网站多语言文案维护（第二阶段）

- `public/data/company.json`：公司基本资料、业务简称及公司概要字段标题。公司名称、资本金、联系方式只维护一次。
- `common.json`：公共导航、通用按钮、页脚标签；业务详情名称由对应业务文件或公司资料提供。
- `home.json`：首页专属文案、标语、理念、社长致辞及业务摘要。
- `system.json`、`itDxSupport.json`、`internationalTrade.json`、`recyclingBusiness.json`：业务详细资料与各自页面标题。
- `contact.json`、`recruitment.json`、`privacyPolicy.json`：联系表单、招聘及隐私政策。
- `src/data/bootstrap.json`：启动与加载失败提示，必须随程序打包，确保外部文件无法读取时仍能显示错误。
- 所有可翻译的字符串使用 `{ "ja": "...", "zh": "...", "en": "..." }` 结构。HTML 由 TypeScript 模板生成，不将 HTML 标签存入普通翻译数据。
- 相同业务含义的文本只定义一次；跨文件通过代码引用。国际贸易采购说明与咨询段落、DX 业务名称及项目名称、导航及联系按钮均复用数据。不同语义的长短标题保留独立字段。
- 占位符如 `{company}`、`{ceo}`、`{future}` 必须保留，程序按实际数据和语序替换。
- 目前默认日语显示。语言切换及跨语言布局测试属于后续阶段。中英文译名和隐私政策译文仍需人工确认。
- 静态 index.html 标题保留作为 JS 未运行时的后备标题。原有图片内容、第三方服务返回的动态错误消息、浏览器默认提示不由本站 JSON 控制。
- 自动验证：`npm run build`，`node --experimental-strip-types --test tests/*.test.mjs`（Node 22）。测试包含跨文件重复文本检查、三语完整性和数据读取。
