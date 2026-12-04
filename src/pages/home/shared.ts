import { escapeHtml } from "../../utils/escapeHtml.ts";

// 首页多个区域共用的间距设置。
export const HOME_SECTION_CLASS = "py-16 md:py-24";

// 仅在程序中生成强调标签，JSON 保持纯文本。不同语言可调整占位符的位置。
export function renderHighlight(line: string, keyword: string): string {
  // 先转义整段文字及关键词，再插入程序控制的 span，避免外部文本注入标签。
  return escapeHtml(line).split("{future}").join('<span class="koki-keyword">' + escapeHtml(keyword) + '</span>');
}
