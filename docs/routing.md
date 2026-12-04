# 路由及导航维护（第四阶段）

- `src/router/routes.ts` 是站内页面地址与首页锚点的统一配置源。使用语义键，例如 company、systemDevelopment，不在业务代码重复写 hash 字符串。
- `src/router/navigation.ts` 管理头部和页脚的菜单顺序，复用公司及业务 JSON 的文案。
- `src/router/index.ts` 根据当前 hash 选择渲染函数，清理旧页面及延迟滚动任务。空地址、未知地址仍回到首页。
- `src/main.ts` 仅负责初始化数据和启动路由。首页内部锚点仍由 `pages/home/anchorNavigation.ts` 实现平滑滚动，不重新渲染页面。
- 添加页面：先登记路由，再注册渲染器，按需要添加导航项；模板 ID 用 routeId()，站内链接用 routeHref()。
- CSS 的 ID 选择器仍与实际 DOM ID 对应；若改变公开地址，需检查这些选择器及旧链接兼容。
- 保留原有 URL、页面区域顺序与菜单顺序。新标签页、外部链接及修饰键点击保留浏览器原生行为。
- 测试覆盖路径兼容、导航配置、首页锚点识别及模板关联。实际浏览器交互仍需回归测试。
