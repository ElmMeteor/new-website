import { publicUrl } from "../config/site.ts";
import { getCurrentLanguage } from "../i18n/language.ts";
import type { Language } from "../types/company.ts";

import { contentFiles, validateContentFile } from "../validators/contentData.ts";
import type { ContentFile } from "../validators/contentData.ts";
import { readJson } from "./readJson.ts";
// 内存缓存保存尚未选取语言的 JSON 对象，各页面共享。
const content = new Map<ContentFile, unknown>();

/** 网站启动时并行读取各业务文件，全部成功后才更新内存数据。 */
export async function initializeContent(baseUrl: string): Promise<void> {
  // 并行请求各文件，全部通过验证后才替换缓存，避免页面读取半套资料。
  const entries = await Promise.all(contentFiles.map(async (file) => {
    const value = await readJson(publicUrl("data/" + file + ".json", baseUrl), file + ".json");
    // 同时检查缺失字段、错误类型、可选字段、三语和模板引用。
    validateContentFile(file, value);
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
export function getLocalizedContent<T>(file: ContentFile, language: Language = getCurrentLanguage()): T {
  // 禁止在初始化完成前取数据；泛型 T 描述调用方预期的页面数据形状。
  if (!content.has(file)) throw new Error("Content not initialized: " + file);
  return selectLanguage(content.get(file), language) as T;
}
