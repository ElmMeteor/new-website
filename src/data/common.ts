import { getLocalizedContent } from "./content.ts";
import type { Language } from "../types/company.ts";

export type CommonText = "home" | "services" | "company" | "recruit" | "contact" | "privacy" | "message" | "menuOpen" | "mobileNav" | "serviceEyebrow" | "companyEyebrow" | "recruitEyebrow" | "contactEyebrow" | "informationEyebrow" | "ourService" | "consultation" | "copyright" | "phone" | "address" | "email" | "telephoneLabel" | "systemEyebrow" | "globalEyebrow" | "recyclingEyebrow";

// 公共导航、按钮及标签只在 common.json 中定义一次。
export function commonText(key: CommonText, language: Language = "ja"): string {
  return getLocalizedContent<Record<CommonText, string>>("common", language)[key];
}

/** 按占位符名称插入业务数据，支持不同语言的语序；不生成 HTML。 */
export function interpolateText(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{([a-zA-Z][a-zA-Z0-9]*)\}/g, (_, key: string) => {
    if (!Object.hasOwn(values, key)) throw new Error("Missing text parameter: " + key);
    return String(values[key]);
  });
}
