import type { Language } from "../types/company.ts";

// 第二阶段先统一数据源，实际语言切换按钮在后续阶段实现。
const defaultLanguage: Language = "ja";
const files = ["system", "internationalTrade", "itDxSupport", "recyclingBusiness", "common", "home", "contact", "recruitment", "privacyPolicy"] as const;
type ContentFile = typeof files[number];
const content = new Map<ContentFile, unknown>();

/** 检查每个显示文本是否包含三个非空语言值；其他值只能是结构或数值/布尔配置。 */
export function validateLocalizedContent(value: unknown, path = "content"): void {
  if (Array.isArray(value)) {
    value.forEach((item, index) => validateLocalizedContent(item, path + "." + index));
    return;
  }
  if (value !== null && typeof value === "object") {
    const entry = value as Record<string, unknown>;
    if ("ja" in entry || "zh" in entry || "en" in entry) {
      for (const language of ["ja", "zh", "en"]) {
        if (typeof entry[language] !== "string" || !entry[language].trim()) throw new Error("Invalid translation: " + path + "." + language);
      }
      return;
    }
    Object.entries(entry).forEach(([key, item]) => validateLocalizedContent(item, path + "." + key));
    return;
  }
  if (typeof value === "boolean" || typeof value === "number") return;
  throw new Error("Expected localized content: " + path);
}

/** 网站启动时并行读取各业务文件，全部成功后才更新内存数据。 */
export async function initializeContent(baseUrl: string): Promise<void> {
  const entries = await Promise.all(files.map(async (file) => {
    const response = await fetch(baseUrl + "data/" + file + ".json", { cache: "no-cache" });
    if (!response.ok) throw new Error("Content request failed: " + file + " (" + response.status + ")");
    const value: unknown = await response.json();
    validateLocalizedContent(value, file);
    return [file, value] as const;
  }));
  content.clear();
  for (const [file, value] of entries) content.set(file, value);
}

/** 递归选取指定语言，保留原有对象、数组和非文本配置的结构。 */
export function selectLanguage(value: unknown, language: Language): unknown {
  if (Array.isArray(value)) return value.map((item) => selectLanguage(item, language));
  if (value !== null && typeof value === "object") {
    const entry = value as Record<string, unknown>;
    if ("ja" in entry && "zh" in entry && "en" in entry) return entry[language];
    return Object.fromEntries(Object.entries(entry).map(([key, item]) => [key, selectLanguage(item, language)]));
  }
  return value;
}

/** 读取内存中的业务内容，不发起新的 HTTP 请求。 */
export function getLocalizedContent<T>(file: ContentFile, language: Language = defaultLanguage): T {
  if (!content.has(file)) throw new Error("Content not initialized: " + file);
  return selectLanguage(content.get(file), language) as T;
}
