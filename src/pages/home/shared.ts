import { escapeHtml } from "../../utils/escapeHtml.ts";

// 首页多个区域共用的间距设置。
export const HOME_SECTION_CLASS = "py-16 md:py-24";

// 仅在程序中生成强调标签，JSON 保持纯文本。不同语言可调整占位符的位置。
export function renderHighlight(line: string, keyword: string): string {
  return escapeHtml(line).split("{future}").join('<span class="koki-keyword">' + escapeHtml(keyword) + '</span>');
}
