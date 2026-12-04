import { commonText } from "./common.ts";
import { getLocalizedContent } from "./content.ts";

// 限制表单文案键，拼错字段名时由 TypeScript 在编译阶段报告。
import type { ContactText } from "../validators/contentData.ts";
export type { ContactText } from "../validators/contentData.ts";

// 表单标签、占位符和状态提示均来自独立的 contact.json。
export function contactText(key: ContactText): string {
  return getLocalizedContent<Record<ContactText, string>>("contact")[key];
}
// 通用联系标题复用 common.json，首页说明来自 contact.json。
export const contact = {
  get title() { return commonText("contact"); },
  get info() { return contactText("info"); },
};
