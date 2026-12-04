import { getCurrentLanguage } from "../i18n/language.ts";
import { getLocalizedContent } from "./content.ts";
import type { Language } from "../types/company.ts";

// 公共文本的可用键，确保页面只能引用约定的标签。
export type CommonText = "home" | "company" | "recruit" | "contact" | "privacy" | "message" | "menuOpen" | "mobileNav" | "serviceEyebrow" | "recruitEyebrow" | "contactEyebrow" | "informationEyebrow" | "ourService" | "consultation" | "copyright" | "phone" | "address" | "email" | "telephoneLabel" | "systemEyebrow" | "globalEyebrow" | "recyclingEyebrow" | "languageLabel" | "languageBusy" | "languageFailure" | "systemImageAlt" | "dxImageAlt" | "recruitImageAlt";

// 公共导航、按钮、标签及跨页面共用图片的描述只在 common.json 中定义一次。
export function commonText(key: CommonText, language: Language = getCurrentLanguage()): string {
  // 未显式指定语言时使用全站当前语言，切换后无需重新请求 JSON。
  return getLocalizedContent<Record<CommonText, string>>("common", language)[key];
}

/** 按占位符名称插入业务数据，支持不同语言的语序；不生成 HTML。 */
export function interpolateText(template: string, values: Record<string, string | number>): string {
  // 正则匹配 {company} 等占位符，逐个插入值；未提供参数时抛异常。
  return template.replace(/\{([a-zA-Z][a-zA-Z0-9]*)\}/g, (_, key: string) => {
    // 只接受调用方显式提供的自有属性，避免使用对象原型上的值。
    if (!Object.hasOwn(values, key)) throw new Error("Missing text parameter: " + key);
    return String(values[key]);
  });
}
