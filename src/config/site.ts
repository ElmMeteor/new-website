import type { Language } from "../types/company.ts";

/** 运行时配置：Vite 提供实际部署路径，Node 测试没有 env 时使用根路径。 */
export const siteConfig = {
  baseUrl: import.meta.env?.BASE_URL ?? "/",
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
