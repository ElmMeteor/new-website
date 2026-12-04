import { publicUrl, siteConfig } from "../config/site.ts";
import type { Language } from "../types/company.ts";

// 第二阶段先统一数据源，实际语言切换按钮在后续阶段实现。
const defaultLanguage: Language = siteConfig.defaultLanguage;
// 注册启动时必须加载的各业务文件；公司资料通过独立 Repository 读取。
const files = ["system", "internationalTrade", "itDxSupport", "recyclingBusiness", "common", "home", "contact", "recruitment", "privacyPolicy"] as const;
// 将文件名限制为已注册的字面量，防止调用时传入不存在的文件。
type ContentFile = typeof files[number];
// 内存缓存保存尚未选取语言的 JSON 对象，各页面共享。
const content = new Map<ContentFile, unknown>();

/** 检查每个显示文本是否包含三个非空语言值；其他值只能是结构或数值/布尔配置。 */
export function validateLocalizedContent(value: unknown, path = "content"): void {
  // 数组逐项递归检查，同时记录索引，便于定位错误字段。
  if (Array.isArray(value)) {
    value.forEach((item, index) => validateLocalizedContent(item, path + "." + index));
    return;
  }
  if (value !== null && typeof value === "object") {
    const entry = value as Record<string, unknown>;
    // 只要出现任一语言键，就将该对象视为翻译条目，并要求三语均有效。
    if ("ja" in entry || "zh" in entry || "en" in entry) {
      for (const language of ["ja", "zh", "en"]) {
        if (typeof entry[language] !== "string" || !entry[language].trim()) throw new Error("Invalid translation: " + path + "." + language);
      }
      return;
    }
    // 普通业务对象继续遍历子字段，不要求每层都直接包含语言键。
    Object.entries(entry).forEach(([key, item]) => validateLocalizedContent(item, path + "." + key));
    return;
  }
  // 布尔值及数字属于配置，可直接保留；裸字符串缺少翻译结构。
  if (typeof value === "boolean" || typeof value === "number") return;
  throw new Error("Expected localized content: " + path);
}

/** 网站启动时并行读取各业务文件，全部成功后才更新内存数据。 */
export async function initializeContent(baseUrl: string): Promise<void> {
  // 并行请求各文件，全部通过验证后才替换缓存，避免页面读取半套资料。
  const entries = await Promise.all(files.map(async (file) => {
    // no-cache 让浏览器重新验证缓存，以便反映服务器更新。
    const response = await fetch(publicUrl("data/" + file + ".json", baseUrl), { cache: "no-cache" });
    // HTTP 失败不一定让 fetch 抛异常，必须显式检查状态。
    if (!response.ok) throw new Error("Content request failed: " + file + " (" + response.status + ")");
    const value: unknown = await response.json();
    // 解析后的外部数据仍为 unknown，须经过运行时验证。
    validateLocalizedContent(value, file);
    return [file, value] as const;
  }));
  // 所有请求成功后，才统一更新内存缓存。
  content.clear();
  for (const [file, value] of entries) content.set(file, value);
}

/** 递归选取指定语言，保留原有对象、数组和非文本配置的结构。 */
export function selectLanguage(value: unknown, language: Language): unknown {
  // 数组保持原有顺序，递归转换每个元素。
  if (Array.isArray(value)) return value.map((item) => selectLanguage(item, language));
  if (value !== null && typeof value === "object") {
    const entry = value as Record<string, unknown>;
    // 已验证的翻译对象直接取目标语言，普通对象则保持键结构。
    if ("ja" in entry && "zh" in entry && "en" in entry) return entry[language];
    return Object.fromEntries(Object.entries(entry).map(([key, item]) => [key, selectLanguage(item, language)]));
  }
  return value;
}

/** 读取内存中的业务内容，不发起新的 HTTP 请求。 */
export function getLocalizedContent<T>(file: ContentFile, language: Language = defaultLanguage): T {
  // 禁止在初始化完成前取数据；泛型 T 描述调用方预期的页面数据形状。
  if (!content.has(file)) throw new Error("Content not initialized: " + file);
  return selectLanguage(content.get(file), language) as T;
}
