import { siteConfig } from "../config/site.ts";
import type { Language } from "../types/company.ts";

/** 语言选项使用各语言自身的名称，用户无需认识当前界面语言也能找到自己的语言。 */
export const languages = [
  { code: "ja", label: "日本語", htmlLang: "ja" },
  { code: "zh", label: "简体中文", htmlLang: "zh-CN" },
  { code: "en", label: "English", htmlLang: "en" },
] as const satisfies readonly { code: Language; label: string; htmlLang: string }[];

export const languageStorageKey = "koki-website-language";

// 唯一的当前语言状态。首次访问使用日语，不根据 IP 或浏览器语言自动改变。
let currentLanguage: Language = siteConfig.defaultLanguage;

type PreferenceStorage = Pick<Storage, "getItem" | "setItem">;

/** 对来自 DOM 或 localStorage 的外部值进行校验，防止不支持的语言进入系统。 */
export function isLanguage(value: unknown): value is Language {
  return languages.some(language => language.code === value);
}

/** 读取浏览器存储时考虑隐私模式、权限限制及 Node 测试环境。 */
function browserStorage(): PreferenceStorage | undefined {
  try {
    return typeof window === "undefined" ? undefined : window.localStorage;
  } catch {
    return undefined;
  }
}

/** 启动时恢复用户偏好；无记录、无效值或读取异常均回到默认日语。 */
export function initializeLanguage(storage = browserStorage()): Language {
  try {
    const saved = storage?.getItem(languageStorageKey);
    currentLanguage = isLanguage(saved) ? saved : siteConfig.defaultLanguage;
  } catch {
    currentLanguage = siteConfig.defaultLanguage;
  }
  return currentLanguage;
}

/** 数据转换函数通过该方法获得当前语言，而非在各模块分别保存状态。 */
export function getCurrentLanguage(): Language {
  return currentLanguage;
}

/** 更新内存状态。由路由器先渲染并确认成功，再持久化用户选择。 */
export function setCurrentLanguage(language: Language): void {
  if (!isLanguage(language)) throw new Error("Unsupported language");
  currentLanguage = language;
}

/** 只保存语言偏好，不保存表单内容或其他个人资料。存储失败不影响本次切换。 */
export function saveLanguagePreference(storage = browserStorage()): void {
  try {
    storage?.setItem(languageStorageKey, currentLanguage);
  } catch {
    // 浏览器禁止持久化时，当前页面仍可使用所选语言。
  }
}

/** HTML lang 使用标准语言标签，供浏览器、屏幕阅读器及字体选择使用。 */
export function getDocumentLanguage(language = getCurrentLanguage()): string {
  return languages.find(item => item.code === language)!.htmlLang;
}
