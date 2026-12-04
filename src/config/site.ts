import type { Language } from "../types/company.ts";

/**
 * 将构建配置转换为运行时站点根路径。
 * 相对构建的资源根目录由当前入口文档地址决定，而不是由仓库名称决定；
 * 保留显式指定的绝对路径，并且在 Node 单元测试中安全回退至根目录。
 * Web 服务器应将目录请求重定向到以 / 结尾的 URL，或直接提供 index.html。
 */
export function resolveSiteBase(base: string, documentUrl?: string): string {
  if (base === "./" || base === "." || base === "") {
    return documentUrl ? new URL("./", documentUrl).pathname : "/";
  }
  return base.endsWith("/") ? base : base + "/";
}

/** 运行时配置：浏览器按实际入口目录解析资源和导航，Node 使用根路径。 */
export const siteConfig = {
  baseUrl: resolveSiteBase(import.meta.env?.BASE_URL ?? "/", typeof window === "undefined" ? undefined : window.location.href),
  defaultLanguage: "ja" as Language,
  // 保留既有 JavaScript 判断阈值；CSS 媒体查询需与此保持一致。
  mobileBreakpoint: 768,
  desktopMenuBreakpoint: 1024,
  revealThreshold: 0.85,
  subpageHeaderThreshold: 16,
  homeAnchorGap: 12,
  heroParallaxFactor: 0.1,
  heroParallaxScale: 1.05,
  workParallaxFactor: 0.15,
} as const;

/** 将静态资源的相对路径转成实际部署路径，避免重复拼接 Vite BASE_URL。 */
export function publicUrl(path: string, baseUrl = siteConfig.baseUrl): string {
  return baseUrl.replace(/\/$/, "") + "/" + path.replace(/^\//, "");
}
