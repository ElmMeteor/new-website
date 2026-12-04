import { routeHref } from "./router/routes.ts";
import { commonText, interpolateText } from "./data/common.ts";
import { getLocalizedContent } from "./data/content.ts";
import type { Project } from "./types/siteData";
import { getCompanyOverview } from "./data/companyView.ts";
import { systemDevelopment } from "./data.system.ts";
import { itDxSupportData } from "./data.itDxSupport.ts";
import { recyclingBusinessData } from "./data.recyclingBusiness.ts";

// Vite 部署根路径用于图片地址；本地和 GitHub Pages 子目录均使用同一配置。
const BASE = import.meta.env.BASE_URL;

// 首页文案只保存在 home.json；图片地址、链接及布局配置仍由程序控制。
type HomeContent = {
  // 标语中的共同关键词，渲染时由 shared.ts 生成强调样式。
  future: string;
  // 首屏、企业理念、社长致辞、业务摘要与招聘区域的显示结构。
  hero: { firstLine: string; secondLine: string; slogan: string; imageAlt: string };
  vision: { title: string; eyebrow: string; imageAlt: string; quotation: string; keywords: string[]; paragraphs: string[] };
  message: { eyebrow: string; heading: string; firstLine: string; secondLine: string; paragraphs: string[]; signature: string };
  services: { eyebrow: string; heading: string; introduction: string; system: { description: string; items: string[] }; dx: { description: string }; international: { description: string }; recycling: { lead: string; description: string; items: string[] } };
  recruit: { firstLine: string; secondLine: string; description: string; link: string; imageAlt: string; tags: string[] };
};

/** 返回已加载且完成语言选择的首页资料，不再发起网络请求。 */
export function getHomeContent(): HomeContent {
  return getLocalizedContent<HomeContent>("home");
}

// 图片地址为程序配置，标语通过 getter 延迟读取 JSON，避免模块导入时尚未初始化。
export const hero = {
  image: `${BASE}assets/hero-it-team.jpg`,
  logo: `${BASE}assets/logo-hd.png`,
  // 公司名称由统一资料替换占位符，改名后无需单独修改标语。
  get slogan(): string {
    return interpolateText(getHomeContent().hero.slogan, { company: getCompanyOverview().name });
  },
};

// 企业理念引用同一份论语原文，避免在正文及引用框重复维护。
export const vision = {
  image: `${BASE}assets/vision-technology.jpg`,
  get title() { return getHomeContent().vision.title; },
  get keywords() { return getHomeContent().vision.keywords; },
  // 遍历段落，将 {quotation} 替换为当前语言的引用原文。
  get paragraphs() {
    const v = getHomeContent().vision;
    return v.paragraphs.map(p => interpolateText(p, { quotation: v.quotation }));
  },
};

// 致辞中的公司名称、代表职务和姓名均取自公司资料。
export const presidentMessage = {
  get paragraphs() {
    return getHomeContent().message.paragraphs.map(p => interpolateText(p, { company: getCompanyOverview().name }));
  },
  // 签名格式由翻译模板控制，允许不同语言改变职务与姓名的排列顺序。
  get signature() {
    const company = getCompanyOverview();
    return interpolateText(getHomeContent().message.signature, { role: company.labels.representative, ceo: company.ceo });
  },
};

// 业务名称、DX 业务项目和国际业务短名称复用现有数据，而不再次定义翻译。
export function getWorks(): Project[] {
  // 首页摘要与详情页文案可分别维护；业务名称及 DX 服务项目共享数据。
  const s = getHomeContent().services;
  const company = getCompanyOverview();
  return [
    { title: systemDevelopment.title, englishTitle: commonText("systemEyebrow"), description: s.system.description, items: s.system.items, image: `${BASE}assets/service-system.jpg`, link: routeHref("systemDevelopment") },
    { title: itDxSupportData.title, englishTitle: itDxSupportData.englishTitle, description: s.dx.description, items: itDxSupportData.services.map(service => service.title), image: `${BASE}assets/service-dx.jpg`, link: routeHref("itDxSupport"), reverse: true },
    { title: company.serviceNames.international, englishTitle: commonText("globalEyebrow"), description: s.international.description, image: `${BASE}assets/service-global.jpg`, link: routeHref("internationalTrade") },
    { title: recyclingBusinessData.title, englishTitle: commonText("recyclingEyebrow"), lead: s.recycling.lead, description: s.recycling.description, items: s.recycling.items, image: `${BASE}assets/service-recycling.jpg`, link: routeHref("recyclingBusiness"), reverse: true },
  ];
}

// 限制表单文案键，拼错字段名时由 TypeScript 在编译阶段报告。
export type ContactText = "info" | "subtitle" | "addressLabel" | "hoursLabel" | "formTitle" | "companyName" | "name" | "companyPlaceholder" | "namePlaceholder" | "emailPlaceholder" | "phonePlaceholder" | "message" | "messagePlaceholder" | "consent" | "submit" | "required" | "invalidEmail" | "invalidPhone" | "consentRequired" | "sending" | "success" | "failure" | "networkError";

// 表单标签、占位符和状态提示均来自独立的 contact.json。
export function contactText(key: ContactText): string {
  return getLocalizedContent<Record<ContactText, string>>("contact")[key];
}
// 通用联系标题复用 common.json，首页说明来自 contact.json。
export const contact = {
  get title() { return commonText("contact"); },
  get info() { return contactText("info"); },
};
