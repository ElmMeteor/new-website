import { commonText, interpolateText } from "./data/common.ts";
import { getLocalizedContent } from "./data/content.ts";
import type { NavItem, Project } from "./types/siteData";
import { getCompanyOverview } from "./data/companyView.ts";
import { systemDevelopment } from "./data.system.ts";
import { itDxSupportData } from "./data.itDxSupport.ts";
import { recyclingBusinessData } from "./data.recyclingBusiness.ts";

const BASE = import.meta.env.BASE_URL;

// 首页文案只保存在 home.json；图片地址、链接及布局配置仍由程序控制。
type HomeContent = {
  future: string;
  hero: { firstLine: string; secondLine: string; slogan: string; imageAlt: string };
  vision: { title: string; eyebrow: string; imageAlt: string; quotation: string; keywords: string[]; paragraphs: string[] };
  message: { eyebrow: string; heading: string; firstLine: string; secondLine: string; paragraphs: string[]; signature: string };
  services: { eyebrow: string; heading: string; introduction: string; system: { description: string; items: string[] }; dx: { description: string }; international: { description: string }; recycling: { lead: string; description: string; items: string[] } };
  recruit: { firstLine: string; secondLine: string; description: string; link: string; imageAlt: string; tags: string[] };
};

export function getHomeContent(): HomeContent {
  return getLocalizedContent<HomeContent>("home");
}

export const hero = {
  image: `${BASE}assets/hero-it-team.jpg`,
  logo: `${BASE}assets/logo-hd.png`,
  get slogan(): string {
    return interpolateText(getHomeContent().hero.slogan, { company: getCompanyOverview().name });
  },
};

export const vision = {
  image: `${BASE}assets/vision-technology.jpg`,
  get title() { return getHomeContent().vision.title; },
  get keywords() { return getHomeContent().vision.keywords; },
  get paragraphs() {
    const v = getHomeContent().vision;
    return v.paragraphs.map(p => interpolateText(p, { quotation: v.quotation }));
  },
};

export const presidentMessage = {
  get paragraphs() {
    return getHomeContent().message.paragraphs.map(p => interpolateText(p, { company: getCompanyOverview().name }));
  },
  get signature() {
    const company = getCompanyOverview();
    return interpolateText(getHomeContent().message.signature, { role: company.labels.representative, ceo: company.ceo });
  },
};

// 业务名称、DX 业务项目和国际业务短名称复用现有数据，而不再次定义翻译。
export function getWorks(): Project[] {
  const s = getHomeContent().services;
  const company = getCompanyOverview();
  return [
    { title: systemDevelopment.title, englishTitle: commonText("systemEyebrow"), description: s.system.description, items: s.system.items, image: `${BASE}assets/service-system.jpg`, link: `${BASE}#system-development` },
    { title: itDxSupportData.title, englishTitle: itDxSupportData.englishTitle, description: s.dx.description, items: itDxSupportData.services.map(service => service.title), image: `${BASE}assets/service-dx.jpg`, link: `${BASE}#it-dx-support`, reverse: true },
    { title: company.serviceNames.international, englishTitle: commonText("globalEyebrow"), description: s.international.description, image: `${BASE}assets/service-global.jpg`, link: `${BASE}#international-trade` },
    { title: recyclingBusinessData.title, englishTitle: commonText("recyclingEyebrow"), lead: s.recycling.lead, description: s.recycling.description, items: s.recycling.items, image: `${BASE}assets/service-recycling.jpg`, link: `${BASE}#recycling-business`, reverse: true },
  ];
}

// 导航显示文字由公共字典管理；路由仍保留现有路径。
export function getNavItems(): NavItem[] { return [
  { name: commonText("home"), href: `${BASE}#hero` },
  { name: getCompanyOverview().labels.services, href: `${BASE}#works` },
  { name: commonText("company"), href: `${BASE}#company` },
  { name: commonText("recruit"), href: `${BASE}#recruit` },
  { name: commonText("contact"), href: `${BASE}#contact` },
]; }

export type ContactText = "info" | "subtitle" | "addressLabel" | "hoursLabel" | "formTitle" | "companyName" | "name" | "companyPlaceholder" | "namePlaceholder" | "emailPlaceholder" | "phonePlaceholder" | "message" | "messagePlaceholder" | "consent" | "submit" | "required" | "invalidEmail" | "invalidPhone" | "consentRequired" | "sending" | "success" | "failure" | "networkError";

// 表单标签、占位符和状态提示均来自独立的 contact.json。
export function contactText(key: ContactText): string {
  return getLocalizedContent<Record<ContactText, string>>("contact")[key];
}
export const contact = {
  get title() { return commonText("contact"); },
  get info() { return contactText("info"); },
};
