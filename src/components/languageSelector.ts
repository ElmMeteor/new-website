import { commonText } from "../data/common.ts";
import { escapeHtml } from "../utils/escapeHtml.ts";
import { getCurrentLanguage, languages } from "../i18n/language.ts";

// 全站只生成一个语言选择控件，PC 和手机均可直接操作。
export const languageControlId = "site-language";
export const languageNoticeId = "site-language-notice";

/** 原生 select 支持键盘、触摸及屏幕阅读器，不需要额外的下拉组件库。 */
export function renderLanguageSelector(): string {
  const current = getCurrentLanguage();
  return `
    <div class="site-language-control">
      <select id="${languageControlId}" class="site-language-select" aria-label="${escapeHtml(commonText("languageLabel"))}">
        ${languages.map(item => `<option value="${item.code}" lang="${item.htmlLang}"${item.code === current ? " selected" : ""}>${escapeHtml(item.label)}</option>`).join("")}
      </select>
      <span id="${languageNoticeId}" class="site-language-notice" role="status" aria-live="polite" hidden></span>
    </div>`;
}
