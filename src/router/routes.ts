import { siteConfig } from "../config/site.ts";

// 全站公开页面地址及首页锚点集中定义，保留已有 URL，兼容旧书签。
export const ROUTES = {
  // 首页的七个锚点都对应 home 页面，不单独注册渲染器。
  hero: { id: "hero", page: "home" },
  services: { id: "works", page: "home" },
  vision: { id: "about", page: "home" },
  message: { id: "message", page: "home" },
  company: { id: "company", page: "home" },
  recruit: { id: "recruit", page: "home" },
  contact: { id: "contact", page: "home" },
  // 六个独立子页面，保留已经公开的 hash 地址。
  systemDevelopment: { id: "system-development", page: "systemDevelopment" },
  itDxSupport: { id: "it-dx-support", page: "itDxSupport" },
  internationalTrade: { id: "international-trade", page: "internationalTrade" },
  recyclingBusiness: { id: "recycling-business", page: "recyclingBusiness" },
  recruitment: { id: "recruitment", page: "recruitment" },
  privacyPolicy: { id: "privacy-policy", page: "privacyPolicy" },
} as const;

// 语义键用于链接，页面键用于选择实际渲染器。
export type RouteKey = keyof typeof ROUTES;
export type PageKey = (typeof ROUTES)[RouteKey]["page"];

// 模板 ID 和链接统一从路由表获取。
/** 获取对应 DOM 元素的 id，不含 #。 */
export function routeId(key: RouteKey): string {
  return ROUTES[key].id;
}
/** 获取 hash 部分，用于浏览器历史记录及路由识别。 */
export function routeHash(key: RouteKey): string {
  return "#" + routeId(key);
}

/** 使用部署根路径构建链接，兼容 GitHub Pages 子目录及本地测试。 */
export function routeHref(key: RouteKey, base = siteConfig.baseUrl): string {
  return base + routeHash(key);
}

/** 识别已注册地址；未知地址仍按原规则回到首页。 */
export function findRoute(hash: string): RouteKey | undefined {
  return (Object.keys(ROUTES) as RouteKey[]).find(key => routeHash(key) === hash);
}

/** 根据 hash 返回实际页面键；空或未知地址保留首页回退。 */
export function resolvePage(hash: string): PageKey {
  const key = findRoute(hash);
  return key ? ROUTES[key].page : "home";
}

/** 只拦截当前文档的首页锚点，不拦截外部链接或其他页面。 */
export function findHomeAnchor(href: string, currentUrl: string): RouteKey | undefined {
  // 使用 URL 解析而非手工拆分，准确判断域名、路径和查询参数。
  const current = new URL(currentUrl);
  const target = new URL(href, current);
  if (target.origin !== current.origin || target.pathname !== current.pathname || target.search !== current.search) return undefined;
  // 子页面 hash 交给主路由，只有首页区域执行平滑滚动。
  const key = findRoute(target.hash);
  return key && ROUTES[key].page === "home" ? key : undefined;
}
