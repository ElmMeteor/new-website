import { commonText } from "../data/common.ts";
import { getLocalizedContent } from "../data/content.ts";
import { getCompanyOverview } from "../data/companyView.ts";
import { systemDevelopment } from "../data.system.ts";
import { itDxSupportData } from "../data.itDxSupport.ts";
import { internationalTradeData } from "../data.internationalTrade.ts";
import { recyclingBusinessData } from "../data.recyclingBusiness.ts";
import { routeHref, routeId } from "./routes.ts";
import type { RouteKey } from "./routes.ts";

// 只保存取值函数，等 JSON 初始化后才读取导航文案。
const labels: Record<RouteKey, () => string> = {
  hero: () => commonText("home"),
  services: () => getCompanyOverview().labels.services,
  vision: () => getLocalizedContent<{ vision: { title: string } }>("home").vision.title,
  message: () => commonText("message"),
  company: () => commonText("company"),
  recruit: () => commonText("recruit"),
  contact: () => commonText("contact"),
  systemDevelopment: () => systemDevelopment.title,
  itDxSupport: () => itDxSupportData.title,
  internationalTrade: () => internationalTradeData.title,
  recyclingBusiness: () => recyclingBusinessData.title,
  recruitment: () => commonText("recruit"),
  privacyPolicy: () => commonText("privacy"),
};

// 头部和页脚顺序独立配置，共享路由地址与文案。
export const HEADER_ROUTES = ["hero", "services", "company", "recruit", "contact"] as const satisfies readonly RouteKey[];
export const FOOTER_GROUPS = [
  { title: () => commonText("serviceEyebrow"), routes: ["systemDevelopment", "internationalTrade", "itDxSupport", "recyclingBusiness"] },
  { title: () => getCompanyOverview().labels.eyebrow, routes: ["message", "company"] },
  { title: () => commonText("recruitEyebrow"), routes: ["recruitment"] },
  { title: () => commonText("contactEyebrow"), routes: ["contact"] },
  { title: () => commonText("informationEyebrow"), routes: ["privacyPolicy"] },
] as const satisfies readonly { title: () => string; routes: readonly RouteKey[] }[];

export type NavigationLink = { key: RouteKey; id: string; label: string; href: string };

/** 生成链接；同一页面在任意菜单中使用同一个地址。 */
export function getNavigationLink(key: RouteKey): NavigationLink {
  return { key, id: routeId(key), label: labels[key](), href: routeHref(key) };
}

export function getHeaderLinks(): NavigationLink[] {
  return HEADER_ROUTES.map(getNavigationLink);
}

export function getFooterColumns() {
  return FOOTER_GROUPS.map(group => ({
    title: group.title(),
    links: group.routes.map(getNavigationLink),
  }));
}
