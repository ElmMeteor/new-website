# 首页及样式模块（第三阶段）

- `src/pages/home.ts` 仅负责首页区块组装、事件初始化和清理。
- `src/pages/home/` 下的 hero、services、vision、message、company、recruit、contact 分别负责各自区域的 HTML。
- `shared.ts` 保存首页共用间距与关键词强调处理；`anchorNavigation.ts`、`scrollEffects.ts`、`contactForm.ts` 保存原有交互。
- `src/style.css` 是唯一的全站样式入口；`src/styles/` 按基础、公共组件、首页及子页面分类。
- 此阶段仅做结构拆分：样式规则、选择器、媒体查询及其层叠顺序保持原样；部分跨区域覆盖规则仍集中在 responsive 文件内。
- 表单验证、Formspree 地址、路由以及旧样式清理将在后续阶段处理。不要在本阶段直接删除未确认用途的旧样式。
- 新增区域或样式时，请检查 Tailwind 扫描范围及 CSS 导入顺序。
